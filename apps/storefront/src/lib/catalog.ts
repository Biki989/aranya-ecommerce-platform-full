import { all, one } from "./db";

export type Variant = {
  id: string;
  productId: string;
  title: string;
  sku: string;
  price: number;
  stock: number;
  reserved: number;
  weight: number;
  dims: [number, number, number];
  available: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  categoryId: string;
  price: number;
  compareAt: number | null;
  taxRateBp: number;
  hsn: string;
  images: string[];
  ingredients: string[];
  badges: string[];
  rating: number;
  reviewCount: number;
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  origin: string;
  shelfLife: string;
  usage: string;
  status: string;
  variants: Variant[];
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  accent: string;
  position: number;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category_id: string;
  price_cents: number;
  compare_at_cents: number | null;
  tax_rate_bp: number;
  hsn_code: string;
  images: string;
  ingredients: string;
  badges: string;
  rating: number;
  review_count: number;
  featured: number;
  bestseller: number;
  is_new: number;
  origin: string;
  shelf_life: string;
  usage: string;
  status: string;
};

type VariantRow = {
  id: string;
  product_id: string;
  title: string;
  sku: string;
  price_cents: number;
  stock: number;
  reserved: number;
  weight_g: number;
  length_mm: number;
  breadth_mm: number;
  height_mm: number;
};

function mapVariant(v: VariantRow): Variant {
  return {
    id: v.id,
    productId: v.product_id,
    title: v.title,
    sku: v.sku,
    price: v.price_cents,
    stock: v.stock,
    reserved: v.reserved,
    weight: v.weight_g,
    dims: [v.length_mm, v.breadth_mm, v.height_mm],
    available: Math.max(0, v.stock - v.reserved),
  };
}

function mapProduct(p: ProductRow, variants: VariantRow[]): Product {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    description: p.description,
    categoryId: p.category_id,
    price: p.price_cents,
    compareAt: p.compare_at_cents,
    taxRateBp: p.tax_rate_bp,
    hsn: p.hsn_code,
    images: JSON.parse(p.images),
    ingredients: JSON.parse(p.ingredients),
    badges: JSON.parse(p.badges),
    rating: p.rating,
    reviewCount: p.review_count,
    featured: !!p.featured,
    bestseller: !!p.bestseller,
    isNew: !!p.is_new,
    origin: p.origin,
    shelfLife: p.shelf_life,
    usage: p.usage,
    status: p.status,
    variants: variants.map(mapVariant),
  };
}

function hydrateProducts(rows: ProductRow[]): Product[] {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => "?").join(",");
  const variants = all<VariantRow>(
    `SELECT * FROM product_variants WHERE product_id IN (${placeholders}) ORDER BY position`,
    ...ids
  );
  const byProduct = new Map<string, VariantRow[]>();
  for (const v of variants) {
    const list = byProduct.get(v.product_id) ?? [];
    list.push(v);
    byProduct.set(v.product_id, list);
  }
  return rows.map((r) => mapProduct(r, byProduct.get(r.id) ?? []));
}

export function getCategories(): Category[] {
  return all<Category & { position: number }>(
    "SELECT * FROM categories ORDER BY position"
  ).map((c) => ({ ...c }));
}

export function getCategory(slug: string): Category | null {
  return one<Category>("SELECT * FROM categories WHERE slug = ?", slug);
}

export type ProductFilter = {
  category?: string;
  featured?: boolean;
  bestseller?: boolean;
  isNew?: boolean;
  search?: string;
  sort?: "featured" | "newest" | "price-asc" | "price-desc" | "rating";
  availableOnly?: boolean;
  limit?: number;
  exclude?: string[];
};

export function getProducts(filter: ProductFilter = {}): Product[] {
  const where: string[] = ["p.status = 'published'"];
  const params: unknown[] = [];
  if (filter.category) {
    where.push("p.category_id = (SELECT id FROM categories WHERE slug = ?)");
    params.push(filter.category);
  }
  if (filter.featured) where.push("p.featured = 1");
  if (filter.bestseller) where.push("p.bestseller = 1");
  if (filter.isNew) where.push("p.is_new = 1");
  if (filter.exclude?.length) {
    where.push(`p.id NOT IN (${filter.exclude.map(() => "?").join(",")})`);
    params.push(...filter.exclude);
  }
  if (filter.search) {
    const q = `%${filter.search.replace(/[%_]/g, "")}%`;
    where.push(
      "(p.name LIKE ? OR p.subtitle LIKE ? OR p.ingredients LIKE ? OR p.origin LIKE ? OR p.description LIKE ?)"
    );
    params.push(q, q, q, q, q);
  }
  let sql = `SELECT p.* FROM products p WHERE ${where.join(" AND ")}`;
  if (filter.availableOnly) {
    sql += ` AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND (v.stock - v.reserved) > 0)`;
  }
  switch (filter.sort) {
    case "newest":
      sql += " ORDER BY p.is_new DESC, p.created_at DESC";
      break;
    case "price-asc":
      sql += " ORDER BY p.price_cents ASC";
      break;
    case "price-desc":
      sql += " ORDER BY p.price_cents DESC";
      break;
    case "rating":
      sql += " ORDER BY p.rating DESC";
      break;
    default:
      sql += " ORDER BY p.featured DESC, p.bestseller DESC, p.name ASC";
  }
  if (filter.limit) {
    sql += " LIMIT ?";
    params.push(filter.limit);
  }
  return hydrateProducts(all<ProductRow>(sql, ...params));
}

export function getProductBySlug(slug: string): Product | null {
  const row = one<ProductRow>("SELECT * FROM products WHERE slug = ? AND status = 'published'", slug);
  if (!row) return null;
  return hydrateProducts([row])[0] ?? null;
}

export function getProductById(id: string): Product | null {
  const row = one<ProductRow>("SELECT * FROM products WHERE id = ?", id);
  if (!row) return null;
  return hydrateProducts([row])[0] ?? null;
}

export function getVariant(variantId: string): Variant | null {
  const row = one<VariantRow>("SELECT * FROM product_variants WHERE id = ?", variantId);
  return row ? mapVariant(row) : null;
}

export function getProductImages(product: Product): { src: string; alt: string }[] {
  const list = product.images.length ? product.images : ["/images/placeholder.svg"];
  return list.map((src, i) => ({ src, alt: `${product.name} — view ${i + 1}` }));
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return getProducts({ category: undefined, exclude: [product.id], limit }).filter(
    (p) => p.categoryId === product.categoryId || p.featured
  ).slice(0, limit);
}

export type Review = {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
};

export function getReviews(productId: string): Review[] {
  return all<{
    id: string;
    product_id: string;
    author_name: string;
    rating: number;
    title: string;
    body: string;
    created_at: string;
  }>("SELECT * FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY created_at DESC", productId).map(
    (r) => ({
      id: r.id,
      productId: r.product_id,
      authorName: r.author_name,
      rating: r.rating,
      title: r.title,
      body: r.body,
      createdAt: r.created_at,
    })
  );
}

export function getFeaturedProducts(limit = 4): Product[] {
  return getProducts({ featured: true, limit });
}

export function getBestsellers(limit = 4): Product[] {
  return getProducts({ bestseller: true, limit });
}

export function getNewArrivals(limit = 4): Product[] {
  return getProducts({ isNew: true, sort: "newest", limit });
}

export function getAllProducts(): Product[] {
  return getProducts({});
}

export function getCategoryProductCounts(): Record<string, number> {
  const rows = all<{ category_id: string; n: number }>(
    "SELECT category_id, COUNT(*) AS n FROM products WHERE status = 'published' GROUP BY category_id"
  );
  return Object.fromEntries(rows.map((r) => [r.category_id, r.n]));
}
