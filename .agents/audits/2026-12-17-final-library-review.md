# Library review after #599

Compared v5.2.6 (`e1c7bd7`) with main (`b290dad`). This is a historical snapshot: source references, size counts and benchmark comparisons below describe that revision, not current main.

## Status on current main

All findings and follow-up targets from this review have been addressed and merged through #606 (current main: `37f0f83`):

- #600 reconciles keyboard navigation after replacing dropdown data.
- #601 releases detached search-clear listeners when controls are replaced.
- #602 avoids building filtered replacement rows twice.
- #603 repairs rendered selection state when external code changes a row.
- #604 reuses selection reads for summary and native-select synchronization.
- #605 simplifies navigation lookups and resolves event targets once.
- #606 shares option-key assignment and lazy-status cleanup.

The findings and suggested changes below are retained as the rationale and scope of those merged fixes. Do not treat them as open work. For a new audit, remeasure current main and look for new gaps rather than reusing the historical totals or line references.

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

## Findings addressed

The following checks used the locally built library at the `b290dad` snapshot in jsdom. They measure work and retained references. Browser latency and heap retention over time were not measured. These observations do not establish which release introduced each problem.

1. **Detached search controls accumulated** — fixed in #601. Original probe: enable filter and showSearchClear, then replace data twice with setData(data, true). The binding service retained one disconnected clear icon after the first replacement and two after the second. The input listeners belonged to the search-input group, but the clear-icon click handler did not. #601 binds that handler under search-input so existing cleanup releases it. Regression coverage checks that the live icon fires once and a saved old icon cannot clear the new search; checking mounted DOM count alone misses the retained listener. Original source references: lines 942–950, 997–1010, 2023–2031 at `b290dad`.
2. **An active search built replacement rows twice** — fixed in #602. Original probe: filter to one result and call setData with fresh options. Both initListItems and getListRows ran twice. The first pass created unfiltered rows and bound events, then filter(true) repeated both operations. Virtualization limits mounted DOM but still builds row descriptions. updateSelected already calls updateListVisibility, which setData repeated. #602 builds filtered replacement rows once while preserving custom filter, parser, styling and sanitizer callback order and counts; initial control binding, aggregate recalculation, focus restoration and native change ordering remain relevant constraints. Matching, empty and cleared searches in virtual and ordinary lists were the comparison cases. Original source references: lines 542, 2031–2039, 2197–2203 at `b290dad`.
3. **The keyboard target could refer to a removed row** — fixed in #600. Original probe: open a single select, replace its list with no active query, then press Enter. The highlighted element was disconnected; only filtering reconciled it. The probe left the dropdown open with no selection; reopening first restored the target and Enter worked. The fix reconciles navigation after replacement, including shorter lists, disabled first rows and empty data, without scrolling a closed dropdown. Generated keys are positional and may be reassigned to unrelated values. Original source references: lines 1220–1234, 2008–2046, 2210–2235 at `b290dad`.

## Simplification targets addressed

The first item also covered a repair gap. A jsdom probe checked A, externally changed its aria-selected and icon to unchecked while leaving the selected class, then checked B. A still had incorrect ARIA and icon state. The existing test covered an externally modified unselected row.

1. **Selection rendering** — fixed in #603. Original target: compute checked state, ARIA value and desired icon once per mounted input, then update only differing attributes. Reuse selectionIconClass and preserve partial groups, radio icons and no-write behavior for unchanged rows. The fix also repairs externally modified rendered state. Estimated saving was 8–15 lines. Original source references: lines 1744–1783 at `b290dad`.
2. **Summary and native sync** — fixed in #604. Original target: reuse getSelectedValuesAndLabels for the initial read when both values and labels are needed and getSelects is the default. Keep the values-only path for displayValues, preserve override call order, and make fresh reads after user formatters or sanitizers. Simplify the join helper and avoid copying the native options collection only if profiling supports it; preserve formatter invocation counts. Estimated saving was 3–8 lines. Original source references: lines 1665–1736 at `b290dad`.
3. **Navigation** — fixed in #605. Original target: stop at the first eligible result for Enter, share key lookup over the mounted NodeList, and resolve the scroll event target once. Keep disabled, Select All and cluster-boundary handling distinct. Estimated saving was 4–10 lines. Original source references: lines 1033–1046, 1185–1186, 1303–1320, 1515–1532 and 1598–1599 at `b290dad`.
4. **Small reuse opportunities** — fixed in #606. Grouped and ordinary rows now share option-key assignment in utils/utils.ts (setDataKeys), preserving divider, visibility, native whitespace and child-index semantics. Lazy loading and failure status cleanup now share a helper. Event-name normalization in services/binding-event.service.ts was reviewed and left unchanged because grouping it did not improve readability enough to justify another abstraction. The original estimated saving was 3–8 lines.

The original line-saving estimates were review hypotheses, not measured savings. Current main has not been recounted against v5.2.6 in this document; recalculate before making size claims.

## Prior measurements and guardrails (recheck on current main)

- The #598 Chromium comparison measured in-place refresh for ordinary virtual lists at 15.6 ms per check/uncheck pair at 50k options versus 19.05 ms with full list reconstruction. It still scans the dataset. Those measurements cover flat lists and synchronous API calls, not click-to-paint latency.
- Keep lifecycle guards and the ordering of aggregate selection, rendering, callbacks and keyboard reconciliation. Do not merge whole lifecycle methods or cache selections across user callbacks to reduce LOC.
- The earlier benchmark toggled the first value. Reprofile a real click near the end of a large list before considering an index for `findByParam`; an index needs an invalidation strategy for mutable data. `compareObjects` has quadratic key matching but no internal library caller, so it remains low priority.
