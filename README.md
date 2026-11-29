# Outskyz

**Premium adventure travel — cinematic journeys to the world's wildest horizons.**

Outskyz is a premium adventure travel company. This repository contains the production Next.js application powering the Outskyz website.

## Tech Stack

| Layer              | Technology                              |
| ------------------ | --------------------------------------- |
| Framework          | Next.js 16 (App Router)                 |
| Language           | TypeScript 5                            |
| Styling            | Tailwind CSS v4                         |
| Fonts              | Playfair Display + Inter (next/font)    |
| Animation          | Framer Motion                           |
| Icons              | Lucide React                            |
| Validation         | Zod + React Hook Form                   |
| Backend            | Supabase (PostgreSQL + Auth + Storage)  |
| Payments           | Razorpay                                |
| Linting            | ESLint 9                                |
| Formatting         | Prettier                                |
| Deployment         | Cloudflare Workers + static assets (OpenNext) |

## Getting Started

### Prerequisites

- Node.js 22+
- npm 11+

### Installation

```bash
# Clone the repository
git clone https://github.com/Hakentakken/outskyz.git
cd outskyz

# Install dependencies
npm ci

# Copy environment variables
cp .env.example .env.local
```

Fill in the required values in `.env.local`:

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Existing Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Public publishable key (legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` also supported) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Production origin; defaults to `https://outskyz.com` |
| `SUPABASE_SERVICE_ROLE_KEY` | Cart/payment APIs | Server-only privileged key; never put in public variables |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Online payments | Public checkout key |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Online payments | Server payment credentials |

Public package browsing and offline enquiries do not require payment keys.

### Development

```bash
# Start the development server
npm run dev

# Open http://localhost:3000
```

### Production Build

```bash
# Create a production build
npm run build

# Start the production server
npm start
```

### Linting & Formatting

```bash
# Lint all files
npm run lint

# Format all files
npx prettier --write .
```

## Project Structure

```
src/
├── app/            # App Router: pages, layouts, error boundaries
├── components/     # Shared UI components
├── config/         # Site configuration & resource paths
├── hooks/          # Custom React hooks
├── lib/            # Third-party client setups (Supabase, etc.)
├── services/       # Domain service layer
├── styles/         # Global CSS & design tokens
├── types/          # TypeScript type definitions
└── utils/          # Utility functions

public/
├── resources/      # Static assets (images, etc.)
└── ...
```

## Architecture Decisions

- **Supabase clients are lazy-loaded** — never crash at import time when env vars are missing.
- **Service layer** keeps all data access isolated from UI components.
- **Resource paths are centralized** in `src/config/resources.ts` — never hardcode image paths.
- **Dark mode only** — the brand is built around a dark, cinematic aesthetic. No light-mode toggle.
- **Fonts are self-hosted** via `next/font` — zero external network requests for typography.

## Known TODOs

- **Social links are placeholders.** `siteConfig.socials` in `src/config/site.ts` points at
  `https://instagram.com` and `https://youtube.com`. Replace both with the real Outskyz profile URLs
  before launch — the footer renders them as outbound links, so they currently ship as dead ends.
- **Newsletter signup is not wired up.** The footer form validates the address client-side and shows a
  success state, but nothing is persisted. Point it at the mailing-list provider (or a Supabase table)
  when one is chosen.

## Deployment

Production: https://outskyz.com (`www.outskyz.com` redirects to this address).
The fallback Worker address is https://outskyz.pokegamere.workers.dev.

The domain remains registered with Namecheap. Its nameservers are
`kristina.ns.cloudflare.com` and `nicolas.ns.cloudflare.com`, using Cloudflare's
Free DNS plan. Existing mail and verification records are preserved. Both web
hostnames are Worker custom domains declared in `wrangler.jsonc`; Cloudflare
manages their HTTPS certificates. The zone's Always Use HTTPS setting redirects
plain HTTP requests to HTTPS.

Cloudflare Workers Builds is configured for the `main` branch of
`Hakentakken/outskyz`, with `npm run build:cloudflare` as the build command and
`npm run deploy:cloudflare` as the deploy command. The two public Supabase
variables are configured in its build environment. Preview builds are disabled
to conserve the account's free build allowance. Cloudflare currently reports
that the Git account connection is disconnected, and the verification push did
not start a build. GitHub requires account verification to manage the Cloudflare
installation. Until that connection is restored and a build passes, publish
with the local commands below; the live Worker was successfully deployed by CLI.

The Next.js server runs on Cloudflare Workers through OpenNext. Supabase remains
in the existing project; its database, Auth, policies, and Storage are unchanged.
GitHub stores the source. GitHub Pages cannot run this application's server routes.

```bash
npm ci
npm run build:cloudflare
# Optional local Worker validation (copy runtime values to ignored .dev.vars first):
npm run preview:cloudflare
# In a second terminal:
node tools/check-cloudflare.mjs http://localhost:8787
# Publish using an authenticated Wrangler account:
npm run deploy:cloudflare
node tools/check-cloudflare.mjs https://outskyz.com
```

`NEXT_PUBLIC_*` variables must exist at build time (`.env.local` locally or build
variables in CI). Add server credentials as encrypted Worker secrets, using
`npx wrangler secret put VARIABLE_NAME`; never commit their values. Configure
Supabase Auth's Site URL to the production origin and allow these exact redirects:

- `https://outskyz.com/auth/callback`
- `https://outskyz.com/auth/callback?next=/reset-password`

Keep the existing Worker-address callbacks and mobile reset callback allowed
while the fallback address remains available.

### Free-tier design

- Images, JS, CSS, and fonts are served directly as Cloudflare static assets.
- Videos are stored as static assets with a streaming Worker handler that supplies
  byte ranges for Safari and seeking. Video requests count toward Worker usage.
- Public pages are prerendered and served from OpenNext's read-only static cache.
- Protected pages and APIs retain their server authentication checks.
- No R2, KV, Durable Objects, paid image transformations, or paid plan is required.
- Workers Free currently allows 100,000 dynamic requests/day **across the account**
  and 10 ms CPU/request. Static-asset requests are free and unlimited. Page/RSC/API/video
  requests still count as Worker requests; this is not unlimited dynamic hosting.
- Supabase has its own free limits. Cloudflare hosting does not increase them.

Migration validation: production build and TypeScript passed; 52 integration
checks passed against the deployed Worker (public pages, RSC navigation, auth
guards, static images, video ranges, and 404s). Supabase Auth and database reads
were reachable. Desktop and compact layouts were checked in the browser.
The same 52 checks passed at `https://outskyz.com` using updated public DNS,
with valid TLS, canonical metadata, and path/query-preserving `www` redirects.
The documentary also played successfully in the live browser. Authenticated
admin writes and payment transactions were not exercised.

See [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
and [limits](https://developers.cloudflare.com/workers/platform/limits/).

Responsive WebP images are generated by `tools/prepare-images.mjs` during
`prebuild`/`predev`. Generated files are ignored by Git. All six full-length
720p documentary chapters are committed as static assets, each under 25 MiB.
The original Drive files remain archived. `tools/prepare-documentary.mjs` can
rebuild the web copies with FFmpeg from `clip-1.mp4` through `clip-6.mp4` in
`.migration/documentary`; it is a one-time media task, not a build dependency.
Old `/api/drive/:id` URLs redirect to the corresponding static file. The custom
entry point in `cloudflare/worker.mjs` handles video ranges before OpenNext. Use
OpenNext's preview/deploy commands (not bare `wrangler dev/deploy`) so the
prerendered cache is populated into static assets before publishing.

### Existing application limitations

Public packages and adventures currently come from `src/data`, while admin edits
write to Supabase. Publishing those edits into the public catalogue requires a
separate data integration change. Payment APIs require credentials; configuring
Cloudflare alone does not enable online purchases.

## License

Private — All rights reserved.
