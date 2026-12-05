# Progress

**Last updated:** 4 December 2026

## Completed in this build

- Next.js 16 + TypeScript strict + Tailwind v4 application with a bespoke editorial design system (Bodoni Moda / Manrope / JetBrains Mono; obsidian, porcelain, cobalt, honey amber).
- 19 AI-generated, compressed WebP brand assets (hero, categories, 10 products, editorial, ingredients).
- Responsive storefront: home, shop, category, product, search, wishlist, cart, checkout, order confirmation, tracking, account, auth, ingredients, about, FAQ, contact, journal, policies, 404/error.
- Transactional commerce core: catalogue, variants, inventory reservations, coupons, tax-inclusive pricing, orders, payments, shipments, returns, audit logs.
- GST invoice PDF with CGST/SGST/IGST split and amount-in-words.
- Razorpay adapter with signature verification and webhook dedupe; development simulator when keys are absent.
- Shiprocket adapter with token caching, serviceability, idempotent shipment creation, tracking, cancellation and printable label; deterministic sandbox fallback.
- Merchant admin with 10 modules, server-side RBAC, audit logging and real analytics.
- AI assistant with deterministic routing, grounded LLM fallback, allowlisted tools, ownership checks and tool-call logs.
- 3D honey jar (procedural, lazy-loaded, WebGL fallback).
- 10 passing unit tests; passing browser checkout and admin/AI flows.
- Security controls: hashed sessions, scrypt passwords, origin checks, rate limits, signed order links, noindex admin, security headers.
- Documentation set: project plan, architecture, requirements, security, testing, progress, deployment, handover, agent guide.

## Working, locally verified

- Sign in / register / logout / password reset token flow (email not sent).
- Add to cart from product card, quick add, product page, AI product card.
- Coupon application and removal.
- Guest and customer checkout; COD and online payment paths.
- Development payment success and failure; stock reservation and release.
- Order confirmation with signed guest link.
- Invoice PDF download (one A4 page, totals reconcile).
- Admin order actions: create shipment, status transitions, cancellation.
- Inventory adjustments with ledger.
- Content editing for announcement, hero and FAQs.
- Returns approval with restock.
- Assistant product search and order tracking (authenticated).
- Mobile layouts at 390 px for home, product, cart, checkout.

## Blocked / not done

- Live Razorpay test-mode payment (no keys in sandbox).
- Live Shiprocket shipment, pickup, COD remittance (no credentials).
- Medusa v2 + PostgreSQL + Redis runtime (not installed); documented migration path.
- Blender renders (Blender not installed); procedural 3D used instead.
- Transactional email/SMS provider.
- MFA enrollment UI.
- Razorpay refund API wiring.
- CSV product import/export.
- External security assessment and load testing.
- Real product photography and final packaging/label compliance.

## Next 10 tasks (recommended order)

1. Replace generated product imagery with approved packaging photography.
2. Accountant review of HSN/GST rates and invoice format.
3. Configure Razorpay test keys and run the payment checklist.
4. Configure Shiprocket and run serviceability/shipment/COD checks.
5. Connect transactional email and send order events.
6. Implement MFA enrollment and enforce for owner/admin.
7. Wire Razorpay refunds to the admin action.
8. Add CSV import/export.
9. Add axe accessibility checks and visual regression tests.
10. Provision staging, run the full matrix, then schedule the penetration test.
