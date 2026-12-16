import { exampleAudience } from "@/lib/example-audience";
import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getDb, mapWordRow } from "@/lib/db";
import {
  callLLM,
  extractJSON,
  hasConfiguredActiveProvider,
  LLMConfigError,
} from "@/lib/llm";
import type { WordExample } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withUserDb(async () => {
  try {
    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      scenario?: string;
      demoMode?: boolean;
    };

    const db = getDb();
    const row = db
      .prepare("SELECT * FROM words WHERE id = ?")
      .get(Number(id)) as Record<string, unknown> | undefined;

    if (!row) {
      return NextResponse.json({ error: "单词不存在" }, { status: 404 });
    }

    const wordObj = mapWordRow(row);
    const scenario = body.scenario?.trim().slice(0, 120) || "Use the learner context";

    if (!hasConfiguredActiveProvider() && body.demoMode) {
      const demoExample: WordExample = {
        en: `In modern ${wordObj.topic.toLowerCase()} discussions, knowing how to apply "${wordObj.word}" naturally can elevate your argument to ${wordObj.band}.`,
        zh: `（演示例句）在现代 ${wordObj.topic} 话题讨论中，自然运用 "${wordObj.word}" 能让你的论证达到 ${wordObj.band} 水准。`,
        context: "Demo Preview",
      };
      const updatedExamples = [demoExample, ...wordObj.examples].slice(0, 6);
      db.prepare("UPDATE words SET examples_json = ? WHERE id = ?").run(
        JSON.stringify(updatedExamples),
        wordObj.id
      );
      return NextResponse.json({ example: demoExample, examples: updatedExamples, isDemo: true });
    }

    const raw = await callLLM(
      [
        {
          role: "system",
          content:
            "You are an English teacher. Create one fresh, natural, idiomatic example sentence that is distinct from existing examples. Return ONLY valid JSON.",
        },
        {
          role: "user",
          content: `Word: "${wordObj.word}" (${wordObj.partOfSpeech}, ${wordObj.meaningZh})
${exampleAudience()}
Scenario: ${scenario}
Avoid repeating these existing examples: ${wordObj.examples.map((e) => e.en).join(" | ")}

Return JSON:
{
  "en": "natural English sentence using the word at the requested level",
  "zh": "准确自然的中文翻译",
  "context": "short Chinese situation label"
}`,
        },
      ],
      { jsonMode: true, temperature: 0.8, maxTokens: 300 }
    );

    const parsed = extractJSON<WordExample>(raw);
    if (typeof parsed?.en !== "string" || !parsed.en.trim() ||
        typeof parsed.zh !== "string" || !parsed.zh.trim() ||
        (parsed.context != null && typeof parsed.context !== "string")) {
      return NextResponse.json({ error: "例句不完整，请重试" }, { status: 502 });
    }
    const latest = db.prepare("SELECT * FROM words WHERE id=? AND word=? AND created_at=?")
      .get(wordObj.id, wordObj.word, wordObj.createdAt);
    if (!latest) return NextResponse.json({ error: "词条已变更" }, { status: 409 });
    const updatedExamples = [parsed, ...mapWordRow(latest).examples.filter(e => e.en !== parsed.en)].slice(0, 8);
    db.prepare("UPDATE words SET examples_json = ? WHERE id = ?").run(
      JSON.stringify(updatedExamples),
      wordObj.id
    );

    return NextResponse.json({ example: parsed, examples: updatedExamples });
  } catch (err) {
    if (err instanceof LLMConfigError && err.code === "NO_API_KEY") {
      return NextResponse.json(
        { error: err.message, code: "NO_API_KEY" },
        { status: 400 }
      );
    }
    const msg = err instanceof Error ? err.message : "生成新例句失败";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  });
}
