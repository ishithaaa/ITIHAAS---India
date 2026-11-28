ITIHAAS BULK HERITAGE COLLECTOR

This collector populates the existing heritageSites dataset from Wikipedia search and article summaries.

1. Copy the scripts/collect-heritage.py file into your ITIHAAS project's scripts/ folder.
2. Copy lib/heritageSites.ts and lib/heritageSites.generated.ts into your project's lib/ folder.
   (These are the integration changes. The generated file starts empty.)
3. From the project root, run:
      python scripts/collect-heritage.py
   This searches all 28 states in the current state registry and writes lib/heritageSites.generated.ts.
4. Start the site and review a few state pages. The collector uses Wikipedia search, so results are candidates
   and should be reviewed for false positives before final presentation.

Optional:
      python scripts/collect-heritage.py --states 5
      python scripts/collect-heritage.py --per-state 12

No extra Python packages are required. The collector needs an internet connection.
It does not touch Supabase, authentication, UI files, .env.local, or the existing manual Karnataka records.
