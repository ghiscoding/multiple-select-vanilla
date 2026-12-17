# Library review after #599

Compared v5.2.6 (`e1c7bd7`) with main (`b290dad`). The December audit PRs and the three follow-ups are merged. The earlier audit's pending list is historical. This review covers library performance, reuse, and remaining gaps. Source references below are relative to `packages/multiple-select-vanilla/src` at that commit.

## Size

| Scope | v5.2.6 | Main | Change |
| --- | ---: | ---: | ---: |
| Library source, including styles, excluding tests | 4,858 | 5,049 | +191 (+3.9%) |
| MultipleSelectInstance.ts alone | 2,221 | 2,414 | +193 (+8.7%) |
| Minified ESM entry, bytes | 48,350 | 52,626 | +4,276 (+8.8%) |
| Same entry gzipped, bytes | 13,751 | 14,993 | +1,242 (+9.0%) |

Counted physical source lines from Git archives. The production diff has 537 insertions and 346 deletions. Excluding blank lines and lines starting with comment markers still gives roughly 179 extra lines. Unit tests under the source tree added 2,651 lines separately. Demo source shrank by seven. Both bundle measurements used the same local esbuild with bundling, minification, ESM and ES2022 on src/index.ts. They exclude separate CSS, locale entries and source maps.

The three follow-ups saved 79 library lines from #595 through #599. Within the instance class, the +193 breaks down as follows by commit, including subsequent reductions.

| Work | Net lines |
| --- | ---: |
| Through #584 | +9 |
| Data replacement and focus (#585, #599) | +29 |
| Lazy loading, teardown and canceled interactions (#586–588) | +37 |
| Filtered virtual rows and keyboard highlight (#589) | +38 |
| Decoding and selection collection (#590, #591, #596) | +24 |
| Virtual row cache (#592, #598) | +49 |
| Rendering and width (#593, #595) | +7 |

## Gaps to address first

The following checks used the locally built library in jsdom. They measure work and retained references. Browser latency and heap retention over time were not measured. These observations apply to current main. They do not establish which release introduced each problem.

1. **Detached search controls accumulate (lines 942–950, 997–1010, 2023–2031).** Enable filter and showSearchClear. Replace data twice with setData(data, true). The binding service retained one disconnected clear icon after the first replacement and two after the second. The input listeners belong to the search-input group but the clear icon click handler has no group. Bind that handler under search-input so the existing cleanup releases it. Check that the live icon fires once and that clicking a saved old icon cannot clear the new search. Checking only the mounted DOM count misses this problem.
2. **An active search builds the replacement list twice (lines 542, 2031–2039, 2197–2203).** Filter to one result and call setData with fresh options. Both initListItems and getListRows ran twice. The first pass creates unfiltered rows and binds events, then filter(true) repeats both operations. Virtualization limits mounted DOM but still builds row descriptions. updateSelected already calls updateListVisibility, which setData repeats. Investigate applying the query before the initial row build for ordinary options. Preserve custom filter, parser, styling and sanitizer callback order and counts. Keep the first control binding, aggregate recalculation before rendering, focus restoration and native change ordering. Compare matching, empty and cleared searches in both virtual and ordinary lists.
3. **The keyboard target can refer to a removed row (lines 1220–1234, 2008–2046, 2210–2235).** Open a single select, then replace the list with no active query. The current element was disconnected after replacement. Only the filtering path reconciles the highlight. Exercise Enter immediately after replacement, including a shorter list, disabled first row and empty data. Reuse the reconciliation logic when open, without scrolling a closed dropdown. Generated keys represent positions and can be reassigned to unrelated values.

The single-select probe confirmed that pressing Enter immediately after replacement left the dropdown open with no selection. Reopening first restored the target and Enter worked.

## Where to simplify

The first item also covers a repair gap. A jsdom probe checked A, externally changed its aria-selected and icon to unchecked while leaving the selected class, then checked B. A still had incorrect ARIA and icon state. The existing test covers an externally modified unselected row.

1. **Selection rendering, lines 1744–1783.** Compute checked state, ARIA value and desired icon once per mounted input, then update only differing attributes. Use the existing selectionIconClass helper. Preserve partial groups, radio icons, and the no-write behavior on unchanged rows. Estimated saving of 8–15 lines.
2. **Summary and native sync, lines 1665–1736.** Reuse getSelectedValuesAndLabels for the initial read when both are needed and getSelects is the default. Keep the values-only path for displayValues and preserve the override call order. Keep fresh reads after user formatters or sanitizers. Simplify the join helper and avoid copying the native options collection if profiling supports it. Estimated saving of 3–8 lines. Preserve formatter invocation counts.
3. **Navigation, lines 1033–1046, 1185–1186, 1303–1320, 1515–1532 and 1598–1599.** Stop at the first eligible result for Enter. Share the key lookup over the mounted NodeList and resolve the scroll event target once. Keep disabled, Select All and cluster boundary handling distinct. Estimated saving of 4–10 lines.
4. **Small reuse opportunities.** Share option-key assignment between grouped and ordinary rows in utils/utils.ts (setDataKeys), preserving divider, visibility, native whitespace and child index semantics. Consolidate the two cleanup sites for lazy status elements. Consider grouping event-name normalization in services/binding-event.service.ts only if it improves readability. Estimated saving of 3–8 lines.

These estimates are independent review targets, not measured savings. Avoid a line quota. A reduction of 18–41 lines would still leave roughly 150–173 extra library lines before fixes.

## What to keep

- Keep in-place refresh for ordinary virtual lists (lines 1790–1814). The earlier #598 Chromium comparison measured 15.6 ms per check/uncheck pair at 50k options versus 19.05 ms with full list reconstruction. It still scans the dataset. Those measurements cover flat lists and synchronous API calls, not click-to-paint latency.
- Keep lifecycle guards and the ordering of aggregate selection, rendering, callbacks and keyboard reconciliation. Do not merge whole lifecycle methods or cache selections across user callbacks to reduce LOC.
- Defer an index for findByParam until profiling a real click near the end of a large list. The earlier benchmark toggled the first value. An index needs an invalidation strategy for mutable data. compareObjects has quadratic key matching but no internal library caller, so it is a low priority.
