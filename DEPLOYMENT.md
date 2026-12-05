# Deployment

## 1. Environments

| Environment | Purpose | Data | Access |
|---|---|---|---|
| Local | Development | SQLite file `db/custom.db` | Developer |
| Staging | Merchant acceptance | Supabase Postgres (separate project) | Merchant + team |
| Production | Live store | Supabase Postgres (separate project) | Restricted |

Never share a database between staging and production.

## 2. Required environment variables

Copy `apps/storefront/.env.example` to `.env.local` and fill what you have. The app starts without any of the paid integrations and uses safe development fallbacks.

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | `file:./data/aranya.db` locally; Postgres URL after migration |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical origin, sitemap, OG tags |
| `RAZORPAY_KEY_ID` | Live payments | Razorpay key |
| `RAZORPAY_KEY_SECRET` | Live payments | Server-side order/signature verification |
| `RAZORPAY_WEBHOOK_SECRET` | Live payments | Raw-body webhook verification |
| `SHIPROCKET_EMAIL` | Live shipping | Courier account |
| `SHIPROCKET_PASSWORD` | Live shipping | Courier account |
| `SHIPROCKET_PICKUP_PINCODE` | Live shipping | Warehouse PIN |
| `SHIPROCKET_PICKUP_LOCATION` | Live shipping | Pickup address name |
| `ORDER_TOKEN_SECRET` | Recommended | Signs guest order links (set a long random value) |
| `CRON_SECRET` | Recommended | Protects `/api/cron` |
| `ALLOW_DEV_PAYMENTS` | No | `1` only for an explicitly approved demo environment |
| `NODE_ENV` | Automatic | `production` disables the simulator unless the flag above is set |

Secrets belong in the platform's secret manager, never in the repository. Rotate `ORDER_TOKEN_SECRET` only when you accept invalidating old guest links.

## 3. Production topology

1. **Storefront + API:** Vercel (Next.js). Build command `npm run build` inside `apps/storefront`, output `.next`. Node 20+ runtime.
2. **Database:** Supabase Postgres. Enable Point-in-Time Recovery. Restrict network access to the app's egress IPs.
3. **Redis:** Managed Redis for rate limits, queues and distributed locks once the app runs multiple instances.
4. **Object storage:** S3-compatible bucket for product media, invoices and labels, with public read only for the media prefix.
5. **Payments:** Razorpay. Create test keys first, verify the full flow, then live keys and webhooks.
6. **Fulfilment:** Shiprocket. Confirm pickup location, weight slabs and COD serviceability.
7. **AI:** Z-AI (or swap the provider behind `lib/ai/assistant.ts`). Budget and monitor tokens.
8. **Observability:** Sentry for errors, OpenTelemetry for traces, platform logs for requests.

### Domains

- `www.brand.com` → storefront
- `admin.brand.com` → optional dedicated admin deployment (same codebase, middleware-protected)
- `api.brand.com` → optional API-only deployment

If admin and storefront share a deployment, `/admin` is protected by session + role checks and `robots.txt` disallows it.

## 4. CI/CD

`.github/workflows/ci.yml` runs on pull requests and main:

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm test`
5. `npm run build`

Deployment to Vercel is triggered from `main` after CI passes. Use preview deployments for pull requests. Database migrations must be applied separately and reviewed (the current build uses an idempotent schema initializer; a Medusa migration would use `medusa db:migrate`).

## 5. Pre-launch checklist

- [ ] Replace demo assets and verify every product claim, ingredient and label.
- [ ] Accountant signs off HSN codes, GST rates, invoice format and e-invoicing applicability.
- [ ] Razorpay test payment, failure, refund and webhook replay verified.
- [ ] Shiprocket serviceability, shipment, COD and cancellation verified.
- [ ] Order, reset and shipping emails verified end to end.
- [ ] Staff MFA enforced for owner/admin.
- [ ] `ORDER_TOKEN_SECRET` and `CRON_SECRET` set.
- [ ] Admin account renamed from demo credentials; demo data removed.
- [ ] Backups configured and a restore tested.
- [ ] Staging run of `TESTING.md` matrix with evidence recorded.
- [ ] Penetration test findings closed.

## 6. Cost estimate (indicative, USD/month)

| Item | Low traffic | Notes |
|---|---|---|
| Vercel Pro | $20 | hobby tier possible for demo only |
| Supabase Pro | $25 | includes daily backups |
| Managed Redis | $10–20 | optional until multi-instance |
| Object storage | $5 | 50 GB + egress |
| Domain | ~$1 | annualised |
| Sentry free tier | $0 | up to quota |
| Razorpay | 2% + GST | per successful transaction |
| Shiprocket | per shipment | courier-dependent |
| Z-AI / LLM | usage-based | monitor in admin AI page |

These are public-list estimates as of December 2026, not quotes. Confirm with each provider before committing.

## 7. Health checks and rollback

- `GET /api/health` should be added before production (DB `SELECT 1`, payment provider reachability optional). Currently the app has no dedicated health route; use the homepage 200 plus platform checks.
- Rollback: redeploy the previous Vercel deployment; database changes must be backward-compatible for one release. Never roll back a migration that dropped columns without a restore plan.
- Feature flags: `ai_enabled`, `require_staff_mfa`, `ALLOW_DEV_PAYMENTS`.

## 8. Backups

Supabase: enable daily backups and PITR; test a restore into a scratch project monthly. Object storage: versioning on. Keep 30 days of order exports (CSV) in a separate, access-controlled bucket.

## 9. Post-deploy smoke test

1. Load `/`, `/shop`, a product page, `/checkout`.
2. Sign in as a test customer; confirm order history loads.
3. Place a test-mode payment; verify the order, invoice and stock.
4. Create a sandbox shipment; verify the AWB and label.
5. Ask the assistant a product question; confirm live data.
6. Check `/admin` KPIs reflect the test orders.
