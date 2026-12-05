import { all, one } from "./db";

export type Kpi = { label: string; value: string; sub: string };

export function getAdminOverview() {
  const revenue = one<{ total: number | null }>(
    `SELECT SUM(total_cents) AS total FROM orders
     WHERE status NOT IN ('cancelled','payment_failed') AND payment_status IN ('paid','cod_pending')`
  );
  const orderCount = one<{ n: number }>(
    `SELECT COUNT(*) AS n FROM orders WHERE status NOT IN ('cancelled','payment_failed')`
  );
  const units = one<{ n: number }>(
    `SELECT SUM(quantity) AS n FROM order_items oi JOIN orders o ON o.id = oi.order_id
     WHERE o.status NOT IN ('cancelled','payment_failed')`
  );
  const repeat = one<{ n: number }>(
    `SELECT COUNT(*) AS n FROM (SELECT customer_id FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id HAVING COUNT(*) > 1)`
  );
  const customers = one<{ n: number }>("SELECT COUNT(*) AS n FROM customers WHERE role = 'customer'");
  const returned = one<{ n: number }>("SELECT COUNT(*) AS n FROM orders WHERE status = 'returned'");
  const delivered = one<{ n: number }>(
    "SELECT COUNT(*) AS n FROM orders WHERE status IN ('delivered','returned')"
  );
  const refunds = one<{ total: number | null }>(
    "SELECT SUM(refund_cents) AS total FROM return_requests WHERE status = 'refunded'"
  );
  const lowStock = all<{ name: string; title: string; available: number }>(
    `SELECT p.name, v.title, (v.stock - v.reserved) AS available FROM product_variants v
     JOIN products p ON p.id = v.product_id
     WHERE p.status = 'published' AND (v.stock - v.reserved) < 10
     ORDER BY available ASC LIMIT 6`
  );
  const captured = one<{ total: number | null }>(
    "SELECT SUM(amount_cents) AS total FROM payments WHERE status = 'captured'"
  );
  const codPending = one<{ total: number | null }>(
    `SELECT SUM(total_cents) AS total FROM orders WHERE payment_method = 'cod' AND status NOT IN ('delivered','cancelled','returned')`
  );
  const openTickets = one<{ n: number }>("SELECT COUNT(*) AS n FROM support_tickets WHERE status = 'open'");
  const pendingPayments = one<{ n: number }>(
    "SELECT COUNT(*) AS n FROM orders WHERE payment_status = 'pending' AND status = 'payment_pending'"
  );

  const revenueByDay = all<{ day: string; total: number }>(
    `SELECT substr(placed_at, 1, 10) AS day, SUM(total_cents) AS total FROM orders
     WHERE status NOT IN ('cancelled','payment_failed')
     GROUP BY day ORDER BY day DESC LIMIT 30`
  ).reverse();

  const topProducts = all<{ name: string; qty: number; revenue: number }>(
    `SELECT p.name, SUM(oi.quantity) AS qty, SUM(oi.total_cents) AS revenue
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     JOIN orders o ON o.id = oi.order_id
     WHERE o.status NOT IN ('cancelled','payment_failed')
     GROUP BY p.id ORDER BY qty DESC LIMIT 5`
  );

  const byCategory = all<{ category: string; revenue: number }>(
    `SELECT c.name AS category, SUM(oi.total_cents) AS revenue
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     JOIN categories c ON c.id = p.category_id
     JOIN orders o ON o.id = oi.order_id
     WHERE o.status NOT IN ('cancelled','payment_failed')
     GROUP BY c.id ORDER BY revenue DESC`
  );

  const recent = all<{
    id: string;
    number: string;
    email: string;
    status: string;
    payment_status: string;
    total_cents: number;
    placed_at: string;
  }>("SELECT * FROM orders ORDER BY placed_at DESC LIMIT 6");

  return {
    revenue: revenue?.total ?? 0,
    orderCount: orderCount?.n ?? 0,
    units: units?.n ?? 0,
    repeatCustomers: repeat?.n ?? 0,
    customerCount: customers?.n ?? 0,
    returnRate: delivered?.n ? Math.round(((returned?.n ?? 0) / delivered.n) * 100) : 0,
    refunds: refunds?.total ?? 0,
    lowStock,
    captured: captured?.total ?? 0,
    codPending: codPending?.total ?? 0,
    openTickets: openTickets?.n ?? 0,
    pendingPayments: pendingPayments?.n ?? 0,
    revenueByDay,
    topProducts,
    byCategory,
    recent,
    aov: orderCount?.n ? Math.round((revenue?.total ?? 0) / orderCount.n) : 0,
  };
}

export function getRevenueSeries(days = 30): { day: string; total: number }[] {
  const rows = all<{ day: string; total: number }>(
    `SELECT substr(placed_at, 1, 10) AS day, SUM(total_cents) AS total FROM orders
     WHERE status NOT IN ('cancelled','payment_failed') AND placed_at >= datetime('now', ?)
     GROUP BY day ORDER BY day`,
    `-${days} days`
  );
  const map = new Map(rows.map((r) => [r.day, r.total]));
  const out: { day: string; total: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, total: map.get(key) ?? 0 });
  }
  return out;
}
