# ITIHAAS — State Catalogue Audit

- Total catalogue records: **1,024**
- Indian states with at least 30 sites: **28/28**
- All 28 Indian states: **30–34** sites
- Union territories: Delhi **34**, Jammu and Kashmir **34**, Ladakh **34**
- Regions at the 34-site target: **18/31**
- Duplicate names: **0**
- Duplicate routes: **0**
- Placeholder routes: **0**

## Site counts by state

- Andhra Pradesh: 34
- Arunachal Pradesh: 31
- Assam: 34
- Bihar: 34
- Chhattisgarh: 33
- Goa: 33
- Gujarat: 34
- Haryana: 34
- Himachal Pradesh: 34
- Jharkhand: 33
- Karnataka: 34
- Kerala: 34
- Madhya Pradesh: 34
- Maharashtra: 34
- Manipur: 34
- Meghalaya: 32
- Mizoram: 30
- Nagaland: 30
- Odisha: 34
- Punjab: 33
- Rajasthan: 34
- Sikkim: 30
- Tamil Nadu: 34
- Telangana: 32
- Tripura: 31
- Uttar Pradesh: 31
- Uttarakhand: 34
- West Bengal: 33

## Union territory counts

- Delhi: 34
- Jammu and Kashmir: 34
- Ladakh: 34

## Shortfalls from the 34-site target

- Arunachal Pradesh: 3
- Chhattisgarh: 1
- Goa: 1
- Jharkhand: 1
- Meghalaya: 2
- Mizoram: 4
- Nagaland: 4
- Punjab: 1
- Sikkim: 4
- Telangana: 2
- Tripura: 3
- Uttar Pradesh: 3
- West Bengal: 1

## Notes

- State pages filter the shared `heritageSites` catalogue by state text in each record's `location`.
- Search and Recommendations use the shared catalogue.
- The 94 added entries are in `lib/heritageSitesExpansion.ts`, with Wikipedia article links and explicit state metadata.
- Counts were kept below the requested maximum of 55. The 13 regions above remain below 34 because the available candidates did not meet the source and non-duplication bar; no generic pages or questionable padding were used.
- The catalogue has 994 unique Wikipedia titles. One site has a static local archive; article text for other sites is loaded from Wikipedia, with Commons image lookup attempted when Wikipedia has no thumbnail.
- Some Wikipedia titles do not provide thumbnails; individual Commons results are resolved on demand.
- Some starter records and descriptions are not individually source-verified.
- The production build passes for the current catalogue and image fallback.
