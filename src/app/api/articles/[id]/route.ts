import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM articles WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });

  });
}
