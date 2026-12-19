import { exampleAudience } from "@/lib/example-audience";
import { lookupEcdict } from "@/lib/ecdict";
import { standards } from "@/lib/standard-zh";
import {getAuthDb} from "@/lib/db";
import { plan } from "@/lib/study";
import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { addWordToWordbook, getActiveWordbook, getDb, getTodayDateStr, mapWordRow } from "@/lib/db";
import { callLLM, extractJSON, hasConfiguredActiveProvider } from "@/lib/llm";
import type { WordExample } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withUserDb(async () => {
    try {
      const db = getDb();
      const { searchParams } = new URL(req.url);
      const topic = searchParams.get("topic");
      const status = searchParams.get("status");
      const q = searchParams.get("q")?.trim();
      const mode = searchParams.get("mode"); // 'today_queue'
      const wordbookParam = searchParams.get("wordbookId"); // 'active' | 'all' | '<id>'

      const activeBook = getActiveWordbook(db);
      let filterBookId: number | null = null;
      if (wordbookParam === "all") {
        filterBookId = null;
      } else if (wordbookParam && wordbookParam !== "active") {
        const parsed = Number(wordbookParam);
        if (!Number.isNaN(parsed) && parsed > 0) filterBookId = parsed;
      } else if (activeBook) {
        filterBookId = activeBook.id;
      }

      if (mode === "today_queue") {
        const p = plan();
        return NextResponse.json({
          words: p.queue.learn,
          activeWordbook: activeBook,
          dailyGoal: p.base,
          todayStudiedCount: p.learn,
        });
      }
      const conditions: string[] = [];
      const params: (string | number)[] = [];
      let joinSql = "";

      if (filterBookId) {
        joinSql = "INNER JOIN wordbook_words ww ON w.id = ww.word_id";
        conditions.push("ww.wordbook_id = ?");
        params.push(filterBookId);
      }

      if (topic && topic !== "All") {
        conditions.push("w.topic = ?");
        params.push(topic);
      }
      if (status && status !== "all") {
        if (status === "today") {
          conditions.push("w.studied_today_date = ?");
          params.push(getTodayDateStr());
        } else {
          conditions.push("w.status = ?");
          params.push(status);
        }
      }
      if (q) {
        conditions.push(
          "(LOWER(w.word) LIKE LOWER(?) OR w.meaning_zh LIKE ? OR LOWER(w.meaning_en) LIKE LOWER(?))",
        );
        params.push(`%${q}%`, `%${q}%`, `%${q}%`);
        if (/[一-龥]/.test(q)) {
          const keys=[...standards(getAuthDb())].filter(([,zh])=>zh.includes(q)).map(([word])=>word);
          conditions.push("("+conditions.pop()+" OR lower(w.word) IN (SELECT value FROM json_each(?)))");
          params.push(JSON.stringify(keys));
        }
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
      // Keep group counts and ordering exact without reading every example and
      // dictionary entry. Page requests are still scoped to this account and book.
      const order = " ORDER BY w.is_custom DESC, w.id ASC";
      const select = " FROM words w "+joinSql+" "+where;
      const byIds = (ids:number[]) => db.prepare("SELECT w.*"+select+
        (where?" AND ":" WHERE ")+"w.id IN (SELECT value FROM json_each(?))"+order)
        .all(...params,JSON.stringify(ids)).map(mapWordRow);
      if(mode==="page"){
        const ids = (searchParams.get("ids")??"").split(",").map(Number);
        if(ids.length>100 || ids.some(id=>!Number.isSafeInteger(id)||id<=0))
          return NextResponse.json({error:"单词编号无效"},{status:400});
        return NextResponse.json({words:byIds(ids),bookId:activeBook?.id});
      }
      const rest:Record<"new"|"familiar"|"mastered",number[]>={new:[],familiar:[],mastered:[]};
      function firstPage(){
        const index=db.prepare("SELECT w.id,w.status"+select+order).all(...params);
        for(const {id,status} of index){
          const group=status==="mastered"?"mastered":status==="new"?"new":"familiar";
          rest[group].push(Number(id));
        }
        return byIds([...rest.new.splice(0,60),...rest.familiar.splice(0,60),...rest.mastered.splice(0,40)]);
      }
      const words=mode==="first"?firstPage():db.prepare("SELECT w.*"+select+order).all(...params).map(mapWordRow);
      const topics = (
        filterBookId
          ? (db
              .prepare(
                `SELECT DISTINCT w.topic FROM words w
               INNER JOIN wordbook_words ww ON w.id = ww.word_id
               WHERE ww.wordbook_id = ?
               ORDER BY w.topic ASC`,
              )
              .all(filterBookId) as { topic: string }[])
          : (db.prepare("SELECT DISTINCT topic FROM words ORDER BY topic ASC").all() as {
              topic: string;
            }[])
      ).map((r) => r.topic);

      return NextResponse.json({
        words,
        rest:mode==="first"?rest:undefined,
        topics,
        activeWordbook: activeBook,
      });
    } catch (err) {
      console.error("GET /api/vocab error:", err);
      return NextResponse.json({ error: "加载词库失败" }, { status: 500 });
    }
  });
}

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
    try {
      const db = getDb();
      const body = (await req.json()) as {
        word?: string;
        meaningZh?: string;
        meaningEn?: string;
        phonetic?: string;
        partOfSpeech?: string;
        topic?: string;
        band?: string;
        collocations?: string[];
        examples?: WordExample[];
        synonyms?: string[];
        autoFillWithAI?: boolean;
        wordbookId?: number;
      };

      const word = body.word?.trim().toLowerCase();
      if (!word) {
        return NextResponse.json({ error: "请输入英文单词" }, { status: 400 });
      }

      const targetBookId = body.wordbookId ?? getActiveWordbook(db)?.id ?? null;

      if (
        body.wordbookId !== undefined &&
        !db.prepare("SELECT id FROM wordbooks WHERE id=?").get(body.wordbookId)
      )
        return NextResponse.json({ error: "词书已变更，请重新查词" }, { status: 409 });
      // Check duplicate
      const existing = db.prepare("SELECT * FROM words WHERE LOWER(word) = LOWER(?)").get(word) as
        Record<string, unknown> | undefined;
      if (existing) {
        if (targetBookId) {
          addWordToWordbook(targetBookId, Number(existing.id), db);
        }
        return NextResponse.json({
          word: mapWordRow(existing),
          alreadyExists: true,
        });
      }

      let phonetic = body.phonetic?.trim() ?? "";
      let partOfSpeech = body.partOfSpeech?.trim() ?? "";
      let meaningZh = body.meaningZh?.trim() ?? "";
      let meaningEn = body.meaningEn?.trim() ?? "";
      let topic = body.topic?.trim() || "Custom";
      let band = body.band?.trim() || "未分级";
      let collocations = body.collocations ?? [];
      let examples = body.examples ?? [];
      let synonyms = body.synonyms ?? [];

      if (!meaningZh) {
        const entry = lookupEcdict(word, true);
        if (entry) {
          meaningZh = entry.meaningZh;
          meaningEn ||= entry.meaningEn;
          phonetic ||= entry.phonetic;
          partOfSpeech ||= entry.partOfSpeech;
          if (!body.band) band = entry.band;
        }
      }
      if (body.autoFillWithAI && hasConfiguredActiveProvider()) {
        try {
          const raw = await callLLM(
            [
              {
                role: "system",
                content:
                  "You are an English vocabulary lexicographer. Return ONLY valid JSON with no markdown.",
              },
              {
                role: "user",
                content: `${exampleAudience()}
Provide dictionary metadata for the English word "${word}".
Return JSON with exact keys:
{
  "phonetic": "/.../",
  "partOfSpeech": "v. / n. / adj.",
  "meaningZh": "简洁准确的中文释义",
  "meaningEn": "clear concise English definition",
  "topic": "one of Environment, Technology, Education, Society, Economy, General",
  "band": "未分级",
  "collocations": ["collocation 1（简明中文释义）", "collocation 2（简明中文释义）", "collocation 3（简明中文释义）"],
  "examples": [
    {"en": "natural example 1", "zh": "中文翻译1", "context": "情境一"},
    {"en": "natural example 2", "zh": "中文翻译2", "context": "情境二"}
  ],
  "synonyms": ["synonym1", "synonym2"]
}`,
              },
            ],
            { jsonMode: true, temperature: 0.3, maxTokens: 700 },
          );
          const aiData = extractJSON<{
            phonetic?: string;
            partOfSpeech?: string;
            meaningZh?: string;
            meaningEn?: string;
            topic?: string;
            band?: string;
            collocations?: string[];
            examples?: WordExample[];
            synonyms?: string[];
          }>(raw);

          phonetic = phonetic || aiData.phonetic || "";
          partOfSpeech = partOfSpeech || aiData.partOfSpeech || "";
          meaningZh = meaningZh || aiData.meaningZh || "";
          meaningEn = meaningEn || aiData.meaningEn || "";
          topic = body.topic?.trim() || aiData.topic || "Custom";
          band = body.band?.trim() || aiData.band || "未分级";
          if (collocations.length === 0 && Array.isArray(aiData.collocations)) {
            collocations = aiData.collocations;
          }
          if (examples.length === 0 && Array.isArray(aiData.examples)) {
            examples = aiData.examples;
          }
          if (synonyms.length === 0 && Array.isArray(aiData.synonyms)) {
            synonyms = aiData.synonyms;
          }
        } catch (e) {
          console.warn("AI auto-fill skipped:", e);
        }
      }

      if (!meaningZh) {
        return NextResponse.json(
          { error: "未查到释义，请填写中文释义或选择 AI 补全。" },
          { status: 422 },
        );
      }

      db.exec("BEGIN IMMEDIATE");
      try {
        if (targetBookId && !db.prepare("SELECT 1 FROM wordbooks WHERE id=?").get(targetBookId))
          throw Error();
        const res = db
          .prepare(
            `INSERT INTO words (
          word, phonetic, part_of_speech, meaning_zh, meaning_en,
          topic, band, collocations_json, examples_json, synonyms_json,
          status, is_custom
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', 1)`,
          )
          .run(
            word,
            phonetic,
            partOfSpeech,
            meaningZh,
            meaningEn,
            topic,
            band,
            JSON.stringify(collocations),
            JSON.stringify(examples.map(({en,zh,context})=>({en,zh,context}))),
            JSON.stringify(synonyms),
          );

        const newWordId = Number(res.lastInsertRowid);
        if (targetBookId) {
          addWordToWordbook(targetBookId, newWordId, db);
        }

        const created = db.prepare("SELECT * FROM words WHERE id = ?").get(newWordId) as Record<
          string,
          unknown
        >;

        db.exec("COMMIT");
        return NextResponse.json({ word: mapWordRow(created) }, { status: 201 });
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    } catch (err) {
      console.error("POST /api/vocab error:", err);
      return NextResponse.json({ error: "添加单词失败" }, { status: 500 });
    }
  });
}
