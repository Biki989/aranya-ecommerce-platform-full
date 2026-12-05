# Architecture

## 1. Shape of the system

Aranya is a **modular monolith**. The Next.js application serves the storefront, the commerce API, the merchant admin and the AI assistant from one deployable unit. The commerce domain lives in `src/lib/*` behind plain TypeScript functions, not in route handlers, so it can be re-hosted without rewriting the UI.

```
Browser
  │  HTTPS, same origin
  ▼
Next.js 16 (App Router, Turbopack)
  ├── Server Components ── storefront pages (SSR, streaming)
  ├── Route Handlers  ──── /api/* (commerce, auth, payments, admin, AI)
  ├── Client Components ── cart, checkout, 3D, filters, admin actions
  └── lib/ (domain)
        ├── db.ts          SQLite (node:sqlite), WAL, transactions
        ├── schema.ts      24 tables, integer minor units
        ├── catalog.ts     products, variants, categories, reviews
        ├── cart.ts        cart lines, atomic stock checks
        ├── pricing.ts     discounts, shipping, tax-inclusive totals
        ├── orders.ts      reservation, confirmation, cancellation, returns
        ├── pdf.ts         GST invoice (PDFKit)
        ├── analytics.ts   real transactional aggregates
        ├── jobs.ts        stale reservation release
        └── payments/razorpay.ts, fulfillment/shiprocket.ts
```

### Why not Medusa in this environment?

The brief specifies Medusa v2 on PostgreSQL with Redis. Those services are not available in the sandbox (no Docker, no Postgres, no Redis). Rather than ship a non-running scaffold, the commerce core was implemented with the same domain shape as Medusa (products → variants → cart → order → payment → fulfillment → return) and a storage adapter that can be replaced.

**Migration path to Medusa v2:**

1. Provision Supabase Postgres + managed Redis.
2. Create a Medusa v2 project in `apps/commerce`; import the seed catalogue as Medusa products/variants.
3. Move `src/lib/orders.ts` workflows to Medusa workflows; keep the storefront API contracts.
4. Replace `db.ts` calls with Medusa JS SDK calls in a thin adapter; leave page components untouched.
5. Run the same unit tests against the adapter contract (money, reservation, idempotency).

The storefront never reads the database directly from the browser; every mutation goes through a server route, so swapping the backing store does not change the client.

## 2. Data model

Money is **integer paise** everywhere. Floats never cross the pricing boundary.

| Table | Purpose | Key constraints |
|---|---|---|
| `products` | Catalogue, content, tax rate, HSN | slug unique, status |
| `product_variants` | SKU, price, stock, reserved, weight/dimensions | sku unique, `stock >= 0`, `reserved >= 0` |
| `inventory_ledger` | Append-only stock movements | FK variant |
| `carts` / `cart_items` | Guest and customer carts | unique (cart, variant) |
| `orders` / `order_items` | Immutable order snapshot | number unique |
| `payments` / `payment_events` | Provider state + webhook dedupe | event_id unique |
| `shipments` | Courier state, AWB, tracking JSON | order FK |
| `return_requests` | Returns and refunds | order FK |
| `customers` / `sessions` / `addresses` | Accounts | token hash unique |
| `coupons` | Percentage/fixed discounts | usage limits |
| `reviews`, `wishlists`, `newsletter_subscribers` | Customer content | |
| `content`, `settings` | Merchant-editable content/config | key PK |
| `audit_logs`, `ai_*` | Audit and assistant transcripts | |

### Order state machine

```
created ──► payment_pending ──(verified payment)──► confirmed ──► processing ──► shipped ──► delivered
   │              │                                                   │
   │              └──(failure)──► cancelled                           └──► returned
   └──(COD)──► confirmed (payment_status = cod_pending)
```

Reservations:

1. `createOrderFromCart` runs `BEGIN IMMEDIATE`.
2. Each line executes `UPDATE ... SET reserved = reserved + ? WHERE stock - reserved >= ?`; one short line aborts the whole order.
3. Payment confirmation decrements `stock` and `reserved` in the same transaction, writing a ledger row.
4. Cancellation before payment releases `reserved`; after payment it restores `stock`.
5. Abandoned checkouts older than 30 minutes are released by `releaseStaleReservations` (opportunistic and via `/api/cron`).

## 3. Pricing and GST

Prices are **tax-inclusive**, as displayed to Indian consumers.

```
line_net    = unit_price × qty − allocated_discount
taxable     = round(line_net × 10000 / (10000 + rate_bp))
tax         = line_net − taxable
shipping    = 0 if net ≥ threshold else standard/express
cod_fee     = 49 ₹ if COD
total       = subtotal − discount + shipping + cod_fee
```

Discounts are allocated with the largest-remainder method so parts always sum exactly. GST is split by place of supply: same state → CGST + SGST, other state → IGST. Shipping and COD fees carry 18% GST. The invoice's taxable + CGST + SGST + IGST equals the grand total to the paisa.

## 4. Payments

- **Razorpay (primary):** server creates the order with trusted totals; the client opens Standard Checkout; the server verifies `order_id|payment_id` HMAC, re-checks the amount and confirms the order idempotently.
- **Webhooks:** raw-body HMAC verification, `payment_events` dedupe by event id, out-of-order protection (a late failure cannot override a capture), amount checks.
- **COD:** no gateway; order is confirmed immediately, shipment is COD-flagged, remittance reconciled in admin.
- **Development simulator:** only when no Razorpay keys are present and the environment is not production. It is labelled as a simulator and cannot charge anyone.

## 5. Fulfilment

`createShipment(orderId)` is idempotent: if an AWB exists it returns it. With Shiprocket credentials it authenticates, caches the token for 8 hours, creates the shipment and stores the AWB/courier. Without credentials it uses a deterministic sandbox AWB and a printable label marked SANDBOX. Tracking falls back to the stored event timeline.

## 6. AI assistant

Deterministic routing handles order tracking, PIN serviceability, returns, gifts, ingredients and product search; only general questions reach the LLM. The LLM call runs server-side through the Z-AI CLI with a 25-second timeout, a grounded JSON context (catalogue + FAQs) and a system prompt that forbids health claims and invented prices. If the provider fails, the assistant answers from the knowledge base and the site keeps working.

Guardrails: authentication + ownership for orders, allowlisted tools, PII redaction in logs, per-IP rate limits, 800-character input cap, tool-call audit log, explicit confirmation for cart changes.

## 7. Frontend architecture

- **Server Components** render catalogue, content and account pages; no client fetch for first paint.
- **Client islands** handle cart, checkout, search, filters, 3D and admin actions.
- **State:** a small React context holds cart count and drawer state; server cookies hold the session and cart id (`httpOnly`, `SameSite=Lax`, `Secure` in production).
- **3D:** React Three Fiber + drei, lazy-loaded after idle, DPR capped at 1.75, static image fallback when WebGL is unavailable. `RoomEnvironment` supplies reflections without a network HDRI.
- **Motion:** CSS transitions + IntersectionObserver reveals; `prefers-reduced-motion` disables transforms and autoplay.

## 8. Deployment topology (target)

```
Vercel (Next.js storefront + API)
  ├── Supabase Postgres  (production data)
  ├── Managed Redis      (queues, locks, rate limits)
  ├── S3-compatible      (assets, labels)
  ├── Razorpay           (payments)
  ├── Shiprocket         (fulfilment)
  └── Z-AI / LLM provider (assistant)

admin.brand.com  ─┐
www.brand.com   ─┼─► same Next.js app, role-protected /admin
api.brand.com   ─┘   (optional separate deployment)
```

For horizontal scaling: run the app behind a load balancer, move rate limiting to Redis, move sessions to Postgres/Redis, and replace `node:sqlite` with the Postgres adapter. File-based SQLite is development-only.

## 9. Performance decisions

- Product and hero images are pre-compressed WebP (35–111 KB each), served with responsive `sizes`.
- 3D is dynamically imported and only mounted after a 900 ms idle delay; it never blocks checkout.
- Admin charts are server-rendered SVG — no chart library in the bundle.
- Fonts are self-hosted by `next/font` (Bodoni Moda, Manrope, JetBrains Mono).
- Route-level code splitting is automatic; WebGL code lives only in the home and product routes.

## 10. Trade-offs

| Decision | Rationale | Cost |
|---|---|---|
| SQLite in development | Zero-dependency, transactional, synchronous | Not for concurrent multi-instance production |
| Procedural 3D | Blender unavailable in sandbox | Less photoreal than a rendered GLB |
| AI-generated product photography | Fast, cohesive art direction | Must be replaced with real packaging shots |
| Session cookies over JWT | Revocable, httpOnly | Requires a session store (already present) |
| Tax-inclusive pricing | Matches Indian consumer expectations | Invoice math must split tax carefully (implemented) |
