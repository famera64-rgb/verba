import { NextRequest, NextResponse } from "next/server";
import { getDb, mapWordRow } from "@/lib/db";
import {
  callLLM,
  extractJSON,
  hasConfiguredActiveProvider,
} from "@/lib/llm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      word?: string;
      sentence?: string;
    };
    const cleaned = body.word
      ?.trim()
      .replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, "")
      .toLowerCase();

    if (!cleaned) {
      return NextResponse.json({ error: "无效单词" }, { status: 400 });
    }

    const db = getDb();
    // Exact or stem-like match in local DB first
    const local = db
      .prepare("SELECT * FROM words WHERE LOWER(word) = LOWER(?)")
      .get(cleaned) as Record<string, unknown> | undefined;

    if (local) {
      return NextResponse.json({
        inVocab: true,
        entry: mapWordRow(local),
      });
    }

    if (!hasConfiguredActiveProvider()) {
      return NextResponse.json({
        inVocab: false,
        needsApiKey: true,
        entry: {
          word: cleaned,
          phonetic: "",
          partOfSpeech: "",
          meaningZh: "未在内置词库中找到。配置 DeepSeek / Kimi API Key 后可实时划词查义。",
          meaningEn: "",
          collocations: [],
          band: "Band 7.0",
        },
      });
    }

    const raw = await callLLM(
      [
        {
          role: "system",
          content:
            "You are a concise IELTS bilingual dictionary. Return ONLY valid JSON.",
        },
        {
          role: "user",
          content: `Explain the English word "${cleaned}"${
            body.sentence ? ` as used in this sentence: "${body.sentence}"` : ""
          }.
Return JSON:
{
  "word": "base lemma form (lowercase)",
  "phonetic": "/.../",
  "partOfSpeech": "v./n./adj./adv.",
  "meaningZh": "精准中文释义（结合句中语境）",
  "meaningEn": "concise English definition",
  "collocations": ["collocation 1", "collocation 2"],
  "band": "Band 6.5 / Band 7.0 / Band 7.5 / Band 8.0"
}`,
        },
      ],
      { jsonMode: true, temperature: 0.2, maxTokens: 350 }
    );

    const parsed = extractJSON<Record<string, unknown>>(raw);
    return NextResponse.json({
      inVocab: false,
      entry: parsed,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "查词失败";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
