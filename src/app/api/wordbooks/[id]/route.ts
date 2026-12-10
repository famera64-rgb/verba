import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  getActiveWordbook,
  getDb,
  listWordbooks,
  setActiveWordbook,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
  try {
    const { id } = await context.params;
    const bookId = Number(id);
    const db = getDb();

    const existing = db
      .prepare("SELECT * FROM wordbooks WHERE id = ?")
      .get(bookId) as Record<string, unknown> | undefined;

    if (!existing) {
      return NextResponse.json({ error: "单词书不存在" }, { status: 404 });
    }

    const body = (await req.json()) as {
      isActive?: boolean;
      name?: string;
      description?: string;
      level?: string;
    };

    if (body.name !== undefined || body.description !== undefined || body.level !== undefined) {
      db.prepare(
        `UPDATE wordbooks
         SET name = COALESCE(?, name),
             description = COALESCE(?, description),
             level = COALESCE(?, level)
         WHERE id = ?`
      ).run(
        body.name?.trim() || null,
        body.description?.trim() ?? null,
        body.level?.trim() || null,
        bookId
      );
    }

    if (body.isActive) {
      setActiveWordbook(bookId, db);
    }

    const wordbooks = listWordbooks(db);
    const activeWordbook = getActiveWordbook(db);
    return NextResponse.json({ wordbooks, activeWordbook });
  } catch (err) {
    console.error("PATCH /api/wordbooks/[id] error:", err);
    return NextResponse.json({ error: "更新单词书失败" }, { status: 500 });
  }

  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
  try {
    const { id } = await context.params;
    const bookId = Number(id);
    const db = getDb();

    const all = listWordbooks(db);
    if (all.length <= 1) {
      return NextResponse.json(
        { error: "至少保留一本单词书" },
        { status: 400 }
      );
    }

    const target = all.find((b) => b.id === bookId);
    if (!target) {
      return NextResponse.json({ error: "单词书不存在" }, { status: 404 });
    }

    db.prepare("DELETE FROM wordbooks WHERE id = ?").run(bookId);

    if (target.isActive) {
      const remaining = listWordbooks(db);
      if (remaining[0]) {
        setActiveWordbook(remaining[0].id, db);
      }
    }

    const wordbooks = listWordbooks(db);
    const activeWordbook = getActiveWordbook(db);
    return NextResponse.json({ wordbooks, activeWordbook });
  } catch (err) {
    console.error("DELETE /api/wordbooks/[id] error:", err);
    return NextResponse.json({ error: "删除单词书失败" }, { status: 500 });
  }

  });
}
