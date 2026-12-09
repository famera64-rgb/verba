import { NextRequest, NextResponse } from "next/server";
import { searchEcdict } from "@/lib/ecdict";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  if (!q) {
    return NextResponse.json({ entries: [] });
  }
  const entries = searchEcdict(q, 8);
  return NextResponse.json({ entries });
}
