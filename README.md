# PentaLamp

A saree shopping flow for Panchdeep Sarees, from the rail to the receipt. Panch deep means five lamps, the logo has five petals, and the shop has five screens, so each screen lights one more petal.

**[Open the live shop](https://jainambheda.github.io/PentaLamp/)** · [Watch the demo](docs/demo.mp4) · [Read the thought process](docs/THOUGHT-PROCESS.md)

![Eight sarees hanging from a brass rail on the product listing](docs/screens/1-listing-desktop.jpg)

## Run it

You need Node 22.12 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks, then builds to `dist` |
| `npm run preview` | Serves the production build |
| `npm test` | Unit tests for the money, coupon, bag and payment rules |
| `npm run test:e2e` | Browser tests at 360px and 1440px. Run `npx playwright install chromium` once first |
| `npm run lint` | Oxlint |

## Things to try

Everything is mocked. No money moves, and card details are never sent or stored.

| To see | Do this |
| --- | --- |
| A failed payment, then a retry | Pay with the UPI ID `fail@upi`, or the test card `4000 0000 0000 0002` |
| A card payment | Choose **New card**, then **Fill a test card** |
| A coupon going on hold | Apply `DIYA200` to two Phulwadi Bandhani Prints, then reduce to one |
| An expired coupon | Type `NAVRATRI25` on the coupons screen |
| Cash on delivery refused | Check out with ₹5,000 or more in the bag |
| The bag surviving a refresh | Refresh on any screen |
| The loading and error states | Throttle or block `products.json` in your browser's network tab |

## Screens

| | Desktop | Phone |
| --- | --- | --- |
| Listing | <img src="docs/screens/1-listing-weave-desktop.jpg" width="520" alt="Kanjivaram sarees on desktop"> | <img src="docs/screens/1-listing-phone.jpg" width="180" alt="The rail on a phone"> |
| Bag | <img src="docs/screens/2-bag-desktop.jpg" width="520" alt="Bag on desktop"> | <img src="docs/screens/2-bag-phone.jpg" width="180" alt="Bag on a phone"> |
| Coupons | <img src="docs/screens/3-coupons-desktop.jpg" width="520" alt="Coupons on desktop"> | <img src="docs/screens/3-coupons-phone.jpg" width="180" alt="Coupons on a phone"> |
| Checkout | <img src="docs/screens/4-checkout-desktop.jpg" width="520" alt="Checkout on desktop"> | <img src="docs/screens/4-checkout-phone.jpg" width="180" alt="Checkout on a phone"> |
| Success | <img src="docs/screens/5-success-desktop.jpg" width="520" alt="Order placed on desktop"> | <img src="docs/screens/5-success-phone.jpg" width="180" alt="Order placed on a phone"> |

## Stack, and why

- **React, TypeScript and Vite.** Five screens share one bag, which suits components and typed state. There is no server, so a static build is enough.
- **Zustand** for the bag and checkout. It saves to `localStorage` with one wrapper, and a component re-renders only for the state it reads.
- **CSS Modules**, with no UI kit. The brief asked for an original look, and a kit would have to be fought.
- **Vitest and Playwright.** The rules are pure functions, so they are quick to unit test. Playwright checks what those can't: refreshes, double taps, focus, accessibility and layout.
- **GitHub Pages**, deployed by GitHub Actions after every check passes.

## How the code is arranged

```
src/
  domain/      Rules as pure functions: totals, coupons, bag, payment checks. No React.
  data/        Coupons, addresses, banks, weaves and the drawn textures
  services/    The mock catalogue API and the mock payment gateway
  store/       What the app remembers, and the bag summary every screen reads
  components/  Pieces used by more than one screen
  screens/     One folder for each of the five screens
  app/         Routes, the page frame and the not-found page
e2e/           Browser tests
public/api/    The catalogue, fetched like a real API
```

The bag saves only a product ID, a blouse size and a quantity. Prices and totals are worked out from those each time by [`useBagSummary`](src/store/useBagSummary.ts), so no two screens can disagree.

Photos are from Unsplash and Pexels. The cloth on the rail is too, along with public domain textiles from the Cleveland Museum of Art, folded by [`scripts/hang_sarees.py`](scripts/hang_sarees.py). Everything is listed in [photo credits](docs/PHOTO-CREDITS.md).
