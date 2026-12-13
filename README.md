This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Day 2 — experiences and bookings

All eight catalogue cards now link to `/experiences/[slug]` and `/booking?experience=[slug]`. The example slugs `bangkok-day-tour`, `bangkok-night-tour`, and `michelin-food-tour` also resolve. Booking and detail pages query PostgreSQL through Prisma; confirmation reloads data from the database.

### Database setup

Use Node 22.12+ and PostgreSQL 15+. Prisma CLI, client, and PostgreSQL adapter use the same 7.10.1 release (the previous CLI prerelease did not match the client).

```sh
cp .env.example .env
# Set DATABASE_URL; optionally set DIRECT_URL for migrations.
docker compose up -d postgres
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

The seed adds eight experiences, four categories, and 60 future days of **sample** departures in Bangkok time. Re-running it preserves reservations and existing capacities. Tour copy, inclusions, pickup coverage, prices, and sample capacities require operator review before accepting real customers. Verified reviews intentionally show an empty state rather than invented testimonials. The existing catalogue's sample aggregate ratings remain unchanged.

For this development session an isolated Homebrew PostgreSQL instance was created at `/private/tmp/bkk-day2-postgres`, listening on localhost port 55432, with database `bkk_day2`; `.env` points there. This is temporary local development data, not hosted production infrastructure. Restart it with:

```sh
/opt/homebrew/opt/postgresql@15/bin/pg_ctl -D /private/tmp/bkk-day2-postgres -l /private/tmp/bkk-day2-postgres.log -o '-p 55432 -h localhost -k /private/tmp' start
```

### API contract

Success: `{ success: true, data: ... }`. Error: `{ success: false, error: { code, message, fields? } }`. Responses are not cached.

- `GET /api/experiences`: active experiences.
- `GET /api/experiences/[slug]`: experience details (404 for unknown/inactive tours).
- `GET /api/availability?experienceId=...&date=YYYY-MM-DD`: future slots and remaining capacity. Date is optional; dates use Asia/Bangkok.
- `POST /api/bookings`: `experienceId`, `availabilityId`, integer `guests` (1–12), `fullName`, `email`, international `phone`, optional `specialRequests`, UUID `requestKey`, and random 64-character hex `accessToken`. Price fields are rejected. Returns ID, reference, and authoritative total in satang.
- `GET /api/bookings/[id]`: private details requiring the HttpOnly booking cookie set by POST. The confirmation page uses the same access check. Access expires after 30 days; no email delivery or cross-device recovery is implemented yet.

Capacity is reserved using a guarded SQL UPDATE inside the same transaction as customer, booking, and payment creation. PostgreSQL row locking rechecks capacity under concurrency; database CHECK constraints also enforce bounds. An advisory transaction lock and unique request key make concurrent retries idempotent. Prices are read from the database and stored in integer minor units; no frontend pricing or capacity is trusted.

### Razorpay integration

Standard Checkout is integrated. The supplied **Test Mode** keys are configured locally in ignored `.env.local`; real API authentication, THB order creation, and hosted Checkout loading were verified. An actual international test-card attempt returned **“International cards are not supported”** from Razorpay. Merchant international-card enablement is still required; a successful captured provider payment has not yet been verified. With missing configuration, the pending reservation flow remains available and payment endpoints fail closed with `PAYMENT_NOT_CONFIGURED`.

Set these server-only variables in `.env.local` (and your deployment environment):

```dotenv
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...
```

Restart the server after configuration. Select automatic payment capture in the Razorpay Dashboard. Add your public HTTPS endpoint `/api/payments/razorpay/webhook`, with the same webhook secret, subscribed to `payment.captured`, `payment.failed`, and `order.paid`. Test and live environments need their respective keys and webhook configuration. Never use test placeholder credentials for real payments.

The site charges its existing **THB** totals (integer satang); it does not silently relabel THB as INR or invent an exchange rate. Verify that the merchant account is eligible and enabled for international/THB payments before going live. See [Razorpay international payments](https://github.com/razorpay/markdown-docs/blob/master/payments/international-payments.md).

- `POST /api/payments/razorpay/order`: accepts only `bookingId`, requires the private booking cookie, calculates the amount from the stored booking, and reuses the saved Razorpay order on retries. Already paid, closed, and past departures cannot create new orders.
- `POST /api/payments/razorpay/verify`: validates the checkout HMAC using the stored order ID, then retrieves the payment from Razorpay and checks its order, ID, amount, currency, and captured status.
- `POST /api/payments/razorpay/webhook`: verifies the HMAC against the original request body before parsing. Captured payments update Payment and Booking atomically. Duplicate events are harmless, and late failed events cannot downgrade a successful payment. Unknown orders from other apps on the merchant account are acknowledged and ignored.

Configured checkout continues to `/booking/payment/[bookingId]`; pending confirmation pages also offer payment retry and status refresh. A dismissed modal does not mark a payment failed. Authorisation alone does not confirm a tour. If the callback is lost, a signed capture webhook can still confirm the booking.

Pending reservations retain capacity until operator resolution. Automatic reservation expiry, refunds, email delivery, and abuse/rate limiting remain future work. Support details and sample operating policies need operator approval before public launch. New booking copy is English; existing locale routing is preserved.

Automated Razorpay tests mock provider responses and do not charge a card. They cover private access, authoritative totals, concurrent order reuse, tampered signatures, incorrect amounts/currencies/order IDs, authorisation versus capture, webhook retries and ordering, and missing configuration. Actual Test Mode order/checkout and provider-decline handling have been exercised. Successful capture remains subject to merchant payment-method enablement. The site is localhost-only: a local signing secret is configured, but public webhook registration and Razorpay-to-site delivery testing remain pending a public HTTPS deployment. Never commit the supplied `*-keys.env` file or `.env.local`.

### Verification

Use an isolated development/test database for tests, never a production database.

```sh
npm run lint
npm run build
npm run test:booking
npm run test:payments
npm run test:payments:e2e
npx playwright install chromium
npm run test:e2e
```

Database tests cover input validation, server pricing, private access, idempotency, concurrent capacity contention, and past/mismatched slots. Playwright starts the production server on port 3100 and runs desktop and mobile checkout, validation, confirmation reload, API error, and overflow checks. Build before running browser tests.

The dedicated Razorpay browser suite starts port 3101 with clearly fake test configuration, intercepts Checkout/provider calls, and verifies desktop/mobile success callbacks, dismissal, and retry behavior. It does not substitute for a real Test Mode payment.

## Shell Shuan Shim restaurant catalogue

The supplied Markdown catalogue is available at `/shell-shuan-shim`, with individual restaurant pages, English/Thai search, province and cuisine filters, and server-side pagination (24 records per page). Homepage, food-tour listing, Shell Shuan Shim experience details, and footer link to the guide. The restaurant dataset is independent of tour prices, itinerary commitments, bookings, and seat availability.

Imported: **1,732 unique source records**, including **959 Bangkok entries**. Branches remain separate. **96 records lack a province** and **5 contain coordinates outside plausible Thailand bounds**. Missing values remain unspecified. Invalid coordinates are retained in original source fields but excluded from coordinate map links. Source scores are not shown as customer ratings; opening flags are not interpreted as live opening status. Restaurant price ranges are not tour prices. English/Thai dish pairs are displayed together only when their list lengths agree.

`data/shell-shuan-shim.json` is the reproducible normalized dataset, including every original field, multiline values, province metadata, and source SHA-256. It is read only by the import script, never bundled into the browser. PostgreSQL stores searchable fields and original metadata. The API exposes bounded summaries at `/api/restaurants` and full records at `/api/restaurants/[slug]`.

```sh
npm run catalogue:import -- /path/to/Shell_Shuan_Shim_Catalogue.md
npm run db:generate
npm run db:migrate
npm run db:seed:restaurants
npm run test:catalogue
```

A normal `npm run db:seed` now also imports the restaurant catalogue. Re-imports upsert by original record ID; they do not delete unrelated records or alter bookings. Source count mismatches, missing names/IDs, and duplicate fields/IDs fail import instead of silently dropping data.
