import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
while ROOT != ROOT.parent and not (ROOT / "lib" / "heritageSites.ts").exists():
    ROOT = ROOT.parent

BULK_FILE = ROOT / "lib" / "heritageSites.bulk.json"
EXISTING_FILE = ROOT / "lib" / "heritageSites.ts"
OUTPUT_FILE = ROOT / "lib" / "heritageSites.cleaned.json"

# Words/topics that usually indicate irrelevant Wikipedia articles
BAD_KEYWORDS = [
    "list of",
    "history of",
    "tourism in",
    "politics",
    "political",
    "congress committee",
    "outline of",
    "district",
    "state of",
    "india by state",
    "religion in",
    "people of",
    "population",
    "economy",
    "geography of",
    "culture of",
    "demographics",
    "election",
    "party",
]

# Words associated with genuine heritage sites
GOOD_KEYWORDS = [
    "fort",
    "palace",
    "temple",
    "monument",
    "cave",
    "archaeological",
    "heritage",
    "stupa",
    "tomb",
    "mausoleum",
    "church",
    "mosque",
    "museum",
    "ruins",
    "sanctuary",
    "national park",
    "historic",
    "historical",
    "buddhist",
    "rock-cut",
    "observatory",
    "memorial",
    "stepwell",
    "ghat",
    "cathedral",
    "shrine",
]

def normalize(text):
    return re.sub(r"[^a-z0-9]", "", text.lower())

def main():
    if not BULK_FILE.exists():
        print("Bulk JSON file not found!")
        return

    bulk = json.loads(BULK_FILE.read_text(encoding="utf-8"))

    # Read existing monument names from the TypeScript file
    existing_text = EXISTING_FILE.read_text(encoding="utf-8")
    existing_names = set()

    for match in re.findall(r'name:\s*["\']([^"\']+)["\']', existing_text):
        existing_names.add(normalize(match))

    cleaned = []
    seen = set(existing_names)

    for item in bulk:
        name = item.get("name", "").strip()
        description = item.get("description", "").strip()

        if not name or not description:
            continue

        combined = (name + " " + description).lower()
        normalized_name = normalize(name)

        # Skip duplicates
        if normalized_name in seen:
            continue

        # Skip obviously irrelevant articles
        if any(word in name.lower() for word in BAD_KEYWORDS):
            continue

        # Require some heritage-related indication
        if not any(word in combined for word in GOOD_KEYWORDS):
            continue

        # Reject generic state/city articles
        if name.lower() in [
            "india", "assam", "bihar", "goa", "gujarat",
            "karnataka", "kerala", "maharashtra", "manipur",
            "meghalaya", "mizoram", "nagaland", "odisha",
            "punjab", "rajasthan", "sikkim", "tamil nadu",
            "telangana", "tripura", "uttar pradesh",
            "uttarakhand", "west bengal"
        ]:
            continue

        seen.add(normalized_name)
        cleaned.append(item)

    OUTPUT_FILE.write_text(
        json.dumps(cleaned, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )

    print("=" * 50)
    print("HERITAGE CLEANING COMPLETE")
    print("=" * 50)
    print(f"Original candidates: {len(bulk)}")
    print(f"Existing monuments excluded: {len(existing_names)}")
    print(f"New candidates retained: {len(cleaned)}")
    print(f"Output saved to: {OUTPUT_FILE}")

if __name__ == "__main__":
    main()