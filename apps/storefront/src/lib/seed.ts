import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import { splitTaxInclusive } from "./money";

type VariantSeed = {
  id: string;
  title: string;
  sku: string;
  price: number;
  stock: number;
  weight: number;
  dims: [number, number, number];
};

type ProductSeed = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  price: number;
  compareAt?: number;
  taxRateBp: number;
  hsn: string;
  images: string[];
  ingredients: string[];
  badges: string[];
  featured?: boolean;
  bestseller?: boolean;
  isNew?: boolean;
  origin: string;
  shelfLife: string;
  usage: string;
  variants: VariantSeed[];
};

const img = (...names: string[]) => names.map((n) => `/images/${n}.webp`);

const products: ProductSeed[] = [
  {
    id: "prd_wild_forest",
    slug: "wild-forest-honey",
    name: "Wild Forest Honey",
    subtitle: "Raw, unfiltered, single-origin",
    description:
      "Our signature honey comes from forest apiaries in the Western Ghats, where bees forage on wild blossoms through the season. It is strained, never heated, and bottled in small runs so each jar carries the character of its harvest.\n\nExpect a deep amber colour, a slow pour and a finish that leans toward molasses and toasted grain. Because we do not blend to a fixed profile, colour and flavour shift gently from batch to batch.",
    category: "honey",
    price: 84900,
    compareAt: 99900,
    taxRateBp: 500,
    hsn: "0409.00",
    images: img("prod-wild-forest-honey", "lifestyle-stone", "ingredient-honeycomb"),
    ingredients: ["Raw wild forest honey (100%)"],
    badges: ["Bestseller", "Single-origin"],
    featured: true,
    bestseller: true,
    origin: "Western Ghats, India",
    shelfLife: "24 months from harvest",
    usage: "Drizzle over warm toast, stir into tea below 40°C, or finish a cheese board. Crystallisation is natural; warm the jar gently to return it to a liquid state.",
    variants: [
      { id: "var_wild_250", title: "250 g", sku: "ARY-HN-WF-250", price: 54900, stock: 46, weight: 390, dims: [65, 65, 95] },
      { id: "var_wild_500", title: "500 g", sku: "ARY-HN-WF-500", price: 84900, stock: 38, weight: 740, dims: [75, 75, 110] },
      { id: "var_wild_1000", title: "1 kg", sku: "ARY-HN-WF-1000", price: 149900, stock: 14, weight: 1420, dims: [90, 90, 130] },
    ],
  },
  {
    id: "prd_acacia",
    slug: "acacia-honey",
    name: "Acacia Honey",
    subtitle: "Light, floral, slow to crystallise",
    description:
      "Acacia honey is harvested over a short bloom window, which keeps its colour pale and its flavour delicate. It is the quietest honey in our range — vanilla and fresh pear, with almost no bitterness.\n\nWe keep it raw and unfiltered, so the jar may carry fine pollen and a soft haze. That is the honey, not a flaw.",
    category: "honey",
    price: 69900,
    taxRateBp: 500,
    hsn: "0409.00",
    images: img("prod-acacia-honey", "cat-honey", "ingredient-honeycomb"),
    ingredients: ["Raw acacia honey (100%)"],
    badges: ["Limited harvest"],
    isNew: true,
    origin: "Acacia groves, North India",
    shelfLife: "24 months from harvest",
    usage: "A gentle sweetener for yoghurt, fresh cheese and light teas. Its mild flavour makes it a good first honey for children over one year.",
    variants: [
      { id: "var_acacia_250", title: "250 g", sku: "ARY-HN-AC-250", price: 69900, stock: 32, weight: 390, dims: [65, 65, 95] },
      { id: "var_acacia_500", title: "500 g", sku: "ARY-HN-AC-500", price: 119900, stock: 21, weight: 740, dims: [75, 75, 110] },
    ],
  },
  {
    id: "prd_honeycomb",
    slug: "raw-honeycomb-jar",
    name: "Raw Honeycomb Jar",
    subtitle: "Comb and honey, exactly as built",
    description:
      "A piece of fresh comb sits inside each jar, surrounded by the same harvest's honey. Cut a square, let it melt over warm bread, or add it to a cheese board where the wax comb can be chewed.\n\nThe comb is fragile by nature, so some breakage in transit is normal and does not affect the honey.",
    category: "honey",
    price: 109900,
    taxRateBp: 500,
    hsn: "0409.00",
    images: img("prod-honeycomb", "ingredient-honeycomb", "cat-honey"),
    ingredients: ["Raw honey", "Fresh beeswax comb"],
    badges: ["Small batch"],
    isNew: true,
    featured: true,
    origin: "Western Ghats, India",
    shelfLife: "18 months from harvest",
    usage: "Spoon directly from the jar. Store away from direct sunlight; the comb softens in warm weather.",
    variants: [
      { id: "var_comb_400", title: "400 g", sku: "ARY-HN-CB-400", price: 109900, stock: 27, weight: 620, dims: [80, 80, 105] },
    ],
  },
  {
    id: "prd_lavender_soap",
    slug: "lavender-oatmeal-soap",
    name: "Lavender & Oatmeal Soap",
    subtitle: "Cold-processed, 100 g bar",
    description:
      "A rustic bar made with olive oil, coconut oil and a generous measure of finely milled oatmeal. Dried lavender buds sit on the surface and a low dose of steam-distilled lavender oil keeps the scent soft rather than perfumed.\n\nEach bar is poured by hand and cured for four weeks, so the edges and swirl differ from batch to batch.",
    category: "soap",
    price: 34900,
    compareAt: 39900,
    taxRateBp: 1800,
    hsn: "3401.11",
    images: img("prod-lavender-soap", "cat-soap", "lifestyle-stone"),
    ingredients: ["Sodium olivate", "Sodium cocoate", "Aqua", "Oryza sativa (rice) bran oil", "Avena sativa (oat) kernel meal", "Lavandula angustifolia oil", "Dried lavender buds"],
    badges: ["Bestseller", "Cold-processed"],
    featured: true,
    bestseller: true,
    origin: "Made in Pune, India",
    shelfLife: "18 months",
    usage: "Work into a lather with water, rinse well. Keep the bar dry between uses to extend its life. For external use only.",
    variants: [
      { id: "var_lav_1", title: "Single bar · 100 g", sku: "ARY-SP-LV-100", price: 34900, stock: 84, weight: 120, dims: [75, 55, 40] },
      { id: "var_lav_3", title: "Pack of 3 · 300 g", sku: "ARY-SP-LV-300", price: 89900, stock: 30, weight: 360, dims: [120, 90, 60] },
    ],
  },
  {
    id: "prd_charcoal_soap",
    slug: "charcoal-tea-tree-soap",
    name: "Charcoal & Tea Tree Soap",
    subtitle: "Deep-cleansing, 100 g bar",
    description:
      "Activated bamboo charcoal gives this bar its matte black colour and a soft, fine grain. Tea tree oil is dosed low, so the scent is green and clean without lingering.\n\nA high olive-oil content keeps the lather creamy despite the charcoal, and the bar is cured for four weeks before it leaves the studio.",
    category: "soap",
    price: 34900,
    taxRateBp: 1800,
    hsn: "3401.11",
    images: img("prod-charcoal-soap", "cat-soap", "lifestyle-stone"),
    ingredients: ["Sodium olivate", "Sodium cocoate", "Aqua", "Activated bamboo charcoal", "Melaleuca alternifolia (tea tree) oil", "Shea butter"],
    badges: ["Cold-processed"],
    bestseller: true,
    origin: "Made in Pune, India",
    shelfLife: "18 months",
    usage: "Lather with water and rinse. Avoid the eye area. For external use only.",
    variants: [
      { id: "var_char_1", title: "Single bar · 100 g", sku: "ARY-SP-CH-100", price: 34900, stock: 58, weight: 120, dims: [75, 55, 40] },
      { id: "var_char_3", title: "Pack of 3 · 300 g", sku: "ARY-SP-CH-300", price: 89900, stock: 18, weight: 360, dims: [120, 90, 60] },
    ],
  },
  {
    id: "prd_rose_soap",
    slug: "rose-goat-milk-soap",
    name: "Rose & Goat Milk Soap",
    subtitle: "Creamy, lightly scented, 100 g",
    description:
      "Goat milk goes into this bar at trace, adding a soft creaminess to the lather. Cold-pressed sweet almond oil and a few dried rose petals complete a bar that is gentle enough for daily use on most skin.\n\nThe scent is a quiet rose from natural extract, not a strong perfume.",
    category: "soap",
    price: 39900,
    taxRateBp: 1800,
    hsn: "3401.11",
    images: img("prod-rose-soap", "cat-soap", "lifestyle-stone"),
    ingredients: ["Sodium olivate", "Sodium cocoate", "Goat milk", "Aqua", "Prunus dulcis (sweet almond) oil", "Rosa damascena extract", "Dried rose petals"],
    badges: ["New", "Cold-processed"],
    isNew: true,
    origin: "Made in Pune, India",
    shelfLife: "18 months",
    usage: "Lather with water and rinse. For external use only. Patch-test if you have sensitive skin.",
    variants: [
      { id: "var_rose_1", title: "Single bar · 100 g", sku: "ARY-SP-RS-100", price: 39900, stock: 44, weight: 120, dims: [75, 55, 40] },
      { id: "var_rose_3", title: "Pack of 3 · 300 g", sku: "ARY-SP-RS-300", price: 104900, stock: 16, weight: 360, dims: [120, 90, 60] },
    ],
  },
  {
    id: "prd_almond_oil",
    slug: "sweet-almond-oil",
    name: "Cold-Pressed Sweet Almond Oil",
    subtitle: "Golden, lightweight, 100 ml",
    description:
      "Almonds are cold-pressed in small lots and the oil is filtered once before bottling. The result is a pale gold oil with a faint, sweet nuttiness and a weight that sinks in without a greasy finish.\n\nWe bottle in amber glass to protect the oil from light, and batch-code every bottle.",
    category: "oils",
    price: 64900,
    taxRateBp: 1800,
    hsn: "1515.50",
    images: img("prod-almond-oil", "cat-oils", "lifestyle-stone"),
    ingredients: ["Prunus dulcis (sweet almond) oil (100%)"],
    badges: ["Cold-pressed", "Amber glass"],
    featured: true,
    origin: "Cold-pressed in Rajasthan, India",
    shelfLife: "12 months",
    usage: "Massage a few drops into damp skin after bathing, or use as a simple makeup remover. Avoid use if you have a tree-nut allergy.",
    variants: [
      { id: "var_alm_100", title: "100 ml", sku: "ARY-OL-AL-100", price: 64900, stock: 63, weight: 210, dims: [45, 45, 135] },
      { id: "var_alm_200", title: "200 ml", sku: "ARY-OL-AL-200", price: 109900, stock: 29, weight: 360, dims: [55, 55, 160] },
    ],
  },
  {
    id: "prd_jojoba_oil",
    slug: "jojoba-vitamin-e-oil",
    name: "Jojoba & Vitamin E Face Oil",
    subtitle: "Light, fast-absorbing, 30 ml",
    description:
      "Jojoba is technically a liquid wax, which is why it feels less oily than most plant oils. We blend it with a small measure of vitamin E and bottle it in glass with a dropper for a controlled, few-drop application.\n\nThe scent is nearly neutral — the character comes from the jojoba itself.",
    category: "oils",
    price: 79900,
    taxRateBp: 1800,
    hsn: "3304.91",
    images: img("prod-jojoba-oil", "cat-oils", "lifestyle-stone"),
    ingredients: ["Simmondsia chinensis (jojoba) seed oil", "Tocopherol (vitamin E)"],
    badges: ["New", "Dropper bottle"],
    isNew: true,
    origin: "Bottled in Pune, India",
    shelfLife: "12 months",
    usage: "Warm two to three drops between palms and press into clean skin, morning or night. For external use only.",
    variants: [
      { id: "var_joj_30", title: "30 ml", sku: "ARY-OL-JJ-030", price: 79900, stock: 51, weight: 90, dims: [35, 35, 100] },
    ],
  },
  {
    id: "prd_sunflower_oil",
    slug: "cold-pressed-sunflower-oil",
    name: "Cold-Pressed Sunflower Oil",
    subtitle: "Everyday cooking oil, 1 litre",
    description:
      "Sunflower seeds are pressed without solvents and the oil is left unrefined, so it keeps a light, nutty character and a naturally golden colour. Use it for low to medium-heat cooking, dressings and finishing.\n\nThis is a food oil, produced in a facility that also handles nuts and sesame.",
    category: "oils",
    price: 49900,
    taxRateBp: 500,
    hsn: "1512.11",
    images: img("prod-sunflower-oil", "cat-oils", "lifestyle-stone"),
    ingredients: ["Cold-pressed sunflower seed oil (100%)"],
    badges: ["Food grade", "Solvent-free"],
    origin: "Cold-pressed in Maharashtra, India",
    shelfLife: "9 months",
    usage: "Suitable for sautéing, dressings and baking. Store away from heat and use within three months of opening.",
    variants: [
      { id: "var_sun_1", title: "1 litre", sku: "ARY-OL-SF-1000", price: 49900, stock: 72, weight: 1050, dims: [80, 80, 250] },
      { id: "var_sun_5", title: "5 litre", sku: "ARY-OL-SF-5000", price: 219900, stock: 11, weight: 5000, dims: [150, 150, 300] },
    ],
  },
  {
    id: "prd_ritual_set",
    slug: "the-ritual-set",
    name: "The Ritual Set",
    subtitle: "Honey, soap and oil in one box",
    description:
      "A boxed introduction to the range: a 250 g jar of Wild Forest Honey, a Lavender & Oatmeal soap bar and a 100 ml bottle of Sweet Almond Oil, wrapped in black tissue and packed in a rigid keepsake box.\n\nThe set is assembled to order, so the soap and honey always leave the studio within days of each other.",
    category: "gifts",
    price: 199900,
    compareAt: 264500,
    taxRateBp: 1800,
    hsn: "9817.00",
    images: img("prod-ritual-set", "cat-gifts", "lifestyle-stone"),
    ingredients: ["Wild Forest Honey 250 g", "Lavender & Oatmeal Soap 100 g", "Sweet Almond Oil 100 ml"],
    badges: ["Gift ready", "Save 24%"],
    featured: true,
    bestseller: true,
    origin: "Assembled in Pune, India",
    shelfLife: "See individual products",
    usage: "A ready-to-gift set. Add a note at checkout and we will include a handwritten card.",
    variants: [
      { id: "var_ritual_1", title: "Set of 3", sku: "ARY-GT-RS-001", price: 199900, stock: 35, weight: 1150, dims: [220, 180, 110] },
    ],
  },
];

const reviews = [
  { product: "prd_wild_forest", name: "Meera K.", rating: 5, title: "Deep and malty", body: "This is nothing like the supermarket honey I grew up with. It is thick, dark and almost smoky. The jar is heavy and feels like it will last." },
  { product: "prd_wild_forest", name: "Arjun S.", rating: 5, title: "Beautiful pour", body: "Arrived well packed with no leakage. I have been having a spoon every morning with warm water. The flavour is rich without being overly sweet." },
  { product: "prd_lavender_soap", name: "Neha R.", rating: 5, title: "Gentle and softly scented", body: "The oatmeal gives it a light scrub and the lavender is subtle, not perfumed. My bar has kept its shape because it dries well on the dish." },
  { product: "prd_lavender_soap", name: "Farah A.", rating: 4, title: "Lovely texture", body: "Creamy lather and a clean rinse. I would love a bigger bar option, but the three-pack solves that." },
  { product: "prd_charcoal_soap", name: "Rohit M.", rating: 5, title: "Does not dry the skin", body: "I expected charcoal to be drying but this bar is surprisingly creamy. The scent fades quickly, which I prefer." },
  { product: "prd_almond_oil", name: "Sanaa I.", rating: 5, title: "A little goes a long way", body: "Light, nearly scentless and absorbs fast. The dropper bottle is practical and the glass feels substantial." },
  { product: "prd_ritual_set", name: "Kavya N.", rating: 5, title: "Giftable and thoughtful", body: "Bought this for my mother. The box is elegant, everything was intact, and the handwritten note was a nice touch." },
  { product: "prd_ritual_set", name: "Devika P.", rating: 4, title: "Beautiful set", body: "The honey is the standout. I would have liked the option to choose which soap is included." },
  { product: "prd_sunflower_oil", name: "Imran B.", rating: 5, title: "Good everyday oil", body: "Clean, light taste and a golden colour. It works well for everyday cooking. The five-litre tin is good value." },
  { product: "prd_honeycomb", name: "Tara V.", rating: 5, title: "A treat", body: "The comb arrived intact. It looks beautiful on a cheese board and tastes like the inside of a hive." },
];

const faqs = [
  {
    q: "How long does delivery take?",
    a: "Orders placed before 1 pm IST dispatch the same working day. Metro cities usually receive parcels in 2 to 4 working days; the rest of India in 4 to 8 working days. You will receive a tracking link by email as soon as the shipment is collected.",
  },
  {
    q: "Is cash on delivery available?",
    a: "Yes, cash on delivery is available on eligible PIN codes for orders below ₹5,000. A ₹49 handling fee applies. You can see whether COD is available for your PIN code at checkout.",
  },
  {
    q: "How should I store the honey?",
    a: "Keep the jar tightly closed in a cool, dry place away from direct sunlight. Raw honey may crystallise over time — this is natural. Place the jar in warm water (below 40°C) to gently re-liquefy it.",
  },
  {
    q: "Are your products suitable for sensitive skin?",
    a: "Our soap is made with a high olive-oil content and no synthetic colour. Every skin is different, so we recommend a patch test on the inner arm before first use. Discontinue if irritation occurs. Product information is general and is not medical advice.",
  },
  {
    q: "What is your return policy?",
    a: "Unopened, sealed products can be returned within 7 days of delivery. For hygiene reasons we cannot accept opened soap, oil or honey. If something arrives damaged, contact us within 48 hours with photographs and we will arrange a replacement or refund.",
  },
  {
    q: "Do you provide a GST invoice?",
    a: "Yes. Every order includes a GST invoice with the seller's GSTIN, HSN codes and the applicable CGST/SGST or IGST split. You can download it from your account or from the order confirmation page.",
  },
  {
    q: "Are the products certified organic?",
    a: "We describe our sourcing and processing honestly on each product page. We do not claim organic certification unless it is displayed with a valid certificate number on the product. If certification matters to you, write to us and we will share the current documentation.",
  },
  {
    q: "Can I change or cancel my order?",
    a: "Orders can be cancelled before they are packed. Once a shipment label is created, cancellation is no longer possible. Contact care@aranya.in with your order number and we will help.",
  },
];

const policies: Record<string, { title: string; updated: string; body: string[] }> = {
  privacy: {
    title: "Privacy Policy",
    updated: "2026-11-01",
    body: [
      "We collect only the information needed to fulfil your order: your name, email, phone number, delivery address and order history. Payment card data never touches our servers; it is handled by our payment provider.",
      "We use your email to send order updates and, only if you opt in, occasional newsletters. You can unsubscribe at any time. We do not sell personal data to third parties.",
      "You may request a copy of your data or ask us to delete your account by writing to care@aranya.in. Some records must be retained for tax and accounting requirements under applicable Indian law.",
      "Cookies are used to keep your cart and session working and to understand aggregate site performance. You can block cookies in your browser; the checkout requires session cookies to function.",
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "2026-11-01",
    body: [
      "By placing an order you confirm that you are at least 18 years old and that the delivery information provided is accurate. All products are intended for personal use and not for resale without written permission.",
      "Prices are in Indian rupees and include applicable GST. We reserve the right to correct pricing errors and to cancel orders affected by them, with a full refund.",
      "Product images are representative. Raw and handmade products vary in colour, texture and scent between batches; this is not a defect.",
      "These terms are governed by the laws of India. Disputes are subject to the jurisdiction of the courts at Pune, Maharashtra.",
    ],
  },
  shipping: {
    title: "Shipping Policy",
    updated: "2026-11-01",
    body: [
      "We ship across India through partnered courier services. Orders are processed Monday to Saturday, excluding public holidays.",
      "Standard shipping is ₹49 and is complimentary on orders above ₹999 after discounts. Express shipping, where available, is ₹149. Cash on delivery carries a ₹49 handling fee.",
      "Delivery estimates are 2 to 4 working days for metro cities and 4 to 8 working days elsewhere. Remote PIN codes may take longer. Delays caused by weather, strikes or courier disruptions are outside our control, and we will share tracking as soon as the parcel is collected.",
      "If a package is returned to us because of an incorrect address or repeated non-delivery, re-shipping is charged at actual cost.",
    ],
  },
  returns: {
    title: "Cancellation, Return & Refund Policy",
    updated: "2026-11-01",
    body: [
      "You may cancel an order before it is packed. Once packed, the order can no longer be cancelled but may be returned under this policy.",
      "Unopened, sealed products may be returned within 7 days of delivery. For hygiene and safety reasons, opened honey, oil, soap and lip products cannot be returned. Gift sets must be complete and unopened.",
      "To start a return, write to care@aranya.in with your order number and the reason. We will arrange a reverse pickup where serviceable, or share a shipping address. Refunds are processed to the original payment method within 5 to 7 working days after we receive and inspect the item.",
      "Damaged or incorrect items must be reported within 48 hours of delivery with photographs. We will replace or refund them at no cost to you.",
    ],
  },
};

export function runSeed(db: DatabaseSync) {
  const now = new Date();
  const iso = (d: Date) => d.toISOString();
  const daysAgo = (n: number) => iso(new Date(now.getTime() - n * 86400000));
  const daysAgoDate = (n: number) => new Date(now.getTime() - n * 86400000);

  const insertCategory = db.prepare(
    `INSERT INTO categories (id, slug, name, tagline, description, image, accent, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const categories = [
    { id: "cat_honey", slug: "honey", name: "Honey", tagline: "Raw, unfiltered, single-origin", description: "Honey as the bees made it — strained, never heated, and bottled by harvest.", image: "/images/cat-honey.webp", accent: "#DB921F", position: 1 },
    { id: "cat_soap", slug: "soap", name: "Handmade Soap", tagline: "Cold-processed in small batches", description: "Olive-oil based bars, cured for four weeks and poured by hand.", image: "/images/cat-soap.webp", accent: "#2847C7", position: 2 },
    { id: "cat_oils", slug: "oils", name: "Cold-Pressed Oils", tagline: "Pressed without solvents", description: "Golden, small-lot oils for skin and kitchen, bottled in amber glass.", image: "/images/cat-oils.webp", accent: "#A86A0D", position: 3 },
    { id: "cat_gifts", slug: "gifts", name: "Gift Sets", tagline: "Composed for giving", description: "Boxed sets that bring the range together, assembled to order.", image: "/images/cat-gifts.webp", accent: "#17191F", position: 4 },
  ];
  for (const c of categories) {
    insertCategory.run(c.id, c.slug, c.name, c.tagline, c.description, c.image, c.accent, c.position);
  }

  const insertProduct = db.prepare(
    `INSERT INTO products (id, slug, name, subtitle, description, category_id, brand, price_cents, compare_at_cents, tax_rate_bp, hsn_code, images, ingredients, badges, rating, review_count, status, featured, bestseller, is_new, origin, shelf_life, usage, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'Aranya', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertVariant = db.prepare(
    `INSERT INTO product_variants (id, product_id, title, sku, option_name, option_value, price_cents, stock, weight_g, length_mm, breadth_mm, height_mm, position)
     VALUES (?, ?, ?, ?, 'Size', ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertLedger = db.prepare(
    `INSERT INTO inventory_ledger (variant_id, delta, reason, reference, created_at) VALUES (?, ?, ?, ?, ?)`
  );

  for (const p of products) {
    const rating = reviews.filter((r) => r.product === p.id).reduce((a, r) => a + r.rating, 0);
    const count = reviews.filter((r) => r.product === p.id).length;
    insertProduct.run(
      p.id, p.slug, p.name, p.subtitle, p.description, `cat_${p.category}`, p.price,
      p.compareAt ?? null, p.taxRateBp, p.hsn, JSON.stringify(p.images),
      JSON.stringify(p.ingredients), JSON.stringify(p.badges), count ? rating / count : 0,
      count, p.featured ? 1 : 0, p.bestseller ? 1 : 0, p.isNew ? 1 : 0,
      p.origin, p.shelfLife, p.usage, daysAgo(120)
    );
    p.variants.forEach((v, i) => {
      insertVariant.run(v.id, p.id, v.title, v.sku, v.title, v.price, v.stock, v.weight, v.dims[0], v.dims[1], v.dims[2], i);
      insertLedger.run(v.id, v.stock, "opening_stock", "seed", daysAgo(120));
    });
  }

  const insertReview = db.prepare(
    `INSERT INTO reviews (id, product_id, customer_id, author_name, rating, title, body, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'approved', ?)`
  );
  reviews.forEach((r, i) => {
    insertReview.run(`rev_${i}`, r.product, null, r.name, r.rating, r.title, r.body, daysAgo(30 - i));
  });

  // ---- customers & staff ----
  const insertCustomer = db.prepare(
    `INSERT INTO customers (id, email, password_hash, first_name, last_name, phone, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertCustomer.run("cus_owner", "owner@aranya.in", hashPassword("AranyaOwner@2026"), "Aarav", "Mehta", "", "owner", daysAgo(400));
  insertCustomer.run("cus_ops", "ops@aranya.in", hashPassword("Ops@2026"), "Sneha", "Rao", "", "orders", daysAgo(320));
  insertCustomer.run("cus_demo", "demo@aranya.in", hashPassword("Demo@2026"), "Ananya", "Iyer", "9845012345", "customer", daysAgo(240));

  const insertAddress = db.prepare(
    `INSERT INTO addresses (id, customer_id, label, full_name, phone, line1, line2, city, state, state_code, pincode, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertAddress.run("adr_demo_1", "cus_demo", "Home", "Ananya Iyer", "9845012345", "14, 3rd Cross, Indiranagar", "", "Bengaluru", "Karnataka", "KA", "560038", 1);
  insertAddress.run("adr_demo_2", "cus_demo", "Work", "Ananya Iyer", "9845012345", "Level 6, WeWork Galaxy", "Residency Road", "Bengaluru", "Karnataka", "KA", "560025", 0);

  // ---- coupons ----
  const insertCoupon = db.prepare(
    `INSERT INTO coupons (code, kind, value, min_subtotal_cents, max_discount_cents, usage_limit, used_count, starts_at, ends_at, active) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, 1)`
  );
  insertCoupon.run("WELCOME10", "percentage", 1000, 49900, null, 500, daysAgo(200), daysAgoDate(-365).toISOString());
  insertCoupon.run("RAW15", "percentage", 1500, 99900, 50000, 200, daysAgo(90), daysAgoDate(-180).toISOString());
  insertCoupon.run("FESTIVE250", "fixed", 25000, 129900, null, 300, daysAgo(60), daysAgoDate(-120).toISOString());

  // ---- settings ----
  const insertSetting = db.prepare(`INSERT INTO settings (key, value) VALUES (?, ?)`);
  const settings: Record<string, string> = {
    order_sequence_2026: "122",
    seller_name: "Aranya Botanicals Pvt. Ltd.",
    seller_legal_name: "Aranya Botanicals Private Limited",
    seller_address: "14, Estate Road, Kothrud, Pune, Maharashtra 411038",
    seller_gstin: "27AAACA0000A1Z5",
    seller_state: "Maharashtra",
    seller_state_code: "27",
    support_email: "care@aranya.in",
    support_phone: "",
    free_shipping_threshold_cents: "99900",
    shipping_standard_cents: "4900",
    shipping_express_cents: "14900",
    cod_fee_cents: "4900",
    announcement: "Complimentary shipping on orders above ₹999 · Cash on delivery available across India",
    ai_enabled: "1",
    ai_provider: "z-ai",
    require_staff_mfa: "0",
  };
  Object.entries(settings).forEach(([k, v]) => insertSetting.run(k, v));

  // ---- content ----
  const insertContent = db.prepare(`INSERT INTO content (key, value, updated_at) VALUES (?, ?, ?)`);
  insertContent.run("hero", JSON.stringify({
    eyebrow: "Raw · Wild · Unrefined",
    titleTop: "The Art of",
    titleItalic: "Nature",
    subtitle: "Single-origin honey, cold-pressed oils and small-batch soap — made from what the land gives, and nothing it doesn't.",
    primaryCta: { label: "Shop the collection", href: "/shop" },
    secondaryCta: { label: "Explore ingredients", href: "/ingredients" },
    image: "/images/hero-honey.webp",
    stats: [
      { value: "04", label: "ingredient categories" },
      { value: "48", label: "hours, seed to press" },
      { value: "01", label: "origin, every jar" },
    ],
  }), daysAgo(30));
  insertContent.run("story", JSON.stringify({
    eyebrow: "Our craft",
    title: "From the forest floor to your shelf.",
    body: [
      "Aranya began with a single estate and a simple refusal: to stop correcting what nature had already got right. We work with beekeepers and growers we know by name, and we keep every run small enough to taste.",
      "Honey is strained and bottled, never heated. Soap is poured by hand and cured for four weeks. Oils are pressed in small lots and bottled in amber glass. It is slower work, and it shows in the jar.",
    ],
    steps: [
      { n: "01", title: "Source", text: "We buy from named estates and apiaries, not anonymous commodity markets." },
      { n: "02", title: "Harvest", text: "Each harvest is kept separate so its colour and character stay intact." },
      { n: "03", title: "Make", text: "Low-heat, small-batch processing, with no shortcut to shelf life." },
      { n: "04", title: "Bottle", text: "Glass, paper and tin where we can; every batch is coded by hand." },
    ],
    image: "/images/story-apiary.webp",
    aside: "Every jar carries a batch code. Write to us and we will tell you which harvest it came from.",
  }), daysAgo(30));
  insertContent.run("ingredients", JSON.stringify({
    eyebrow: "Inside the jar",
    title: "What is in it, and where it comes from.",
    intro: "No borrowed claims. These are the materials we actually use, described as plainly as we can.",
    disclaimer: "Product information is provided for general purposes and is not medical advice. If you have an allergy, check the full ingredient list before use.",
    tabs: [
      { id: "honey", label: "Honey", image: "/images/ingredient-honeycomb.webp", title: "Raw, unheated honey", facts: ["Strained, never heated above hive temperature", "Single-origin, batch-coded", "Colour and flavour vary naturally by harvest"], text: "Honey is a single-ingredient food. We do not add anything to it, and we do not blend harvests to force a uniform colour." },
      { id: "oats", label: "Oatmeal", image: "/images/ingredient-oats.webp", title: "Colloidal oatmeal", facts: ["Finely milled whole-grain oats", "Added at trace for a soft texture", "Batch-documented"], text: "Oatmeal gives the Lavender bar its gentle grain. It is milled finely so it suspends evenly through the soap rather than settling." },
      { id: "almond", label: "Almond", image: "/images/prod-almond-oil.webp", title: "Cold-pressed almond oil", facts: ["Pressed from Prunus dulcis kernels", "Filtered once, not refined", "Bottled in amber glass"], text: "The oil is pressed in small lots and bottled in amber glass to protect it from light. Its scent is faintly sweet and nutty." },
      { id: "lavender", label: "Lavender", image: "/images/cat-soap.webp", title: "Lavender, dosed low", facts: ["Steam-distilled Lavandula angustifolia", "Used at a low percentage", "Dried buds on the surface"], text: "We use lavender oil sparingly so the bar smells of the plant, not of perfume. The dried buds are added by hand at pour." },
    ],
  }), daysAgo(30));
  insertContent.run("faqs", JSON.stringify(faqs), daysAgo(30));
  insertContent.run("policies", JSON.stringify(policies), daysAgo(30));
  insertContent.run("footer", JSON.stringify({
    blurb: "Small-batch honey, soap and cold-pressed oils from named estates and apiaries across India.",
    columns: [
      { title: "Shop", links: [{ label: "Honey", href: "/category/honey" }, { label: "Soap", href: "/category/soap" }, { label: "Oils", href: "/category/oils" }, { label: "Gift sets", href: "/category/gifts" }, { label: "All products", href: "/shop" }] },
      { title: "The brand", links: [{ label: "Our story", href: "/about" }, { label: "Ingredients", href: "/ingredients" }, { label: "Journal", href: "/journal" }, { label: "Reviews", href: "/reviews" }] },
      { title: "Help", links: [{ label: "Contact", href: "/contact" }, { label: "Shipping", href: "/shipping-policy" }, { label: "Returns", href: "/returns-policy" }, { label: "FAQs", href: "/faq" }] },
    ],
    legal: [{ label: "Privacy", href: "/privacy-policy" }, { label: "Terms", href: "/terms" }, { label: "GST invoice", href: "/faq" }],
    note: "Product information is general and is not medical advice. Prices include applicable GST.",
  }), daysAgo(30));

  // ---- demo orders (real transactional rows used by analytics) ----
  const orderSpecs: { days: number; items: [string, number][]; status: string; method: string; customer: string | null; state: string }[] = [
    { days: 2, items: [["var_wild_500", 1], ["var_lav_1", 2]], status: "confirmed", method: "razorpay", customer: "cus_demo", state: "Karnataka" },
    { days: 5, items: [["var_ritual_1", 1]], status: "processing", method: "razorpay", customer: "cus_demo", state: "Karnataka" },
    { days: 8, items: [["var_alm_100", 1]], status: "shipped", method: "cod", customer: null, state: "Maharashtra" },
    { days: 9, items: [["var_wild_1000", 1], ["var_sun_1", 1]], status: "delivered", method: "razorpay", customer: "cus_demo", state: "Karnataka" },
    { days: 12, items: [["var_char_3", 1]], status: "delivered", method: "razorpay", customer: null, state: "Delhi" },
    { days: 14, items: [["var_lav_3", 1], ["var_alm_100", 1]], status: "delivered", method: "cod", customer: null, state: "Maharashtra" },
    { days: 16, items: [["var_wild_250", 2]], status: "delivered", method: "razorpay", customer: null, state: "Tamil Nadu" },
    { days: 18, items: [["var_ritual_1", 1], ["var_comb_400", 1]], status: "delivered", method: "razorpay", customer: null, state: "Karnataka" },
    { days: 20, items: [["var_joj_30", 1]], status: "delivered", method: "razorpay", customer: null, state: "Maharashtra" },
    { days: 23, items: [["var_rose_1", 1], ["var_rose_1", 1]], status: "cancelled", method: "razorpay", customer: null, state: "Gujarat" },
    { days: 25, items: [["var_wild_500", 1]], status: "delivered", method: "cod", customer: null, state: "Maharashtra" },
    { days: 27, items: [["var_sun_5", 1]], status: "delivered", method: "razorpay", customer: null, state: "Maharashtra" },
    { days: 29, items: [["var_lav_1", 3]], status: "delivered", method: "razorpay", customer: null, state: "Kerala" },
    { days: 31, items: [["var_alm_200", 1], ["var_wild_250", 1]], status: "delivered", method: "razorpay", customer: null, state: "Telangana" },
    { days: 34, items: [["var_char_1", 1]], status: "delivered", method: "cod", customer: null, state: "Maharashtra" },
    { days: 36, items: [["var_ritual_1", 2]], status: "delivered", method: "razorpay", customer: null, state: "Karnataka" },
    { days: 39, items: [["var_acacia_250", 1]], status: "delivered", method: "razorpay", customer: null, state: "West Bengal" },
    { days: 42, items: [["var_wild_1000", 1]], status: "returned", method: "razorpay", customer: null, state: "Maharashtra" },
    { days: 44, items: [["var_rose_3", 1]], status: "delivered", method: "razorpay", customer: null, state: "Delhi" },
    { days: 47, items: [["var_lav_3", 1], ["var_sun_1", 1]], status: "delivered", method: "cod", customer: null, state: "Maharashtra" },
    { days: 51, items: [["var_comb_400", 1]], status: "payment_failed", method: "razorpay", customer: null, state: "Karnataka" },
    { days: 54, items: [["var_alm_100", 2], ["var_joj_30", 1]], status: "delivered", method: "razorpay", customer: null, state: "Maharashtra" },
    { days: 58, items: [["var_wild_500", 1], ["var_lav_1", 1]], status: "delivered", method: "razorpay", customer: null, state: "Gujarat" },
  ];

  const insertOrder = db.prepare(
    `INSERT INTO orders (id, number, customer_id, email, status, payment_status, fulfillment_status, payment_method, subtotal_cents, discount_cents, shipping_cents, tax_cents, total_cents, coupon_code, shipping_method, shipping_address, billing_address, place_of_supply, placed_at, confirmed_at, cancelled_at, cancel_reason)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertOrderItem = db.prepare(
    `INSERT INTO order_items (id, order_id, product_id, variant_id, title, variant_title, sku, hsn_code, tax_rate_bp, quantity, unit_price_cents, discount_cents, tax_cents, total_cents)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertPayment = db.prepare(
    `INSERT INTO payments (id, order_id, provider, provider_order_id, provider_payment_id, method, amount_cents, status, signature_verified, captured_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertShipment = db.prepare(
    `INSERT INTO shipments (id, order_id, provider, provider_shipment_id, awb_code, courier_name, status, tracking_events, label_url, is_cod, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertReturn = db.prepare(
    `INSERT INTO return_requests (id, order_id, customer_id, reason, status, items, refund_cents, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const variantById = new Map<string, { product: ProductSeed; variant: VariantSeed }>();
  products.forEach((p) => p.variants.forEach((v) => variantById.set(v.id, { product: p, variant: v })));

  let seq = 100;
  orderSpecs.forEach((spec, idx) => {
    const placed = daysAgoDate(spec.days);
    const email = spec.customer ? "demo@aranya.in" : `customer.${idx + 1}@example.com`;
    const number = `ARY-2026-${String(seq++).padStart(6, "0")}`;
    const orderId = `ord_seed_${idx}`;
    const items = spec.items.map(([variantId, qty]) => {
      const found = variantById.get(variantId);
      if (!found) throw new Error(`Unknown variant ${variantId}`);
      return { ...found, qty };
    });
    const subtotal = items.reduce((s, it) => s + it.variant.price * it.qty, 0);
    const discount = 0;
    const shipping = subtotal >= 99900 ? 0 : 4900;
    let tax = 0;
    const lineRows = items.map((it) => {
      const gross = it.variant.price * it.qty;
      const split = splitTaxInclusive(gross, it.product.taxRateBp);
      tax += split.tax;
      return {
        productId: it.product.id,
        variantId: it.variant.id,
        title: it.product.name,
        variantTitle: it.variant.title,
        sku: it.variant.sku,
        hsn: it.product.hsn,
        rate: it.product.taxRateBp,
        qty: it.qty,
        unit: it.variant.price,
        discount: 0,
        tax: split.tax,
        total: gross,
      };
    });
    const shippingTax = splitTaxInclusive(shipping, 1800).tax;
    tax += shippingTax;
    const total = subtotal - discount + shipping;
    const status = spec.status;
    const paymentStatus = status === "payment_failed" ? "failed" : spec.method === "cod" ? "cod_pending" : status === "cancelled" ? "refunded" : "paid";
    const fulfillment = status === "delivered" ? "delivered" : status === "shipped" ? "shipped" : status === "cancelled" ? "cancelled" : status === "returned" ? "returned" : "processing";
    const address = {
      name: spec.customer ? "Ananya Iyer" : `Customer ${idx + 1}`,
      line1: spec.customer ? "14, 3rd Cross, Indiranagar" : `${10 + idx}, Sample Street`,
      line2: "",
      city: spec.state === "Maharashtra" ? "Pune" : spec.state === "Karnataka" ? "Bengaluru" : "Sample City",
      state: spec.state,
      pincode: "411038",
      phone: "9845012345",
    };
    insertOrder.run(
      orderId, number, spec.customer, email, status, paymentStatus, fulfillment, spec.method,
      subtotal, discount, shipping, tax, total, null, shipping === 0 ? "standard" : "standard",
      JSON.stringify(address), JSON.stringify(address), spec.state, placed.toISOString(),
      status === "payment_failed" ? null : placed.toISOString(),
      status === "cancelled" ? placed.toISOString() : null,
      status === "cancelled" ? "Customer request before packing" : null
    );
    lineRows.forEach((l, i) => {
      insertOrderItem.run(`oi_${idx}_${i}`, orderId, l.productId, l.variantId, l.title, l.variantTitle, l.sku, l.hsn, l.rate, l.qty, l.unit, l.discount, l.tax, l.total);
    });
    if (status !== "payment_failed" && status !== "cancelled") {
      insertPayment.run(
        `pay_${idx}`, orderId, "razorpay", `order_demo_${idx}`, `pay_demo_${idx}`,
        spec.method === "cod" ? "cod" : "card", total,
        spec.method === "cod" ? "cod_pending" : "captured", 1,
        spec.method === "cod" ? null : placed.toISOString(),
        placed.toISOString(), placed.toISOString()
      );
    }
    if (["shipped", "delivered"].includes(status)) {
      const events = [
        { at: placed.toISOString(), status: "Order confirmed", location: "Pune" },
        { at: new Date(placed.getTime() + 86400000).toISOString(), status: "Picked up by courier", location: "Pune" },
        { at: new Date(placed.getTime() + 2 * 86400000).toISOString(), status: "In transit", location: "Pune hub" },
        ...(status === "delivered"
          ? [{ at: new Date(placed.getTime() + 3 * 86400000).toISOString(), status: "Delivered", location: address.city }]
          : []),
      ];
      insertShipment.run(
        `shp_${idx}`, orderId, "shiprocket", `SR${100000 + idx}`, `SR${88000000 + idx}`,
        "Bluedart", status === "delivered" ? "delivered" : "in_transit",
        JSON.stringify(events), "", spec.method === "cod" ? 1 : 0,
        placed.toISOString(), placed.toISOString()
      );
    }
    if (status === "returned") {
      insertReturn.run(
        `ret_${idx}`, orderId, null, "Changed mind — unopened", "approved",
        JSON.stringify(items.map((it) => ({ variantId: it.variant.id, qty: it.qty }))),
        total, "", placed.toISOString(), placed.toISOString()
      );
    }
  });

  // Audit trail for the seed itself.
  db.prepare(
    `INSERT INTO audit_logs (actor_id, actor_email, action, target, meta, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run("system", "system", "seed", "database", JSON.stringify({ products: products.length }), "127.0.0.1", iso(now));
}
