import { NextResponse } from "next/server";
import { getDb, all, one, transaction, nowIso } from "@/lib/db";
import { staffFor, deny } from "@/lib/admin-auth";
import { assertSameOrigin, rateLimit, clientIp, sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const staff = await staffFor("products");
  if (!staff) return deny();
  const products = all<{
    id: string;
    name: string;
    slug: string;
    status: string;
    price_cents: number;
    featured: number;
    stock: number;
  }>(
    `SELECT p.id, p.name, p.slug, p.status, p.price_cents, p.featured,
            (SELECT SUM(stock - reserved) FROM product_variants v WHERE v.product_id = p.id) AS stock
     FROM products p ORDER BY p.created_at DESC`
  );
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
  if (!rateLimit(`admin-product:${clientIp(request.headers)}`, 60, 60000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const staff = await staffFor("products");
  if (!staff) return deny();

  const body = (await request.json()) as {
    id?: string;
    name?: string;
    subtitle?: string;
    description?: string;
    categoryId?: string;
    priceRupees?: number;
    compareAtRupees?: number | null;
    taxRateBp?: number;
    hsn?: string;
    status?: string;
    featured?: boolean;
    bestseller?: boolean;
    isNew?: boolean;
    origin?: string;
    shelfLife?: string;
    usage?: string;
    images?: string;
    ingredients?: string;
    badges?: string;
    variants?: { id?: string; title: string; sku: string; priceRupees: number; stock: number; weight: number }[];
  };

  const name = sanitizeText(body.name ?? "", 160);
  const categoryId = body.categoryId ?? "";
  if (!name || !categoryId) {
    return NextResponse.json({ ok: false, error: "Name and category are required." }, { status: 400 });
  }
  const subtitle = sanitizeText(body.subtitle ?? "", 200);
  const description = sanitizeText(body.description ?? "", 8000);
  const priceCents = Math.round(Number(body.priceRupees ?? 0) * 100);
  if (!Number.isFinite(priceCents) || priceCents <= 0) {
    return NextResponse.json({ ok: false, error: "Enter a valid price in rupees." }, { status: 400 });
  }
  const splitLines = (v?: string) =>
    (v ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  try {
    return transaction(() => {
      const existing = body.id ? one<{ id: string; slug: string }>("SELECT id, slug FROM products WHERE id = ?", body.id) : null;
      const id = existing?.id ?? `prd_${Date.now()}`;
      const slug = existing?.slug ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const now = nowIso();
      const images = JSON.stringify(splitLines(body.images));
      const ingredients = JSON.stringify(splitLines(body.ingredients));
      const badges = JSON.stringify(splitLines(body.badges));

      if (existing) {
        getDb()
          .prepare(
            `UPDATE products SET name = ?, subtitle = ?, description = ?, category_id = ?, price_cents = ?,
             compare_at_cents = ?, tax_rate_bp = ?, hsn_code = ?, status = ?, featured = ?, bestseller = ?,
             is_new = ?, origin = ?, shelf_life = ?, usage = ?, images = ?, ingredients = ?, badges = ? WHERE id = ?`
          )
          .run(
            name, subtitle,
            description, categoryId, priceCents,
            body.compareAtRupees ? Math.round(Number(body.compareAtRupees) * 100) : null,
            Number(body.taxRateBp ?? 1800), sanitizeText(body.hsn ?? "", 20), body.status ?? "published",
            body.featured ? 1 : 0, body.bestseller ? 1 : 0, body.isNew ? 1 : 0,
            sanitizeText(body.origin ?? "", 120), sanitizeText(body.shelfLife ?? "", 80),
            sanitizeText(body.usage ?? "", 2000), images, ingredients, badges, id
          );
      } else {
        getDb()
          .prepare(
            `INSERT INTO products (id, slug, name, subtitle, description, category_id, brand, price_cents, compare_at_cents,
              tax_rate_bp, hsn_code, images, ingredients, badges, rating, review_count, status, featured, bestseller, is_new,
              origin, shelf_life, usage, created_at)
             VALUES (?, ?, ?, ?, ?, ?, 'Aranya', ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .run(
            id, slug, name, subtitle,
            description, categoryId, priceCents,
            body.compareAtRupees ? Math.round(Number(body.compareAtRupees) * 100) : null,
            Number(body.taxRateBp ?? 1800), sanitizeText(body.hsn ?? "", 20), images, ingredients, badges,
            body.status ?? "draft", body.featured ? 1 : 0, body.bestseller ? 1 : 0, body.isNew ? 1 : 0,
            sanitizeText(body.origin ?? "", 120), sanitizeText(body.shelfLife ?? "", 80),
            sanitizeText(body.usage ?? "", 2000), now
          );
      }

      for (const v of body.variants ?? []) {
        const variantPrice = Math.round(Number(v.priceRupees ?? 0) * 100);
        const stock = Math.max(0, Math.floor(Number(v.stock ?? 0)));
        const existingVariant = v.id ? one<{ id: string }>("SELECT id FROM product_variants WHERE id = ?", v.id) : null;
        if (existingVariant) {
          getDb()
            .prepare("UPDATE product_variants SET title = ?, sku = ?, price_cents = ?, stock = ?, weight_g = ? WHERE id = ?")
            .run(sanitizeText(v.title, 80), sanitizeText(v.sku, 60), variantPrice, stock, Math.round(Number(v.weight ?? 0)), existingVariant.id);
        } else {
          getDb()
            .prepare(
              `INSERT INTO product_variants (id, product_id, title, sku, option_name, option_value, price_cents, stock, weight_g, position)
               VALUES (?, ?, ?, ?, 'Size', ?, ?, ?, ?, 0)`
            )
            .run(`var_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, id, sanitizeText(v.title, 80), sanitizeText(v.sku, 60), sanitizeText(v.title, 80), variantPrice, stock, Math.round(Number(v.weight ?? 0)));
        }
      }

      getDb()
        .prepare(
          `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, 'product.update', ?, ?, '', ?)`
        )
        .run(staff.id, staff.email, id, JSON.stringify({ name }), now);
      return NextResponse.json({ ok: true, id });
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ ok: false, error: "Could not save the product." }, { status: 500 });
  }
}
