# ITIHAAS Functionality and Catalogue Audit

**Audit mode:** Read-only source and data inspection  
**Audit date:** 2026-12-21  
**Scope:** Active monument catalogue and monument exploration functionality

> The project root already contained `FUNCTIONALITY_TESTING_REPORT.md`. To preserve the existing file as requested, this audit was saved under the distinct filename `FUNCTIONALITY_TESTING_REPORT_AUDIT.md`.

## 1. Audit scope and methodology

The audit examined the active catalogue and the source files responsible for state navigation, search, exploration, and monument details. The active catalogue is assembled from:

- `lib/heritageSites.ts`
- `lib/heritageSitesExpansion.ts`

The catalogue count refers to records imported by the application. Generated or collector data files not imported into the active catalogue were not counted.

The review checked:

- Record totals and stored metadata availability.
- Exact duplicate names/routes/slugs and likely semantic duplicates.
- State assignments and potential location mismatches.
- Search, state filtering, detail-page lookup, map availability, and navigation behavior by source inspection.
- Selected factual claims against available authoritative or primary sources.

This was not a live end-to-end test. The local ITIHAAS server was unavailable at `127.0.0.1:3000` during the functionality audit. Results below distinguish source-inspection findings from claims verified against external references.

## 2. Total monument inventory

- **1,024 active catalogue entries**
- **28 states and 3 union territories** represented: Delhi, Jammu and Kashmir, and Ladakh
- All entries have a name, location, description, Wikipedia title, and route (`href`).
- No explicit general-purpose `category` field is stored for any entry. A type may be inferred from fetched Wikipedia text at runtime, but that is not stored catalogue metadata.

This report summarizes the inventory findings; the complete record-by-record name and location listing was provided in the preceding audit response.

## 3. Missing data and metadata

| Field or data | Entries affected | Notes |
|---|---:|---|
| Stored category | 1,024 | No active record has an explicit category. |
| Period/date | 94 | These are the expansion records. |
| Slug | 99 | 94 expansion entries and five legacy Karnataka entries. |
| Coordinates | 650 | The detail page only displays a map when coordinates are available. |
| Explicit `stateName` / `stateSlug` | 30 | The original Karnataka entries rely on location text instead. |

These counts overlap; they must not be summed to calculate a unique number of incomplete records. At least one requested metadata field—category—is absent from every record.

## 4. Potential duplicate entries

Exact-string checks found **zero exact duplicate names, routes, or slugs** in the active catalogue. Manual comparison identified **12 suspected duplicate pairs**. They are candidates for review, not confirmed duplicates:

1. Sivasagar Sivadol / Sibasagar Sivadol
2. Vikramshila / Vikramshila Ruins
3. Dantewada Temple / Danteswari Temple, Dantewada
4. Damdama Sahib, Talwandi Sabo / Takht Sri Damdama Sahib
5. Baidyanath Temple / Deoghar Baidyanath Temple
6. Gangaikonda Cholapuram / Gangaikonda Cholapuram Temple
7. Brihadeeswarar Temple / Brihadisvara Temple, Thanjavur
8. Church of St Cajetan / Church of St. Cajetan
9. Tambdi Surla Temple / Mahadev Temple, Tambdi Surla
10. Lucknow Bara Imambara / Bara Imambara
11. Vidisha and Udayagiri Caves / Udayagiri Caves, Vidisha
12. Brahmeswara Temple / Brahmeswara Temple, Bhubaneswar

The pairs include spelling, punctuation, transliteration, and expanded-name differences. Confirm whether each pair describes the same attraction before merging records. If all pairs are duplicates, that would represent 12 redundant entries; this is not an established count of confirmed duplicates.

## 5. Detail-page lookup issues

- The 94 expansion entries have a `slug` in their input data, but the expansion mapping does not copy it onto the returned catalogue records. The record's `href` is constructed, but the dynamic detail page looks up records by `slug`. Consequently, those routes can display **“Monument Not Found.”**
- Five original Karnataka records—Hampi, Pattadakal, Mysore Palace, Belur, and Halebidu—also lack slugs. Static detail pages exist for those five, but the dynamic lookup cannot resolve them by slug.
- 650 entries have no coordinates. Their detail pages do not render a map under the current conditional map behavior.

## 6. Search and display issues

- Search filters by monument **name only**. It does not match state, location, period, or description, although the no-results message suggests state and period searches.
- Search derives the displayed state from the final comma-separated component of a location. Five Sikkim records end in East, West, or South Sikkim, which can cause a district to display as the state. This is a display-label issue, not evidence that the stored state assignment is wrong.
- State navigation covers 28 states and 3 union territories. It omits Andaman and Nicobar Islands, Chandigarh, Dadra and Nagar Haveli and Daman and Diu, Lakshadweep, and Puducherry.
- Dynamic state pages filter by whether a location contains the state name and do not validate the route slug against known regions. An unknown slug can result in an empty state page rather than a not-found response.
- A “Logout” link on detail pages navigates to `/login`; it does not invoke Supabase sign-out.

## 7. Fact-checking limitations

Fact-checking was representative, not a source-by-source verification of all 1,024 entries. The catalogue generally does not store citations for descriptions, dates, attributions, or superlatives.

### High-confidence assignment errors

- **Danteswari Temple, Dantewada** is assigned to Odisha, although Dantewada is in Chhattisgarh. The catalogue also contains a Chhattisgarh entry for the temple.
- **Damdama Sahib, Talwandi Sabo** is assigned to Haryana, although Talwandi Sabo is in Punjab. The catalogue also contains a Punjab entry for the site.

### Description claims requiring correction or qualification

- The Sivasagar Sivadol description calls it “India’s tallest Shiva temple.” The Assam district source describes it as one of India’s tallest and the tallest in Assam; the national superlative should be qualified or supported.
- The Sabarimala description says the temple opens only during Mandala and Makara Vilakku. The official temple page also lists Vishu and the first days of Malayalam months.
- UNESCO identifies the Brihadisvara Temple at Thanjavur as one component of the **Great Living Chola Temples** property. Catalogue wording should distinguish the temple from the UNESCO property as a whole.

### References

- [Sivasagar district tourism page](https://sivasagar.assam.gov.in/tourist-place-detail/275)
- [Official Sabarimala site](https://sabarimala.kerala.gov.in/about-sabarimala.php)
- [UNESCO: Great Living Chola Temples](https://whc.unesco.org/en/list/250/)
- [Danteshwari Temple overview](https://en.wikipedia.org/wiki/Danteshwari_Temple)
- [Takht Sri Damdama Sahib overview](https://en.wikipedia.org/wiki/Takht_Sri_Damdama_Sahib)

## 8. Final summary and recommendations

The active catalogue contains **1,024 entries**. No exact duplicate strings were found, but **12 pairs warrant duplicate review**. Two catalogue state assignments are high-confidence errors. Metadata completeness is a larger issue: categories are absent for all records, and many records lack periods, slugs, or coordinates. Search and state display behavior also have known limitations.

Recommended order of work:

1. Correct the Danteswari and Damdama Sahib state assignments and review the 12 suspected duplicate pairs.
2. Copy the slug into expansion records and test all 94 detail routes.
3. Add a consistent category field and decide how to represent unknown periods and missing coordinates.
4. Make search behavior match its user-facing description; derive displayed state from explicit state metadata where available.
5. Add the five omitted union territories to state navigation, and validate state route slugs.
6. Review cited factual claims and attach reliable sources to descriptions.
7. Verify the findings in a configured running application; live UI, authentication, and Supabase-backed behavior were not exercised in this audit.

No application code, monument data, configuration, or pre-existing project files were modified for this audit report.
