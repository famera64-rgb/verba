import { recommendedBooks } from "@/lib/wordbook-catalog";
import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  getRawSettings,
  getActiveWordbook,
  getDb,
  listWordbooks,
  setActiveWordbook,
} from "@/lib/db";
import { catalogCounts as getCatalogCounts } from "@/lib/ecdict";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const includeCatalog = searchParams.get("includeCatalog") === "1";
    const wordbooks = listWordbooks(db);
    const activeWordbook = wordbooks.find((b) => b.isActive) ?? wordbooks[0] ?? null;
    const catalogCounts = includeCatalog
      ? getCatalogCounts()
      : undefined;
    const prefs = includeCatalog ? getRawSettings() : null;
    const recommendations = prefs ? recommendedBooks(prefs.learningGoal, prefs.englishLevel) : undefined;
    return NextResponse.json({ wordbooks, activeWordbook, catalogCounts, recommendations });
  } catch (err) {
    console.error("GET /api/wordbooks error:", err);
    return NextResponse.json({ error: "加载单词书失败" }, { status: 500 });
  }

  });
}

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const db = getDb();
    const body = (await req.json()) as {
      name?: string;
      description?: string;
      level?: string;
      sourceType?: "builtin" | "imported" | "ai" | "custom";
      setActive?: boolean;
    };

    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json({ error: "请输入单词书名称" }, { status: 400 });
    }

    const res = db
      .prepare(
        `INSERT INTO wordbooks (name, description, source_type, level, is_active)
         VALUES (?, ?, ?, ?, 0)`
      )
      .run(
        name,
        body.description?.trim() ?? "",
        body.sourceType ?? "custom",
        body.level?.trim() || "Band 7.0"
      );

    const newId = Number(res.lastInsertRowid);
    if (body.setActive) {
      setActiveWordbook(newId, db);
    }

    const wordbooks = listWordbooks(db);
    const created = wordbooks.find((b) => b.id === newId);
    const activeWordbook = getActiveWordbook(db);

    return NextResponse.json(
      { wordbook: created, wordbooks, activeWordbook },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/wordbooks error:", err);
    return NextResponse.json({ error: "创建单词书失败" }, { status: 500 });
  }

  });
}
