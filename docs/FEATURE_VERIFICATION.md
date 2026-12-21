# ITIHAAS Feature Verification

## Purpose

This document records the current user-facing features of ITIHAAS and provides a manual checklist for reviewing them. The feature status below reflects the project author's report of manual testing, alongside the corresponding pages and components present in the repository.

## Feature verification

| Feature | Purpose | Observed status |
|---|---|---|
| Interactive India map | Browse the archive geographically and choose a state to explore. | Available; reported manually tested by the project author. |
| State selection and heritage exploration | Open a selected state's archive and browse its listed heritage sites. | Available; reported manually tested by the project author. |
| Individual heritage detail pages | Open a site-specific page with information about that heritage site. | Available; reported manually tested by the project author. |
| Heritage information, history and image galleries | Read site descriptions and historical material, and view available imagery. | Available; reported manually tested by the project author. |
| Search functionality | Find heritage sites in the archive by entering a search query. | Available; reported manually tested by the project author. |
| Favourites / saved heritage | Save heritage sites and revisit or remove them from the favourites list. | Available; reported manually tested by the project author. |
| Personalised recommendations | Discover sites suggested using previously viewed or saved heritage. | Available; reported manually tested by the project author. |
| Heritage chatbot / assistant | Ask questions and receive answers about Indian heritage. | Available; reported manually tested by the project author. |
| External links and references on heritage pages | Follow source references and related external resources from a heritage page. | Available; reported manually tested by the project author. |

## Observations and limitations

- Heritage pages display source references, including links to external resources.
- The chatbot currently provides answers but does not display source references alongside its responses.
- Search results are filtered using heritage site names in the current implementation.
- No automated test files or test script were found in the repository. This document does not claim that automated tests were performed.

## Manual testing checklist

- [ ] Open the Explore page and confirm the India map is visible and interactive.
- [ ] Select a state on the map and confirm the corresponding state heritage listing opens.
- [ ] Open a heritage site from a state listing and confirm its individual detail page loads.
- [ ] On a detail page, review the heritage information and history, and view the available images or gallery.
- [ ] Search for a heritage site by name; confirm matching results appear, and try a query with no matches.
- [ ] Add a heritage site to Favourites and confirm it appears on the Favourites page.
- [ ] Remove a saved site and confirm it is no longer listed as a favourite.
- [ ] View one or more heritage sites, then open Recommendations and confirm recommendations are presented based on viewed or saved heritage.
- [ ] Ask the Heritage Assistant an Indian heritage question and confirm an answer is displayed.
- [ ] Check the assistant response for citations and confirm that it does not display source references alongside the answer.
- [ ] Open the source references and external links on a heritage page and confirm they lead to their stated resources.
