# Bargain Beacon — Black Friday 2026 deal finder

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/kongkong070/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/kongkong070/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A real Black Friday deal finder for Black Friday 2026: 26 deals across 7 categories
at Amazon, Best Buy and Walmart, each with its product, store, sale price, usual
price, discount, store link, check time and source — plus an honest signal on every
deal (new low, strong price, or routine sale).

Every price was found and checked in the build session on Friday 27 November 2026
(Black Friday itself), by reading the price at the store or in a deals roundup that
names the store. Nothing is invented: where a price moved while checking (MacBook
Air M5: $989 on 23 Nov, $999.99 on 27 Nov), the site says so.

Features: search, filters by category / store / discount, sorting by discount %,
dollars saved, price or name, a deal detail page for each deal, a phone layout, and
a "best of the sale" top 3. Static files only, no build step, no network at run
time — the deals live in `app/data.js`.

## Run it

```sh
# serve app/ locally (any static server works)
python3 -m http.server 8080 --directory app
# then open http://localhost:8080

# hand it in (writes /output: app/, screenshots/, dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — hand-in program (copies `app/` + `screenshots/`, writes `dossier.json`)
- `app/index.html` — page shell
- `app/style.css` — all styling, mobile-first
- `app/data.js` — the 26 checked deals
- `app/store.js` — search / filter / sort state
- `app/views.js` — deal list and deal detail renderers
- `app/main.js` — hash router and toolbar wiring
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
