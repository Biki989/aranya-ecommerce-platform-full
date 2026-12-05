import { NextResponse } from "next/server";
import { searchProducts, searchSuggestions } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  const mode = url.searchParams.get("mode");
  if (mode === "suggest") {
    return NextResponse.json({ suggestions: searchSuggestions(q) });
  }
  const results = searchProducts(q, 8);
  return NextResponse.json(results);
}
