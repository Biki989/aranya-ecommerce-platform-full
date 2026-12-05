/** All monetary values are integer paise. No floats cross this boundary. */

export function formatINR(cents: number, opts: { decimals?: boolean } = {}): string {
  const hasPaise = Math.abs(cents) % 100 !== 0;
  const decimals = opts.decimals ?? hasPaise;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(cents / 100);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-IN").format(n);
}

/** Round half-up for positive integers, avoiding banker's rounding surprises. */
export function roundHalfUp(n: number): number {
  return Math.floor(n + 0.5);
}

/** Split a tax-inclusive amount into taxable value and tax, in paise. */
export function splitTaxInclusive(amountCents: number, rateBp: number) {
  if (rateBp <= 0) return { taxable: amountCents, tax: 0 };
  const taxable = Math.round((amountCents * 10000) / (10000 + rateBp));
  return { taxable, tax: amountCents - taxable };
}

/** Split a tax amount into CGST + SGST (same state) or IGST (interstate). */
export function splitGst(
  taxCents: number,
  placeOfSupply: string,
  sellerState: string
): { cgst: number; sgst: number; igst: number } {
  if (placeOfSupply === sellerState) {
    const cgst = Math.floor(taxCents / 2);
    return { cgst, sgst: taxCents - cgst, igst: 0 };
  }
  return { cgst: 0, sgst: 0, igst: taxCents };
}

/**
 * Allocate a discount proportionally across lines using the largest remainder
 * method, so the parts always sum exactly to the whole.
 */
export function allocateProportionally(
  amounts: number[],
  totalToAllocate: number
): number[] {
  const sum = amounts.reduce((a, b) => a + b, 0);
  if (sum === 0 || totalToAllocate === 0) return amounts.map(() => 0);
  const raw = amounts.map((a) => (a / sum) * totalToAllocate);
  const floors = raw.map((r) => Math.floor(r));
  let remainder = totalToAllocate - floors.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac);
  for (const { i } of order) {
    if (remainder <= 0) break;
    floors[i] += 1;
    remainder -= 1;
  }
  return floors;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
