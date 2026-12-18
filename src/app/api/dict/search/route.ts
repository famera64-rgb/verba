import {ipaPair} from "@/lib/learning-index";
import { wordMatchRank } from "@/lib/word-match";
import { withUserDb } from "@/lib/auth";
import { standards, standardEntry } from "@/lib/standard-zh";
import { getAuthDb, getDb, mapWordRow } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { getWordInflections, lookupEcdict, searchEcdict } from "@/lib/ecdict";
import type { DictionaryHit } from "@/lib/types";

export const dynamic = "force-dynamic";

const key = (word: string) => word.trim().toLowerCase().replace(/\s+/g, " ");
export async function GET(req: NextRequest) {
  return withUserDb(async () => {
    const q = key(req.nextUrl.searchParams.get("q") ?? "");
    if (!q) return NextResponse.json({ entries: [] });
    if (q.length > 120) return NextResponse.json({ error: "请缩短搜索内容" }, { status: 400 });
    const db = getDb();
    const book =
      db.prepare("SELECT id,name FROM wordbooks ORDER BY is_active DESC,id LIMIT 1").get() ?? null;
    const forms = new Map(getWordInflections(q).map(({ form, label }) => [key(form), label]));
    const matches = new Map<string, DictionaryHit>();
    for (const entry of searchEcdict(q, 16)) matches.set(key(entry.word), entry);
    // Some inflections (went, better) cannot be found by prefix.
    for (const word of [q, ...forms.keys()]) {
      if (matches.has(word)) continue;
      const entry = lookupEcdict(word, true);
      if (entry) matches.set(key(entry.word), entry);
      else if(standards(getAuthDb()).has(word))matches.set(word,{word,source:"catalog",inBook:false});
    }

    if (/[一-龥]/.test(q)) {
      for (const [word,meaning] of standards(getAuthDb())) {
        if (!meaning.includes(q)) continue;
        const entry=lookupEcdict(word,true);
        matches.set(word,entry??{word,source:"catalog",inBook:false});
        if (matches.size>=16) break;
      }
    }
    for(const hit of matches.values()) Object.assign(hit,
      standardEntry(getAuthDb(),hit.word,hit.meaningZh??"",hit.meaningEn,hit.partOfSpeech));
    // Bound the account scan before loading examples. Include all dictionary hits
    // separately so even low-ranked duplicates keep their study state.
    const related = JSON.stringify([...new Set([...matches.keys(), ...forms.keys()])]);
    const rows = db
      .prepare(
        `
      WITH candidates AS (
        SELECT id FROM words
        WHERE instr(lower(word),?) OR instr(meaning_zh,?) OR instr(lower(meaning_en),?)
        ORDER BY CASE WHEN lower(word)=? THEN 0 WHEN instr(lower(word),?)=1 THEN 1
          WHEN instr(lower(word),?)>0 THEN 2 ELSE 3 END, length(word),word,id LIMIT 16
      )
      SELECT w.*,EXISTS (SELECT 1 FROM wordbook_words ww WHERE ww.word_id=w.id AND ww.wordbook_id=?) AS member
      FROM words w WHERE w.id IN (SELECT id FROM candidates) OR lower(w.word) IN (SELECT value FROM json_each(?))
    `,
      )
      .all(q, q, q, q, q, q, book?.id ?? null, related);
    for (const row of rows) {
      const personal = mapWordRow(row);
      const { word, meaningZh, meaningEn, phonetic, partOfSpeech, band, collocations } = personal;
      const k = key(word);
      matches.set(k, {
        word,
        meaningZh,
        meaningEn,
        phonetic,
        partOfSpeech,
        band,
        collocations,
        personal,
        source: "vocab",
        inBook: !!row.member,
      });
    }
    function rank(hit: DictionaryHit) {
      const word = key(hit.word);
      return wordMatchRank(word, q, forms.has(word));
    }
    const entries = Array.from(matches.values())
      .sort((a, b) => rank(a) - rank(b) || Number(!!b.personal) - Number(!!a.personal))
      .slice(0, 12)
      .map((hit) => ({ ...hit, ipa:ipaPair(hit.word), form: forms.get(key(hit.word)) }));
    return NextResponse.json({ entries, book }, { headers: { "Cache-Control": "private, no-store" } });
  });
}
