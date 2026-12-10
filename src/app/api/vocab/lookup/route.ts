import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getDb, getDictCache, mapWordRow, setDictCache } from "@/lib/db";
import { lookupEcdict } from "@/lib/ecdict";
import {
  callLLM,
  extractJSON,
  hasConfiguredActiveProvider,
} from "@/lib/llm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const body = (await req.json()) as {
      word?: string;
      sentence?: string;
      forceAI?: boolean;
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
        cached: true,
        entry: mapWordRow(local),
      });
    }

    // Check local AI dictionary cache (0 token)
    if (!body.forceAI) {
      const cachedEntry = getDictCache(cleaned, db);
      if (
        cachedEntry &&
        (!cleaned.includes(" ") ||
          String(cachedEntry.word ?? "").toLowerCase() === cleaned)
      ) {
        return NextResponse.json({
          inVocab: false,
          cached: true,
          source: "cache",
          entry: cachedEntry,
        });
      }

      // Check local offline 400k-word ECDICT database (0 token, instant)
      const ecdictEntry = lookupEcdict(cleaned);
      if (ecdictEntry) {
        return NextResponse.json({
          inVocab: false,
          cached: true,
          source: "ecdict",
          entry: ecdictEntry,
        });
      }

      // If it's a multi-word phrase not found locally, return exact phrase with notFound hint instead of silently calling AI
      if (cleaned.includes(" ")) {
        return NextResponse.json({
          inVocab: false,
          notFound: true,
          entry: {
            word: cleaned,
            phonetic: "",
            partOfSpeech: "phrase",
            meaningZh: "本地词库暂未收录该词组，可直接点击下方「问 AI 用法」获取精准解释。",
            meaningEn: "",
            collocations: [],
            band: "",
          },
        });
      }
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
    setDictCache(cleaned, parsed, db);
    return NextResponse.json({
      inVocab: false,
      cached: false,
      entry: parsed,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "查词失败";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  });
}
