import {ipaPair} from "@/lib/learning-index";
import { lookupHeadword } from "@/lib/word-match";
import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { standardEntry } from "@/lib/standard-zh";
import { getAuthDb, getDb, getDictCache, mapWordRow, setDictCache } from "@/lib/db";
import { lookupEcdict } from "@/lib/ecdict";
import { callLLM, extractJSON, hasConfiguredActiveProvider } from "@/lib/llm";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
    try {
      const body = (await req.json()) as {
        word?: string;
        sentence?: string;
        forceAI?: boolean;
      };
      const cleaned = lookupHeadword(body.word ?? "").toLowerCase();

      if (!cleaned || cleaned.length > 120) {
        return NextResponse.json({ error: "无效单词" }, { status: 400 });
      }

      const db = getDb();
      // Exact or stem-like match in local DB first
      const local = db.prepare("SELECT * FROM words WHERE LOWER(word) = LOWER(?)").get(cleaned) as
        Record<string, unknown> | undefined;

      if (local && !body.forceAI) {
        return NextResponse.json({
          inVocab: true,
          cached: true,
          entry: mapWordRow(local),
        });
      }

      if (!body.forceAI) {
        const exact = lookupEcdict(cleaned, true);
        if (exact)
          return NextResponse.json({ inVocab: false, cached: true, source: "ecdict", entry: { ...exact, ipa:ipaPair(exact.word), ...standardEntry(getAuthDb(),exact.word,exact.meaningZh,exact.meaningEn,exact.partOfSpeech) } });
        const published=standardEntry(getAuthDb(),cleaned,"");
        if(published.meaningZh)return NextResponse.json({inVocab:false,cached:true,source:"catalog",
          entry:{word:cleaned,ipa:ipaPair(cleaned),...published}});
        const cached = getDictCache(cleaned, db);
        if (cached && String(cached.word).toLowerCase() === cleaned)
          return NextResponse.json({ inVocab: false, cached: true, source: "cache", entry: cached });
        const fallback = lookupEcdict(cleaned);
        if (fallback)
          return NextResponse.json({ inVocab: false, cached: true, source: "ecdict", entry: { ...fallback, ipa:ipaPair(fallback.word), ...standardEntry(getAuthDb(),fallback.word,fallback.meaningZh,fallback.meaningEn,fallback.partOfSpeech) } });
        return NextResponse.json({ inVocab: false, notFound: true, entry: { word: cleaned } });
      }
      if (!hasConfiguredActiveProvider())
        return NextResponse.json(
          { needsApiKey: true, error: "AI 服务暂未启用，请联系管理员。" },
          { status: 409 },
        );
      const raw = await callLLM(
        [
          {
            role: "system",
            content: "You are a concise bilingual dictionary. Return ONLY valid JSON.",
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
  "band": "未分级"
}`,
          },
        ],
        { jsonMode: true, temperature: 0.2, maxTokens: 350 },
      );

      const parsed = extractJSON<Record<string, unknown>>(raw);
      if (typeof parsed.meaningZh !== "string" || !parsed.meaningZh.trim())
        throw Error("没有获得可用释义");
      for (const field of ["word", "phonetic", "partOfSpeech", "meaningEn", "band"]) {
        if (typeof parsed[field] !== "string") delete parsed[field];
      }
      if (!Array.isArray(parsed.collocations)) parsed.collocations = [];
      else parsed.collocations = parsed.collocations.filter((item) => typeof item === "string");
      if (!body.sentence) setDictCache(cleaned, parsed, db);
      return NextResponse.json({
        inVocab: !!local,
        cached: false,
        entry: parsed,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "查词失败";
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  });
}
