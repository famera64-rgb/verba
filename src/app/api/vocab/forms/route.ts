import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getDb, getDictCache, setDictCache } from "@/lib/db";
import { getWordInflections } from "@/lib/ecdict";
import { callLLM, extractJSON, hasConfiguredActiveProvider } from "@/lib/llm";

export const dynamic = "force-dynamic";

export interface WordDerivative {
  pos: string;
  word: string;
  meaningZh: string;
}

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const body = (await req.json()) as {
      word?: string;
      fetchDerivatives?: boolean;
    };

    const word = body.word?.trim().toLowerCase();
    if (!word) {
      return NextResponse.json({ error: "缺少单词" }, { status: 400 });
    }

    // 1. Instant 0-token inflections from local 400k ECDICT
    const inflections = getWordInflections(word);

    // 2. Check permanent local cache for derivatives
    const db = getDb();
    const cacheKey = `forms:${word}`;
    const cached = getDictCache(cacheKey, db) as
      | { derivatives?: WordDerivative[] }
      | null;

    if (cached && Array.isArray(cached.derivatives)) {
      return NextResponse.json({
        word,
        inflections,
        derivatives: cached.derivatives,
        hasDerivatives: true,
        cached: true,
      });
    }

    if (!body.fetchDerivatives) {
      return NextResponse.json({
        word,
        inflections,
        derivatives: [],
        hasDerivatives: false,
        cached: false,
      });
    }

    if (!hasConfiguredActiveProvider()) {
      return NextResponse.json(
        { error: "尚未配置大模型 API Key，请前往「模型与设置」配置" },
        { status: 400 }
      );
    }

    const raw = await callLLM(
      [
        {
          role: "system",
          content:
            "You are an English lexicographer. List common morphological derivatives (word family: noun, verb, adjective, adverb forms) of the given word. Return ONLY valid JSON.",
        },
        {
          role: "user",
          content: `Give 2 to 5 common word-family derivatives (different parts of speech, excluding the base word itself) for "${word}".
Return ONLY JSON:
{
  "derivatives": [
    { "pos": "n.", "word": "derivative word", "meaningZh": "简明中文释义（4-8字）" }
  ]
}`,
        },
      ],
      { jsonMode: true, temperature: 0.2, maxTokens: 320 }
    );

    const parsed = extractJSON<{ derivatives?: WordDerivative[] }>(raw);
    const derivatives = Array.isArray(parsed.derivatives)
      ? parsed.derivatives.filter((d) => d.word && d.pos)
      : [];

    setDictCache(cacheKey, { derivatives }, db);

    return NextResponse.json({
      word,
      inflections,
      derivatives,
      hasDerivatives: true,
      cached: false,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "获取词形派生失败";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  });
}
