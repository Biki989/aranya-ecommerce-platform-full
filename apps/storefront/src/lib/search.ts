import { getProducts } from "./catalog";

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export type SearchResult = {
  slug: string;
  name: string;
  subtitle: string;
  image: string;
  price: number;
  category: string;
  score: number;
};

export function searchProducts(query: string, limit = 8): SearchResult[] {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  const tokens = term.split(/\s+/).filter(Boolean);
  const products = getProducts({});

  const scored = products
    .map((p) => {
      const name = p.name.toLowerCase();
      const subtitle = p.subtitle.toLowerCase();
      const ingredients = p.ingredients.join(" ").toLowerCase();
      const haystack = `${name} ${subtitle} ${ingredients} ${p.origin.toLowerCase()} ${p.description.toLowerCase()}`;
      let score = 0;
      if (name.includes(term)) score += 8;
      if (name.startsWith(term)) score += 4;
      if (subtitle.includes(term)) score += 3;
      if (haystack.includes(term)) score += 2;
      for (const token of tokens) {
        if (name.includes(token)) score += 2;
        if (subtitle.includes(token)) score += 1;
        // Typo tolerance: allow one edit for short tokens, two for longer ones.
        const words = name.split(/[^a-z]+/).filter((w) => w.length > 2);
        for (const w of words) {
          const dist = levenshtein(token, w);
          if (dist <= (token.length > 5 ? 2 : 1)) score += 1.5 - dist * 0.4;
        }
        if (p.categoryId.includes(token)) score += 1;
      }
      return {
        slug: p.slug,
        name: p.name,
        subtitle: p.subtitle,
        image: p.images[0] ?? "/images/placeholder.svg",
        price: Math.min(...p.variants.map((v) => v.price)),
        category: p.categoryId.replace("cat_", ""),
        score,
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit);
}

export function searchSuggestions(query: string): string[] {
  const term = query.trim().toLowerCase();
  if (term.length < 1) return [];
  const products = getProducts({});
  const names = products.map((p) => p.name);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const n of names) {
    if (n.toLowerCase().includes(term) && !seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
    if (out.length >= 5) break;
  }
  return out;
}
