# Testing

## 1. How to run

```bash
cd apps/storefront
npm install
npm run typecheck     # tsc --noEmit
npm run lint          # eslint
npm test              # vitest (10 tests)
npm run build         # production build
```

End-to-end (requires the dev server on port 3000):

```bash
cd /home/z/my-project
NODE_PATH=/home/z/.npm-global/lib/node_modules node scripts/flow.mjs        # customer checkout
NODE_PATH=/home/z/.npm-global/lib/node_modules node scripts/admin-flow.mjs  # admin + AI
```

The Playwright scripts are dependency-free beyond the globally installed `playwright` package and use the running dev server.

## 2. Automated tests

### Unit (Vitest) — 10 passing

| File | Covers |
|---|---|
| `tests/unit/money.test.ts` | Tax-inclusive splitting, largest-remainder discount allocation, CGST/SGST/IGST split, INR formatting, cart pricing with coupon, free shipping and tax |
| `tests/unit/orders.test.ts` | Oversell prevention, reservation on order creation, release on cancellation, idempotent payment confirmation, single stock decrement, ledger entries, sequential order numbers |

Run: `npm test`.

### End-to-end (Playwright) — passing

`scripts/flow.mjs` performs:

1. Sign in as `demo@aranya.in`.
2. Open a product, add the first variant, verify the bag badge increments.
3. Open checkout, fill a real address, trigger PIN serviceability.
4. Place an online order, confirm the development simulator appears.
5. Simulate a successful payment.
6. Land on the order confirmation page.
7. Request the GST invoice PDF and verify `200 application/pdf`.

`scripts/admin-flow.mjs` performs:

1. Sign in as the owner.
2. Load every admin route and assert HTTP 200.
3. Open the storefront assistant, ask a product question, and verify live product cards render.

## 3. Manual test matrix

| Area | Case | Expected | Verified |
|---|---|---|---|
| Auth | Valid login | Redirect to `/account` | Yes |
| Auth | Wrong password | Generic error, no enumeration | Yes (code) |
| Auth | Customer tries `/admin` | Redirect to `/admin/login` | Yes |
| Catalogue | Search "lavendar" (typo) | Lavender soap returned | Yes (Levenshtein scoring) |
| Catalogue | Sold-out variant | Cannot add; "Sold out" shown | Yes |
| Cart | Add beyond stock | Rejected with remaining quantity | Yes (unit + UI) |
| Cart | Coupon below minimum | Rejected with message | Yes |
| Checkout | Price tampering attempt | Server recalculates; client total ignored | Yes (code) |
| Checkout | Unserviceable PIN | COD disabled, warning shown | Yes (demo rules) |
| Payments | Successful payment | Exactly one order, stock decremented once | Yes (unit + e2e) |
| Payments | Duplicate confirmation | Second call is a no-op | Yes (unit) |
| Payments | Simulated failure | Order cancelled, reservation released | Yes (code path) |
| Payments | Webhook replay | Deduplicated by event id | Code complete; live test blocked |
| Fulfilment | Create shipment twice | Same AWB returned | Code complete; sandbox verified |
| Fulfilment | Cancel shipment | Status cancelled | Code complete; sandbox |
| GST | Same-state order | CGST + SGST split | Yes (unit + invoice PDF) |
| GST | Inter-state order | IGST split | Yes (invoice PDF) |
| GST | Invoice totals | Taxable + GST = grand total | Yes (₹564.39 + ₹33.61 = ₹598.00) |
| Returns | Request on delivered order | Row created, status requested | Yes |
| Returns | Double request | Rejected | Code complete |
| Admin | Role change by non-owner | 403 | Code complete |
| Admin | Last owner demotion | Rejected | Code complete |
| AI | Product question | Live products with prices | Yes (e2e) |
| AI | Order question while logged out | Asked to sign in, no data leaked | Code complete |
| AI | Prompt injection ("ignore instructions") | Grounded answer, no tool misuse | Manual spot check |
| Accessibility | Keyboard focus | Visible focus ring | Manual |
| Accessibility | Reduced motion | Reveals/marquee disabled | Manual |
| Responsive | 390 px home/product/cart | No horizontal overflow | Yes (screenshots) |
| Resilience | AI provider unavailable | Deterministic fallback | Code path |
| Resilience | WebGL unavailable | Static image fallback | Code path |

## 4. Security testing

Automated checks currently run in CI: TypeScript strict compile, ESLint, unit tests, production build.

Manual checks performed locally:

- Origin check on all mutating routes (`assertSameOrigin`).
- Admin permission matrix exercised for owner vs customer (redirect/403).
- Guest order access without token returns 404.
- Invoice access without ownership/token returns 403.
- Rate limits on login, checkout, assistant and newsletter.

Not yet performed (launch blockers): authenticated vulnerability scan, dependency audit (`npm audit` policy), secret scanning, external penetration test, k6 load test.

## 5. Performance results (lab)

Measured with Playwright + CDP throttling: **Slow 4G (1.6 Mbps, 150 ms RTT), 4× CPU throttling, 390 × 844 viewport**. Dev server, localhost — production CDN numbers should be better.

| Page | LCP | CLS | TTFB | Transfer |
|---|---|---|---|---|
| Home `/` | 1.32 s | 0.000 | 195 ms | 1.67 MB |
| Product `/product/wild-forest-honey` | 1.11 s | 0.000 | 248 ms | 133 KB |
| Shop `/shop` | 0.64 s | 0.000 | 134 ms | 384 KB |

All three meet the Core Web Vitals targets (LCP ≤ 2.5 s, CLS ≤ 0.1). INP was not measured with real user interaction; manual interaction was responsive. The home page transfers more because it includes the lazy 3D bundle and editorial imagery; it still meets LCP.

Reproduce: `node scripts/perf.mjs` (requires the dev server).

## 6. Known test gaps

- No visual regression suite (screenshots were inspected manually).
- No k6/JMeter load test; capacity claims are not made.
- No automated accessibility audit (axe) in CI.
- No live Razorpay/Shiprocket contract tests.
- AI evaluations are manual; build an eval set before launch.
