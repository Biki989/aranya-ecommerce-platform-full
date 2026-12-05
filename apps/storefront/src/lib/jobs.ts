import { all, getDb, nowIso } from "./db";

/**
 * Releases inventory reserved by orders that never completed payment.
 * Safe to run on a schedule or opportunistically before creating a new order.
 */
export function releaseStaleReservations(maxAgeMinutes = 30): number {
  const cutoff = new Date(Date.now() - maxAgeMinutes * 60000).toISOString();
  const stale = all<{ id: string }>(
    "SELECT id FROM orders WHERE status = 'payment_pending' AND placed_at < ?",
    cutoff
  );
  let released = 0;
  for (const order of stale) {
    const items = all<{ variant_id: string; quantity: number }>(
      "SELECT variant_id, quantity FROM order_items WHERE order_id = ?",
      order.id
    );
    for (const item of items) {
      getDb()
        .prepare("UPDATE product_variants SET reserved = MAX(reserved - ?, 0) WHERE id = ?")
        .run(item.quantity, item.variant_id);
    }
    getDb()
      .prepare(
        `UPDATE orders SET status = 'cancelled', payment_status = 'failed', fulfillment_status = 'cancelled',
         cancelled_at = ?, cancel_reason = 'Payment not completed within 30 minutes' WHERE id = ?`
      )
      .run(nowIso(), order.id);
    getDb()
      .prepare(
        `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at)
         VALUES ('system', 'system', 'order.expire', ?, '{}', '', ?)`
      )
      .run(order.id, nowIso());
    released += 1;
  }
  return released;
}
