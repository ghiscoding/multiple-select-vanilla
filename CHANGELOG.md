# Change Log
## Visit the [Multiple-Select-Vanilla](https://github.com/ghiscoding/multiple-select-vanilla) GitHub project or take a look at the [Live Demo](https://ghiscoding.github.io/multiple-select-vanilla)

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [5.2.7](https://github.com/ghiscoding/multiple-select-vanilla/compare/v5.2.6...v5.2.7) (2026-12-18)

### Bug Fixes

* build rows for very large option groups ([#584](https://github.com/ghiscoding/multiple-select-vanilla/issues/584)) ([ac8dff6](https://github.com/ghiscoding/multiple-select-vanilla/commit/ac8dff6639b0140c495ef3461941bce0235bf3aa)) - by @ghiscoding
* clean up demo control listeners on navigation ([#575](https://github.com/ghiscoding/multiple-select-vanilla/issues/575)) ([287cf79](https://github.com/ghiscoding/multiple-select-vanilla/commit/287cf79c5913a2626a9997beb32b683b8d7dd33f)) - by @ghiscoding
* compare automatic dropdown widths in rendered pixels ([#595](https://github.com/ghiscoding/multiple-select-vanilla/issues/595)) ([b3fa08f](https://github.com/ghiscoding/multiple-select-vanilla/commit/b3fa08f6096911eacd030b52830e76f9abec81ec)) - by @ghiscoding
* exclude ineligible groups from Select All state ([#611](https://github.com/ghiscoding/multiple-select-vanilla/issues/611)) ([a3d855f](https://github.com/ghiscoding/multiple-select-vanilla/commit/a3d855f3e71a07fdcc1999bcb6fdb1395397a895)) - by @ghiscoding
* handle large selected groups in getSelects ([#569](https://github.com/ghiscoding/multiple-select-vanilla/issues/569)) ([04c403b](https://github.com/ghiscoding/multiple-select-vanilla/commit/04c403bcfd9030042ec5e632970f363f7d1f5ee4)) - by @ghiscoding
* handle optgroup whitespace and sync Select All on setData ([#563](https://github.com/ghiscoding/multiple-select-vanilla/issues/563)) ([397d723](https://github.com/ghiscoding/multiple-select-vanilla/commit/397d723dbe08a13545ff1cfaaa3e5b9894307f36)) - by @ghiscoding
* ignore stale lazy loading responses after teardown ([#586](https://github.com/ghiscoding/multiple-select-vanilla/issues/586)) ([0e0292a](https://github.com/ghiscoding/multiple-select-vanilla/commit/0e0292a77af8b6e40891b6729e931357506f0b14)) - by @ghiscoding
* normalize rendered selection state ([#607](https://github.com/ghiscoding/multiple-select-vanilla/issues/607)) ([cc559b5](https://github.com/ghiscoding/multiple-select-vanilla/commit/cc559b5164ad0c4a2fcd899b3aeef48dfc2252b5)) - by @ghiscoding
* preserve CSS units when setting select widths ([#565](https://github.com/ghiscoding/multiple-select-vanilla/issues/565)) ([a316352](https://github.com/ghiscoding/multiple-select-vanilla/commit/a316352fd38761e32eda8aa0be7e0ad6c8e44f72)) - by @ghiscoding
* preserve selection and filter state when replacing data ([#585](https://github.com/ghiscoding/multiple-select-vanilla/issues/585)) ([0fb109f](https://github.com/ghiscoding/multiple-select-vanilla/commit/0fb109f7ad80284e6bf263c2626e949d80891511)) - by @ghiscoding
* release detached search clear icon listeners ([#601](https://github.com/ghiscoding/multiple-select-vanilla/issues/601)) ([9d5377d](https://github.com/ghiscoding/multiple-select-vanilla/commit/9d5377dc23ef67c936d46e0e3b74746bf1c391ec)) - by @ghiscoding
* repair externally modified selection state ([#603](https://github.com/ghiscoding/multiple-select-vanilla/issues/603)) ([513def0](https://github.com/ghiscoding/multiple-select-vanilla/commit/513def07bd88549050b6e4a18263a447dc7134c6)) - by @ghiscoding
* restore controls after refreshing lazy data ([#610](https://github.com/ghiscoding/multiple-select-vanilla/issues/610)) ([235f0dc](https://github.com/ghiscoding/multiple-select-vanilla/commit/235f0dcb7d54c10fe9e507aec12168726d4cef3a)) - by @ghiscoding
* restore keyboard navigation after replacing dropdown data ([#600](https://github.com/ghiscoding/multiple-select-vanilla/issues/600)) ([e911468](https://github.com/ghiscoding/multiple-select-vanilla/commit/e9114688d350dbaf40e3b97e89412761f4fb41f3)) - by @ghiscoding
* restore native select styles and position on destroy ([#587](https://github.com/ghiscoding/multiple-select-vanilla/issues/587)) ([73dd701](https://github.com/ghiscoding/multiple-select-vanilla/commit/73dd7014510e34d51fba98e3dea8513aad1faa16)) - by @ghiscoding
* synchronize canceled selections and keyboard interactions ([#588](https://github.com/ghiscoding/multiple-select-vanilla/issues/588)) ([cae98b9](https://github.com/ghiscoding/multiple-select-vanilla/commit/cae98b955fae9b7b1a45b7f19e7e91a8cf881b35)) - by @ghiscoding
* synchronize filtered virtual rows and keyboard highlights ([#589](https://github.com/ghiscoding/multiple-select-vanilla/issues/589)) ([0b7e293](https://github.com/ghiscoding/multiple-select-vanilla/commit/0b7e2934913d8b85d3c914a1f2d457a1f63e0323)) - by @ghiscoding

### Performance Improvements

* avoid allocations when unbinding one element ([#583](https://github.com/ghiscoding/multiple-select-vanilla/issues/583)) ([49c629d](https://github.com/ghiscoding/multiple-select-vanilla/commit/49c629d15bbe7a6bfec35411b527c0b1c957d7cb)) - by @ghiscoding
* avoid caching changing selection summaries ([#576](https://github.com/ghiscoding/multiple-select-vanilla/issues/576)) ([ddb0485](https://github.com/ghiscoding/multiple-select-vanilla/commit/ddb04856c51d90c77a3d7cbbdd41e8cbf10ec1ea)) - by @ghiscoding
* avoid redundant rendering when replacing filtered data ([#602](https://github.com/ghiscoding/multiple-select-vanilla/issues/602)) ([2ebb936](https://github.com/ghiscoding/multiple-select-vanilla/commit/2ebb936fb0573930ed0f4caadb57ce1870bdfe38)) - by @ghiscoding
* avoid temporary DOM elements in text selection ([#568](https://github.com/ghiscoding/multiple-select-vanilla/issues/568)) ([7cd6bdc](https://github.com/ghiscoding/multiple-select-vanilla/commit/7cd6bdca39b0f6824cd72e680162d58d7f08cec2)) - by @ghiscoding
* bound the decoded label cache ([#581](https://github.com/ghiscoding/multiple-select-vanilla/issues/581)) ([2ec51e6](https://github.com/ghiscoding/multiple-select-vanilla/commit/2ec51e6059358c0b90ef5b31d73720706ebefc5b)) - by @ghiscoding
* improve decoded label cache reuse for large datasets ([#590](https://github.com/ghiscoding/multiple-select-vanilla/issues/590)) ([a6b6ccd](https://github.com/ghiscoding/multiple-select-vanilla/commit/a6b6ccda448f562fa65a819b53e90c166e3941ad)) - by @ghiscoding
* limit virtual scroll scans to available rows ([#582](https://github.com/ghiscoding/multiple-select-vanilla/issues/582)) ([c0d0db2](https://github.com/ghiscoding/multiple-select-vanilla/commit/c0d0db244f7c15c5efa5f6c35905bcf14e6dace2)) - by @ghiscoding
* reduce DOM reads when sizing dropdowns ([#573](https://github.com/ghiscoding/multiple-select-vanilla/issues/573)) ([2e963b7](https://github.com/ghiscoding/multiple-select-vanilla/commit/2e963b73663603752de21ea28b2f073b535d0853)) - by @ghiscoding
* reduce redundant selection attribute updates ([#577](https://github.com/ghiscoding/multiple-select-vanilla/issues/577)) ([04981b0](https://github.com/ghiscoding/multiple-select-vanilla/commit/04981b090ab5cc71f9abc50b05534bb33c9d464a)) - by @ghiscoding
* reduce redundant selection scans and allocations ([#591](https://github.com/ghiscoding/multiple-select-vanilla/issues/591)) ([04c7beb](https://github.com/ghiscoding/multiple-select-vanilla/commit/04c7beb4cbf2878bc76a5dc361f99d393669d1c9)) - by @ghiscoding
* reduce redundant selection scans during updates ([#604](https://github.com/ghiscoding/multiple-select-vanilla/issues/604)) ([f69605a](https://github.com/ghiscoding/multiple-select-vanilla/commit/f69605ac0ca77f05770b70be87201c8de4c3d672)) - by @ghiscoding
* reduce virtual row reconstruction and cache allocations ([#592](https://github.com/ghiscoding/multiple-select-vanilla/issues/592)) ([d3bd275](https://github.com/ghiscoding/multiple-select-vanilla/commit/d3bd275e95518aa8d47b2f6e5cc300186232ce11)) - by @ghiscoding
* retain dropdown listeners when rebuilding option rows ([#571](https://github.com/ghiscoding/multiple-select-vanilla/issues/571)) ([be3fb80](https://github.com/ghiscoding/multiple-select-vanilla/commit/be3fb80701f3b360f25e71091139e9d6d28ffaa3)) - by @ghiscoding
* reuse normalized labels across filter searches ([#570](https://github.com/ghiscoding/multiple-select-vanilla/issues/570)) ([77e8cdf](https://github.com/ghiscoding/multiple-select-vanilla/commit/77e8cdf9aa12d4012260ba0261c509824e9f75ed)) - by @ghiscoding
* reuse option lookups during keyboard navigation ([#572](https://github.com/ghiscoding/multiple-select-vanilla/issues/572)) ([56d7706](https://github.com/ghiscoding/multiple-select-vanilla/commit/56d7706840775c2e6d7ecc5eae789d9f267bc14b)) - by @ghiscoding
* simplify virtual row caching ([#598](https://github.com/ghiscoding/multiple-select-vanilla/issues/598)) ([d9d549d](https://github.com/ghiscoding/multiple-select-vanilla/commit/d9d549dfd78362c166506434a24f52d6b5672fad)) - by @ghiscoding
* skip textarea decoding for plain option labels ([#562](https://github.com/ghiscoding/multiple-select-vanilla/issues/562)) ([7832ebd](https://github.com/ghiscoding/multiple-select-vanilla/commit/7832ebda0cc9396a497a0c60762f24611c4adaa3)) - by @ghiscoding
* streamline keyboard navigation lookups ([#605](https://github.com/ghiscoding/multiple-select-vanilla/issues/605)) ([4078b16](https://github.com/ghiscoding/multiple-select-vanilla/commit/4078b16faff82fc7445bc15982cee85b302f49ff)) - by @ghiscoding

## [5.2.6](https://github.com/ghiscoding/multiple-select-vanilla/compare/v5.2.5...v5.2.6) (2026-11-10)

### Bug Fixes

* block option interaction when an open select is disabled ([#552](https://github.com/ghiscoding/multiple-select-vanilla/issues/552)) ([5089939](https://github.com/ghiscoding/multiple-select-vanilla/commit/5089939c50e8f7e2735c42fd4d877203f5ee23ea)) - by @Xapollon430

## [5.2.5](https://github.com/ghiscoding/multiple-select-vanilla/compare/v5.2.4...v5.2.5) (2026-10-28)

### Bug Fixes

* **styles:** set OK button border shorthand ([f4d0009](https://github.com/ghiscoding/multiple-select-vanilla/commit/f4d00098589bf9ae2f00b6fda09cdfa9b4561029)) - by @ghiscoding

## [5.2.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v5.2.3...v5.2.4) (2026-10-24)

### Bug Fixes

* **deps:** update all non-major dependencies ([#543](https://github.com/ghiscoding/multiple-select-vanilla/issues/543)) ([61fc4ad](https://github.com/ghiscoding/multiple-select-vanilla/commit/61fc4ad46b72f58bcce7f2e122a22c1b121f1560)) - by @renovate-bot
* resolve CSS descending specificity returned by Biome ([#548](https://github.com/ghiscoding/multiple-select-vanilla/issues/548)) ([0d9d026](https://github.com/ghiscoding/multiple-select-vanilla/commit/0d9d026452731d3b17752ec043e781a55659acd4)) - by @ghiscoding

## [5.2.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v5.2.2...v5.2.3) (2026-10-06)

### Bug Fixes

* **deps:** update all non-major dependencies ([#530](https://github.com/ghiscoding/multiple-select-vanilla/issues/530)) ([3bbae87](https://github.com/ghiscoding/multiple-select-vanilla/commit/3bbae87941612965060859718f07ab591ca12463)) - by @renovate-bot
* limit Select all to filtered options ([#537](https://github.com/ghiscoding/multiple-select-vanilla/issues/537)) ([dce4675](https://github.com/ghiscoding/multiple-select-vanilla/commit/dce46751a1b1e85b341b5043d7a7442041cb5717)) - by @ghiscoding

### Performance Improvements

* optimize library selection, filtering, and virtual scrolling ([#535](https://github.com/ghiscoding/multiple-select-vanilla/issues/535)) ([8d7cf44](https://github.com/ghiscoding/multiple-select-vanilla/commit/8d7cf448f755c3a8299db22f61203a2963b8f406)) - by @ghiscoding

## [5.2.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v5.2.1...v5.2.2) (2026-08-22)

### Bug Fixes

* **deps:** update all non-major dependencies ([#509](https://github.com/ghiscoding/multiple-select-vanilla/issues/509)) ([062699a](https://github.com/ghiscoding/multiple-select-vanilla/commit/062699ae8936c937e8084e7283f640945cc951fc)) - by @renovate-bot
* **deps:** update all non-major dependencies ([#518](https://github.com/ghiscoding/multiple-select-vanilla/issues/518)) ([97919b8](https://github.com/ghiscoding/multiple-select-vanilla/commit/97919b83e4ce3e7ffe68f81974a81d28fe27dc53)) - by @renovate-bot
* **security:** prevent prototype pollution in DOM helpers ([#523](https://github.com/ghiscoding/multiple-select-vanilla/issues/523)) ([6018296](https://github.com/ghiscoding/multiple-select-vanilla/commit/601829655038d93a6c43832d527adfbe1c23e6ae)) - by @ghiscoding

### Performance Improvements

* reduce ESM bundle and package size ([#524](https://github.com/ghiscoding/multiple-select-vanilla/issues/524)) ([922b9e5](https://github.com/ghiscoding/multiple-select-vanilla/commit/922b9e5c77b911236c247b3fcdf09d9fc0c935b4)) - by @ghiscoding

## [5.2.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v5.2.0...v5.2.1) (2026-06-16)

### Bug Fixes

* **deps:** update all dependencies ([#498](https://github.com/ghiscoding/multiple-select-vanilla/issues/498)) ([25cba41](https://github.com/ghiscoding/multiple-select-vanilla/commit/25cba41aaeb5695bfe450f152f900307f6a343cb)) - by @ghiscoding

## [5.2.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v5.1.0...v5.2.0) (2026-05-14)

### Features

* use new Sanitizer API & ditch stripScripts() ([#496](https://github.com/ghiscoding/multiple-select-vanilla/issues/496)) ([fa8406f](https://github.com/ghiscoding/multiple-select-vanilla/commit/fa8406f6e15408815c5d857595372c6c3168a86b)) - by @ghiscoding

### Bug Fixes

* **deps:** update all dependencies ([#497](https://github.com/ghiscoding/multiple-select-vanilla/issues/497)) ([43c4216](https://github.com/ghiscoding/multiple-select-vanilla/commit/43c42165152484b2eaed3998c1aec3b6ea930e4b)) - by @ghiscoding
* **deps:** update all non-major dependencies ([#487](https://github.com/ghiscoding/multiple-select-vanilla/issues/487)) ([bf2d4cf](https://github.com/ghiscoding/multiple-select-vanilla/commit/bf2d4cfed90db95e4cfbf87adb1b94ef76b1b456)) - by @renovate-bot
* **deps:** update all non-major dependencies ([#491](https://github.com/ghiscoding/multiple-select-vanilla/issues/491)) ([a7b83ac](https://github.com/ghiscoding/multiple-select-vanilla/commit/a7b83ac175a292925cbd0eabea66aa0de4601b48)) - by @renovate-bot

## [5.1.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v5.0.0...v5.1.0) (2026-02-19)

### Features

* add tabIndex option to button.ms-choice ([#467](https://github.com/ghiscoding/multiple-select-vanilla/issues/467)) ([79a98d5](https://github.com/ghiscoding/multiple-select-vanilla/commit/79a98d5750ed5c5a901d7aa9b80560947a4d57ed)) - by @ghiscoding

## [5.0.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.4.1...v5.0.0) (2026-02-04)

> [!NOTE]
> Please visit the [v5.0.0](https://github.com/ghiscoding/multiple-select-vanilla/releases/tag/v5.0.0) release for more details about the migration.

### ⚠ BREAKING CHANGES

* change Lazy Data arguments signature with `(resolve, reject)` (#463)
* drop standalone legacy browser <script> & `window` object usage (#461)
* partial option group should show the minus icon (#462)

### Features

* add new `setData()` function ([#464](https://github.com/ghiscoding/multiple-select-vanilla/issues/464)) ([2ccc7fc](https://github.com/ghiscoding/multiple-select-vanilla/commit/2ccc7fc8b85b970cf2716aa5be94ff2b37dcfcef)) - by @ghiscoding
* change Lazy Data arguments signature with `(resolve, reject)` ([#463](https://github.com/ghiscoding/multiple-select-vanilla/issues/463)) ([00c7f71](https://github.com/ghiscoding/multiple-select-vanilla/commit/00c7f71e12402bf30d1709e66ed054cc25d366e3)) - by @ghiscoding
* drop standalone legacy browser <script> & `window` object usage ([#461](https://github.com/ghiscoding/multiple-select-vanilla/issues/461)) ([4f3dd37](https://github.com/ghiscoding/multiple-select-vanilla/commit/4f3dd374353fb03b1301561fe7c2697ef7e4d752)) - by @ghiscoding

### Bug Fixes

* add missing padding around "no results" after filtering data ([82afd7b](https://github.com/ghiscoding/multiple-select-vanilla/commit/82afd7b4fcd454a072438139181262e7eb6380c8)) - by @ghiscoding
* **deps:** update all non-major dependencies ([#450](https://github.com/ghiscoding/multiple-select-vanilla/issues/450)) ([1da4608](https://github.com/ghiscoding/multiple-select-vanilla/commit/1da460837f4c10e49cf8df725cb5f83c523ee9f6)) - by @renovate-bot
* export correct name for Korean locale ([106dc0a](https://github.com/ghiscoding/multiple-select-vanilla/commit/106dc0a85670b9b1664a0d659eff9acfbdd98e8e)) - by @ghiscoding
* partial option group should show the minus icon ([#462](https://github.com/ghiscoding/multiple-select-vanilla/issues/462)) ([7b7b2f0](https://github.com/ghiscoding/multiple-select-vanilla/commit/7b7b2f0b4aa9e5e4cc56e34d8edd4244cbf4660a)) - by @ghiscoding

## [4.4.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.4.0...v4.4.1) (2025-12-20)

### Bug Fixes

* validate `row` object exists before running conditions, fix [#447](https://github.com/ghiscoding/multiple-select-vanilla/issues/447) ([#448](https://github.com/ghiscoding/multiple-select-vanilla/issues/448)) ([a099d85](https://github.com/ghiscoding/multiple-select-vanilla/commit/a099d85ca3f446d4b0058c7865a28ea34bce7458)) - by @ghiscoding

## [4.4.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.11...v4.4.0) (2025-11-14)

### Features

* add `onBeforeClose` event with option to cancel closing ([#443](https://github.com/ghiscoding/multiple-select-vanilla/issues/443)) ([475edf5](https://github.com/ghiscoding/multiple-select-vanilla/commit/475edf5aa508ca9c38bf46214fe1a7f7ec8691b5)) - by @ghiscoding
* add Korean locale (ko-KR) ([#441](https://github.com/ghiscoding/multiple-select-vanilla/issues/441)) ([25091b4](https://github.com/ghiscoding/multiple-select-vanilla/commit/25091b41dc4220bcc74f11ad19453be391d8216f)) - by @ghiscoding

### Bug Fixes

* close() and onClose() functions should only be called w/open drop ([#442](https://github.com/ghiscoding/multiple-select-vanilla/issues/442)) ([4421718](https://github.com/ghiscoding/multiple-select-vanilla/commit/4421718d6b9bebd5ce8212d27931ebfae136c0b9)) - by @ghiscoding

## [4.3.11](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.10...v4.3.11) (2025-11-07)

### Bug Fixes

* consider `virtualScroll` option to really disable Virtual Scroll ([#438](https://github.com/ghiscoding/multiple-select-vanilla/issues/438)) ([864b87e](https://github.com/ghiscoding/multiple-select-vanilla/commit/864b87e1d66f2aae420c6ffbd34e1d680f3f09d3)) - by @egor-khanko
* **deps:** update all non-major dependencies ([#431](https://github.com/ghiscoding/multiple-select-vanilla/issues/431)) ([f29a127](https://github.com/ghiscoding/multiple-select-vanilla/commit/f29a12718e47deeeec025f24818cd6251206e45b)) - by @renovate-bot

## [4.3.10](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.9...v4.3.10) (2025-09-27)

### Bug Fixes

* publish with OIDC ([195c4b6](https://github.com/ghiscoding/multiple-select-vanilla/commit/195c4b6411accfef434bc90adc36867f8ccd5f74)) - by @ghiscoding

## [4.3.9](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.8...v4.3.9) (2025-09-12)

### Bug Fixes

* make .icon-checkbox-container's border-radius variable ([#423](https://github.com/ghiscoding/multiple-select-vanilla/issues/423)) ([27bcce0](https://github.com/ghiscoding/multiple-select-vanilla/commit/27bcce03084e2be7789923b696e9153ec8cdea18)) - by @meowsus

## [4.3.8](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.7...v4.3.8) (2025-08-13)

### Bug Fixes

* assigning text to `textContent` should be html decoded, fixes [#417](https://github.com/ghiscoding/multiple-select-vanilla/issues/417) ([#418](https://github.com/ghiscoding/multiple-select-vanilla/issues/418)) ([6ed8ced](https://github.com/ghiscoding/multiple-select-vanilla/commit/6ed8ceda3d1b15ad13dbd12164ed920144a46341)) - by @ghiscoding

## [4.3.7](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.6...v4.3.7) (2025-07-31)

### Performance Improvements

* use much simpler lazy loading icon ([#414](https://github.com/ghiscoding/multiple-select-vanilla/issues/414)) ([bec091e](https://github.com/ghiscoding/multiple-select-vanilla/commit/bec091e98bfe66de05bae0c32e71e36d3e6dbcae)) - by @ghiscoding

## [4.3.6](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.5...v4.3.6) (2025-07-25)

### Performance Improvements

* use `.some()` instead of `.filter()` for testing filter length ([#411](https://github.com/ghiscoding/multiple-select-vanilla/issues/411)) ([d24b011](https://github.com/ghiscoding/multiple-select-vanilla/commit/d24b0112a916dce8dc4f3303f10e622fa04916a4)) - by @ghiscoding

## [4.3.5](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.4...v4.3.5) (2025-07-17)

### Bug Fixes

* fully reimplement code to calculate widest drop text width ([#407](https://github.com/ghiscoding/multiple-select-vanilla/issues/407)) ([566242e](https://github.com/ghiscoding/multiple-select-vanilla/commit/566242e2a62d394940461bff2f14c5d0d4de1665)) - by @ghiscoding
* properly adjust drop position only after rendering ([#408](https://github.com/ghiscoding/multiple-select-vanilla/issues/408)) ([a8dbc41](https://github.com/ghiscoding/multiple-select-vanilla/commit/a8dbc417f6f31b1e1f9f08deab7f362c55f4cd8e)) - by @ghiscoding

## [4.3.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.3...v4.3.4) (2025-07-12)

### Bug Fixes

* add back source map since its required to debug in browser ([fa405af](https://github.com/ghiscoding/multiple-select-vanilla/commit/fa405af785708171388a59308be1355b00a2525f)) - by @ghiscoding
* any min/max width options should be applied to drop CSS style ([#402](https://github.com/ghiscoding/multiple-select-vanilla/issues/402)) ([7743bc3](https://github.com/ghiscoding/multiple-select-vanilla/commit/7743bc35d3ccfe522093e99a08ac510bbb5f70e0)) - by @ghiscoding

## [4.3.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.2...v4.3.3) (2025-07-05)

### Bug Fixes

* **deps:** update all non-major dependencies ([#392](https://github.com/ghiscoding/multiple-select-vanilla/issues/392)) ([2cd8e74](https://github.com/ghiscoding/multiple-select-vanilla/commit/2cd8e7405c0e027aac1f9470da1480cf0edef83c)) - by @renovate-bot
* remove select options padding to make it more clickable, fixes [#391](https://github.com/ghiscoding/multiple-select-vanilla/issues/391) ([#397](https://github.com/ghiscoding/multiple-select-vanilla/issues/397)) ([5edb14e](https://github.com/ghiscoding/multiple-select-vanilla/commit/5edb14e947bf4f93bbcafe9eb52963ab9105081b)) - by @ghiscoding
* use only TS declaration maps ([#398](https://github.com/ghiscoding/multiple-select-vanilla/issues/398)) ([ddb59f4](https://github.com/ghiscoding/multiple-select-vanilla/commit/ddb59f4fa8a2b254deeef2d49dbda7c0026ec336)) - by @ghiscoding

## [4.3.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.1...v4.3.2) (2025-06-19)

### Bug Fixes

* `event.composePath()` throws in Salesforce environment ([#390](https://github.com/ghiscoding/multiple-select-vanilla/issues/390)) ([fbbc405](https://github.com/ghiscoding/multiple-select-vanilla/commit/fbbc4057df13f9bd5fa02d6490bd729a939c403b)) - by @ghiscoding

## [4.3.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.3.0...v4.3.1) (2025-06-14)

### Bug Fixes

* when `closeOnTab` w/OK button, it should take 2 Tabs to close ([#388](https://github.com/ghiscoding/multiple-select-vanilla/issues/388)) ([9742825](https://github.com/ghiscoding/multiple-select-vanilla/commit/97428259c3098253a2cf47dbd8b2c4b7e3259975)) - by @ghiscoding

## [4.3.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.2.2...v4.3.0) (2025-06-14)

### Features

* add new `closeOnTab` option ([#387](https://github.com/ghiscoding/multiple-select-vanilla/issues/387)) ([4a5f7e4](https://github.com/ghiscoding/multiple-select-vanilla/commit/4a5f7e46f5a4f4ff746127d5c3ea9d34bf186f12)) - by @ghiscoding

## [4.2.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.2.1...v4.2.2) (2025-06-14)

### Bug Fixes

* add missing blur event and option types ([#386](https://github.com/ghiscoding/multiple-select-vanilla/issues/386)) ([3a489ed](https://github.com/ghiscoding/multiple-select-vanilla/commit/3a489edf6121c7d75293965554745097b0a0d9b9)) - by @ghiscoding

## [4.2.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.2.0...v4.2.1) (2025-06-14)

### Bug Fixes

* should call `onBlur` anytime Tab key is pressed ([#380](https://github.com/ghiscoding/multiple-select-vanilla/issues/380)) ([a4ca1ec](https://github.com/ghiscoding/multiple-select-vanilla/commit/a4ca1ec989d0b682df07dd4039d5b153894b7a0d)) - by @ghiscoding

## [4.2.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.1.4...v4.2.0) (2025-05-31)

### Features

* add `onChange` event whenever a selection changes, fix [#372](https://github.com/ghiscoding/multiple-select-vanilla/issues/372) ([#374](https://github.com/ghiscoding/multiple-select-vanilla/issues/374)) ([d2b94ed](https://github.com/ghiscoding/multiple-select-vanilla/commit/d2b94ed17f191c6befd2d38ffecfb934b1bc3adb)) - by @ghiscoding

### Bug Fixes

* normalize event data & remove null group items ([#376](https://github.com/ghiscoding/multiple-select-vanilla/issues/376)) ([0771895](https://github.com/ghiscoding/multiple-select-vanilla/commit/0771895a0de1898d10c9371b25bf39919e5586fa)) - by @ghiscoding

## [4.1.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.1.3...v4.1.4) (2025-05-09)

### Bug Fixes

* simplify more code and avoid reusing code (DRY) ([#368](https://github.com/ghiscoding/multiple-select-vanilla/issues/368)) ([4d3ea4e](https://github.com/ghiscoding/multiple-select-vanilla/commit/4d3ea4e9e8b979305230f11289bd1e4e588fa702)) - by @ghiscoding

## [4.1.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.1.2...v4.1.3) (2025-05-09)

### Bug Fixes

* simplify code and avoid reusing code (DRY) ([#367](https://github.com/ghiscoding/multiple-select-vanilla/issues/367)) ([47576b8](https://github.com/ghiscoding/multiple-select-vanilla/commit/47576b8ade242ab9ea4ed638de708cbbd3fd3a69)) - by @ghiscoding

## [4.1.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.1.1...v4.1.2) (2025-05-05)

### Bug Fixes

* remove unused functions ([1e2acb6](https://github.com/ghiscoding/multiple-select-vanilla/commit/1e2acb6df5be29e2a50cf8764284ac3eb99ab5ae)) - by @ghiscoding
* replace `deepCopy` with a simpler function ([#365](https://github.com/ghiscoding/multiple-select-vanilla/issues/365)) ([483762b](https://github.com/ghiscoding/multiple-select-vanilla/commit/483762bd60703042e79328a88b86787cfb3e4e48)) - by @ghiscoding

## [4.1.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.1.0...v4.1.1) (2025-05-03)

### Bug Fixes

* couple of issues related to lazy loading ([#363](https://github.com/ghiscoding/multiple-select-vanilla/issues/363)) ([3948b21](https://github.com/ghiscoding/multiple-select-vanilla/commit/3948b21d6ccede9228c04bd4f90bb2ecbffff485)) - by @ghiscoding
* make sure select drop list isn't null when adjusting drop width ([#364](https://github.com/ghiscoding/multiple-select-vanilla/issues/364)) ([aad8f64](https://github.com/ghiscoding/multiple-select-vanilla/commit/aad8f646f3f8c5b015956e9244995824486a1a96)) - by @ghiscoding

## [4.1.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v4.0.0...v4.1.0) (2025-05-01)

### Features

* add `lazyData` to lazy load only after clicking/opening select ([#361](https://github.com/ghiscoding/multiple-select-vanilla/issues/361)) ([f42ae19](https://github.com/ghiscoding/multiple-select-vanilla/commit/f42ae193618f0575d205f7ffecd7c11bdbe962ca)) - by @ghiscoding
* add new `preFilter` callback option ([#356](https://github.com/ghiscoding/multiple-select-vanilla/issues/356)) ([926c82c](https://github.com/ghiscoding/multiple-select-vanilla/commit/926c82c8c9cd456be915e0a0e2cb4820a333560b)) - by @ghiscoding
* add new `preSort` callback option, fixes [#355](https://github.com/ghiscoding/multiple-select-vanilla/issues/355) ([#358](https://github.com/ghiscoding/multiple-select-vanilla/issues/358)) ([0491b8d](https://github.com/ghiscoding/multiple-select-vanilla/commit/0491b8d9866433ef39ffe8d935cf04a23f6eab36)) - by @ghiscoding

### Bug Fixes

* remove open drop delay when changing data & add demo ([#351](https://github.com/ghiscoding/multiple-select-vanilla/issues/351)) ([8a1784f](https://github.com/ghiscoding/multiple-select-vanilla/commit/8a1784f5e310ec847f8776da85c5b9d781970536)) - by @ghiscoding

### Reverts

* Revert "chore: enable pnpm `shellEmulator` & remove `cross-env` (#352)" (#353) ([c706f03](https://github.com/ghiscoding/multiple-select-vanilla/commit/c706f030c1904a0fa43eb5ee9fa294952bb30d01)), closes [#352](https://github.com/ghiscoding/multiple-select-vanilla/issues/352) [#353](https://github.com/ghiscoding/multiple-select-vanilla/issues/353) - by @ghiscoding

## [4.0.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.5.0...v4.0.0) (2025-04-12)

### ⚠ BREAKING CHANGES

* build as ESM-Only, drop CJS (#348)

### Features

* build as ESM-Only, drop CJS ([#348](https://github.com/ghiscoding/multiple-select-vanilla/issues/348)) ([1cd1dd4](https://github.com/ghiscoding/multiple-select-vanilla/commit/1cd1dd439277879bdc4afcb4bacf8a4475c7fc80)) - by @ghiscoding

### Bug Fixes

* **deps:** update all non-major dependencies ([#349](https://github.com/ghiscoding/multiple-select-vanilla/issues/349)) ([781be20](https://github.com/ghiscoding/multiple-select-vanilla/commit/781be2093347b87672ceeced405c4008407ca882)) - by @renovate-bot

## [3.5.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.4.4...v3.5.0) (2025-03-12)

### Features

* add Indonesian locale ([#337](https://github.com/ghiscoding/multiple-select-vanilla/issues/337)) ([5216284](https://github.com/ghiscoding/multiple-select-vanilla/commit/5216284265ab449e64b1232f20a3a49cf0c183d6)) - by @ghiscoding

### Bug Fixes

* **deps:** update all non-major dependencies ([#319](https://github.com/ghiscoding/multiple-select-vanilla/issues/319)) ([5d69d3c](https://github.com/ghiscoding/multiple-select-vanilla/commit/5d69d3cff9f87db75cba4edd44a2980e12b0ba8d)) - by @renovate-bot
* **deps:** update all non-major dependencies ([#324](https://github.com/ghiscoding/multiple-select-vanilla/issues/324)) ([bb38fe7](https://github.com/ghiscoding/multiple-select-vanilla/commit/bb38fe789d80f929c0952c1f0d377ed9451113ac)) - by @renovate-bot

## [3.4.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.4.2...v3.4.4) (2024-10-26)

#### Bug Fixes
- remove ms-choice control border hover color ([ac26901f](https://github.com/ghiscoding/multiple-select-vanilla/commit/ac26901f2efa5f1ca6ba320b6792a861b7e29b6d))

## [3.4.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.4.2...v3.4.3) (2024-10-26)

**Note:** Version bump only for package multiple-select-vanilla-root

## [3.4.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.4.1...v3.4.2) (2024-10-25)

### Bug Fixes

* add missing div selector in previous CSS class name typo ([#310](https://github.com/ghiscoding/multiple-select-vanilla/issues/310)) ([1459f35](https://github.com/ghiscoding/multiple-select-vanilla/commit/1459f35cae0a4ed0a6e7b93ff5969cc2d002ce7d)) - by @ghiscoding

## [3.4.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.4.0...v3.4.1) (2024-10-24)

### Bug Fixes

* CSS class name typo for caret/close icon ([b0e5d4d](https://github.com/ghiscoding/multiple-select-vanilla/commit/b0e5d4ddf1decd4e7ffad8a717619505db692d45)) - by @ghiscoding

## [3.4.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.3.7...v3.4.0) (2024-10-23)

### Features

* switch to SASS `@use` and remove any `@import` to fix SASS deprecations ([#308](https://github.com/ghiscoding/multiple-select-vanilla/issues/308)) ([186d21a](https://github.com/ghiscoding/multiple-select-vanilla/commit/186d21aaec993448881f4138976b17865c10d54a)) - by @ghiscoding

## [3.3.7](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.3.6...v3.3.7) (2024-10-12)

### Bug Fixes

* remove tsup, replace with esbuild + dts with tsc ([#307](https://github.com/ghiscoding/multiple-select-vanilla/issues/307)) ([21713a7](https://github.com/ghiscoding/multiple-select-vanilla/commit/21713a70054a16044d37ef9cc27c7a831f18c3db)) - by @ghiscoding

## [3.3.6](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.3.5...v3.3.6) (2024-10-05)

### Bug Fixes

* avoid barrel files, keep only 1 entry file ([#304](https://github.com/ghiscoding/multiple-select-vanilla/issues/304)) ([64e895b](https://github.com/ghiscoding/multiple-select-vanilla/commit/64e895b1aecefa9192a80711dd421fe4a5f0797c)) - by @ghiscoding

## [3.3.5](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.3.4...v3.3.5) (2024-10-04)

### Bug Fixes

* full CJS/ESM hybrid support with tsup ([#303](https://github.com/ghiscoding/multiple-select-vanilla/issues/303)) ([002e090](https://github.com/ghiscoding/multiple-select-vanilla/commit/002e09026ce2f11d959cbb224788780221ff908b)) - by @ghiscoding

## [3.3.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.3.3...v3.3.4) (2024-09-21)

### Bug Fixes

* improve hybrid exports ([cc622b1](https://github.com/ghiscoding/multiple-select-vanilla/commit/cc622b1df5eb8cb48477a0f2e9e8b3e6fd1b9693)) - by @ghiscoding
* SASS deprecated `lighten` and `darken` methods ([#301](https://github.com/ghiscoding/multiple-select-vanilla/issues/301)) ([1938720](https://github.com/ghiscoding/multiple-select-vanilla/commit/19387205c80c3e288fc50175c4bd8c23a5aa4713)) - by @ghiscoding

## [3.3.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.3.2...v3.3.3) (2024-09-03)

### Bug Fixes

* package export not detected as ESM in Vitest ([#297](https://github.com/ghiscoding/multiple-select-vanilla/issues/297)) ([6803609](https://github.com/ghiscoding/multiple-select-vanilla/commit/6803609fa8774fe027e15685732c767f35487921)) - by @ghiscoding

## [3.3.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.3.1...v3.3.2) (2024-08-17)

### Bug Fixes

* use setTimeout/setInterval from window object with correct TS type ([#294](https://github.com/ghiscoding/multiple-select-vanilla/issues/294)) ([95ba819](https://github.com/ghiscoding/multiple-select-vanilla/commit/95ba819469e9cdf6a58db50709fef575bfd6839f)) - by @ghiscoding

## [3.3.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.3.0...v3.3.1) (2024-08-17)

### Bug Fixes

* add missing TrustedHTML type ([#292](https://github.com/ghiscoding/multiple-select-vanilla/issues/292)) ([5411b67](https://github.com/ghiscoding/multiple-select-vanilla/commit/5411b679e92e2ad6a45f185560ba0fd9d98a2cfb)) - by @ghiscoding

## [3.3.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.2.2...v3.3.0) (2024-08-06)

### Features

* Added German locale ([667ceca](https://github.com/ghiscoding/multiple-select-vanilla/commit/667cecab2e08f02efd51d9027392e463af101a27)) - by @bigbozo

## [3.2.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.2.1...v3.2.2) (2024-05-23)

### Bug Fixes

* use `composedPath` instead of `target`, fixes [#278](https://github.com/ghiscoding/multiple-select-vanilla/issues/278) ([#279](https://github.com/ghiscoding/multiple-select-vanilla/issues/279)) ([3f473c3](https://github.com/ghiscoding/multiple-select-vanilla/commit/3f473c31422bc32eb8fa904a4a5f95d88a37dcf9)) - by @silvester-pari

## [3.2.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.2.0...v3.2.1) (2024-05-11)

### Bug Fixes

* only open drop when exists after open delay ([#277](https://github.com/ghiscoding/multiple-select-vanilla/issues/277)) ([866ee53](https://github.com/ghiscoding/multiple-select-vanilla/commit/866ee5302bf6b90621eb232b8863365d76d0fba3)) - by @ghiscoding

## [3.2.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.1.4...v3.2.0) (2024-05-08)

### Features

* add reason param to `onClose(reason)` ([#273](https://github.com/ghiscoding/multiple-select-vanilla/issues/273)) ([b3ae32f](https://github.com/ghiscoding/multiple-select-vanilla/commit/b3ae32fd4beeca419f3abe36a964423e68c33b57)) - by @ghiscoding

## [3.1.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.1.3...v3.1.4) (2024-05-07)

### Bug Fixes

* Escape key should always close drop ([#271](https://github.com/ghiscoding/multiple-select-vanilla/issues/271)) ([84e317b](https://github.com/ghiscoding/multiple-select-vanilla/commit/84e317bf56d5efca9f2a43e57877b4d48172a971)) - by @ghiscoding

## [3.1.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.1.2...v3.1.3) (2024-05-02)

### Bug Fixes

* remove column gap and leave it to be customizable by user ([#270](https://github.com/ghiscoding/multiple-select-vanilla/issues/270)) ([9db3fd4](https://github.com/ghiscoding/multiple-select-vanilla/commit/9db3fd476979dfa82afc2e02d8720c59265ddbcd)) - by @ghiscoding

## [3.1.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.1.1...v3.1.2) (2024-05-01)

### Bug Fixes

* better flex alignment of label span ([55ce09a](https://github.com/ghiscoding/multiple-select-vanilla/commit/55ce09ac04aa0a496255bd6f507fd987d8b07add)) - by @ghiscoding

## [3.1.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.1.0...v3.1.1) (2024-05-01)

### Bug Fixes

* better flex alignment of label span ([48c6fe9](https://github.com/ghiscoding/multiple-select-vanilla/commit/48c6fe997f76bcf7e35369148176d4c4d814d516)) - by @ghiscoding

## [3.1.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v3.0.0...v3.1.0) (2024-03-23)

### Features

* add new event `onFilterClear` missing ([#260](https://github.com/ghiscoding/multiple-select-vanilla/issues/260)) ([cb8923c](https://github.com/ghiscoding/multiple-select-vanilla/commit/cb8923c889b86fd09a6ef426d3e92da6b8a8d0b4)) - by @ghiscoding

### Bug Fixes

* add missing CSS/SASS variables for SVG icons ([cc11a8b](https://github.com/ghiscoding/multiple-select-vanilla/commit/cc11a8b1957de714a4e24e515e7361fe126c586b)) - by @ghiscoding
* select drop should equal same width as select button ([#259](https://github.com/ghiscoding/multiple-select-vanilla/issues/259)) ([6f854a1](https://github.com/ghiscoding/multiple-select-vanilla/commit/6f854a152eda9d1776ed153a0713f1d00d3230f3)) - by @ghiscoding
* tweak CSS and use same border color for both drop & button ([1f774d0](https://github.com/ghiscoding/multiple-select-vanilla/commit/1f774d0a020174ed80e85d3f60ce6acd4ab820eb)) - by @ghiscoding
* vscroll event mem leak causing unexpected behavior after filtering ([#261](https://github.com/ghiscoding/multiple-select-vanilla/issues/261)) ([74fed35](https://github.com/ghiscoding/multiple-select-vanilla/commit/74fed353fb1229f583fc87fb1f27742389e108f6)) - by @ghiscoding

## [3.0.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v2.2.1...v3.0.0) (2024-03-22)

### ⚠ BREAKING CHANGES

* remove deprecated options (#251)
* new Modern Look by using SVG icons (#247)

### Features

* add new `labelId` option for accessibility ([#254](https://github.com/ghiscoding/multiple-select-vanilla/issues/254)) ([f66852f](https://github.com/ghiscoding/multiple-select-vanilla/commit/f66852f8bc59c8e21a96c4d6e79ce2874a4b51dc)) - by @ghiscoding
* new Modern Look by using SVG icons ([#247](https://github.com/ghiscoding/multiple-select-vanilla/issues/247)) ([a89059f](https://github.com/ghiscoding/multiple-select-vanilla/commit/a89059fcb849dacc9f814e5f98f86019a7bdfc57)) - by @ghiscoding
* remove deprecated options ([#251](https://github.com/ghiscoding/multiple-select-vanilla/issues/251)) ([a25882f](https://github.com/ghiscoding/multiple-select-vanilla/commit/a25882f09e412efd17b510041d55b3b76c1d84b8)) - by @ghiscoding
* replace caret & clear icons by SVG icons ([#238](https://github.com/ghiscoding/multiple-select-vanilla/issues/238)) ([a5bc462](https://github.com/ghiscoding/multiple-select-vanilla/commit/a5bc462cc59e9ee8e0104dba87a188dc3b06d85c)) - by @ghiscoding

### Bug Fixes

* add `classNameToList()` function to remove extra spaces in classes ([#244](https://github.com/ghiscoding/multiple-select-vanilla/issues/244)) ([a0adf0c](https://github.com/ghiscoding/multiple-select-vanilla/commit/a0adf0c49085a28204b65257d6be817dd3447303)) - by @ghiscoding
* clicking Tab key should focus on OK btn or Shift+Tab to inverse ([1b06a99](https://github.com/ghiscoding/multiple-select-vanilla/commit/1b06a9997967a1fcdfc92d17fd38e145ef90911c)) - by @ghiscoding
* don't show pointer cursor when hovering disabled element ([#248](https://github.com/ghiscoding/multiple-select-vanilla/issues/248)) ([15caab9](https://github.com/ghiscoding/multiple-select-vanilla/commit/15caab92f0f4a386dd1b49de72041cb64ba5c7ab)) - by @ghiscoding
* flip icon vertically when select drop is open ([#240](https://github.com/ghiscoding/multiple-select-vanilla/issues/240)) ([1d74e26](https://github.com/ghiscoding/multiple-select-vanilla/commit/1d74e26f4a94d0a54fd03bf46c7cee32d4150cfa)) - by @ghiscoding
* infinite scroll with arrow navigation should work with short list ([#256](https://github.com/ghiscoding/multiple-select-vanilla/issues/256)) ([57f8d6a](https://github.com/ghiscoding/multiple-select-vanilla/commit/57f8d6a44108b0cf504a9bc62312895382aadcf8)) - by @ghiscoding
* nav highlight shouldn't follow mouse pos when using nav arrows ([#257](https://github.com/ghiscoding/multiple-select-vanilla/issues/257)) ([3c4950d](https://github.com/ghiscoding/multiple-select-vanilla/commit/3c4950d0b6ab0ecdf1b0efc8cd9ad413e8e334af)) - by @ghiscoding
* only add icon container element when actually used ([#250](https://github.com/ghiscoding/multiple-select-vanilla/issues/250)) ([7406bd3](https://github.com/ghiscoding/multiple-select-vanilla/commit/7406bd39eb17153f866dae977e114b978ffbcf78)) - by @ghiscoding
* select drop caret icon not flipping vertically when opened ([#243](https://github.com/ghiscoding/multiple-select-vanilla/issues/243)) ([42c87f7](https://github.com/ghiscoding/multiple-select-vanilla/commit/42c87f76954f3eabb0593a33cdf6cdb060dc487a)) - by @ghiscoding
* when using `showClear`, don't show btn unless having selection ([#245](https://github.com/ghiscoding/multiple-select-vanilla/issues/245)) ([28ad6b4](https://github.com/ghiscoding/multiple-select-vanilla/commit/28ad6b43ca9faf303f293b1102ccf511f8b4122d)) - by @ghiscoding

## [2.2.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v2.2.0...v2.2.1) (2024-03-08)

### Bug Fixes

* query DOM element without role for cross-platform compatibility ([#237](https://github.com/ghiscoding/multiple-select-vanilla/issues/237)) ([1a71fe4](https://github.com/ghiscoding/multiple-select-vanilla/commit/1a71fe4ba1dc41e369695fdf6d722868ce1e1791)) - by @ghiscoding

## [2.2.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v2.1.0...v2.2.0) (2024-03-05)

### Features

* add `navigationHighlight` to optionally disable built-in feature ([#235](https://github.com/ghiscoding/multiple-select-vanilla/issues/235)) ([9da0baa](https://github.com/ghiscoding/multiple-select-vanilla/commit/9da0baad5c036988751d5fdfa692fd9be89b8c8a)) - by @ghiscoding

## [2.1.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v2.0.2...v2.1.0) (2024-02-24)

### Features

* add Dark Mode option ([#232](https://github.com/ghiscoding/multiple-select-vanilla/issues/232)) ([d0f20e2](https://github.com/ghiscoding/multiple-select-vanilla/commit/d0f20e28240a8dcbe2fa05eefcf3f1df7dfd1fe1)) - by @ghiscoding

## [2.0.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v2.0.1...v2.0.2) (2024-02-22)

### Bug Fixes

* opening drop should focus on next available option only initially ([#229](https://github.com/ghiscoding/multiple-select-vanilla/issues/229)) ([a268e80](https://github.com/ghiscoding/multiple-select-vanilla/commit/a268e8093012c3dabfca8a865134da7688bd2270)) - by @ghiscoding

## [2.0.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v2.0.0...v2.0.1) (2024-02-22)

### Bug Fixes

* add SASS/CSS variable to remove drop outline ([#228](https://github.com/ghiscoding/multiple-select-vanilla/issues/228)) ([bf4fa0f](https://github.com/ghiscoding/multiple-select-vanilla/commit/bf4fa0f706ea2eddfd25bc423a224918ae92efd1)) - by @ghiscoding

## [2.0.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.2.5...v2.0.0) (2024-02-21)

> Refer to the [v2.0.0](https://github.com/ghiscoding/multiple-select-vanilla/releases/tag/v2.0.0) release for more info about the migration.

### ⚠ BREAKING CHANGES

* export Locale as named exports (#219)
* change TS Types exports location (#218)
* replace arrow up/down direction tabIndex by highlight, fix #206 (#213)

### Features

* add `virtualScroll` option that could be disabled ([#225](https://github.com/ghiscoding/multiple-select-vanilla/issues/225)) ([d9f9fdb](https://github.com/ghiscoding/multiple-select-vanilla/commit/d9f9fdb9056b87e742b7ca2effae6b2e90482ebf)) - by @ghiscoding
* add new option `infiniteScroll` auto-scroll back to top ([#224](https://github.com/ghiscoding/multiple-select-vanilla/issues/224)) ([fb74e74](https://github.com/ghiscoding/multiple-select-vanilla/commit/fb74e741801b830cb0281e85da065f21fb99dc8b)) - by @ghiscoding
* change TS Types exports location ([#218](https://github.com/ghiscoding/multiple-select-vanilla/issues/218)) ([38d3142](https://github.com/ghiscoding/multiple-select-vanilla/commit/38d3142a6191c8c6ed5f6e137d2c0d8974334b57)) - by @ghiscoding
* export Locale as named exports ([#219](https://github.com/ghiscoding/multiple-select-vanilla/issues/219)) ([6eb57ce](https://github.com/ghiscoding/multiple-select-vanilla/commit/6eb57cefd8ed71af5c776cdd089c6df36f02524a)) - by @ghiscoding
* replace arrow navigation `tabIndex`` by arrow navigation highlight, fixes [#206](https://github.com/ghiscoding/multiple-select-vanilla/issues/206) ([#213](https://github.com/ghiscoding/multiple-select-vanilla/issues/213)) ([50be59c](https://github.com/ghiscoding/multiple-select-vanilla/commit/50be59c2fe1c4129141d5e082d4402e6da62a6ad)) - by @ghiscoding

### Bug Fixes

* use `ariaMultiSelectable` only with multiple select ([a39c535](https://github.com/ghiscoding/multiple-select-vanilla/commit/a39c5357ec4a94f363a6fee9ebc11461ac667844)) - by @ghiscoding

## [1.2.5](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.2.4...v1.2.5) (2024-01-31)

### Bug Fixes

* Virtual Scroll not working on large dataset w/HTML render enabled, fixes [#203](https://github.com/ghiscoding/multiple-select-vanilla/issues/203) ([#204](https://github.com/ghiscoding/multiple-select-vanilla/issues/204)) ([0f32e65](https://github.com/ghiscoding/multiple-select-vanilla/commit/0f32e65ab804ca089d945c8602d2e811f2df6f90)) - by @ghiscoding

## [1.2.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.2.3...v1.2.4) (2024-01-30)

### Bug Fixes

* **npm:** remove some files from npm publish ([c5f273e](https://github.com/ghiscoding/multiple-select-vanilla/commit/c5f273e18c7116ccafd69d361995be04e59aa269)) - by @ghiscoding

## [1.2.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.2.2...v1.2.3) (2024-01-30)

### Bug Fixes

* **npm:** do not npm publish tsconfig.tsbuildinfo ([6b3ab02](https://github.com/ghiscoding/multiple-select-vanilla/commit/6b3ab0295645ff062192729ee88984fc222461ae)) - by @ghiscoding

## [1.2.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.2.1...v1.2.2) (2024-01-30)

### Bug Fixes

* **npm:** do not npm publish tsconfig.tsbuildinfo ([2871d00](https://github.com/ghiscoding/multiple-select-vanilla/commit/2871d0086df6f794e4ce96403607b04df28f2a7b)) - by @ghiscoding

## [1.2.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.2.0...v1.2.1) (2024-01-30)

### Bug Fixes

* **npm:** publish src folder for source maps ([#202](https://github.com/ghiscoding/multiple-select-vanilla/issues/202)) ([a09d98a](https://github.com/ghiscoding/multiple-select-vanilla/commit/a09d98a7707b27d6c88cef2de861b2e3be420247)) - by @ghiscoding

## [1.2.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.1.3...v1.2.0) (2024-01-13)

### Features

* remove previous diacritic unicodes and add `diacriticParser` ([#190](https://github.com/ghiscoding/multiple-select-vanilla/issues/190)) ([aaa9d92](https://github.com/ghiscoding/multiple-select-vanilla/commit/aaa9d92ef71e9b1ab9d2ca41ae98de301e50d09f)) - by @ghiscoding

## [1.1.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.1.2...v1.1.3) (2023-12-30)

### Bug Fixes

* update repo structure & links + update deps ([aadb9d4](https://github.com/ghiscoding/multiple-select-vanilla/commit/aadb9d4a74543864b82389b3f229fe7f092f99a7)) - by @ghiscoding

## [1.1.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.1.1...v1.1.2) (2023-12-20)

### Bug Fixes

* don't use `Boolean()` for compatibility ([#183](https://github.com/ghiscoding/multiple-select-vanilla/issues/183)) ([52c9cc0](https://github.com/ghiscoding/multiple-select-vanilla/commit/52c9cc0617fb2c3ce35145e3fc9bf15f5a240e03)) - by @ghiscoding

## [1.1.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.1.0...v1.1.1) (2023-12-02)

### Bug Fixes

* add `aria-expanded` on ms-drop element, fixes [#178](https://github.com/ghiscoding/multiple-select-vanilla/issues/178) ([#179](https://github.com/ghiscoding/multiple-select-vanilla/issues/179)) ([1c2ccee](https://github.com/ghiscoding/multiple-select-vanilla/commit/1c2ccee7b744d5f654c4575da8b1b5732ee4938a)) - by @ghiscoding

## [1.1.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.0.3...v1.1.0) (2023-11-26)

### Features

* add tabindex to list item to control up/down arrow direction ([#176](https://github.com/ghiscoding/multiple-select-vanilla/issues/176)) ([763e13a](https://github.com/ghiscoding/multiple-select-vanilla/commit/763e13a7c0c511a21dd269e04988f8242d4f9c0a)) - by @ghiscoding

## 1.0.3 (2023-11-22)

**Note:** Version bump only for package multiple-select-vanilla-root

## [1.0.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.0.2-beta.4...v1.0.2) (2023-11-22)

**Note:** Version bump only for package multiple-select-vanilla-root

## [1.0.2-beta.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.0.2-beta.3...v1.0.2-beta.4) (2023-11-22)

### Bug Fixes

* package main export is using wrong file extension ([913f247](https://github.com/ghiscoding/multiple-select-vanilla/commit/913f247f56af7b7b7fe16493c8a9b8f58b343e2f)) - by @ghiscoding

## [1.0.2-beta.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.0.2-beta.2...v1.0.2-beta.3) (2023-11-22)

**Note:** Version bump only for package multiple-select-vanilla-root

## [1.0.2-beta.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.0.2-beta.1...v1.0.2-beta.2) (2023-11-22)

**Note:** Version bump only for package multiple-select-vanilla-root

## [1.0.2-beta.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.0.2-beta.0...v1.0.2-beta.1) (2023-11-22)

**Note:** Version bump only for package multiple-select-vanilla-root

## [1.0.2-beta.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.0.1...v1.0.2-beta.0) (2023-11-22)

### Bug Fixes

* revert to using `.js` for both CJS/ESM ([#173](https://github.com/ghiscoding/multiple-select-vanilla/issues/173)) ([fff2484](https://github.com/ghiscoding/multiple-select-vanilla/commit/fff2484593431cc52cc89d7fc6a00619bd62c14b)) - by @ghiscoding

## [1.0.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v1.0.0...v1.0.1) (2023-11-22)

**Note:** Version bump only for package multiple-select-vanilla-root

## 1.0.0 (2023-11-22)

> Refer to the [v1.0.0](https://github.com/ghiscoding/multiple-select-vanilla/releases/tag/v1.0.3) release for more info about the migration.

### ⚠ BREAKING CHANGES

* default `.js` as ESM, CJS to `.cjs` & build target ES2021 (#171)

### Features

* default `.js` as ESM, CJS to `.cjs` & build target ES2021 ([#171](https://github.com/ghiscoding/multiple-select-vanilla/issues/171)) ([5e99b03](https://github.com/ghiscoding/multiple-select-vanilla/commit/5e99b0310c8d75a7ededb25da8f6f28e4e33e184)) - by @ghiscoding

## 0.6.4-beta.1 (2023-11-16)

**Note:** Version bump only for package multiple-select-vanilla-root

## 0.6.4-beta.0 (2023-11-16)

**Note:** Version bump only for package multiple-select-vanilla-root

## [0.6.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.6.2...v0.6.3) (2023-11-13)

### Bug Fixes

* `@types/trusted-types` should be lib dependency ([#162](https://github.com/ghiscoding/multiple-select-vanilla/issues/162)) ([946de83](https://github.com/ghiscoding/multiple-select-vanilla/commit/946de83fdba432e554831fdb42447ad174c11ae5)) - by @ghiscoding

## [0.6.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.6.1...v0.6.2) (2023-11-11)

### Bug Fixes

* adjust types & exports for all bundler ([#161](https://github.com/ghiscoding/multiple-select-vanilla/issues/161)) ([b4ad0ac](https://github.com/ghiscoding/multiple-select-vanilla/commit/b4ad0ac98edd49b0b82dbf5180b326c1d6602e33)) - by @ghiscoding

## [0.6.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.6.0...v0.6.1) (2023-11-10)

### Bug Fixes

* input checkbox value should always be included even when null ([#158](https://github.com/ghiscoding/multiple-select-vanilla/issues/158)) ([4d33cff](https://github.com/ghiscoding/multiple-select-vanilla/commit/4d33cff89a6bcbff347fe8bfbc6b6e6f75279202)) - by @ghiscoding

# [0.6.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.5.0...v0.6.0) (2023-11-10)

### Features

* add `cssStyler` option to use typed CSSStyleDeclaration props ([#148](https://github.com/ghiscoding/multiple-select-vanilla/issues/148)) ([8ad2b28](https://github.com/ghiscoding/multiple-select-vanilla/commit/8ad2b286cfde7a319ffeba6479a02800d76b89d2)) - by @ghiscoding
* add `showSearchClear` option to clear search input ([#147](https://github.com/ghiscoding/multiple-select-vanilla/issues/147)) ([32de6f2](https://github.com/ghiscoding/multiple-select-vanilla/commit/32de6f2d9844e0ddd71577276ada81af0dd4eb8b)) - by @ghiscoding
* replace all dynamic html strings by pure HTML elements ([#144](https://github.com/ghiscoding/multiple-select-vanilla/issues/144)) ([adcc33d](https://github.com/ghiscoding/multiple-select-vanilla/commit/adcc33da1ee29b33f66dec08e4e572f5b052ed51)) - by @ghiscoding
* VirtualScroll replace all html strings to pure HTML elements ([#146](https://github.com/ghiscoding/multiple-select-vanilla/issues/146)) ([8731387](https://github.com/ghiscoding/multiple-select-vanilla/commit/87313875f25b41caaf51e759cf261950977d112e)) - by @ghiscoding

### Performance Improvements

* don't recreate items list twice while filtering ([#154](https://github.com/ghiscoding/multiple-select-vanilla/issues/154)) ([5e58ceb](https://github.com/ghiscoding/multiple-select-vanilla/commit/5e58ceb4e02eee078437642715c48c1aa05af160)) - by @ghiscoding
* use array of html struct instead of plain HTML Element ([#153](https://github.com/ghiscoding/multiple-select-vanilla/issues/153)) ([6731228](https://github.com/ghiscoding/multiple-select-vanilla/commit/67312286b1053b4779376d1d6dfbb2b99c6a16a3)) - by @ghiscoding

# [0.5.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.11...v0.5.0) (2023-10-27)

### Bug Fixes

* updated onFilter event parameter to original search ([#140](https://github.com/ghiscoding/multiple-select-vanilla/issues/140)) ([02c1d45](https://github.com/ghiscoding/multiple-select-vanilla/commit/02c1d4564323f059d72bc0ae28c297073307f413)) - by @ghiscoding

### Features

* added `onBeforeClick` event ([#141](https://github.com/ghiscoding/multiple-select-vanilla/issues/141)) ([6b0cdb8](https://github.com/ghiscoding/multiple-select-vanilla/commit/6b0cdb87d102c3a2ac3af103020f4012c6eb4169)) - by @ghiscoding
* added locale ja-JP ([#139](https://github.com/ghiscoding/multiple-select-vanilla/issues/139)) ([d473bd9](https://github.com/ghiscoding/multiple-select-vanilla/commit/d473bd9a361f6c082927185d30b8469df2b8f281)) - by @ghiscoding

## [0.4.11](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.10...v0.4.11) (2023-10-25)

### Bug Fixes

* make sure source element exists when calling `findParent` on it ([#136](https://github.com/ghiscoding/multiple-select-vanilla/issues/136)) ([0d7c185](https://github.com/ghiscoding/multiple-select-vanilla/commit/0d7c18593ee9c6f65c4e3f90e02d50d211589905)) - by @ghiscoding

## [0.4.10](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.9...v0.4.10) (2023-09-08)

### Bug Fixes

* remove type module to support non-ESM, fixes [#123](https://github.com/ghiscoding/multiple-select-vanilla/issues/123) ([#126](https://github.com/ghiscoding/multiple-select-vanilla/issues/126)) ([63f2e82](https://github.com/ghiscoding/multiple-select-vanilla/commit/63f2e820b69f611d94043cc7e7c9ed84a1ce4209)) - by @ghiscoding

## [0.4.9](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.8...v0.4.9) (2023-08-22)

### Bug Fixes

* previous values should not be reused as selected values ([#121](https://github.com/ghiscoding/multiple-select-vanilla/issues/121)) ([46fb7cd](https://github.com/ghiscoding/multiple-select-vanilla/commit/46fb7cd397a259d40d4b89a28794a21119c493bf)) - by @ghiscoding

## [0.4.8](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.7...v0.4.8) (2023-08-22)

### Bug Fixes

* select option should compare full value not substring, fix [#115](https://github.com/ghiscoding/multiple-select-vanilla/issues/115) ([#119](https://github.com/ghiscoding/multiple-select-vanilla/issues/119)) ([79ce83d](https://github.com/ghiscoding/multiple-select-vanilla/commit/79ce83d712b23dcd40195e4d07f95172ffd08cd0)) - by @ghiscoding

## [0.4.7](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.5...v0.4.7) (2023-08-22)

### Bug Fixes

* select option should compare full value not substring, fix [#115](https://github.com/ghiscoding/multiple-select-vanilla/issues/115) ([#118](https://github.com/ghiscoding/multiple-select-vanilla/issues/118)) ([2ec33a7](https://github.com/ghiscoding/multiple-select-vanilla/commit/2ec33a7aa44be5d317a8e170308ca81b43619ede)) - by @ghiscoding

## [0.4.6](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.5...v0.4.6) (2023-08-22)

### Bug Fixes

* select option should compare full value not substring, fix [#115](https://github.com/ghiscoding/multiple-select-vanilla/issues/115) ([#118](https://github.com/ghiscoding/multiple-select-vanilla/issues/118)) ([2ec33a7](https://github.com/ghiscoding/multiple-select-vanilla/commit/2ec33a7aa44be5d317a8e170308ca81b43619ede)) - by @ghiscoding

## [0.4.5](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.4...v0.4.5) (2023-07-17)

### Bug Fixes

* CJS fallbacks should be at the end not at beginning ([#103](https://github.com/ghiscoding/multiple-select-vanilla/issues/103)) ([febdc9c](https://github.com/ghiscoding/multiple-select-vanilla/commit/febdc9ce81e1cbe446fdcce9a32de0cd7f08785c)) - by @ghiscoding

## [0.4.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.3...v0.4.4) (2023-06-28)

### Bug Fixes

* data collection shouldn't render label as html by default ([#86](https://github.com/ghiscoding/multiple-select-vanilla/issues/86)) ([50f4652](https://github.com/ghiscoding/multiple-select-vanilla/commit/50f465298795ee47b2b0dc55e0eb8a70a159f9b5)) - by @ghiscoding

## [0.4.3](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.2...v0.4.3) (2023-06-28)

### Bug Fixes

* replace some DOM Element method not supported in Salesforce ([#84](https://github.com/ghiscoding/multiple-select-vanilla/issues/84)) ([2617514](https://github.com/ghiscoding/multiple-select-vanilla/commit/2617514359e3349d6a4578dc38b24dc08048b9e6)) - by @ghiscoding

## [0.4.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.1...v0.4.2) (2023-06-27)

### Bug Fixes

* add missing repo links to package.json ([21c7a9d](https://github.com/ghiscoding/multiple-select-vanilla/commit/21c7a9dd66c5cb1d5be98ec3fce73a4a677cea34)) - by @ghiscoding

## [0.4.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.4.0...v0.4.1) (2023-06-27)

### Bug Fixes

* remove leftover console.log ([#83](https://github.com/ghiscoding/multiple-select-vanilla/issues/83)) ([e64351c](https://github.com/ghiscoding/multiple-select-vanilla/commit/e64351c39091ed4e16ea460fba4ff52116d78449)) - by @ghiscoding

# [0.4.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.3.1...v0.4.0) (2023-06-25)

### Breaking Changes
* change `customFilter` signature & add extra options/methods ([#80](https://github.com/ghiscoding/multiple-select-vanilla/issues/81)) ([ca9f0ce](https://github.com/ghiscoding/multiple-select-vanilla/commit/ca9f0cefdd5f7624e65b538618c59de6dd01de17)) - by @ghiscoding
### Bug Fixes

* **deps:** update dependency @popperjs/core to ^2.11.8 ([#70](https://github.com/ghiscoding/multiple-select-vanilla/issues/70)) ([ce647a0](https://github.com/ghiscoding/multiple-select-vanilla/commit/ce647a013e8688039eef272771f5c09a37cfffb7)) - by @renovate-bot

### Features

* add cz-CS and da-DK locales ([#80](https://github.com/ghiscoding/multiple-select-vanilla/issues/80)) ([c74ce59](https://github.com/ghiscoding/multiple-select-vanilla/commit/c74ce59bf50429ef04e1211dba5549ef4dee8d38)) - by @ghiscoding

## [0.3.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.3.0...v0.3.1) (2023-05-18)

### Bug Fixes

* create DOM element util should spread element props ([#62](https://github.com/ghiscoding/multiple-select-vanilla/issues/62)) ([97d1d64](https://github.com/ghiscoding/multiple-select-vanilla/commit/97d1d64b9f511865814631a11639716679109dee)) - by @ghiscoding

# [0.3.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.2.9...v0.3.0) (2023-05-03)

### Features

* add CSS/SASS variables for ul > li vertical alignment ([#54](https://github.com/ghiscoding/multiple-select-vanilla/issues/54)) ([07ac9ab](https://github.com/ghiscoding/multiple-select-vanilla/commit/07ac9abba9324e348d854eb5f38526f58ae7a321)) - by @ghiscoding

## [0.2.9](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.2.8...v0.2.9) (2023-04-15)

### Bug Fixes

* **deps:** update all non-major dependencies ([#38](https://github.com/ghiscoding/multiple-select-vanilla/issues/38)) ([dd0998e](https://github.com/ghiscoding/multiple-select-vanilla/commit/dd0998e567b5b152a5c65c01caa115659f771707)) - by @renovate-bot

## [0.2.8](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.2.7...v0.2.8) (2023-03-23)

### Bug Fixes

* calling open() method multiple times should keep drop (re)open ([#33](https://github.com/ghiscoding/multiple-select-vanilla/issues/33)) ([c36cf45](https://github.com/ghiscoding/multiple-select-vanilla/commit/c36cf45e90e08ff3212813a42e30c7ead43b4d0a)) - by @ghiscoding

## [0.2.7](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.2.5...v0.2.7) (2023-03-11)

### Bug Fixes

* VirtualScroll and drop auto-width should work without timeout delay ([d030ecb](https://github.com/ghiscoding/multiple-select-vanilla/commit/d030ecb8a36c7fe806a12bbf60249278a7765e3f)) - by @ghiscoding

## [0.2.6](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.2.5...v0.2.6) (2023-03-11)

### Bug Fixes

* VirtualScroll and drop auto-width should work without timeout delay ([d030ecb](https://github.com/ghiscoding/multiple-select-vanilla/commit/d030ecb8a36c7fe806a12bbf60249278a7765e3f)) - by @ghiscoding

## [0.2.5](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.2.4...v0.2.5) (2023-03-11)

### Bug Fixes

* single select radio should work with empty label select option ([9b5c7ea](https://github.com/ghiscoding/multiple-select-vanilla/commit/9b5c7eac725216551251003603bcd2f0a8df79be)) - by @ghiscoding

## [0.2.4](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.2.2...v0.2.4) (2023-03-04)

### Bug Fixes

* when data array is null it shouldn't throw ([184dffa](https://github.com/ghiscoding/multiple-select-vanilla/commit/184dffa01bf9b061bd51bd386d968c9b5afb5b04)) - by @

## [0.2.2](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.2.1...v0.2.2) (2023-02-26)

### Bug Fixes

* few more fixes ([07cd40e](https://github.com/ghiscoding/multiple-select-vanilla/commit/07cd40e9c868a10f3edee94b439e0f2ef22ab69f)) - by @

## [0.2.1](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.2.0...v0.2.1) (2023-02-25)

### Bug Fixes

* multiple fixes identified after adding it to external project ([5e78f68](https://github.com/ghiscoding/multiple-select-vanilla/commit/5e78f689c1fed4fd630edfd56679d7d7299632b1)) - by @ghiscoding

# [0.2.0](https://github.com/ghiscoding/multiple-select-vanilla/compare/v0.1.0...v0.2.0) (2023-02-22)

### Features

* add `sanitizer` callback option to sanitize html code ([308a5fe](https://github.com/ghiscoding/multiple-select-vanilla/commit/308a5fe1d1e8cba4799ac86f2bd763303688f827)) - by @ghiscoding
* add new `useSelectOptionLabel` option ([145e955](https://github.com/ghiscoding/multiple-select-vanilla/commit/145e955e7b3fdd9ea172147842dd14e04e2204ab)) - by @ghiscoding
* add optional OK button for multiple selection ([13ed051](https://github.com/ghiscoding/multiple-select-vanilla/commit/13ed051f20c844a6b999d746498b644e804c3414)) - by @ghiscoding
* add SASS and CSS variables ([93ca2c2](https://github.com/ghiscoding/multiple-select-vanilla/commit/93ca2c25de24bb6e7b4dbd03fff81b69a061f46f)) - by @ghiscoding
* add string pattern options as alternative to override text formats ([c72148e](https://github.com/ghiscoding/multiple-select-vanilla/commit/c72148ed203c18f358377f802aa300a21a313073)) - by @ghiscoding
* auto-adjust height by available space & width by text content ([33df39f](https://github.com/ghiscoding/multiple-select-vanilla/commit/33df39f7837f64271411f6bddfad7a6a07f2cbb9)) - by @ghiscoding
* provide demo with Font-Awesome checkbox/radio icons ([b6c0bae](https://github.com/ghiscoding/multiple-select-vanilla/commit/b6c0bae30ab97893fb7a10f72100cc8aa0d938a5)) - by @ghiscoding
* separate all locales into separate files for better tree shaking ([da064e6](https://github.com/ghiscoding/multiple-select-vanilla/commit/da064e67c65ae96e42897625d850f96480837acd)) - by @ghiscoding

# 0.1.0 (2023-01-13)

### Bug Fixes

* calling ms() twice should only create 1 instance, also fix destroy ([c397f30](https://github.com/ghiscoding/multiple-select-vanilla/commit/c397f30c24e6a5b1038593b3fcd93cf61e1c27dd)) - by @ghiscoding

### Features

* initial commit rewritten & working in pure JS ([0b7f69b](https://github.com/ghiscoding/multiple-select-vanilla/commit/0b7f69bbb6b4bafec8b2b872b3db5eab6e2c3843)) - by @ghiscoding
