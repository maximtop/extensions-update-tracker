# Chrome Web Store listing

Operational notes for the listing of Extensions Update Tracker
(`cdgepknigaiclfdmjckaknepgcighbnh`).

## Where the listing content lives

| Field in the dashboard | Source of truth                                        | How it gets there            |
| ---------------------- | ------------------------------------------------------ | ---------------------------- |
| Title                  | `name` in `src/_locales/<locale>/messages.json`        | Read from the package when a new version is published |
| Summary (≤132 chars)   | `description` in `src/_locales/<locale>/messages.json` | Same — publishing a release updates it |
| Description            | `CHROME_STORE_DESCRIPTION.md`                          | Pasted by hand, per language |
| Privacy policy         | `PRIVACY.md`                                           | Linked as the Privacy policy URL |

Run `pnpm convert-store-descriptions` to turn the markdown into the plain text
the store's description field actually accepts
(`dist/store-descriptions/<locale>.txt`) — the field renders no markdown.

**Title and summary only change when a new version is published.** Editing
`messages.json` alone changes nothing in the store.

The package ships 16 locales, so the dashboard lists 16 languages.
`CHROME_STORE_DESCRIPTION.md` has descriptions for ten of them; Ukrainian,
Polish, Turkish, Traditional Chinese, Indonesian and Vietnamese have none there.

## Images

`pnpm store-assets` builds the Chrome release bundle and writes the images for
the dashboard to `store-assets/out/`, which is not tracked. A complete run
replaces the folder; a failed run leaves the previous set in place.

| File | Dashboard slot |
| --- | --- |
| `src/assets/icons/icon-128.png` (in the repository, not generated) | Store icon, 128x128 |
| `global/screenshot-1.png` to `screenshot-4.png` | Global screenshots (English) |
| `locales/<locale>/screenshot-1.png` to `screenshot-4.png` | Screenshots of that language |
| `small-tile-440x280.png` | Small promo tile |
| `marquee-1400x560.png` | Marquee promo tile |

The generator in `scripts/store-assets/` renders the built popup and options
page with demo data in headless Chromium and composes the frames. It needs
Playwright's Chromium (`pnpm exec playwright install chromium`) and the macOS
system fonts.

- Captions are in `captions.ts`, one entry per folder of `src/_locales`. A
  caption that does not fit its frame fails the run.
- Demo extension names must not match real products. Search the store and the web
  before adding one to `demo-data.ts`.
- Every capture is taken at twice the pixel size of its slot and drawn at half,
  which keeps text stems and 1px hairlines sharp.

## Dashboard state, 2027-01-01

- The public listing (version 1.4.0, updated 2026-12-30) shows a set of this
  generator: four screenshots for each of the ten locales (en, de, es, fr, it,
  ja, ko, pt-BR, ru, zh-CN), the global screenshots and both promo tiles.
- That set still shows the demo name Vaultwise, which belongs to a real product,
  and the earlier captions of screenshots 2 and 3. The current output replaces
  both and is **not uploaded yet**.
- Homepage URL: the GitHub repo. Support URL: GitHub issues.
- Privacy policy URL:
  `https://github.com/maximtop/extensions-update-tracker/blob/master/PRIVACY.md`
- Official URL: None — switch to `update-tracker.maximtop.dev` once that site
  is live (the domain is verified in Search Console under maximtop.dev).
- Category: Privacy & Security. Primary language: English.
- Google Analytics: deliberately **not** enabled — impressions, page views and
  install conversion are accepted as unmeasurable. Installs and uninstalls are
  the primary signal.

## Baseline, before the listing refresh

Recorded 2026-07-26 from the dashboard, before submitting for review. Compare
against an equal window after the update goes live.

| Metric                   | Baseline (30 days to 2026-07-25)      | After (30 days to ____) |
| ------------------------ | ------------------------------------- | ----------------------- |
| Installs                 | 119 (+7.03% vs prior period)          |                         |
| Uninstalls               | 13 (−62.5% vs prior period)           |                         |
| Top countries (installs) | United States, Latvia, Bangladesh     |                         |
| Top languages (installs) | en-US 48%, zh-CN 26%, en-GB 19%       |                         |
| Top OS (installs)        | ChromeOS 55%, Windows 24%, Linux 18%  |                         |

Known starting point: 150 users, 5.0 from 3 ratings, version 1.3.0.

## Working rules

- Change **either** the visuals **or** the text per cycle from here on, or the
  before/after comparison says nothing about which lever moved the number.
  (The 2026-07-26 refresh changed both deliberately: the old listing was
  incomplete — two screenshots, no privacy URL — not an A/B variant.)
- Only localise further based on install data. It already points somewhere:
  zh-CN is the second install language at 26%.
- No paid ads until the organic listing shows a healthy uninstalls-to-installs
  ratio over a full cycle (currently ~11%, which is acceptable).
