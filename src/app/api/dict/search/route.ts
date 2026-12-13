import { withUserDb } from "@/lib/auth";
import { getDb, mapWordRow } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { searchEcdict } from "@/lib/ecdict";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withUserDb(async () => {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() ?? "";
    if (!q) {
      return NextResponse.json({ entries: [] });
    }
    const entries = searchEcdict(q, 8);
    if (entries.length) return NextResponse.json({ entries });
    const local = getDb()
      .prepare(
        "SELECT * FROM words WHERE instr(lower(word),lower(?))=1 ORDER BY length(word),word LIMIT 8",
      )
      .all(q)
      .map((row) => ({ ...mapWordRow(row), tags: [], source: "vocab" }));
    return NextResponse.json({ entries: local });
  });
}
