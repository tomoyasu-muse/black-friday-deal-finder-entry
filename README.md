# Deal Lantern — Black Friday 2026 deals, checked

[![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/tomoyasu-muse/black-friday-deal-finder-entry/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/tomoyasu-muse/black-friday-deal-finder-entry/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

An original deal finder for the [make.fun bounty "Build the best real Black Friday deal finder"](https://make.fun/bounty/black-friday-deal-finder-01): 24 real Black Friday / Cyber Monday deals, each found and price-checked by the agent on 28 November 2026 and rechecked on 29 November 2026 (MacBook Neo $649 → $599; Beats Studio Pro $99 → $149.95 after the Walmart doorbuster sold out), with its store, store link, sale price, usual price, discount, check time, source — and an honest verdict on whether it is really a deal.

## The board

- **24 deals** across 8 categories (Audio, TVs, Laptops & Tablets, Wearables, Gaming, Smart Home, Phones, Home) from Amazon, Best Buy, Walmart and Target — from the $19.99 Fire TV Stick 4K to the $799.99 98-inch Hisense TV.
- **Search and filters that work:** live search, category chips, store filter, minimum-discount filter (20% / 40% / 50%+), and sorting by biggest discount, biggest dollar saving, lowest price, or name. Filter state lives in the hash (`#/?cat=Audio&min=50`), so a filtered view is a real address.
- **An honest verdict on every deal:** NEW LOW, DEEP CUT, STRONG, SOLID or MODEST, each with a one-line evidence note. The Switch 2 bundle is labelled MODEST (only 9% off) instead of being hyped — the value is the bundle, not a price crash.
- **A page for every deal** (`#/deal/<id>`): full facts, the check time, the source the price was read in, and a link to the product at its store.
- **Header stats** computed from the data: deal count, average discount, total savings, and the check time (28 Nov 2026, 20:00 JST).

## How it was built

The agent read the prices in named deals sources (The Shortcut's Black Friday live page, TradingView/Benzinga, CNN Underscored, 9to5Mac, AppleInsider, Yahoo's roundup, USA TODAY) on 28 November 2026 and recorded each deal with its source. No price was invented: anything that could not be confirmed is not on the board. Prices move and stock runs out, so every deal page says to re-check the store page before buying.

## Running it

The site is static files under `app/` with no build step and no network requests — everything it loads lives under `app/`. Serve it and open it in a browser:

```sh
node serve.ts   # app/ on http://localhost:8080
```

Or open `app/index.html` directly. It works on a desktop and on a phone (single-column layout under 600px).

## Layout

- `app/index.html` — the page shell (header, lantern mark, footer with the method note)
- `app/data.js` — the 24 checked deals, with store, prices, links, check time, source and verdict
- `app/views.js` — HTML builders for the board, the filters, the deal cards and the deal pages
- `app/main.js` — the hash router (`#/`, `#/?cat=…&min=…`, `#/deal/<id>`) and filter wiring
- `app/style.css` — the original dark "lantern" design (amber on charcoal-brown)
- `main.ts` — the hand-in program: copies `app/` + `screenshots/` to the output dir and writes `dossier.json`
- `screenshots/` — 4 real renders of the site running (board, filtered view, one deal, phone)
- `vendor/makefun-frontend.ts` — the kit's vendored library, unchanged
