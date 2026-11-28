#!/usr/bin/env python3
"""Collect heritage-site candidates for ITIHAAS from Wikipedia.

Usage: python scripts/collect-heritage.py [--states 20] [--per-state 18]
Writes lib/heritageSites.generated.ts. Requires only Python 3.9+ standard library.
"""
from __future__ import annotations
import argparse, json, re, time, urllib.parse, urllib.request
from pathlib import Path


SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR

while PROJECT_ROOT != PROJECT_ROOT.parent:
    if (PROJECT_ROOT / "lib" / "state.ts").exists() and (PROJECT_ROOT / "lib" / "heritageSites.ts").exists():
        break
    PROJECT_ROOT = PROJECT_ROOT.parent

if not (PROJECT_ROOT / "lib" / "state.ts").exists():
    raise FileNotFoundError("Could not locate ITIHAAS project root containing lib/state.ts")

ROOT = PROJECT_ROOT
STATE_FILE = ROOT / "lib" / "state.ts"
OUT_FILE = ROOT / "lib" / "heritageSites.generated.ts"
USER_AGENT = "ITIHAASHeritageCollector/1.0 (student heritage archive; contact via project repository)"
QUERIES = ["heritage sites in {state}", "monuments in {state}", "historical sites in {state}", "temples in {state}", "forts in {state}"]


def request_json(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=25) as response:
        return json.loads(response.read().decode("utf-8"))


def wiki_api(params):
    return "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(params)



def parse_states():
    text = STATE_FILE.read_text(encoding="utf-8")
    found = re.findall(r'name:\s*"([^"]+)"\s*,\s*slug:\s*"([^"]+)"', text)
    return [{"name": name, "slug": slug} for name, slug in found]



def slugify(value: str):
    value = value.lower().replace("&", " and ")
    value = re.sub(r"[^a-z0-9]+", "-", value).strip("-")
    return value[:90].rstrip("-")



def get_search_results(query: str, limit: int = 10):
    data = request_json(wiki_api({"action":"query", "list":"search", "srsearch":query,
                                "srnamespace":0, "srlimit":limit, "format":"json"}))
    return data.get("query", {}).get("search", [])



def get_summary(title: str):
    encoded = urllib.parse.quote(title.replace(" ", "_"), safe="()_')")
    url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{encoded}"
    try:
        data = request_json(url)
        if data.get("type") == "disambiguation" or not data.get("extract"):
            return None
        if data.get("description") and any(x in data["description"].lower() for x in ["disambiguation", "list of"]):
            return None
        return data
    except Exception:
        return None



def main():
    parser = argparse.ArgumentParser(description="Collect Wikipedia heritage candidates for ITIHAAS")
    parser.add_argument("--states", type=int, default=0, help="limit to first N states (0 = all states)")
    parser.add_argument("--per-state", type=int, default=18, help="maximum sites kept per state")
    parser.add_argument("--delay", type=float, default=0.15, help="delay between API requests")
    args = parser.parse_args()
    states = parse_states()
    if args.states:
        states = states[:args.states]
    records = []
    existing_titles = set()
    existing_names = set()
    total = len(states)
    print(f"Collecting Wikipedia heritage candidates for {total} state(s)...")
    for state_index, state in enumerate(states, 1):
        print(f"[{state_index}/{total}] {state['name']}")
        candidates = {}
        for query_template in QUERIES:
            query = query_template.format(state=state["name"])
            try:
                hits = get_search_results(query, 10)
                for hit in hits:
                    title = hit.get("title", "").strip()
                    if title and title not in candidates:
                        candidates[title] = hit.get("snippet", "")
            except Exception as exc:
                print(f"  Search warning: {exc}")
            time.sleep(args.delay)
        accepted = 0
        for title, snippet in candidates.items():
            if accepted >= args.per_state:
                break
            normalized_title = title.casefold()
            if normalized_title in existing_titles:
                continue
            summary = get_summary(title)
            if not summary:
                time.sleep(args.delay)
                continue
            extract = (summary.get("extract") or "").strip()
            desc = (summary.get("description") or "").strip()
            # Keep articles that are plausibly place/heritage-related; exclude list articles.
            low = (title + " " + desc + " " + extract).lower()
            if title.lower().startswith("list of ") or len(extract) < 80:
                time.sleep(args.delay)
                continue
            if not any(word in low for word in ["temple", "fort", "palace", "monument", "heritage", "historic", "historical", "archaeolog", "church", "mosque", "mausoleum", "cave", "museum", "sanctuary", "shrine", "stepwell", "tower", "ruins", "site", "architecture"]):
                time.sleep(args.delay)
                continue
            name_key = re.sub(r"[^a-z0-9]", "", title.lower())
            if name_key in existing_names:
                time.sleep(args.delay)
                continue
            page_url = summary.get("content_urls", {}).get("desktop", {}).get("page", f"https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}")
            coordinates = summary.get("coordinates") or {}
            lat = coordinates.get("lat")
            lon = coordinates.get("lon")
            thumbnail = summary.get("thumbnail", {}).get("source", "")
            period = desc if desc else "Historical heritage site"
            location = state["name"]
            record = {
                "name": title,
                "period": period[:100],
                "location": location,
                "description": extract[:500],
                "wikiTitle": title,
                "href": f"/sites/{slugify(title)}",
                "slug": slugify(title),
                "latitude": lat,
                "longitude": lon,
                "image": thumbnail,
                "wikipediaUrl": page_url,
                "stateSlug": state["slug"],
                "stateName": state["name"],
            }
            records.append(record)
            existing_titles.add(normalized_title)
            existing_names.add(name_key)
            accepted += 1
            print(f"  + {title}")
            time.sleep(args.delay)
        print(f"  saved {accepted} candidate(s)")
    OUT_FILE.write_text(
        "// Generated by scripts/collect-heritage.py. Do not edit manually.\n"
        "import type { HeritageSite } from './heritageSites';\n\n"
        "export const generatedHeritageSites: HeritageSite[] = " + json.dumps(records, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8"
    )
    print(f"\nDone: {len(records)} records written to {OUT_FILE.relative_to(ROOT)}")
    print("Review the generated records before publishing. Wikipedia search results can include false positives.")

if __name__ == "__main__":
    main()
