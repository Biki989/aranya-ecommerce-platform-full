# Aranya — The Art of Nature

A production-oriented e-commerce platform for a premium Indian honey, handmade soap, cold-pressed oil and gifting brand. Built as a modular monolith with Next.js 16, TypeScript strict, Tailwind v4 and React Three Fiber.

## Quick start

```bash
cd apps/storefront
npm install
npm run dev
```

Open the preview panel (port 3000). The SQLite database is created and seeded automatically on first request.

**Demo access**

| Role | Email | Password |
|---|---|---|
| Owner | owner@aranya.in | AranyaOwner@2026 |
| Operations | ops@aranya.in | Ops@2026 |
| Customer | demo@aranya.in | Demo@2026 |

## What is included

- Editorial storefront: home with cinematic hero and interactive 3D jar, categories, story, ingredients, products, bundle, reviews, FAQ, journal and legal pages.
- Commerce: catalogue, variants, inventory reservations, coupons, guest/customer checkout, COD, orders, returns, GST invoices.
- Payments: Razorpay adapter with signature verification and webhook dedupe; labelled development simulator when keys are absent.
- Fulfilment: Shiprocket adapter with serviceability, idempotent shipments, tracking and labels; sandbox fallback.
- Merchant admin: analytics, orders, products, inventory, content, returns, customers, staff roles, settings, AI monitoring.
- AI assistant: grounded product answers, order tracking, PIN serviceability, human escalation, tool audit log.
- Tests: 10 Vitest unit tests, Playwright checkout and admin flows, measured Core Web Vitals.

## Documentation

- [Project plan](PROJECT_PLAN.md)
- [Architecture](ARCHITECTURE.md)
- [Requirements traceability](REQUIREMENTS.md)
- [Security](SECURITY.md)
- [Testing](TESTING.md)
- [Progress](PROGRESS.md)
- [Deployment](DEPLOYMENT.md)
- [Handover](HANDOVER.md)
- [Agent guide](AGENTS.md)

## Important limitations

This build runs on SQLite in development because PostgreSQL, Redis and Docker are unavailable in the sandbox. Razorpay, Shiprocket, transactional email and MFA enrollment are not live. Blender is unavailable, so 3D objects are procedural and product photography is AI-generated demo imagery. These are documented as blockers, not hidden.

## Scripts

```bash
npm run dev         # dev server on port 3000
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm test            # vitest
npm run build       # production build
npm run db:reset    # delete the local SQLite database (reseeds on next request)
```
