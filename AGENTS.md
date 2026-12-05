# AGENTS.md — working in this repository

## What this is

Aranya is a Next.js 16 e-commerce application for a premium honey, soap and cold-pressed oil brand. It is a modular monolith: storefront, commerce API, merchant admin and AI assistant in one deployable. The development database is SQLite via `node:sqlite`; the domain layer is designed to be swapped for Medusa v2 + Postgres later (see `ARCHITECTURE.md`).

## Commands

```bash
cd apps/storefront
npm install
npm run dev          # http://localhost:3000 (must run on port 3000)
npm run typecheck
npm run lint
npm test             # vitest
npm run build
```

Root scripts (require a running dev server):

```bash
NODE_PATH=/home/z/.npm-global/lib/node_modules node scripts/flow.mjs
NODE_PATH=/home/z/.npm-global/lib/node_modules node scripts/admin-flow.mjs
NODE_PATH=/home/z/.npm-global/lib/node_modules node scripts/perf.mjs
```

## Layout

- `apps/storefront/src/app` — routes (App Router). `(storefront)` pages at root paths; admin under `admin/(dashboard)` with its own layout; `admin/login` outside it.
- `apps/storefront/src/lib` — domain: `db.ts`, `schema.ts`, `catalog.ts`, `cart.ts`, `pricing.ts`, `orders.ts`, `pdf.ts`, `analytics.ts`, `payments/`, `fulfillment/`, `ai/`.
- `apps/storefront/src/components` — `layout`, `home`, `product`, `store`, `admin`, `ui`.
- `apps/storefront/tests` — Vitest unit tests.
- `scripts/` — asset generation, image optimisation, Playwright flows, performance measurement.
- Root `*.md` — project documentation (read `PROJECT_PLAN.md`, `SECURITY.md`, `TESTING.md` before changing behaviour).

## Rules for agents

1. **Never invent commerce data.** Prices, stock, tax and order totals come from the database and server-side calculations. The client is untrusted.
2. **Money is integer paise.** No floats in pricing, invoices or persistence. Use `src/lib/money.ts`.
3. **Every mutation route** must call `assertSameOrigin`, apply a rate limit and validate input. Admin routes must use `staffFor(permission)`.
4. **Never log secrets or full PII.** Use `redactPii` in logs. Do not commit `.env.local`, keys or real customer data.
5. **Do not bypass tests.** If a test fails, fix the cause. Do not weaken assertions to make CI green.
6. **Keep the storefront working when integrations are absent.** Payment, courier and AI must degrade to labelled fallbacks, not broken pages.
7. **Respect the design system.** Use existing tokens (`ink`, `porcelain`, `cobalt`, `honey`, `bone`) and typography classes. Do not introduce a component library or ad-hoc colours.
8. **Accessibility is not optional.** Labels on inputs, visible focus, semantic landmarks, `prefers-reduced-motion`, and no hover-only actions.
9. **Images:** generated assets live in `apps/storefront/public/images` (WebP). Raw sources live in `assets/raw` and must stay out of `public`.
10. **SQLite is development-only.** Do not add multi-instance assumptions to `db.ts`; document the Postgres migration instead.

## Demo credentials (development seed)

- Owner: `owner@aranya.in` / `AranyaOwner@2026`
- Operations: `ops@aranya.in` / `Ops@2026`
- Customer: `demo@aranya.in` / `Demo@2026`

## Current limitations

Razorpay, Shiprocket, transactional email and MFA enrollment are not live. Blender is unavailable; 3D is procedural. Do not claim these integrations were tested against live services. See `PROJECT_PLAN.md` §4.

## Definition of done for a change

- Typecheck and unit tests pass.
- The affected page was opened in a browser and inspected at desktop and 390 px.
- Any new money/tax logic has a unit test.
- Documentation updated if behaviour or configuration changed.
