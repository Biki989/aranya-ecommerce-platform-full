# Merchant Handover

## 1. Getting started

- Storefront: `https://www.brand.com`
- Admin: `https://www.brand.com/admin` (or `admin.brand.com`)
- Sign in with the owner account. **Change the demo password immediately.**
- Demo accounts in this build: `owner@aranya.in / AranyaOwner@2026`, `ops@aranya.in / Ops@2026`, customer `demo@aranya.in / Demo@2026`.

The admin is the single place to manage products, orders, inventory, content, returns, customers, staff and settings. No code changes are required for day-to-day operations.

## 2. Daily operating guide

### Products

1. Admin → Products → open a product (or New product).
2. Edit name, subtitle, description, images (one path per line), ingredients, badges, GST rate and HSN.
3. Edit each variant's title, SKU, price and stock.
4. Save draft to review, or Save & publish.
5. Images must be uploaded to the media library (or storage) first; use the public path.

### Inventory

- Admin → Inventory shows stock, reserved and available per variant.
- Reserved units belong to unpaid orders and are released automatically after 30 minutes or on cancellation.
- Use +/− adjustments with a reason; every change is written to the ledger.
- Low stock appears on the overview; reorder before available hits zero.

### Orders and shipping

1. Admin → Orders; filter by status or search by order/email.
2. Open an order to see items, address, payment and shipment.
3. Click **Create shipment**. With Shiprocket configured this books a courier and returns an AWB; otherwise it creates a sandbox AWB.
4. Print the label from the order page.
5. Mark shipped when handed over, and delivered when confirmed.
6. Cancel only before shipping; the reason is stored in the audit log.
7. Refunds: use the refund action for paid/COD orders. Connect the Razorpay refund API before live use (currently recorded locally).

### Returns

1. Admin → Returns.
2. Review the reason and items.
3. Enter the refund amount in rupees and **Approve & restock**, or Reject.
4. Stock is restored and the order marked returned.

### Content

- Admin → Content: announcement bar, homepage hero JSON and FAQs JSON.
- Hero JSON fields: eyebrow, titleTop, titleItalic, subtitle, primaryCta, secondaryCta, image, stats.
- Product descriptions and ingredients are edited under Products.
- Changes are audit-logged. Invalid JSON is rejected.

### Customers and staff

- Admin → Customers: search and order history.
- Admin → Staff & roles: owner can change roles. Keep at least one owner.
- Roles: owner (everything), admin (products/orders/inventory/content/analytics), inventory, orders, support, marketing.

## 3. Launch readiness (merchant actions)

- [ ] Replace demo imagery with real packaging photography.
- [ ] Approve all product copy, ingredients and claims.
- [ ] Accountant approves GST rates, HSN codes and invoice layout.
- [ ] Sign off policies (privacy, terms, shipping, returns, cancellation).
- [ ] Configure Razorpay and Shiprocket accounts under the merchant's ownership.
- [ ] Remove demo orders/customers and change all staff passwords.
- [ ] Enrol staff in MFA (requires the MFA UI build).

## 4. Incident response

| Severity | Examples | First actions |
|---|---|---|
| SEV-1 | Payments failing, site down, data breach | Disable checkout, revoke sessions, contact provider, notify customers |
| SEV-2 | Orders not syncing, courier outage | Check webhooks, reconcile manually, pause shipping |
| SEV-3 | Single customer issue, content error | Fix in admin, reply within one working day |

**Payment incident:** put the site in maintenance mode (or disable payment), verify Razorpay status, reconcile `payments` vs provider, do not manually mark orders paid without evidence.

**Data incident:** revoke all sessions, rotate secrets, preserve audit logs, restore from the last clean backup, notify affected customers and the authorities as required by applicable law.

**Post-mortem:** within 48 hours, document timeline, root cause, customer impact, fixes and prevention.

## 5. Backup and restore

- Database: daily Supabase backups + PITR; test a restore monthly into a scratch project.
- Media: storage versioning; retain 30 days.
- Before any destructive admin action, export orders (CSV) and products.

Restore drill:

1. Restore the latest backup into a scratch database.
2. Point a staging deployment at it.
3. Verify order totals, stock and invoice generation.
4. Record the duration and gaps.

## 6. Support playbook

- **Where is my order?** Ask for the order number or email; check Admin → Orders and the shipment timeline.
- **Payment taken, no order?** Check Razorpay dashboard and `payment_events`; if captured, confirm the order manually after verifying the amount.
- **Damaged item:** request photos within 48 hours; approve a return or replacement.
- **Wrong address:** cancel before shipping; re-place the order.
- **Refund timing:** 5–7 working days after inspection, to the original method.
- **Allergen question:** never give medical advice; point to the ingredient list and suggest a professional.

## 7. Training checklist for staff

- [ ] Sign in, change password, understand role limits.
- [] Add a product and publish it.
- [] Adjust stock with a reason.
- [] Process an order end to end (payment → shipment → delivery).
- [ ] Cancel an order and explain the stock effect.
- [ ] Approve a return and restock.
- [ ] Edit the announcement and one FAQ.
- [ ] Download an invoice and check the GST split.
- [ ] Handle a customer tracking request.
- [ ] Know when to escalate to the owner.

## 8. Maintenance calendar

| Cadence | Task |
|---|---|
| Daily | Review failed payments, pending shipments, low stock, open tickets |
| Weekly | Reconcile Razorpay and COD; check refunds; review AI logs |
| Monthly | Restore drill, dependency updates, password/secret review |
| Quarterly | Access review, disaster-recovery test, cost review |
| Annually | Legal/policy review, penetration test, insurance review |
