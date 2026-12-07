import { NextRequest, NextResponse } from "next/server";
import { runGlobalSearch } from "@/lib/data/public-queries";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  if (q.trim().length < 2) {
    return NextResponse.json({ suggestions: [] });
  }
  const results = await runGlobalSearch(q);
  return NextResponse.json({ suggestions: results.slice(0, 8) });
}
