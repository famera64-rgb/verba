import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getDb, incrementDailyLog, mapArticleRow } from "@/lib/db";
import { countWords, MAX_IMPORT_WORDS } from "@/lib/reading-text";

export const dynamic = "force-dynamic";

export async function GET() {
  return withUserDb(async () => {
    try {
      const db = getDb();
      const rows = db.prepare("SELECT * FROM articles ORDER BY id DESC").all() as Record<
        string,
        unknown
      >[];
      return NextResponse.json({ articles: rows.map(mapArticleRow) });
    } catch (err) {
      console.error("GET /api/articles error:", err);
      return NextResponse.json({ error: "加载文章列表失败" }, { status: 500 });
    }
  });
}

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
    try {
      const body = (await req.json()) as {
        title?: string;
        content?: string;
        topic?: string;
        band?: string;
        targetWords?: string[];
      };

      const content = body.content?.trim();
      if (!content) {
        return NextResponse.json({ error: "请粘贴英文文章内容" }, { status: 400 });
      }
      const words = countWords(content);
      if (words > MAX_IMPORT_WORDS) {
        return NextResponse.json(
          { error: `单篇导入上限 ${MAX_IMPORT_WORDS.toLocaleString()} 词，当前约 ${words.toLocaleString()} 词，请按章节分段导入` },
          { status: 400 },
        );
      }

      const title =
        body.title?.trim() ||
        content
          .split(/[.!?\n]/)[0]
          .slice(0, 64)
          .trim() ||
        "Custom English Passage";

      const db = getDb();
      const res = db
        .prepare(
          `INSERT INTO articles (title, content, topic, band, target_words_json, source_type)
         VALUES (?, ?, ?, ?, ?, 'custom')`,
        )
        .run(
          title,
          content,
          body.topic?.trim() || "Custom Reading",
          body.band?.trim() || "IELTS",
          JSON.stringify(body.targetWords ?? []),
        );

      incrementDailyLog("articles_read", 1);

      const created = db
        .prepare("SELECT * FROM articles WHERE id = ?")
        .get(Number(res.lastInsertRowid)) as Record<string, unknown>;

      return NextResponse.json({ article: mapArticleRow(created) }, { status: 201 });
    } catch (err) {
      console.error("POST /api/articles error:", err);
      return NextResponse.json({ error: "保存自定义文章失败" }, { status: 500 });
    }
  });
}

export async function PATCH(req: NextRequest) {
  return withUserDb(async () => {
    const data = await req.json().catch(() => null);
    if (
      !data ||
      ![data.id, data.paragraph, data.sentence, data.progress].every(
        (v) => Number.isSafeInteger(v) && v >= 0,
      ) ||
      data.progress > 100 ||
      !Number.isFinite(data.fraction) ||
      data.fraction < 0 ||
      data.fraction > 1
    )
      return NextResponse.json({ error: "阅读位置无效" }, { status: 400 });
    const { id, paragraph, sentence, fraction, progress } = data;
    const position = { paragraph, sentence, fraction, progress, updated: Date.now() };
    const result = getDb()
      .prepare("UPDATE articles SET reading_position=? WHERE id=?")
      .run(JSON.stringify(position), id);
    if (!result.changes) return NextResponse.json({ error: "文章不存在" }, { status: 404 });
    return NextResponse.json({ position });
  });
}
