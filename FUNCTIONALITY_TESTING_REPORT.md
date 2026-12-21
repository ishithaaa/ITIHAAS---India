# ITIHAAS Functionality Testing Report

## 1. Introduction

This report records a read-only functionality audit of the ITIHAAS Next.js project. The audit inspected the implemented routes and feature code, reviewed the shared heritage catalogue and Supabase integrations, and ran the project checks and external API checks that were available in the current environment.

No application source code, database records, configuration, or existing project files were modified.

## 2. Testing Objectives

The audit was intended to determine:

- Which features are implemented in the project.
- Whether the project exposes a functioning homepage and navigation structure.
- Whether state-wise heritage exploration, monument detail pages, search, favourites, recommendations, image retrieval, authentication, and database-backed features are implemented.
- Whether available project checks and live endpoints execute successfully.
- Which features are supported only by source-code inspection and which could not be exercised.

## 3. Testing Environment

- Platform: Windows
- Project: ITIHAAS Next.js project
- Framework dependencies declared: Next.js 16.3.8, React 19.2.8, Supabase SSR/client libraries
- Local project dependencies: `node_modules` was not present
- ESLint executable: unavailable
- Next.js executable: unavailable
- Supabase environment variables: not set in the shell
- GROQ API key: not set in the shell
- No dedicated test directory or test runner script was found

## 4. Testing Methodology

The following methods were used:

1. Inspected the project route structure and package scripts.
2. Reviewed implementation files for homepage, authentication, state exploration, monument details, search, favourites, recommendations, assistant chat, image retrieval, and view tracking.
3. Reviewed Supabase usage and SQL files.
4. Ran the repository's `_count.mjs` and `_audit.mjs` checks.
5. Attempted the declared ESLint and build scripts.
6. Tested live Wikipedia summary and Wikimedia Commons search endpoints independently.
7. Reviewed Git working-tree status before report creation to confirm that audit actions did not alter existing source files.

## 5. Implemented Features Identified

### Homepage and navigation

The root route `/` is implemented as an authentication page rather than as a separate marketing homepage. It provides sign-in and account creation UI and links to `/explore`.

Navigation links to Explore, Search, Favourites, Recommendations, and Assistant are implemented across the relevant pages.

### State-wise heritage exploration

The project implements `/explore` and dynamic `/explore/[state]` state pages. It also includes a dedicated `/explore/karnataka` route.

State pages filter the shared catalogue by state text in the location or by explicit state metadata.

### Monument details

The project implements dynamic monument detail routes under `/sites/[slug]`.

It also contains static detail pages for:

- `/sites/hampi`
- `/sites/pattadakal`
- `/sites/mysore-palace`
- `/sites/belur`
- `/sites/halebidu`

Dynamic detail pages load Wikipedia summaries and article HTML, display fallback panel facts, retrieve fallback images, track authenticated views, and support favourites.

### Search

The Search page implements client-side name filtering against the shared catalogue and authentication checking. Search results use lazy, batched runtime image retrieval.

### Favourites

Favourites are implemented using Supabase queries against a `favourites` table. Monument detail pages can check, add, and remove favourites, and the Favourites page lists and removes saved entries.

The repository does not include SQL that creates or documents the `favourites` table. Live operation therefore depends on the external Supabase database already having the required table and schema.

### Recommendations

Recommendations are implemented using authenticated view and favourite history.

The scoring logic considers:

- Matching state
- Matching period bucket
- Matching dynasty
- Matching architectural-style tokens
- Repeated views of sites in the same state

Users with no history receive catalogue-order fallback recommendations. The page identifies the user's favourites and viewed-site records and excludes already-interacted entries from candidates.

The page assumes `site_views` and `favourites` tables exist in Supabase. Its source includes a fallback for missing view history but does not provide a local SQL setup file for `site_views`.

### Heritage assistant

The project includes an authenticated Assistant route and `/api/chat`.

The API validates message and history shape, rejects clearly off-topic heritage questions using a keyword filter, and calls Groq when `GROQ_API_KEY` is configured.

Chat conversations and messages are stored in Supabase tables created by `supabase/chat-history.sql`.

### Authentication and database

Authentication is implemented with `@supabase/ssr` and Supabase Auth browser methods:

- Sign in
- Sign up
- Sign out
- Authenticated-user checks

Database-backed features use Supabase tables for:

- Favourites
- Site views
- Chat conversations
- Chat messages

The repository includes SQL for chat conversations and chat messages. It does not include a setup script for favourites or site views.

## 6. Test Cases and Results

| ID | Area | Method | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC-01 | Package scripts | Source inspection | Declared development, build, start, and lint scripts exist | Scripts exist for `dev`, `build`, `start`, and `lint` | Pass by inspection |
| TC-02 | Project dependencies | Local executable check | Local Next.js and ESLint executables should be present | `node_modules` and `.bin` executables were absent | Fail / environment limitation |
| TC-03 | ESLint | `npm run lint` | Project should run ESLint | Command failed because `eslint` was not recognized | Fail / environment limitation |
| TC-04 | Production build | `npm run build` | Next.js should produce a production build | Command failed because `next` was not recognized | Fail / environment limitation |
| TC-05 | Test suite | Route/file inspection | A dedicated test suite should exist | No test or test-runner configuration was found | Not available |
| TC-06 | Catalogue base count | `_count.mjs` execution | Count checks should report state totals | Script executed and reported 900 records across its 30-state block, with 30 entries for each counted state | Partial / script result |
| TC-07 | Base duplicate names | `_audit.mjs` execution | No duplicate names or routes | Reported 0 duplicate names and 0 duplicate slugs | Pass |
| TC-08 | Base route count | `_audit.mjs` execution | Number of names and slugs should be inspectable | Reported 925 slugs and 930 names | Pass / audit executed |
| TC-09 | Homepage route | Source inspection | `/` should render a usable entry page | `/` renders sign-in and sign-up UI, not a separate marketing homepage | Source-verified |
| TC-10 | Navigation | Source inspection | Links should connect implemented routes | Implemented links cover Explore, Search, Favourites, Recommendations, Assistant, login, and detail routes | Source-verified |
| TC-11 | State page filtering | Source inspection | State route should filter shared catalogue entries | Dynamic state pages derive state names and filter `heritageSites` by location/state metadata | Source-verified |
| TC-12 | Dedicated Karnataka page | Source inspection | Karnataka route should display Karnataka catalogue entries | `/explore/karnataka` filters entries by location or explicit `stateName` | Source-verified |
| TC-13 | Monument detail dynamic routing | Source inspection | `/sites/[slug]` should resolve matching catalogue entries | It finds entries by `site.slug`; five legacy static entries without slugs are not resolved through this dynamic lookup | Source-verified with limitation |
| TC-14 | Static detail pages | Source inspection | Five legacy monuments should have detail pages | Static pages exist for Hampi, Pattadakal, Mysore Palace, Belur, and Halebidu | Source-verified |
| TC-15 | Search filtering | Source inspection | Search should filter catalogue names according to query text | The page uses a case-insensitive name `includes` filter | Source-verified |
| TC-16 | Search authentication | Source inspection | Unauthenticated users should be redirected | Search calls `getUser()` and redirects to `/login` if no user is present or an auth error occurs | Source-verified |
| TC-17 | Favourites add/remove | Source inspection | Authenticated users should add and remove favourites | Dynamic and static detail pages call Supabase insert/delete; the Favourites page lists and deletes entries | Source-verified |
| TC-18 | Favourites authentication | Source inspection | Unauthenticated users should be denied or prompted to log in | Favourites page redirects unauthenticated users; detail controls show a login prompt | Source-verified |
| TC-19 | Favourites database schema | Repository inspection | Required table should be provisioned in SQL | No SQL setup for `favourites` was found | Not verifiable / limitation |
| TC-20 | Recommendation personalization | Source inspection | Recommendations should use view and favourite history | Source retrieves view/favourite records, builds signals, scores candidates, and groups results | Source-verified |
| TC-21 | Recommendation fallback | Source inspection | Users without history should receive recommendations | Source returns catalogue-order fallback when no interacted sites are found | Source-verified |
| TC-22 | View tracking | Source inspection | Authenticated detail visits should be recorded | `trackView()` inserts user, href, and name into `site_views` | Source-verified |
| TC-23 | View tracking schema | Repository inspection | Required table should be provisioned | No SQL setup for `site_views` was found | Not verifiable / limitation |
| TC-24 | Wikipedia summary retrieval | Live HTTP check | Wikipedia summary for Hampi should resolve | HTTP endpoint returned title `Hampi`, thumbnail and original image fields, and a 472-character extract | Pass |
| TC-25 | Wikimedia Commons retrieval | Live HTTP check | Commons search for Hampi should return image candidates | Search returned 3 pages with image information | Pass |
| TC-26 | Wikipedia article HTML | Live HTTP check | Article HTML endpoint should respond | The endpoint check could not complete in the current PowerShell session | Not verified |
| TC-27 | Runtime application UI | Attempted browser/server execution | Routes should render in a running Next.js server | Not executed because local Next.js dependencies were absent and no server could be started | Not verified |
| TC-28 | Authentication execution | Live Supabase check | Sign-in/sign-up behavior should execute | Could not test; no Supabase environment variables or live project credentials were available | Not verified |
| TC-29 | Favourites database operations | Live Supabase check | Add, list, and remove operations should execute | Could not test; Supabase configuration and database setup were unavailable | Not verified |
| TC-30 | Recommendation live data | Live Supabase check | Personalized recommendations should execute | Could not test; authentication and `site_views`/`favourites` database availability were not accessible | Not verified |
| TC-31 | Groq assistant execution | Live API check | Heritage chat should call Groq and return an answer | Could not test; `GROQ_API_KEY` was absent | Not verified |
| TC-32 | Chat history database execution | Live Supabase check | Conversation and message history should load/save/delete | Could not test; Supabase environment and live database were unavailable | Not verified |

## 7. Issues and Limitations

### Confirmed environment limitations

- `node_modules` is absent, so ESLint and Next.js commands cannot execute.
- No environment file or shell variables configure Supabase.
- `GROQ_API_KEY` is not configured.
- No browser automation or running application server was available.

### Source-inspected implementation risks

- The root route is an authentication page, so `/` does not provide a separate public homepage.
- Five static monument entries lack slug metadata. They are usable through static routes but may not work through the dynamic detail route lookup.
- Favourites and site-view database schemas are referenced by application code but are not included in a complete setup script.
- Search filters names only; it does not search state, location, period, or description fields.
- Recommendation relevance is limited to state, period, dynasty, and architecture signals; the implementation uses only local catalogue data for scoring.
- Image loading depends on third-party availability and can fall back to “image unavailable.”
- Article retrieval depends on Wikipedia endpoint availability and response shape.
- The chat API provides only a local keyword fast reject and may misclassify questions that do not contain configured heritage terms.
- The project has no automated test files, so no application behavior was automatically asserted.

## 8. Overall Conclusion

The audit identified a substantial set of implemented features:

- Authentication UI and Supabase sign-in/sign-up/sign-out flows
- Navigation and state exploration
- Dynamic and static monument detail experiences
- Name-based search
- Supabase-backed favourites
- View-tracking and catalogue-based recommendations
- A heritage-only Groq assistant with Supabase chat history
- Runtime Wikipedia and Wikimedia image/article retrieval

The live application could not be fully exercised because dependencies and environment configuration were not present. Wikipedia summary and Wikimedia Commons searches were the only external feature endpoints successfully tested in this environment. `_audit.mjs` executed successfully and found no duplicate base-catalogue names or slugs.

Pass results in this report are limited to executed checks and source-level verification. Authentication, database mutations, full UI behavior, recommendations with live history, chat responses, and the production build remain unverified or blocked.
