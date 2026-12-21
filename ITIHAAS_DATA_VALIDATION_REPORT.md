# ITIHAAS Data Validation Report

## 1. Purpose

This report documents a read-only inspection of the ITIHAAS heritage catalogue. The validation was intended to identify the active monument and heritage-site entries, their region metadata, data storage locations, image sources, duplicates, and missing optional fields.

No application code, database records, or existing project files were changed during this validation.

## 2. Catalogue Structure and Data Sources Inspected

The active platform uses the shared `heritageSites` catalogue exported from `lib/heritageSites.ts`.

- The base catalogue in `lib/heritageSites.ts` contains 930 entries.
- The expansion catalogue in `lib/heritageSitesExpansion.ts` contains 94 entries.
- The expansion array is appended to the base catalogue by `lib/heritageSites.ts`.
- The combined active catalogue therefore contains 1,024 records across 28 states and 3 union territories.

Each catalogue entry may include a name, period, location, description, Wikipedia title, route href, optional slug, optional coordinates, and optional state name and state slug. The shared catalogue is consumed by the Explore, Search, Recommendations, and favourites experiences.

Additional data sources and storage locations inspected include:

- `lib/heritageSites.generated.ts`, for generated/candidate data that is not imported into the active catalogue.
- `lib/heritageSites.added.json`, as additional JSON data rather than part of the active exported array.
- `lib/heritage-bulk`, cleaned, and collector files under `ITIHAAS_bulk_collector_patch/`, which appear to be collection or patch artifacts rather than active runtime catalogue data.
- `lib/heritageImages.ts`, which manages runtime image lookup.
- Wikipedia APIs and Wikimedia Commons, where runtime article information and images are retrieved using each entry's `wikiTitle`.

## 3. Monument Data Completeness

Across the combined active catalogue:

- All 1,024 entries have a name.
- All 1,024 entries have a location.
- All 1,024 entries have a description.
- All 1,024 entries have a Wikipedia title.
- All 1,024 entries have an href route.

The catalogue contains 28 states and 3 union territories. Existing state audit data reports:

- 28 states, with 30 to 34 catalogue entries per state.
- Delhi, Jammu and Kashmir, and Ladakh, each with 34 entries.

Descriptions are primarily stored locally in the TypeScript catalogue. Wikipedia article text is loaded at runtime for the detail pages. The application uses the stored `wikiTitle` as the lookup key for article summaries and content.

## 4. Missing Optional Fields and Metadata Observations

### Period

All 94 entries in `lib/heritageSitesExpansion.ts` lack a `period` field. The UI may use fallback period text in views where the field is optional.

### Slug

Five base catalogue entries lack a `slug`:

- Hampi
- Pattadakal
- Mysore Palace
- Belur
- Halebidu

These entries use explicit static href routes. The dynamic `/sites/[slug]` detail lookup searches for an entry whose `slug` matches the route parameter, so these legacy entries are not resolved as dynamic slug entries unless their static route is used.

### State metadata

Many entries use explicit `stateName` and `stateSlug` metadata. Some entries rely on the final segment of the `location` field to infer the state. The state-detail page filters the shared catalogue by matching state text in `location`.

### Coordinates

Coordinates are optional. Many entries do not include `latitude` or `longitude`. When coordinates are absent, the detail-page map uses a fallback location.

### Detailed structured archive

A detailed structured archive containing introduction, dynasty, architectural style, significance, and UNESCO status is present for only the Badami Cave Temples entry. Other entries use the catalogue description and live Wikipedia article content.

## 5. Duplicate Validation

Duplicate validation was performed across the combined active catalogue:

- Duplicate monument names: 0
- Duplicate slug routes: 0

The existing base-catalogue audit also reported no duplicate names and no duplicate routes.

The inspection did not identify any entries with a complete set of core catalogue fields that also used a duplicate name or route.

## 6. Overall Conclusion

The ITIHAAS active catalogue contains 1,024 entries with complete core identification fields: name, location, description, Wikipedia title, and href route.

The main completeness observations are that the 94 expansion entries do not have period metadata, five legacy entries do not have slug metadata, some entries rely on location text rather than explicit state metadata, and coordinates are missing for many optional map uses. A structured local archive is also limited to Badami Cave Temples; most site information is supplemented through live Wikipedia and Wikimedia data.

No duplicate monument names or duplicate slug routes were found in the active catalogue.
