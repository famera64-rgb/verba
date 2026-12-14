import { generatedText, withTranslations, type Pair } from "@/lib/reading-text";
import { withTask } from "@/lib/task-server";
import { plan } from "@/lib/study";
import { NextRequest, NextResponse } from "next/server";
import { getDb, incrementDailyLog, mapArticleRow } from "@/lib/db";
import {
  buildDemoArticle,
  callLLM,
  extractJSON,
  hasConfiguredActiveProvider,
  LLMConfigError,
} from "@/lib/llm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withTask(req, async () => {
    try {
      const body = (await req.json().catch(() => ({}))) as {
        words?: string[];
        wordCount?: number;
        topic?: string;
        band?: string;
        style?: string;
        demoMode?: boolean;
      };

      const db = getDb();
      let targetWords = (body.words ?? []).map((w) => w.trim()).filter(Boolean);

      if (body.words === undefined)
        targetWords = plan()
          .candidates.slice(0, 6)
          .map((w) => w.word);
      const topic = body.topic?.trim() || "Technology, Society & Sustainability";
      const band = body.band?.trim() || "Band 7.5";
      const length = [150, 280, 450].includes(Number(body.wordCount)) ? Number(body.wordCount) : 280;
      const style = body.style?.trim() || "IELTS Academic Reading / Editorial Essay";

      if (!hasConfiguredActiveProvider() && body.demoMode) {
        const demo = buildDemoArticle(targetWords, topic, band);
        const translation = withTranslations(demo.content, "重新思考" + topic + " · " + band + " 视角", [
          "数字平台日益普及，教育者和政策制定者面临一个紧迫问题：如何在跟上快速变化的同时，培养深入、独立的判断力？",
          "许多分析人士指出，除非基本习惯也随之变化，否则仅仅采用新工具并不能自动带来可持续的进步。",
          "为减轻信息过载带来的意外弊端，有远见的组织正围绕清晰的目标和刻意练习重新设计工作流程。",
          "他们鼓励团队精简日常任务，把更多精力留给深入思考，而不再一味奖励速度。",
          "当人们学会在创新与务实之间取得平衡，技术就能从干扰源转变为推动长期成长的可靠动力。",
        ]);
        const res = db
          .prepare(
            `INSERT INTO articles (title, content, topic, band, target_words_json, translation_json, source_type)
           VALUES (?, ?, ?, ?, ?, ?, 'ai')`,
          )
          .run(
            demo.title,
            demo.content,
            topic,
            band,
            JSON.stringify(targetWords),
            JSON.stringify(translation) ?? null,
          );
        incrementDailyLog("articles_read", 1);
        const created = db
          .prepare("SELECT * FROM articles WHERE id = ?")
          .get(Number(res.lastInsertRowid)) as Record<string, unknown>;
        return NextResponse.json({
          article: mapArticleRow(created),
          isDemo: true,
        });
      }

      const raw = await callLLM(
        [
          {
            role: "system",
            content:
              "You are an expert IELTS Academic reading author and English coach. Write natural, cohesive, thought-provoking English passages that seamlessly weave every target word into authentic context. Return ONLY valid JSON.",
          },
          {
            role: "user",
            content: `Write a cohesive English passage (around ${length} words, ${length === 450 ? 5 : 3} paragraphs) in the style of "${style}" at ${band} level.
Topic direction: ${topic}
Target vocabulary to naturally include (use the exact word or close inflection of ALL of them): ${targetWords.join(", ")}

Guidelines:
- Include varied IELTS-grade grammar structures (relative clauses, participle clauses, concession clauses, parallel structures) so the learner can study grammar in context.
- Keep sentences crisp, natural, and idiomatic — never forced.
- Use one array per paragraph, one pair per sentence. Translate every sentence and the title faithfully into natural Simplified Chinese.

Return ONLY JSON:
{
  "title": "compelling academic/editorial English title",
  "titleZh":"中文标题", "paragraphs":[[{"en":"One complete English sentence.","zh":"一句完整的英文句子。"}]]
}`,
          },
        ],
        { jsonMode: true, temperature: 0.75, maxTokens: 1600 + length * 6 },
      );

      const parsed = extractJSON<{
        title: string;
        content?: string;
        titleZh?: string;
        paragraphs?: Pair[][];
      }>(raw);
      const { content, translation } = generatedText(parsed);
      const res = db
        .prepare(
          `INSERT INTO articles (title, content, topic, band, target_words_json, translation_json, source_type)
         VALUES (?, ?, ?, ?, ?, ?, 'ai')`,
        )
        .run(
          parsed.title?.trim() || `${topic} (${band})`,
          content,
          topic,
          band,
          JSON.stringify(targetWords),
          JSON.stringify(translation) ?? null,
        );

      incrementDailyLog("articles_read", 1);

      const created = db
        .prepare("SELECT * FROM articles WHERE id = ?")
        .get(Number(res.lastInsertRowid)) as Record<string, unknown>;

      return NextResponse.json({ article: mapArticleRow(created) }, { status: 201 });
    } catch (err) {
      if (err instanceof LLMConfigError && err.code === "NO_API_KEY") {
        return NextResponse.json({ error: err.message, code: "NO_API_KEY" }, { status: 400 });
      }
      const msg = err instanceof Error ? err.message : "生成短文失败";
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  });
}
