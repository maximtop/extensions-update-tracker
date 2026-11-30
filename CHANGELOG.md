# Changelog

## [1.4.0](https://github.com/maximtop/extensions-update-tracker/compare/v1.3.2...v1.4.0) (2026-11-30)


### Features

* add dark theme with a theme setting ([#26](https://github.com/maximtop/extensions-update-tracker/issues/26)) ([c7dd953](https://github.com/maximtop/extensions-update-tracker/commit/c7dd9531531158bacb5a466ad930eab209f5a3e0)), closes [#22](https://github.com/maximtop/extensions-update-tracker/issues/22)


### Bug Fixes

* handle pending Edge publish operations ([#24](https://github.com/maximtop/extensions-update-tracker/issues/24)) ([65da330](https://github.com/maximtop/extensions-update-tracker/commit/65da3302e4fc784b2157e9375578f808b1318069))
* read stored settings before answering or saving them after a service worker restart ([c7dd953](https://github.com/maximtop/extensions-update-tracker/commit/c7dd9531531158bacb5a466ad930eab209f5a3e0))

## [1.3.2](https://github.com/maximtop/extensions-update-tracker/compare/v1.3.1...v1.3.2) (2026-11-14)


### Features

* add requested-version release workflow ([#11](https://github.com/maximtop/extensions-update-tracker/issues/11)) ([ff126de](https://github.com/maximtop/extensions-update-tracker/commit/ff126de82c9d9d11d53edd2d00538ee5e3254610))
* unify CI checks and release orchestration ([#12](https://github.com/maximtop/extensions-update-tracker/issues/12)) ([05d0728](https://github.com/maximtop/extensions-update-tracker/commit/05d0728dfd11287d4bea88c6ce1afe54311b3c24))


### Bug Fixes

* wake the Firefox background for extension lifecycle events and wait for stored history before processing startup updates ([#17](https://github.com/maximtop/extensions-update-tracker/pull/17)).

* respect GitHub release PR workflow approval ([#14](https://github.com/maximtop/extensions-update-tracker/issues/14)) ([52490fa](https://github.com/maximtop/extensions-update-tracker/commit/52490fa52010e2ca09d2b19fcb10d471ea3ab420))
* run CI for component release branches ([#13](https://github.com/maximtop/extensions-update-tracker/issues/13)) ([bbade7c](https://github.com/maximtop/extensions-update-tracker/commit/bbade7ca0ffec8a80a86f0c77d454c36d9e78ffb))
* send short AMO approval notes ([#18](https://github.com/maximtop/extensions-update-tracker/issues/18)) ([c89a584](https://github.com/maximtop/extensions-update-tracker/commit/c89a5844de4cee47125e92b178456a1d7997e5ed))
