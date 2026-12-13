import { withTask } from "@/lib/task-server";
import { NextRequest, NextResponse } from "next/server";
import { addWordToWordbook, getActiveWordbook, getDb, listWordbooks } from "@/lib/db";
import { callLLM, extractJSON, hasConfiguredActiveProvider, LLMConfigError } from "@/lib/llm";
import type { WordExample } from "@/lib/types";

export const dynamic = "force-dynamic";

interface DiagnosticQuestion {
  id: number;
  word: string;
  band: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

const DIAGNOSTIC_QUIZ: DiagnosticQuestion[] = [
  {
    id: 1,
    word: "allocate",
    band: "Band 6.5",
    prompt: "The government decided to allocate more funds to public healthcare.",
    options: ["分配、拨出", "削减、取消", "质疑、调查", "延迟、推迟"],
    correctIndex: 0,
  },
  {
    id: 2,
    word: "inevitable",
    band: "Band 6.5",
    prompt: "With rapid urbanization, some degree of traffic congestion seems inevitable.",
    options: ["微不足道的", "不可避免的", "令人困惑的", "可逆转的"],
    correctIndex: 1,
  },
  {
    id: 3,
    word: "mitigate",
    band: "Band 7.0",
    prompt: "Planting urban trees can help mitigate the effects of extreme heat.",
    options: ["加剧、恶化", "模仿、复制", "缓解、减轻", "忽略、跳过"],
    correctIndex: 2,
  },
  {
    id: 4,
    word: "pragmatic",
    band: "Band 7.0",
    prompt: "We need a pragmatic solution rather than an idealistic theory.",
    options: ["务实的、实际的", "戏剧性的", "过时的", "模糊不清的"],
    correctIndex: 0,
  },
  {
    id: 5,
    word: "ubiquitous",
    band: "Band 7.5",
    prompt: "Smartphones have become ubiquitous in modern classrooms.",
    options: ["昂贵的", "无处不在的", "备受争议的", "脆弱的"],
    correctIndex: 1,
  },
  {
    id: 6,
    word: "exacerbate",
    band: "Band 7.5",
    prompt: "Unregulated social media algorithms can exacerbate social polarization.",
    options: ["彻底解决", "掩盖隐瞒", "使恶化、加剧", "客观评估"],
    correctIndex: 2,
  },
  {
    id: 7,
    word: "nuanced",
    band: "Band 8.0",
    prompt: "Her essay presented a nuanced perspective on artificial intelligence ethics.",
    options: ["片面极端的", "细致入微的", "仓促草率的", "老生常谈的"],
    correctIndex: 1,
  },
  {
    id: 8,
    word: "ephemeral",
    band: "Band 8.0",
    prompt: "Viral internet trends are often ephemeral, fading within days.",
    options: ["持久永恒的", "极具影响力的", "短暂易逝的", "难以理解的"],
    correctIndex: 2,
  },
];

interface GeneratedWordItem {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaningZh: string;
  meaningEn: string;
  topic: string;
  band: string;
  collocations: string[];
  examples: WordExample[];
  synonyms: string[];
}

function buildDemoTailoredBook(
  estimatedBand: string,
  goalTopic: string,
): {
  bookName: string;
  description: string;
  words: GeneratedWordItem[];
} {
  return {
    bookName: `AI 定制 · ${estimatedBand} ${goalTopic}精进词书`,
    description: `基于你的摸底测试（当前预估 ${estimatedBand}）生成的专属进阶词书（演示模式样例）。`,
    words: [
      {
        word: "bolster",
        phonetic: "/ˈbəʊlstə(r)/",
        partOfSpeech: "v.",
        meaningZh: "增强；巩固；支持",
        meaningEn: "to strengthen or support an argument, confidence, or system",
        topic: goalTopic,
        band: estimatedBand,
        collocations: ["bolster confidence", "bolster the economy"],
        examples: [
          {
            en: "Targeted subsidies can bolster small businesses during economic downturns.",
            zh: "有针对性的补贴可以在经济低迷时期扶持小型企业。",
            context: "IELTS Writing Task 2",
          },
        ],
        synonyms: ["reinforce", "strengthen"],
      },
      {
        word: "catalyst",
        phonetic: "/ˈkætəlɪst/",
        partOfSpeech: "n.",
        meaningZh: "催化剂；促成变革的因素",
        meaningEn: "a person or event that precipitates significant change",
        topic: goalTopic,
        band: estimatedBand,
        collocations: ["act as a catalyst for", "a catalyst for innovation"],
        examples: [
          {
            en: "Remote work served as a catalyst for rethinking traditional office culture.",
            zh: "远程办公成为了重新思考传统办公室文化的催化剂。",
            context: "IELTS Speaking Part 3",
          },
        ],
        synonyms: ["trigger", "stimulus"],
      },
      {
        word: "disparity",
        phonetic: "/dɪˈspærəti/",
        partOfSpeech: "n.",
        meaningZh: "（尤指不公平的）差距，差异",
        meaningEn: "a great difference, especially one perceived as unfair",
        topic: goalTopic,
        band: estimatedBand,
        collocations: ["wealth disparity", "bridge the disparity"],
        examples: [
          {
            en: "Digital education can help narrow the disparity between urban and rural schools.",
            zh: "数字教育有助于缩小城乡学校之间的差距。",
            context: "IELTS Writing Task 2",
          },
        ],
        synonyms: ["inequality", "gap"],
      },
      {
        word: "resilient",
        phonetic: "/rɪˈzɪliənt/",
        partOfSpeech: "adj.",
        meaningZh: "有韧性的；能迅速恢复的",
        meaningEn: "able to withstand or recover quickly from difficult conditions",
        topic: goalTopic,
        band: estimatedBand,
        collocations: ["a resilient community", "economically resilient"],
        examples: [
          {
            en: "Cities must invest in resilient infrastructure to cope with climate change.",
            zh: "城市必须投资于有韧性的基础设施以应对气候变化。",
            context: "IELTS Reading",
          },
        ],
        synonyms: ["adaptable", "robust"],
      },
      {
        word: "scrutinize",
        phonetic: "/ˈskruːtənaɪz/",
        partOfSpeech: "v.",
        meaningZh: "仔细检查；严格审查",
        meaningEn: "to examine or inspect closely and thoroughly",
        topic: goalTopic,
        band: estimatedBand,
        collocations: ["scrutinize data", "closely scrutinize"],
        examples: [
          {
            en: "Consumers are increasingly willing to scrutinize the environmental claims of major brands.",
            zh: "消费者越来越愿意仔细审视大品牌的环保声明。",
            context: "IELTS Writing Task 2",
          },
        ],
        synonyms: ["examine", "inspect"],
      },
    ],
  };
}

export async function POST(req: NextRequest) {
  return withTask(req, async () => {
    try {
      const body = (await req.json()) as {
        action?: "get_quiz" | "generate_book";
        goalTopic?: string;
        answers?: Array<{ questionId: number; selectedIndex: number }>;
        demoMode?: boolean;
      };

      if (body.action === "get_quiz") {
        return NextResponse.json({
          questions: DIAGNOSTIC_QUIZ.map(({ id, word, band, prompt, options }) => ({
            id,
            word,
            band,
            prompt,
            options,
          })),
        });
      }

      // Evaluate diagnostic quiz
      const answers = body.answers ?? [];
      let correctCount = 0;
      const missedWords: string[] = [];

      for (const q of DIAGNOSTIC_QUIZ) {
        const ans = answers.find((a) => a.questionId === q.id);
        if (ans && ans.selectedIndex === q.correctIndex) {
          correctCount++;
        } else {
          missedWords.push(`${q.word} (${q.band})`);
        }
      }

      const scoreRatio = DIAGNOSTIC_QUIZ.length > 0 ? correctCount / DIAGNOSTIC_QUIZ.length : 0.5;
      let estimatedBand = "Band 6.5";
      let targetBand = "Band 7.0";
      if (scoreRatio >= 0.85) {
        estimatedBand = "Band 7.5";
        targetBand = "Band 8.0";
      } else if (scoreRatio >= 0.6) {
        estimatedBand = "Band 7.0";
        targetBand = "Band 7.5";
      } else if (scoreRatio < 0.35) {
        estimatedBand = "Band 6.0";
        targetBand = "Band 6.5";
      }

      const goalTopic = body.goalTopic?.trim() || "IELTS Academic & Daily Fluency";

      let generated: {
        bookName: string;
        description: string;
        words: GeneratedWordItem[];
      };
      let isDemo = false;

      if (!hasConfiguredActiveProvider() && body.demoMode) {
        generated = buildDemoTailoredBook(targetBand, goalTopic);
        isDemo = true;
      } else {
        const raw = await callLLM(
          [
            {
              role: "system",
              content:
                "You are an expert IELTS curriculum designer. Generate a personalized vocabulary wordbook tailored to the learner's diagnostic test results. Return ONLY valid JSON.",
            },
            {
              role: "user",
              content: `Learner diagnostic result:
- Score: ${correctCount}/${DIAGNOSTIC_QUIZ.length} (Estimated current level: ${estimatedBand}, Target level: ${targetBand})
- Missed words: ${missedWords.length > 0 ? missedWords.join(", ") : "None"}
- Learning focus / topic: ${goalTopic}

Create a tailored wordbook with 12 high-value, practical English words at ${targetBand} level that will bridge their gaps and elevate their expression.
Return ONLY valid JSON:
{
  "bookName": "concise Chinese + English book title",
  "description": "1-sentence Chinese description explaining why this book fits their test result",
  "words": [
    {
      "word": "lowercase english word",
      "phonetic": "/.../",
      "partOfSpeech": "v. / n. / adj.",
      "meaningZh": "精准中文释义",
      "meaningEn": "concise English definition",
      "topic": "${goalTopic}",
      "band": "${targetBand}",
      "collocations": ["collocation 1", "collocation 2"],
      "examples": [
        {"en": "natural high-scoring sentence", "zh": "中文翻译", "context": "IELTS Speaking / Writing"}
      ],
      "synonyms": ["synonym1", "synonym2"]
    }
  ]
}`,
            },
          ],
          { jsonMode: true, temperature: 0.6, maxTokens: 2400 },
        );

        generated = extractJSON<{
          bookName: string;
          description: string;
          words: GeneratedWordItem[];
        }>(raw);
      }

      const db = getDb();
      db.exec("SAVEPOINT generate_book");
      try {
        const bookRes = db
          .prepare(
            `INSERT INTO wordbooks (name, description, source_type, level, is_active)
         VALUES (?, ?, 'ai', ?, 0)`,
          )
          .run(
            generated.bookName?.trim() || `AI 定制 · ${targetBand} 专属词书`,
            generated.description?.trim() ||
              `根据摸底测试 (${correctCount}/${DIAGNOSTIC_QUIZ.length}) 生成。`,
            targetBand,
          );
        const wordbookId = Number(bookRes.lastInsertRowid);

        const findWord = db.prepare("SELECT id FROM words WHERE LOWER(word) = LOWER(?)");
        const insertWord = db.prepare(`
      INSERT INTO words (
        word, phonetic, part_of_speech, meaning_zh, meaning_en,
        topic, band, collocations_json, examples_json, synonyms_json,
        status, is_custom
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', 1)
    `);

        for (const item of generated.words ?? []) {
          const w = item.word?.trim().toLowerCase();
          if (!w) continue;
          const existing = findWord.get(w) as { id: number } | undefined;
          let wordId: number;
          if (existing) {
            wordId = existing.id;
          } else {
            const r = insertWord.run(
              w,
              item.phonetic ?? "",
              item.partOfSpeech ?? "",
              item.meaningZh ?? "",
              item.meaningEn ?? "",
              item.topic ?? goalTopic,
              item.band ?? targetBand,
              JSON.stringify(item.collocations ?? []),
              JSON.stringify(item.examples ?? []),
              JSON.stringify(item.synonyms ?? []),
            );
            wordId = Number(r.lastInsertRowid);
          }
          addWordToWordbook(wordbookId, wordId, db);
        }

        // Generating a book must never switch an ongoing study session.
        const wordbooks = listWordbooks(db);
        const activeWordbook = getActiveWordbook(db);

        const response = NextResponse.json(
          {
            estimatedBand,
            targetBand,
            correctCount,
            totalQuestions: DIAGNOSTIC_QUIZ.length,
            wordbookId,
            wordbooks,
            activeWordbook,
            isDemo,
          },
          { status: 201 },
        );
        db.exec("RELEASE generate_book");
        return response;
      } catch (error) {
        db.exec("ROLLBACK TO generate_book; RELEASE generate_book");
        throw error;
      }
    } catch (err) {
      if (err instanceof LLMConfigError && err.code === "NO_API_KEY") {
        return NextResponse.json({ error: err.message, code: "NO_API_KEY" }, { status: 400 });
      }
      const msg = err instanceof Error ? err.message : "AI 生成单词书失败";
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  });
}
