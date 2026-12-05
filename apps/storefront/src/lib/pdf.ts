import PDFDocument from "pdfkit";
import type { Invoice } from "./orders";
import { formatINR, splitTaxInclusive } from "./money";

const INK = "#17191F";
const MUTED = "#5C5F68";
const LINE = "#D9D5CB";

const FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
const FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
const FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf";

export function buildInvoicePdf(invoice: Invoice): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margins: { top: 40, bottom: 40, left: 40, right: 40 } });
      const chunks: Buffer[] = [];
      doc.on("data", (c) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const width = 515;
      let y = 40;

      // Brand
      doc.font(FONT_BOLD).fontSize(26).fillColor(INK).text("ARANYA", 40, y, { characterSpacing: 1 });
      doc.font(FONT_MONO).fontSize(6.5).fillColor(MUTED).text("THE ART OF NATURE", 40, y + 26, { characterSpacing: 2.4 });
      doc.font(FONT_BOLD).fontSize(13).fillColor(INK).text("TAX INVOICE", 350, y, { width: 205, align: "right" });
      doc.font(FONT).fontSize(8).fillColor(MUTED).text(`Invoice ${invoice.order.number}`, 350, y + 18, { width: 205, align: "right" });
      doc.text(`Date ${new Date(invoice.order.placed_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`, 350, y + 30, { width: 205, align: "right" });
      y += 52;
      doc.moveTo(40, y).lineTo(555, y).strokeColor(LINE).lineWidth(0.6).stroke();
      y += 18;

      // Seller / buyer
      doc.font(FONT_MONO).fontSize(6).fillColor(MUTED).text("SOLD BY", 40, y, { characterSpacing: 1.4 });
      doc.font(FONT_BOLD).fontSize(8.5).fillColor(INK).text(invoice.seller.legalName || invoice.seller.name, 40, y + 11, { width: 230 });
      doc.font(FONT).fontSize(7.5).fillColor(MUTED).text(invoice.seller.address, 40, y + 23, { width: 230, lineGap: 2 });
      doc.text(`GSTIN ${invoice.seller.gstin || "Not configured"}`, 40, y + 48, { width: 230 });
      doc.text(`State ${invoice.seller.state}`, 40, y + 59, { width: 230 });

      doc.font(FONT_MONO).fontSize(6).fillColor(MUTED).text("BILLING & SHIPPING TO", 330, y, { characterSpacing: 1.4 });
      doc.font(FONT_BOLD).fontSize(8.5).fillColor(INK).text(invoice.order.shippingAddress.name, 330, y + 11, { width: 225 });
      doc.font(FONT).fontSize(7.5).fillColor(MUTED).text(
        `${invoice.order.shippingAddress.line1}${invoice.order.shippingAddress.line2 ? `, ${invoice.order.shippingAddress.line2}` : ""}`,
        330,
        y + 23,
        { width: 225, lineGap: 2 }
      );
      doc.text(
        `${invoice.order.shippingAddress.city}, ${invoice.order.shippingAddress.state} ${invoice.order.shippingAddress.pincode}`,
        330,
        y + 40,
        { width: 225, lineGap: 2 }
      );
      doc.text(`Place of supply ${invoice.placeOfSupply}`, 330, y + 56, { width: 225 });

      y += 82;

      // Table header
      const cols = { desc: 40, hsn: 185, qty: 232, rate: 268, taxable: 322, gstp: 382, gst: 418, total: 464 };
      doc.font(FONT_MONO).fontSize(6).fillColor(MUTED);
      doc.text("DESCRIPTION", cols.desc, y, { width: 135, characterSpacing: 0.6 });
      doc.text("HSN", cols.hsn, y, { width: 40, characterSpacing: 0.6 });
      doc.text("QTY", cols.qty, y, { width: 28, align: "right", characterSpacing: 0.6 });
      doc.text("RATE", cols.rate, y, { width: 47, align: "right", characterSpacing: 0.6 });
      doc.text("TAXABLE", cols.taxable, y, { width: 55, align: "right", characterSpacing: 0.6 });
      doc.text("GST%", cols.gstp, y, { width: 30, align: "right", characterSpacing: 0.6 });
      doc.text("GST", cols.gst, y, { width: 40, align: "right", characterSpacing: 0.6 });
      doc.text("TOTAL", cols.total, y, { width: 88, align: "right", characterSpacing: 0.6 });
      y += 12;
      doc.moveTo(40, y).lineTo(555, y).strokeColor(INK).lineWidth(0.6).stroke();
      y += 6;

      invoice.items.forEach((item) => {
        doc.font(FONT).fontSize(7.6).fillColor(INK);
        doc.text(item.title, cols.desc, y, { width: 138, lineGap: 1.5 });
        if (item.variant_title) {
          doc.font(FONT).fontSize(6.4).fillColor(MUTED).text(item.variant_title, cols.desc, y + 9, { width: 138 });
        }
        doc.font(FONT).fontSize(7.4).fillColor(INK);
        doc.text(item.hsn_code || "—", cols.hsn, y, { width: 45 });
        doc.text(String(item.quantity), cols.qty, y, { width: 35, align: "right" });
        doc.text(formatINR(item.unit_price_cents), cols.rate, y, { width: 55, align: "right" });
        doc.text(formatINR(item.taxable, { decimals: true }), cols.taxable, y, { width: 55, align: "right" });
        doc.text(`${item.tax_rate_bp / 100}%`, cols.gstp, y, { width: 30, align: "right" });
        doc.text(formatINR(item.tax_cents, { decimals: true }), cols.gst, y, { width: 40, align: "right" });
        doc.text(formatINR(item.total_cents, { decimals: true }), cols.total, y, { width: 88, align: "right" });
        y += 24;
      });

      // Shipping line
      if (invoice.shipping > 0) {
        const shipSplit = splitTaxInclusive(invoice.shipping, 1800);
        doc.font(FONT).fontSize(7.4).fillColor(INK);
        doc.text("Shipping", cols.desc, y, { width: 138 });
        doc.text("9967", cols.hsn, y, { width: 40 });
        doc.text("1", cols.qty, y, { width: 28, align: "right" });
        doc.text(formatINR(invoice.shipping), cols.rate, y, { width: 47, align: "right" });
        doc.text(formatINR(shipSplit.taxable, { decimals: true }), cols.taxable, y, { width: 55, align: "right" });
        doc.text("18%", cols.gstp, y, { width: 30, align: "right" });
        doc.text(formatINR(shipSplit.tax, { decimals: true }), cols.gst, y, { width: 40, align: "right" });
        doc.text(formatINR(invoice.shipping, { decimals: true }), cols.total, y, { width: 88, align: "right" });
        y += 24;
      }

      doc.moveTo(40, y).lineTo(555, y).strokeColor(LINE).lineWidth(0.5).stroke();
      y += 12;

      // Totals
      const totalsX = 330;
      const labelW = 150;
      const valueW = 75;
      const row = (label: string, value: string, bold = false, color = INK) => {
        doc.font(bold ? FONT_BOLD : FONT).fontSize(bold ? 9 : 8).fillColor(color);
        doc.text(label, totalsX, y, { width: labelW });
        doc.text(value, totalsX + labelW, y, { width: valueW, align: "right" });
        y += bold ? 16 : 13;
      };
      row("Taxable value", formatINR(invoice.taxable, { decimals: true }));
      row("CGST", formatINR(invoice.cgst, { decimals: true }));
      row("SGST", formatINR(invoice.sgst, { decimals: true }));
      row("IGST", formatINR(invoice.igst, { decimals: true }));
      if (invoice.discount > 0) row("Discount", `− ${formatINR(invoice.discount, { decimals: true })}`);
      row("Grand total", formatINR(invoice.total, { decimals: true }), true);

      y += 4;
      doc.font(FONT).fontSize(6.8).fillColor(MUTED).text(
        `Amount in words: ${amountInWords(invoice.total)}`,
        40,
        y,
        { width }
      );
      y += 26;

      // Notes
      doc.moveTo(40, y).lineTo(555, y).strokeColor(LINE).lineWidth(0.5).stroke();
      y += 10;
      doc.font(FONT_MONO).fontSize(6).fillColor(MUTED);
      doc.text(
        invoice.order.payment_method === "cod"
          ? "Payment: Cash on delivery. Remittance subject to courier reconciliation."
          : "Payment: Received online through Razorpay (verified).",
        40,
        y,
        { width }
      );
      y += 11;
      doc.text("This is a computer-generated invoice. Prices include GST.", 40, y, { width });
      y += 11;
      doc.text(`Order ${invoice.order.number} · ${invoice.order.email}`, 40, y, { width });

      doc.font(FONT_MONO).fontSize(6).fillColor(MUTED).text("ARANYA · THE ART OF NATURE", 40, 792, { width, align: "center" });

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}

function amountInWords(cents: number): string {
  const rupees = Math.floor(cents / 100);
  const paise = cents % 100;
  const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const two = (n: number) => (n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? `-${ones[n % 10]}` : ""}`);
  const three = (n: number) => (n > 99 ? `${ones[Math.floor(n / 100)]} hundred${n % 100 ? ` ${two(n % 100)}` : ""}` : two(n));
  let n = rupees;
  const parts: string[] = [];
  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  if (crore) parts.push(`${three(crore)} crore`);
  if (lakh) parts.push(`${three(lakh)} lakh`);
  if (thousand) parts.push(`${three(thousand)} thousand`);
  if (n) parts.push(three(n));
  const words = parts.join(" ") || "zero";
  return `${words} rupees${paise ? ` and ${two(paise)} paise` : ""} only`;
}
