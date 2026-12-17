# Multiple Select Vanilla audit and implementation plan — 2026-12-17

## Resume in a new session

> Read AGENTS.md and .agents/audits/2026-12-17-library-loc-perf.md. Check the current branch, local changes and merged history. Start with the first unfinished PR in the plan. Reproduce the issue, implement that PR only, add regression coverage, run the relevant checks, and provide a copy-ready Conventional Commit title and PR description in separate markdown blocks. Stop for review before the next PR.

The earlier audit through #584 was merged. This follow-up audit was read-only. All ten proposed batches below are pending at ac8dff6. Recheck the current code before implementation. The numbers below are plan positions, not GitHub PR numbers. The plan is a recommendation, not authorization to publish, merge or release.

## Scope and confidence

Reviewed the 33-file diff from c7062b5 to ac8dff6 (#562–584) and revisited current library, demo, tests, styles and CI. Paths below are relative to packages/multiple-select-vanilla/src unless otherwise indicated. Line numbers refer to ac8dff6.

Used targeted Node 24/jsdom probes with in-memory TypeScript transformation, including comparisons against the earlier source. No full Playwright run, rebuild or browser benchmark during this audit. The last implementation run reported 110 Vitest tests passing, 100% measured lines, statements and functions, and 92.03% branches. The line coverage goal is complete. Preserve the 100% Vitest line threshold. The re-export-only index.ts is excluded and has a runtime export smoke test. Models, interfaces and tests are excluded. Branch coverage is informational.

Keep the earlier plain-text decoder shortcut, whitespace guards, shared option traversal, CSS unit support, large group iteration, normalized filter caching, persistent control listeners, navigation lookup reuse, sizing improvements, icon helpers, demo cleanup, reduced attribute writes, bounded cluster scans and single-element unbind optimization. Revisit the two regressions below.

## Two regressions against the baseline

### R1 — High — decoded label cache saturation (#581)

MultipleSelectInstance.ts:1576 and :1810, utils/domUtils.ts:248. The first 1,000 distinct strings occupy the cache until reset, including plain text. Later entity labels require a temporary textarea for every lookup.

Reproduction: create 3,000 strings of the form `A &amp; 0` through `A &amp; 2999`. Warm up with `setSelects(['A & 2000'], 'text')`, reset the textarea creation counter, then repeat five times. The baseline created 0 textareas in 57 ms. Current main created 10,000 in 172 ms. These are single-run jsdom observations. Use allocation counts as the stronger evidence and benchmark browsers separately.

Consider caching only strings requiring decoding and using a WeakMap per option/group with original and decoded text, similar to normalizeFilterText. Check mutable labels, identical labels across rows, numeric primitives, summaries, setData, refresh and destruction. Do not retain obsolete strings indefinitely. Preserve sanitizer behavior. Revise tests that assume a particular private Map or fixed cap if the strategy changes.

### R2 — Medium — empty data checks Select All (#563)

MultipleSelectInstance.ts:845, :1707, :1720 and :1895. Start with one unchecked option in multiple mode, then call `setData([])`. The baseline left Select All unchecked. Current main checks it because zero selected rows equals zero eligible rows. syncSelectAll exposes the pre-existing aggregate calculation. No-match filtering also produces a checked control. The visibility lookup uses closest('li') although Select All is a div.

Require eligible rows for an all-selected state. Verify empty, disabled-only, divider-only, grouped and no-match data. Check checkbox, icon, aria-checked, visibility and callback semantics before native change dispatch.

## Additional correctness findings

C1–C12 were reproduced on main. C13 is a static finding. Several also reproduced on the baseline. Do not attribute these to the merged work without a specific comparison.

| ID | Priority | Location in MultipleSelectInstance.ts | Trigger, effect and proposed check |
| --- | --- | --- | --- |
| C1 | High | 1300–1318, 1887 | Open lazy data, destroy, mount a replacement on the same select, then resolve the old request. It removed the new native options and fired change. Invalidate old requests on teardown and data replacement. Test overlapping completions and stale reject as well. See routeLoadId in packages/demo/src/app.ts. |
| C2 | High | 149–151, 1887 | Start from native markup, call setData with replacement options, then refresh. fromHtml still causes deletion of options.data after native options have been emptied. The result is zero rows. Track the current data source. |
| C3 | High | 463–520, 1887 | Enable filter, Select All and OK in multiple mode. Calling setData(data, true) on existing controls duplicates each. Check one of each, active listeners and focus after repeated replacements. |
| C4 | High | 126–158, 203 | With a sibling before the select and inline display set to inline-block, destroy leaves display none and moves the select to the first child. Preserve original styles and sibling position. playwright/e2e/library-ui.spec.ts:20 manually sets display to block before destroy and misses this case. |
| C5 | High | 1168, 1445, 2049 | Open a filtered single select with one and two. Filter to two. The highlighted element reference is detached. Enter can do nothing. Reconcile the active key, index and DOM reference after filtering, including zero matches. |
| C6 | High | 1711, 2049–2051 | Put 220 matching X rows before a group with selected X and unselected Y. Filter to X. Group selected becomes true while its virtual row still has ariaSelected false. Rows are generated before aggregate selection is recalculated. Verify by scrolling the group into view and clearing the search. Preserve callback order. |
| C7 | Medium | 1082 | Return false from onBeforeClick. The input stays checked while getSelects() is empty. Verify checkbox and radio rollback, prior selection, ARIA, icons and callback suppression. |
| C8 | Medium | 766, 982–989 | With filterAcceptOnEnter and a single option labeled Alpha whose value is 'a b', filter to Alpha and press Enter. Encoded input value fails lookup. Resolve the original row by key and check spaces, Unicode, percent signs and numeric values. |
| C9 | Medium | 926, 1157, 1231 | A single bubbling keydown with key and code both Escape invokes onClose twice. Cover nested and external containers, keepOpen, close veto and focus restoration. |
| C10 | Medium | 1887, 1996 | Filter abc/def to abc, replace with both options. Search still reads abc while both rows show. Repeating the same search is skipped. Decide whether to reapply or clear consistently with existing documented behavior. |
| C11 | Medium | 1300, 1340 | Synchronous lazy rejection inserts an error that openDrop immediately replaces with Loading. Cover sync/async resolve, reject, retry and completion ordering. |
| C12 | Medium | 335, models/interfaces.ts:18 | CollectionData permits [true, false]. setDataKeys attempts to set visible on a primitive and initialization fails. Normalize boolean primitives alongside numbers and strings, preserving false. |
| C13 | Low | 2136–2174 | Unary numeric conversion of CSS strings such as 12rem yields NaN in automatic width comparison. Verify in a browser with percentages, rem, px and explicit dropWidth before changing sizing rules. |

## Performance, reuse and simplification

1. **Virtual selection (high).** At :1711 one check on 10,000 options called initListItem 10,000 times and getSelects three times, on both revisions. Row caching still visits every row. Profile ordinary lists first. Consider incremental updates with a safe full rebuild for changed data, styles, sanitization and filtering. Test focus and offscreen state.
2. **Selection scans (high).** At :1591–1653 update can collect selections four times, with two more calls in handleOnChange at :1225. Skip unused text collection for displayValues where safe. Consider collecting callback labels and values together. Keep fresh reads across formatter and sanitizer callbacks that can mutate selection. Preserve grouped label formatting, native synchronization, public overrides and event order. Avoid a persistent selection cache.
3. **Cache hit allocations (medium–high).** At :651 ordinary rows allocate a 12-value comparison array even on hits. Compare a typed entry or properties directly only if allocation profiling supports the change.
4. **Filtering (medium–high).** At :1992–2051 filtering traverses options, constructs descriptions, rebuilds DOM, rebinds listeners and synchronizes again. Address C6 first. Then measure redundant passes and preserve custom parser/filter order.
5. **Smaller candidates.** At :1653 avoid copying native options where safe. At :1779 reduce filter/map intermediates for grouped selections. At :1036 and :1074 profile linear key lookup. At :1127 and :1530 avoid copying NodeLists to find one key. At :982 stop at the first eligible result. At :1245 resolve the scroll target once. At :2178 measure scrollbar DOM work before caching across style or viewport changes. In utils/utils.ts:2 review quadratic key matching while preserving enumerable-own-key semantics. In services/binding-event.service.ts:72 consider constructing a Set directly from iterable NodeLists if supported.
6. **Lifecycle DRY candidate (review later).** The virtual-scroll destroy/reset pair appears in `destroy()`, `setData()` and the non-virtual path of `initListItems()`. `init()` and `setData()` also repeat `initData(); initSelected(true);`. Consider focused helpers if they improve clarity. The surrounding blocks are not duplicates: `destroy()` restores the native select and removes component DOM, while `setData()` keeps the component mounted and replaces its data and list.

The class is about 2,230 lines. The audited diff added 241 lines and removed 232 in MultipleSelectInstance.ts. Favor pure extractions and preserve exported/protected methods. Candidate boundaries include data normalization, selection aggregation, row rendering, navigation, geometry and lazy request ownership. Split events() at :881 by choice, search, selection, navigation and scroll responsibilities. At :1665 share selected/unselected rendering and verify repair of externally modified icons and ARIA on already-selected rows.

Directional estimates only: summary formatting 10–20 lines, height calculation 5–10, position calculation 10–20, row construction 15–30, event-name normalization 5–10, demo navigation links 10–20, demo cleanup 30–60 and shared test fixtures 60–120. Prefer clarity over a line quota. Avoid a full class rewrite, blanket event delegation or virtual scroll replacement without measurements.

## Tests and CI

- Strengthen canceled click, bubbling Escape and native restoration tests as described above. The current focus/blur test asserts duplicate calls. Review the intended callback contract before changing that behavior.
- The 150,000-row rendering test repeats one object. Add distinct boundary rows to verify order and identity while keeping memory reasonable.
- Consolidate scrollIntoView mocks, restore descriptors, and share teardown. Prefer public behavior or typed test subclasses over casts. Organize component-coverage.spec.ts by behavior.
- packages/multiple-select-vanilla/tsconfig.json excludes specs for production. Vitest runs them without type checking. Earlier checks used a temporary /tmp/ms-unit-typecheck.json that may not exist in another session. Add a repository test tsconfig, pnpm command and CI check. Keep specs under src/__tests__ and out of published files.

## Recommended PR order

| Batch | Proposed title | Scope | Risk |
| --- | --- | --- | --- |
| 1 | fix: preserve selection and filter state when replacing data | R2, C2, C3, C10. Include C12 if cohesive with normalization. | Medium |
| 2 | fix: ignore stale lazy loading responses after teardown | C1, C11 | Medium |
| 3 | fix: restore native select styles and position on destroy | C4 | Low |
| 4 | fix: synchronize canceled selections and keyboard interactions | C7, C8, C9 | Medium |
| 5 | fix: synchronize filtered virtual rows and keyboard highlights | C5, C6 | Medium |
| 6 | perf: improve decoded label cache reuse for large datasets | R1, allocation comparison | Medium |
| 7 | perf: reduce redundant selection scans and allocations | Selection scans and grouped retrieval | Medium |
| 8 | perf: reduce virtual row reconstruction and cache allocations | Profile first, retain only measured wins | High |
| 9 | refactor: simplify rendering, event binding and layout helpers | Focused DRY work. Verify C13 separately before mixing behavior changes. | Medium |
| 10 | test: strengthen regression coverage and type-check unit tests | Shared fixtures, test organization and CI | Low |

Prioritize batches 1–6. Reassess optional performance work after profiling. Include regression tests alongside fixes. Group remaining test-only work. Keep unrelated demo cleanup separate if it would broaden a library PR.

Follow current AGENTS.md for validation. Run pnpm test:unit:coverage, Biome checks, library and spec type checks, and relevant browser specs for behavior changes. Build the library before browser tests that load dist. Report any skipped checks. Preserve unrelated changes and check git status before and after. Use .github/pull_request_template.md including truthful AI assistance disclosure.
