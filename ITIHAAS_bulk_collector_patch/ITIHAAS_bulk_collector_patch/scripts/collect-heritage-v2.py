import json
import time
import urllib.parse
import urllib.request
import urllib.error
from pathlib import Path


# Find the actual ITIHAAS project root (the folder containing lib/heritageSites.ts).
ROOT = Path(__file__).resolve().parent
while ROOT != ROOT.parent and not (ROOT / "lib" / "heritageSites.ts").exists():
    ROOT = ROOT.parent
if not (ROOT / "lib" / "heritageSites.ts").exists():
    raise FileNotFoundError("Could not find ITIHAAS project root containing lib/heritageSites.ts")

OUT_DIR = ROOT / "lib" / "heritage-bulk"
OUT_DIR.mkdir(parents=True, exist_ok=True)
MERGED_FILE = ROOT / "lib" / "heritageSites.bulk.json"

STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa",
    "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
    "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
    "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal"
]
API = "https://en.wikipedia.org/w/api.php"
HEADERS = {"User-Agent": "ITIHAASHeritageCollector/2.0 (student heritage archive; contact via project repository)"}

SEARCH_TERMS = ["historical monuments", "heritage sites", "forts temples monuments"]
MAX_PER_SEARCH = 8



def get_json(url, tries=5):
    for attempt in range(tries):
        req = urllib.request.Request(url, headers=HEADERS)
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError) as e:
            wait = min(2 ** attempt, 30)
            print(f"  Request issue ({e}); retrying in {wait}s...", flush=True)
            time.sleep(wait)
    return None



def search_pages(state, term):
    params = {
        "action": "query", "list": "search", "srsearch": f"{term} in {state} India",
        "srnamespace": 0, "srlimit": MAX_PER_SEARCH, "format": "json", "formatversion": 2
    }
    url = API + "?" + urllib.parse.urlencode(params)
    data = get_json(url)
    if not data:
        return []
    return data.get("query", {}).get("search", [])



def get_summary(title):
    encoded = urllib.parse.quote(title.replace(" ", "_"), safe="()_')")
    url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{encoded}"
    data = get_json(url)
    if not data or data.get("type") == "disambiguation":
        return None
    return data



def clean_slug(title):
    return title.lower().replace(" ", "-").replace("'", "")



def main():
    print(f"Project root: {ROOT}")
    print("Collecting Wikipedia candidates state-by-state. Progress is saved after each state.")
    all_records = []
    seen_titles = set()
    for state_index, state in enumerate(STATES, start=1):
        state_file = OUT_DIR / (state.lower().replace(" ", "-") + ".json")
        if state_file.exists():
            try:
                prior = json.loads(state_file.read_text(encoding="utf-8"))
                if isinstance(prior, list):
                    print(f"[{state_index}/{len(STATES)}] {state}: existing {len(prior)} records, loading")
                    all_records.extend(prior)
                    seen_titles.update(r.get("wikiTitle", "").casefold() for r in prior)
                    continue
            except Exception:
                pass
        print(f"[{state_index}/{len(STATES)}] {state} ...", flush=True)
        candidates = {}
        for term in SEARCH_TERMS:
            for item in search_pages(state, term):
                title = item.get("title", "").strip()
                if title:
                    candidates[title] = item.get("snippet", "")
            time.sleep(1.0)
        state_records = []
        for title, snippet in candidates.items():
            if title.casefold() in seen_titles:
                continue
            summary = get_summary(title)
            time.sleep(0.5)
            if not summary or not summary.get("extract"):
                continue
            record = {
                "name": summary.get("title", title),
                "period": "",
                "location": state,
                "description": summary.get("extract", ""),
                "wikiTitle": summary.get("title", title),
                "href": "/sites/" + clean_slug(summary.get("title", title)),
                "slug": clean_slug(summary.get("title", title)),
                "image": summary.get("thumbnail", {}).get("source", ""),
                "wikipediaUrl": summary.get("content_urls", {}).get("desktop", {}).get("page", ""),
                "stateName": state,
                "stateSlug": clean_slug(state),
                "collectorSource": "Wikipedia API",
                "candidateSnippet": snippet,
            }
            state_records.append(record)
            seen_titles.add(title.casefold())
        state_file.write_text(json.dumps(state_records, ensure_ascii=False, indent=2), encoding="utf-8")
        all_records.extend(state_records)
        MERGED_FILE.write_text(json.dumps(all_records, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"  Saved {len(state_records)} records for {state}; running total {len(all_records)}", flush=True)
        time.sleep(2)
    print(f"\nFinished. Total records collected: {len(all_records)}")
    print(f"State-by-state files: {OUT_DIR}")
    print(f"Merged JSON: {MERGED_FILE}")
    print("NOTE: These are candidates; review duplicates and accuracy before wiring into the website.")

if __name__ == "__main__":
    main()
