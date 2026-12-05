# Security

**Target:** OWASP ASVS Level 2 (web) plus OWASP LLM/agent guidance for the assistant.
**Status:** controls implemented and locally verified; **no independent penetration test has been performed**. Do not describe the platform as "pentested" or "certified".

## 1. Assets and trust boundaries

| Asset | Boundary | Risk |
|---|---|---|
| Customer PII (name, phone, address, email) | Browser ↔ app ↔ DB | Disclosure, enumeration |
| Session tokens | Browser cookie ↔ app | Hijack, fixation |
| Payment credentials | Browser ↔ Razorpay | Never stored; must stay so |
| Order and inventory integrity | App ↔ DB | Overselling, price tampering |
| Admin actions | Staff browser ↔ admin routes | Privilege escalation |
| Courier credentials | App ↔ Shiprocket | Secret leakage |
| AI prompts and tool calls | Browser ↔ assistant ↔ LLM | Prompt injection, data exfiltration |
| Infrastructure secrets | CI/CD, runtime | Exposure |

## 2. Threat model (STRIDE, condensed)

| Threat | Vector | Control |
|---|---|---|
| Spoofing | Stolen session | 256-bit token, SHA-256 hash at rest, httpOnly + SameSite=Lax + Secure, 30-day expiry, revocation, throttled last-seen |
| Tampering | Client-side price or quantity | Server recomputes totals; integer paise; DB constraints; reservation transaction |
| Repudiation | Staff denies a refund/cancellation | Append-only `audit_logs` with actor, target, meta, IP, timestamp |
| Information disclosure | Order enumeration by sequential number | Signed HMAC order token for guest links; ownership check for account links |
| Denial of service | Login/API flooding | In-memory fixed-window rate limits per IP; production should move to Redis/WAF |
| Elevation of privilege | Customer hits admin API | `requireStaff` + permission matrix on every admin route and API; role changes owner-only; last-owner protection |
| SQL injection | Malicious input | Parameterised statements only; no string-built SQL with user input |
| XSS | Product content, reviews, chat | React escaping; no `dangerouslySetInnerHTML` except JSON-LD built from server data |
| CSRF | Cross-site form posts | Origin/host check + JSON content type on every mutating route |
| SSRF | Courier/AI URLs | Fixed provider base URLs; no user-supplied URL fetches |
| Prompt injection | Chat message tries to alter instructions | Untrusted-message framing, allowlisted tools, no shell/SQL/HTTP tools, grounded context, output length cap |
| Supply chain | Vulnerable dependency | Lockfile committed; CI runs install/lint/typecheck/test/build; add Dependabot/Renovate and secret scanning before launch |

## 3. Authentication and sessions

- Passwords: scrypt with 16-byte salt and 64-byte hash; `timingSafeEqual`.
- Login: per-IP and per-account rate limits; generic error messages; audit log on failure.
- Sessions: random 32-byte token, only SHA-256 stored, 30-day expiry, revocable, last-seen throttled.
- Password reset: single-use token, 30-minute expiry, revokes all sessions after reset. Email delivery is not configured; links are logged in development only.
- Staff access: roles enforced server-side (`can()` matrix). Admin layout redirects unauthenticated users; APIs return 403.

## 4. Payments

- Razorpay order amounts come from the server-computed order total, never the client.
- Checkout verifies `HMAC-SHA256(order_id|payment_id)` with a constant-time comparison and re-checks amount and currency before confirming.
- Webhook verifies the raw body HMAC and stores `event_id` uniquely; replayed events are ignored.
- Confirmation is idempotent; a second callback cannot double-decrement stock.
- Card/UPI data never touches the app; no card fields exist.
- Development simulator is impossible to reach when live keys are configured and is disabled in production unless explicitly enabled.

## 5. Data protection

- PII is limited to what fulfilment requires. Logs redact emails/phones in assistant tool logs.
- Admin pages and APIs are `noindex`.
- Guest order links use HMAC tokens; account order pages require ownership.
- Database is not exposed through any public data API. In the Medusa/Supabase migration, disable the Supabase Data API for commerce tables and enforce RLS only for intentionally public data.

## 6. Known gaps (fix before production)

1. Content-Security-Policy is not yet enforced; only base security headers are set.
2. MFA enrollment UI is missing; `require_staff_mfa` is a stored flag only.
3. No external WAF, bot management or malware scanning for uploads (uploads are not user-facing in this build).
4. Refund API integration with Razorpay is not wired; refunds are recorded locally.
5. Email delivery (verification, reset, order updates) is not configured.
6. Rate limiting is per-process memory; use Redis at scale.
7. Dependency and secret scanning are not wired into CI.
8. No independent penetration test or load test has been run.

## 7. Incident response (summary)

See `HANDOVER.md` for the full runbook: contain (revoke sessions, disable payments), assess (audit logs, payment events), notify (affected customers, payment provider), recover (restore from backup, reconcile inventory), and post-mortem within 48 hours.
