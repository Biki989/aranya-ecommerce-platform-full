# Aranya — Project Plan

**Project:** Production-grade cinematic e-commerce platform for a honey, soap, cold-pressed oil and gifting brand.
**Code name:** Aranya · "The Art of Nature"
**Repository:** `/home/z/my-project`
**Current phase:** Phase 9 complete (staging-ready); live payment and courier credentials pending.

---

## 1. Objective

Build a real, deployable commerce product — not a landing page — with:

- a distinctive editorial storefront (desktop and mobile),
- a transactional commerce backend with exact money, inventory reservations, GST invoicing, orders and returns,
- a working merchant admin with role-based access,
- payment (Razorpay) and fulfilment (Shiprocket) adapters with safe development fallbacks,
- a grounded AI shopping assistant,
- automated tests, security controls and handover documentation.

## 2. Delivered scope

| Area | Status | Evidence |
|---|---|---|
| Design system (type, colour, spacing, motion) | Complete | `src/app/globals.css`, tokens |
| Homepage (hero, categories, story, 3D object, featured, bestsellers, bundle, ingredients, reviews, FAQ) | Complete | `/` |
| Shop, category, product, search, wishlist | Complete | `/shop`, `/category/honey`, `/product/wild-forest-honey` |
| Cart, guest/customer checkout, COD | Complete | `/cart`, `/checkout` |
| Order confirmation, tracking, invoice PDF | Complete | `/order/{number}`, `/api/orders/{id}/invoice` |
| Accounts, addresses, order history, returns | Complete | `/account/*` |
| Merchant admin (overview, orders, products, inventory, content, returns, customers, staff, AI, settings) | Complete | `/admin` |
| GST invoices with CGST/SGST/IGST | Complete (accountant review required) | `src/lib/pdf.ts` |
| Razorpay adapter + webhook verification + idempotency | Code complete; live test blocked (no keys) | `src/lib/payments/razorpay.ts` |
| Shiprocket adapter + sandbox fallback | Code complete; live test blocked (no credentials) | `src/lib/fulfillment/shiprocket.ts` |
| AI assistant with tools and guardrails | Complete; provider via Z-AI CLI | `/api/assistant` |
| Unit tests (money, GST, inventory, order lifecycle) | 10 passing | `npm test` |
| Browser end-to-end checkout flow | Passing (script) | `scripts/flow.mjs` |
| Security controls | Implemented; external pentest not performed | `SECURITY.md` |

## 3. Phases and status

| Phase | Scope | Status |
|---|---|---|
| 1 | Requirements, architecture, threat model, foundation | Complete |
| 2 | Design system, responsive storefront, assets, 3D pipeline | Complete (procedural 3D; Blender unavailable) |
| 3 | Commerce schema, catalogue, inventory | Complete |
| 4 | Accounts, search, wishlist, cart, checkout | Complete |
| 5 | Payments, GST, fulfilment, returns | Complete in dev mode; live validation blocked |
| 6 | Admin, analytics, content management | Complete |
| 7 | AI assistant, tools, recommendations | Complete |
| 8 | Security hardening, accessibility, performance | Complete for release candidate |
| 9 | Automated testing, integration validation | Complete for local/staging |
| 10 | Merchant acceptance, deployment, handover | Documentation complete; go-live pending credentials |

## 4. Known blockers (do not misrepresent)

1. **Razorpay live keys** are not available in the sandbox. The integration creates and verifies orders, but no live charge has been made. Test mode must be validated before launch.
2. **Shiprocket credentials** are not available. Shipments use a deterministic sandbox adapter that produces an AWB and label; no real courier booking has occurred.
3. **Medusa v2 / PostgreSQL / Redis** are not installed in this sandbox. The commerce core is a modular monolith backed by SQLite in development, with domain contracts modelled on Medusa. Migration path is documented in `ARCHITECTURE.md`.
4. **Blender** is not installed. 3D objects are procedural (React Three Fiber) and product photography is AI-generated for the demo catalogue. Replace with real packaging photography before launch.
5. **Transactional email/SMS** is not configured. Password reset links are written to the server log in development; order emails are not sent.
6. **MFA enrollment UI** is not implemented; the schema and policy flag exist. Staff MFA is a launch blocker if the merchant requires it.
7. **Payments/refunds** through Razorpay refund API are not wired to the admin refund button; the admin records a refund locally. This must be connected before live use.

## 5. Next actions before production

1. Replace demo brand assets with approved packaging photography and verify every product claim.
2. Have the seller's accountant approve HSN codes, GST rates and invoice format.
3. Configure Razorpay test keys, run the test-mode checklist, then live keys.
4. Configure Shiprocket and validate serviceability, shipment creation, COD remittance and webhooks.
5. Connect a transactional email provider and send real order emails.
6. Run the staging deployment, execute the full test matrix in `TESTING.md`, and record results.
7. Complete MFA enrollment for staff and enforce it for owner/admin roles.
8. Run an authorised penetration test and close critical/high findings.

## 6. Definition of done (current assessment)

The platform is functional end-to-end in the development environment: browse → search → variant → cart → checkout → payment (simulator) → order → invoice → admin fulfilment. Live payment, live courier, email delivery and independent security testing remain open, and are explicitly labelled as such throughout the documentation.
