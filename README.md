# Sequoia

A mobile-first web app for students in Colombo to find quiet places to study, book a desk, and use a student pass at partner cafes.

The idea: cafes and study spaces get rated on how quiet they actually are (in decibels), students book a desk or a focus room, and a "Sequoia Pass" gives them member pricing and small perks. There is also a desktop screen for cafe staff and one for the network admin.

## What's interesting

- **Noise is the main filter.** Every venue has a measured dB level and a certification tier (`VERIFIED`, `PLUS`, `HUB`). On the check-in screen the app can use the microphone through the Web Audio API to show a live sound level. If mic access is denied it falls back to a simulated reading.
- **Built-in focus sounds with no audio files.** Brown noise and a rain sound are generated in the browser with the Web Audio API, so they work offline.
- **Three apps in one bundle.** The student app, the cafe terminal (`#/cafe`) and the admin dashboard (`#/admin`) are hash routes in the same React app. The cafe terminal shows a 24-desk floor plan, checks booking passcodes and logs voucher redemptions.
- **Local first, Firestore second.** Venues, benefits and rewards are read from Firestore and cached in `localStorage`. If Firestore can't be reached, the app uses the cache, then the bundled seed data. On the first run it can push the seed data to an empty database.
- **Short-lived perk vouchers.** Activating a benefit creates a voucher with a serial number tied to a 30-second time window and a 10-minute expiry. Redeemed serials are tracked so a voucher can't be used twice on the same device.
- **Small PWA.** There is a service worker that caches the app shell and a web manifest, so it can be installed on a phone.

## Features

- Home screen with search and quick filters (silent, group, open now)
- Spaces page with a list view and a drawn map of the Colombo study corridor, with noise levels on each pin
- Venue detail with noise audit, power outlet info and student reviews
- Booking flow: date, time block, zone (deep silence or quiet collab), price breakdown in LKR with the pass discount
- Booking confirmation with a passcode and an `.ics` calendar download
- Check-in screen with a focus timer, live noise meter and points for finishing a session
- Pass card, benefits with a countdown when activated, rewards and a savings summary
- Feedback form for rating how quiet a place was (saved to Firestore)
- QR scanner modal using the browser `BarcodeDetector` API where it is supported
- Sign in with Google or email and password (Firebase Auth)
- Cafe terminal: desk occupancy, passcode check-in, voucher redemption, bookings table
- Admin dashboard: venue certification and noise audits, feedback stream, student list, adding admins and registering new venues
- FAQ, privacy page, 404 page, per-route page titles, sitemap and robots.txt
- Vitest tests for pricing, rate limiting, input checks and the cafe/admin services

## Stack

- React 18, TypeScript, Vite
- Tailwind CSS 3, lucide-react icons
- Firebase Auth and Cloud Firestore
- Firebase Hosting, deployed by a GitHub Actions workflow on push to `main`
- Vitest

## Running locally

```bash
npm install
npm run dev
```

Firebase config is read from these variables (put them in `.env.local`):

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`

To use your own Firebase project, set all of them and deploy `firestore.rules` to it.

Other scripts:

```bash
npm test          # vitest
npm run lint      # tsc --noEmit
npm run build
```

## Project structure

```
src/pages/        One file per screen (student app, cafe portal, admin portal)
src/components/   Layout (shell, header, bottom nav), auth modal, shared UI
src/services/     Firebase setup, auth, Firestore reads/writes, admin actions
src/utils/        Noise meter, ambient sound, vouchers, rate limiter, calendar file, geo, SEO
src/data/         Seed venues, benefits, rewards
src/test/         Vitest suites
docs/             Product requirements, architecture, design system, routes, test plan
public/           Service worker, manifest, brand assets
```

## Status

This is a prototype. The venues, prices, reviews, points and admin numbers are demo data, and no real cafes are signed up. Some things are only simulated in the browser:

- The "NFC key" and pass broadcast are animations.
- The wallet pass download is a JSON file shaped like an Apple Wallet pass. It is not signed, so it won't open in Wallet.
- Rate limiting runs in the browser only.
- Admin access is checked in the client against an email list.

`firestore.rules` locks the database down: catalog data is public to read and admin-only to write, students only see their own profile and bookings, and staff records are admin-only. Café staff need to sign in with an admin account to check bookings in. Admin checks in the UI are for display only; the rules are what actually enforce them.
