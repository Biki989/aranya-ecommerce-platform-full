# Requirements Traceability

Status legend: **T** implemented and tested · **I** implemented, not independently tested · **P** partial · **B** blocked by missing external dependency.

## A. Storefront experience

| ID | Requirement | Status | Where |
|---|---|---|---|
| A1 | Cinematic homepage with editorial hero, CTA, responsive imagery | T | `components/home/hero.tsx` |
| A2 | Interactive 3D product object, drag to rotate, reduced-motion and WebGL fallback | T | `components/product/product-3d.tsx` |
| A3 | Distinct category experiences with photography and motion | T | `components/home/category-grid.tsx` |
| A4 | Scroll-driven brand story and ingredient exploration | T | `story.tsx`, `ingredients-explorer.tsx` |
| A5 | Featured products, bestsellers, bundle, reviews, FAQs, newsletter | T | `app/page.tsx` |
| A6 | Shop with category/sort filters | T | `app/shop/page.tsx` |
| A7 | Product page with gallery, variants, stock, GST, ingredients, usage, reviews, related items | T | `app/product/[slug]/page.tsx` |
| A8 | Search with typo tolerance and suggestions | T | `lib/search.ts`, `api/search` |
| A9 | Wishlist (authenticated) | T | `app/wishlist`, `api/wishlist` |
| A10 | Cart drawer and cart page with quantity controls, coupon, free-shipping progress | T | `cart-drawer.tsx`, `cart-view.tsx` |
| A11 | Mobile-first layouts at 320–430 px, no horizontal overflow | T (390/430 checked) | global CSS |
| A12 | WCAG 2.2 AA basics: focus rings, labels, semantic landmarks, reduced motion | I | global CSS, forms |
| A13 | Legal pages, policies, contact, 404/error pages | T | `app/*-policy`, `not-found.tsx` |

## B. Commerce

| ID | Requirement | Status | Where |
|---|---|---|---|
| B1 | Products, variants, SKU, images, tax rate, HSN | T | `lib/catalog.ts` |
| B2 | Inventory with reservations and oversell prevention | T | `lib/cart.ts`, `lib/orders.ts` |
| B3 | Cart, guest and customer checkout | T | `api/checkout`, `checkout-form.tsx` |
| B4 | Server-side price recalculation (no client trust) | T | `lib/pricing.ts` |
| B5 | Coupons with minimum spend, caps, expiry, usage limits | T | `lib/pricing.ts` |
| B6 | Order lifecycle, confirmation, cancellation, returns | T | `lib/orders.ts` |
| B7 | COD workflow with handling fee | T | `api/checkout`, admin |
| B8 | GST invoice with CGST/SGST/IGST and HSN | T (format needs accountant sign-off) | `lib/pdf.ts` |
| B9 | Order tracking page with shipment timeline | T (sandbox courier) | `app/order/[number]` |
| B10 | Customer accounts, addresses, order history, password reset | T | `api/auth/*` |
| B11 | Return request and refund recording | T | `api/returns`, admin |
| B12 | CSV import/export for products | P | Not implemented; admin manual editing is complete |
| B13 | Promotions beyond coupons (campaigns, free gifts) | P | Coupon engine only |

## C. Payments

| ID | Requirement | Status | Where |
|---|---|---|---|
| C1 | Razorpay order creation with server totals | I | `lib/payments/razorpay.ts` |
| C2 | Standard Checkout (UPI, cards, net banking, wallets) | I (test keys required) | `checkout-form.tsx` |
| C3 | Signature verification and amount/currency checks | T (unit-level logic) | `api/payments/razorpay/verify` |
| C4 | Webhook signature verification, dedupe, out-of-order handling | I | webhook route |
| C5 | Refund API integration | P | Local refund recording only |
| C6 | Reconciliation report | T (local data) | admin overview |
| C7 | Development payment simulator, clearly labelled | T | `api/payments/dev` |

## D. Fulfilment

| ID | Requirement | Status | Where |
|---|---|---|---|
| D1 | Shiprocket auth/token refresh | I | `lib/fulfillment/shiprocket.ts` |
| D2 | Serviceability and COD eligibility | T (demo rules) | `api/shipping/serviceability` |
| D3 | Shipment creation, AWB, idempotency | T (sandbox) | `createShipment` |
| D4 | Label generation | T (HTML sandbox label) | `api/admin/shipments/[id]/label` |
| D5 | Tracking timeline | T (sandbox) | `trackShipment` |
| D6 | Cancellation / reverse pickup | P | Cancel only; reverse pickup not wired |
| D7 | COD remittance reconciliation | P | Shown as a report, no courier remittance API |

## E. Merchant admin

| ID | Requirement | Status | Where |
|---|---|---|---|
| E1 | Overview with real sales, AOV, repeat customers, returns, low stock | T | `lib/analytics.ts`, admin page |
| E2 | Order management, status transitions, cancellation, refund recording | T | admin orders |
| E3 | Product create/edit/publish/archive, variants, images | T | admin products |
| E4 | Inventory adjustments with ledger | T | admin inventory |
| E5 | Content editing (hero, FAQs, announcement) | T | admin content |
| E6 | Returns approval with restock | T | admin returns |
| E7 | Customer list | T | admin customers |
| E8 | Staff roles (owner/admin/inventory/orders/support/marketing) | T | `lib/auth-server.ts`, admin staff |
| E9 | MFA enrollment and enforcement | P | Schema + flag only; no enrollment UI |
| E10 | Audit logging | T | `audit_logs` writes |

## F. AI assistant

| ID | Requirement | Status | Where |
|---|---|---|---|
| F1 | Product discovery with live prices/stock | T | `lib/ai/assistant.ts` |
| F2 | Order tracking with authentication and ownership | T | assistant + `getCustomerOrders` |
| F3 | PIN serviceability tool | T | assistant |
| F4 | Gift/bundle suggestions | T | assistant |
| F5 | Human escalation ticket | T | assistant |
| F6 | Prompt-injection resistance and grounded answers | I | system prompt, allowlist |
| F7 | Rate limiting, PII redaction, tool logs, token budget | T | `api/assistant`, `ai_tool_logs` |
| F8 | Automated AI evaluations | P | Manual scripts only |
| F9 | Provider-independent architecture | P | Z-AI CLI adapter; interface is swappable |

## G. Security, privacy, compliance

| ID | Requirement | Status | Where |
|---|---|---|---|
| G1 | Secure sessions, revocation, httpOnly cookies | T | `lib/auth-server.ts` |
| G2 | Server-side authorization and object-level checks | T | `requireStaff`, ownership checks |
| G3 | CSRF/origin checks on mutations | T | `assertSameOrigin` |
| G4 | Input validation and output encoding | T | routes + React escaping |
| G5 | Rate limiting | T (in-memory) | `lib/security.ts` |
| G6 | Security headers, HSTS, CSP | P (CSP not yet tuned) | `next.config.ts` |
| G7 | Audit logs | T | all admin actions |
| G8 | Privacy: minimisation, deletion request path | P | Policy published; no self-service deletion UI |
| G9 | GST/legal disclosures | T (accountant review pending) | invoices, policies |
| G10 | Dependency/secret scanning | P | CI runs lint/test/build; no secret scanner yet |

## H. Operations

| ID | Requirement | Status | Where |
|---|---|---|---|
| H1 | Docker development environment | I (untested here) | `Dockerfile`, `docker-compose.yml` |
| H2 | CI pipeline | I (config provided) | `.github/workflows/ci.yml` |
| H3 | Deployment configuration and env template | T | `DEPLOYMENT.md`, `.env.example` |
| H4 | Monitoring/alerting | P | Logging + error boundaries; no external APM |
| H5 | Backup/restore runbook | I | `HANDOVER.md` |
| H6 | Load testing | B (k6 unavailable) | Not executed |
