# Deploying BKK by TukTuk to Cloudflare Workers

This app runs on Cloudflare Workers via the **OpenNext** adapter
(`@opennextjs/cloudflare`). Below is everything needed to go live.

## What was changed to make Cloudflare work

- Added `@opennextjs/cloudflare` + `wrangler` and `wrangler.jsonc` / `open-next.config.ts`.
- **Database:** switched Prisma to the **Neon serverless driver**
  (`@prisma/adapter-neon` + `@neondatabase/serverless`). Raw `pg` over TCP hangs on
  Workers; the Neon driver uses WebSocket and works. Prisma client is generated with
  `runtime = "workerd"` (see `prisma/schema.prisma`) so its WASM query engine loads on
  Workers instead of being compiled at runtime (which Workers forbid).
- **Media uploads:** moved from Netlify Blobs to **Cloudflare R2**
  (`src/lib/media-store.ts`, `src/app/api/media/**`, `src/app/api/admin/media`).

## One-time prerequisites

### 1. Create a Neon Postgres database

The old `DATABASE_URL` pointed at a local Docker Postgres — a Worker can't reach it.

1. Create a project at https://neon.tech (free tier is fine).
2. Copy **two** connection strings from the Neon dashboard:
   - **Pooled** — hostname contains `-pooler` → used by the app.
   - **Direct** — no `-pooler` → used for migrations.

### 2. Run migrations + seed against Neon (from your machine)

```sh
# In .env (local), set:
#   DATABASE_URL=<neon POOLED url>
#   DIRECT_URL=<neon DIRECT url>      # migrations use this (see prisma.config.ts)

npx prisma migrate deploy
npm run db:seed                 # tours, restaurants, base content
npx tsx prisma/seed-admin.ts    # creates the admin user (uses ADMIN_EMAIL / ADMIN_PASSWORD)
```

### 3. Create the R2 buckets

```sh
npx wrangler r2 bucket create bkk-by-tuktuk-cache
npx wrangler r2 bucket create bkk-by-tuktuk-media
```

### 4. Set the Worker secrets

```sh
npx wrangler secret put DATABASE_URL          # Neon POOLED url
npx wrangler secret put RAZORPAY_KEY_ID
npx wrangler secret put RAZORPAY_KEY_SECRET
npx wrangler secret put RAZORPAY_WEBHOOK_SECRET
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put ADMIN_PASSWORD
```

## Deploy

```sh
npx wrangler login     # once
npm run deploy         # builds with OpenNext and deploys the Worker
```

## Local preview (optional)

`npm run preview` runs the real Worker locally in workerd. Put your secrets in a
`.dev.vars` file (gitignored). Note: the Neon driver can't talk to the old local
Docker Postgres — use a Neon connection string (e.g. a Neon dev branch) for
`DATABASE_URL` locally too.

## Notes / caveats

- `npm run dev` (plain `next dev`) and the `tsx` test scripts now also use the Neon
  driver, so point `DATABASE_URL` at Neon for those as well. The local Docker Postgres
  (`compose.yaml`) is no longer used by the app.
- next-intl middleware (`src/proxy.ts`) runs as **experimental** Node.js middleware on
  Cloudflare — watch it after deploy.
- `@netlify/blobs` and `@prisma/adapter-pg` are no longer imported and can be removed
  from `package.json` if you want a leaner install.
- If you ever prefer connection pooling via **Hyperdrive** instead of the Neon driver,
  there's a commented binding in `wrangler.jsonc`.
