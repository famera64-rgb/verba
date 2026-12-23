import {defaultSpelling, validSpelling} from "./spelling-preferences";
import { ipaPair, hasPublicExamples } from "./learning-index";
import { wordLevels } from "./word-profile";
import { standardEntry } from "./standard-zh";
import {checkedTranslation,withTranslations} from "./reading-text";
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { SEED_ARTICLE, SEED_VOCAB } from "./seed-vocab";
import type {
  AppSettings,
  Article,
  ChatTurn,
  ProviderConfig,
  ProviderId,
  SentenceAnalysis,
  SentenceNote,
  SpeakingFeedback,
  SpeakingMessage,
  SpeakingMode,
  SpeakingSession,
  VocabWord,
  Wordbook,
  WordbookSourceType,
  WordExample,
  WordStatus,
} from "./types";

export const DB_DIR = process.env.VERBA_DATA_DIR || path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "verba.db");
const USERS_DB_DIR = path.join(DB_DIR, "users");

const SCHEMA_VERSION = 16;

declare global {
  var __verbaDb: DatabaseSync | undefined;
  var __verbaDbSchemaVersion: number | undefined;
  var __verbaUserDbs: Map<number, DatabaseSync> | undefined;
  var __verbaUserDbStorage: AsyncLocalStorage<number> | undefined;
}

function getUserDbStorage(): AsyncLocalStorage<number> {
  if (!global.__verbaUserDbStorage) {
    global.__verbaUserDbStorage = new AsyncLocalStorage<number>();
  }
  return global.__verbaUserDbStorage;
}

export function runWithUserDbId<T>(userId: number, fn: () => T): T {
  return getUserDbStorage().run(userId > 1 ? userId : 1, fn);
}

export function currentOwner() {
  const uid = getUserDbStorage().getStore();
  if (!uid) throw new Error("Missing account context");
  return uid;
}

export function getStudyZone() {
  const zone = getDb().prepare("SELECT value FROM settings WHERE key='study_zone'").get()?.value;
  return String(zone || "Asia/Shanghai");
}

export function getTodayDateStr() {
  return new Intl.DateTimeFormat("sv-SE", {timeZone: getStudyZone()}).format(new Date());
}

export const DEFAULT_PROVIDERS: Record<string, ProviderConfig> = {
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-chat",
    availableModels: ["deepseek-chat", "deepseek-reasoner"],
    apiKey: "",
  },
  kimi: {
    id: "kimi",
    name: "Kimi (Moonshot)",
    baseUrl: "https://api.moonshot.cn/v1",
    model: "kimi-k2-0711-preview",
    availableModels: [
      "kimi-k2-0711-preview",
      "moonshot-v1-8k",
      "moonshot-v1-32k",
      "moonshot-v1-128k",
    ],
    apiKey: "",
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    availableModels: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini"],
    apiKey: "",
  },
  custom: {
    id: "custom",
    name: "自定义 OpenAI 兼容",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "google/gemini-2.5-flash",
    availableModels: ["google/gemini-2.5-flash", "anthropic/claude-3.5-sonnet"],
    apiKey: "",
  },
};

export const DEFAULT_SETTINGS: AppSettings = {
  spelling: defaultSpelling,
  activeProvider: "deepseek",
  providers: DEFAULT_PROVIDERS,
  dailyWordGoal: 10, reviewLimit: 50, reviewMode: "dictation", repeats: 2, gap: 1.5,
  englishLevel: null,
  learningGoal: null,
  speechAccent: "en-US",
  speechRate: 0.96,
  autoSpeak: true,
  targetBand: "Band 7.5",
};

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS background_tasks (
      id TEXT PRIMARY KEY, kind TEXT NOT NULL, scope TEXT NOT NULL,
      state TEXT NOT NULL, started INTEGER NOT NULL, target TEXT, seen INTEGER DEFAULT 0
    );
    CREATE UNIQUE INDEX IF NOT EXISTS one_active_task
      ON background_tasks(scope) WHERE state='running';
    CREATE TABLE IF NOT EXISTS study_days(day TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS grammar_progress(
      point TEXT PRIMARY KEY, version INTEGER NOT NULL, step INTEGER NOT NULL,
      stage INTEGER NOT NULL, due INTEGER, revision TEXT NOT NULL, updated INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS grammar_attempts(
      id TEXT PRIMARY KEY, point TEXT NOT NULL REFERENCES grammar_progress(point) ON DELETE CASCADE,
      version INTEGER NOT NULL, step INTEGER NOT NULL, hint INTEGER NOT NULL,
      first_choice INTEGER, final_choice INTEGER, answered INTEGER,
      UNIQUE(point, version, step)
    );
    CREATE TABLE IF NOT EXISTS word_notes(
      word TEXT PRIMARY KEY, body TEXT NOT NULL, quote TEXT NOT NULL,
      revision TEXT NOT NULL, updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT NOT NULL UNIQUE,
      phonetic TEXT NOT NULL DEFAULT '',
      part_of_speech TEXT NOT NULL DEFAULT '',
      meaning_zh TEXT NOT NULL,
      meaning_en TEXT NOT NULL DEFAULT '',
      topic TEXT NOT NULL DEFAULT 'General',
      band TEXT NOT NULL DEFAULT 'Band 7.0',
      collocations_json TEXT NOT NULL DEFAULT '[]',
      examples_json TEXT NOT NULL DEFAULT '[]',
      synonyms_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'new',
      ease_factor REAL NOT NULL DEFAULT 2.5,
      interval_days INTEGER NOT NULL DEFAULT 0,
      repetitions INTEGER NOT NULL DEFAULT 0,
      next_review_at TEXT,
      last_reviewed_at TEXT,
      studied_today_date TEXT,
      is_custom INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT 'IELTS',
      band TEXT NOT NULL DEFAULT 'Band 7.0',
      target_words_json TEXT NOT NULL DEFAULT '[]',
      source_type TEXT NOT NULL DEFAULT 'ai',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sentence_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER,
      sentence TEXT NOT NULL,
      analysis_json TEXT NOT NULL,
      chat_history_json TEXT NOT NULL DEFAULT '[]',
      is_bookmarked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS speaking_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'daily_vocab',
      topic TEXT NOT NULL DEFAULT 'Daily Discussion',
      target_words_json TEXT NOT NULL DEFAULT '[]',
      article_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS speaking_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      reply_zh TEXT,
      feedback_json TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (session_id) REFERENCES speaking_sessions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_logs (
      date TEXT PRIMARY KEY,
      words_reviewed INTEGER NOT NULL DEFAULT 0,
      articles_read INTEGER NOT NULL DEFAULT 0,
      speaking_turns INTEGER NOT NULL DEFAULT 0,
      sentences_analyzed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS wordbooks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      source_type TEXT NOT NULL DEFAULT 'builtin',
      level TEXT NOT NULL DEFAULT 'Band 7.0',
      is_active INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wordbook_words (
      wordbook_id INTEGER NOT NULL,
      word_id INTEGER NOT NULL,
      added_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (wordbook_id, word_id),
      FOREIGN KEY (wordbook_id) REFERENCES wordbooks(id) ON DELETE CASCADE,
      FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS books_of_word ON wordbook_words(word_id,wordbook_id);
    CREATE TABLE IF NOT EXISTS dict_cache (
      word TEXT PRIMARY KEY,
      entry_json TEXT NOT NULL,
      hit_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS llm_usage_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      prompt_tokens INTEGER NOT NULL DEFAULT 0,
      completion_tokens INTEGER NOT NULL DEFAULT 0,
      cached_tokens INTEGER NOT NULL DEFAULT 0,
      total_tokens INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS qa_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      selected_text TEXT NOT NULL DEFAULT '',
      context_sentence TEXT NOT NULL DEFAULT '',
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      source_page TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  if (!db.prepare("PRAGMA table_info(words)").all().some(c => c.name === "memory_revision"))
    db.exec("ALTER TABLE words ADD COLUMN memory_revision TEXT NOT NULL DEFAULT ''");

  const bookColumns = db.prepare("PRAGMA table_info(wordbooks)").all();
  for (const column of ["catalog_tag", "catalog_version"]) {
    if (!bookColumns.some(c => c.name === column)) db.exec("ALTER TABLE wordbooks ADD COLUMN " + column + " TEXT");
  }

  const qaColumns = db.prepare("PRAGMA table_info(qa_history)").all();
  for (const column of ["thread_title", "updated_at"]) {
    if (!qaColumns.some(c => c.name === column)) db.exec("ALTER TABLE qa_history ADD COLUMN " + column + " TEXT");
  }
  if (!db.prepare("PRAGMA table_info(articles)").all().some(c=>c.name==="translation_json"))
    db.exec("ALTER TABLE articles ADD COLUMN translation_json TEXT");
  if (!db.prepare("PRAGMA table_info(articles)").all().some(c=>c.name==="reading_position"))
    db.exec("ALTER TABLE articles ADD COLUMN reading_position TEXT");
  if (!db.prepare("PRAGMA table_info(sentence_notes)").all().some(c=>c.name==="note_scope"))
    db.exec("ALTER TABLE sentence_notes ADD COLUMN note_scope TEXT");
  if (!db.prepare("PRAGMA table_info(sentence_notes)").all().some(c=>c.name==="thread_title"))
    db.exec("ALTER TABLE sentence_notes ADD COLUMN thread_title TEXT");
  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS article_thread ON sentence_notes(article_id) WHERE note_scope='article'");

  // Safe column migrations for speaking_sessions
  const speakingCols = db
    .prepare("PRAGMA table_info(speaking_sessions)")
    .all() as Array<{ name: string }>;
  const colNames = new Set(speakingCols.map((c) => c.name));
  if (!colNames.has("persona_id")) {
    db.exec("ALTER TABLE speaking_sessions ADD COLUMN persona_id TEXT NOT NULL DEFAULT 'anna'");
  }
  if (!colNames.has("cefr_level")) {
    db.exec("ALTER TABLE speaking_sessions ADD COLUMN cefr_level TEXT NOT NULL DEFAULT 'B2'");
  }
  if (!colNames.has("review_json")) db.exec("ALTER TABLE speaking_sessions ADD COLUMN review_json TEXT");
  if (!colNames.has("practice_mode")) {
    db.exec("ALTER TABLE speaking_sessions ADD COLUMN practice_mode TEXT NOT NULL DEFAULT 'practice'");
  }

  const msgCols = db
    .prepare("PRAGMA table_info(speaking_messages)")
    .all() as Array<{ name: string }>;
  if (!msgCols.some((c) => c.name === "live_order")) db.exec("ALTER TABLE speaking_messages ADD COLUMN live_order INTEGER");
  if (!msgCols.some((c) => c.name === "audio_url")) {
    db.exec("ALTER TABLE speaking_messages ADD COLUMN audio_url TEXT");
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS speaking_receipts (
      token TEXT PRIMARY KEY, signature TEXT NOT NULL,
      user_id INTEGER UNIQUE REFERENCES speaking_messages(id) ON DELETE CASCADE,
      reply_id INTEGER UNIQUE REFERENCES speaking_messages(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS speaking_audio_url ON speaking_messages(audio_url) WHERE audio_url IS NOT NULL;
    CREATE TABLE IF NOT EXISTS audio_cleanup (url TEXT PRIMARY KEY);
    CREATE TRIGGER IF NOT EXISTS cleanup_removed_audio AFTER DELETE ON speaking_messages
      WHEN OLD.audio_url IS NOT NULL BEGIN
        INSERT OR IGNORE INTO audio_cleanup(url) VALUES (OLD.audio_url);
      END;
    CREATE TRIGGER IF NOT EXISTS cleanup_replaced_audio AFTER UPDATE OF audio_url ON speaking_messages
      WHEN OLD.audio_url IS NOT NULL AND OLD.audio_url IS NOT NEW.audio_url BEGIN
        INSERT OR IGNORE INTO audio_cleanup(url) VALUES (OLD.audio_url);
      END;
  `);

  // Seed vocabulary if empty
  const wordCount = db
    .prepare("SELECT COUNT(*) as count FROM words")
    .get() as { count: number };

  if (wordCount.count === 0) {
    const insertWord = db.prepare(`
      INSERT INTO words (
        word, phonetic, part_of_speech, meaning_zh, meaning_en,
        topic, band, collocations_json, examples_json, synonyms_json, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')
    `);

    for (const item of SEED_VOCAB) {
      insertWord.run(
        item.word,
        item.phonetic,
        item.partOfSpeech,
        item.meaningZh,
        item.meaningEn,
        item.topic,
        item.band,
        JSON.stringify(item.collocations),
        JSON.stringify(item.examples),
        JSON.stringify(item.synonyms)
      );
    }
  }

  // Seed starter article if empty
  const articleCount = db
    .prepare("SELECT COUNT(*) as count FROM articles")
    .get() as { count: number };

  if (articleCount.count === 0) {
    db.prepare(`
      INSERT INTO articles (title, content, topic, band, target_words_json, source_type)
      VALUES (?, ?, ?, ?, ?, 'seed')
    `).run(
      SEED_ARTICLE.title,
      SEED_ARTICLE.content,
      SEED_ARTICLE.topic,
      SEED_ARTICLE.band,
      JSON.stringify(SEED_ARTICLE.targetWords)
    );
  }

  // Seed default settings if empty
  const settingRow = db
    .prepare("SELECT value FROM settings WHERE key = 'app_settings'")
    .get() as { value: string } | undefined;

  if (!settingRow) {
    db.prepare("INSERT INTO settings (key, value) VALUES ('app_settings', ?)").run(
      JSON.stringify(DEFAULT_SETTINGS)
    );
  }

  // Seed default wordbook if empty and link existing words
  const bookCount = db
    .prepare("SELECT COUNT(*) as count FROM wordbooks")
    .get() as { count: number };

  if (bookCount.count === 0) {
    const bookRes = db
      .prepare(
        `INSERT INTO wordbooks (name, description, source_type, level, is_active)
         VALUES (?, ?, 'builtin', 'Band 7.0', 1)`
      )
      .run(
        "雅思核心高频词",
        "内置精选雅思听读写高频学术与话题核心词，覆盖 Band 6.5–8.0。"
      );
    const defaultBookId = Number(bookRes.lastInsertRowid);
    db.prepare(
      `INSERT OR IGNORE INTO wordbook_words (wordbook_id, word_id)
       SELECT ?, id FROM words`
    ).run(defaultBookId);
  }
}

function initAuth(db: DatabaseSync) {
  initSchema(db);
  if (db.prepare("PRAGMA table_info(lexicon_reviews)").all().length &&
      !db.prepare("PRAGMA table_info(lexicon_reviews)").all().some(c=>c.name==="zh"))
    db.exec("ALTER TABLE lexicon_reviews ADD COLUMN zh TEXT NOT NULL DEFAULT ''");
  db.exec(`
    CREATE TABLE IF NOT EXISTS lexicon_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT, word TEXT NOT NULL, release TEXT NOT NULL,
      sense TEXT NOT NULL, phrases TEXT NOT NULL, zh TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS lexicon_latest ON lexicon_reviews(word,release,id);
    CREATE TABLE IF NOT EXISTS first_use (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      ticket TEXT UNIQUE, signature TEXT NOT NULL, started INTEGER NOT NULL,
      ready INTEGER NOT NULL DEFAULT 0, protected INTEGER NOT NULL DEFAULT 0,
      recovery TEXT UNIQUE, phase TEXT NOT NULL DEFAULT 'study'
    );
    CREATE INDEX IF NOT EXISTS first_use_started ON first_use(started);
    CREATE TABLE IF NOT EXISTS login_sessions (
      digest TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      issued INTEGER NOT NULL, last_seen INTEGER NOT NULL, expires INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS login_owner ON login_sessions(user_id);
    CREATE TRIGGER IF NOT EXISTS revoke_on_password_change AFTER UPDATE OF password_hash ON users
      WHEN OLD.password_hash IS NOT NEW.password_hash BEGIN
        DELETE FROM login_sessions WHERE user_id=OLD.id;
      END;
    CREATE TABLE IF NOT EXISTS login_failures (
      account TEXT PRIMARY KEY, attempts INTEGER NOT NULL, until_ms INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS failure_expiry ON login_failures(until_ms);
  `);
}

export function getAuthDb(): DatabaseSync {
  if (!global.__verbaDb) {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    const db = new DatabaseSync(DB_PATH);
    initAuth(db);
    global.__verbaDb = db;
    global.__verbaDbSchemaVersion = SCHEMA_VERSION;
  } else if (global.__verbaDbSchemaVersion !== SCHEMA_VERSION) {
    initAuth(global.__verbaDb);
    global.__verbaDbSchemaVersion = SCHEMA_VERSION;
  }
  return global.__verbaDb;
}

const noteSchemaReady = new WeakSet<DatabaseSync>();
export function getDb(): DatabaseSync {
  const uid = getUserDbStorage().getStore();
  if (!uid || uid <= 1) {
    return getAuthDb();
  }
  if (!global.__verbaUserDbs) {
    global.__verbaUserDbs = new Map<number, DatabaseSync>();
  }
  const cached = global.__verbaUserDbs.get(uid);
  if (cached) {
    if (!noteSchemaReady.has(cached)) {
      if (cached.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('word_notes','grammar_progress','grammar_attempts')").all().length!==3) initSchema(cached);
      noteSchemaReady.add(cached);
    }
    return cached;
  }

  if (!fs.existsSync(USERS_DB_DIR)) {
    fs.mkdirSync(USERS_DB_DIR, { recursive: true });
  }
  const userDbPath = path.join(USERS_DB_DIR, `user_${uid}.db`);
  const db = new DatabaseSync(userDbPath);
  initSchema(db);
  noteSchemaReady.add(db);
  global.__verbaUserDbs.set(uid, db);
  return db;
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapWordRow(row: Record<string, unknown>): VocabWord {
  const original = String(row.meaning_zh ?? "");
  const fields = standardEntry(getAuthDb(),String(row.word),original,
    String(row.meaning_en ?? ""),String(row.part_of_speech ?? ""),true);
  return {
    id: Number(row.id),
    word: String(row.word),
    hasPublicExamples:hasPublicExamples(String(row.word)) || undefined,
    cefrLevels: wordLevels(String(row.word)),
    ipa:ipaPair(String(row.word)),
    phonetic: String(row.phonetic ?? ""),
    ...fields,
    originalMeaningZh: original && original !== fields.meaningZh ? original : undefined,
    topic: String(row.topic ?? "General"),
    band: String(row.band ?? "Band 7.0"),
    collocations: safeJsonParse<string[]>(row.collocations_json, []),
    examples: safeJsonParse<WordExample[]>(row.examples_json, []),
    synonyms: safeJsonParse<string[]>(row.synonyms_json, []),
    status: (row.status as WordStatus) ?? "new",
    easeFactor: Number(row.ease_factor ?? 2.5),
    intervalDays: Number(row.interval_days ?? 0),
    repetitions: Number(row.repetitions ?? 0),
    nextReviewAt: row.next_review_at ? String(row.next_review_at) : null,
    lastReviewedAt: row.last_reviewed_at ? String(row.last_reviewed_at) : null,
    memoryRevision: String(row.memory_revision ?? ""),
    studiedTodayDate: row.studied_today_date ? String(row.studied_today_date) : null,
    isCustom: Boolean(row.is_custom),
    createdAt: String(row.created_at ?? ""),
  };
}

const seedTranslation=withTranslations(SEED_ARTICLE.content,"技术无处不在的时代，如何建设更有韧性的城市",[
"随着城市人口不断增长，市政管理者面临的压力越来越大，既要激发经济活力，也要确保环境可持续发展。",
"有远见的规划者开始借助无处不在的数字传感器和数据分析，优化从自适应交通信号到智能供水网络的日常运行，减少对传统基础设施的依赖。",
"然而，单靠技术无法缓解气候变化带来的结构性挑战。",
"酷暑或暴雨来袭时，树荫充足、公园地面透水性好的街区，通常比密布混凝土的街区更有韧性。",
"因此，批评者认为决策者必须务实地把握平衡，在确实能减少浪费的地方部署智能系统，同时投入充足资金修复生态。",
"归根结底，未来半个世纪里能蓬勃发展的城市，会把数字创新视为增进人类福祉的工具，而非目的本身。"
])
export function mapArticleRow(row: Record<string, unknown>): Article {
  return {
    id: Number(row.id),
    title: String(row.title),
    content: String(row.content),
    topic: String(row.topic ?? "IELTS"),
    band: String(row.band ?? "Band 7.0"),
    targetWords: safeJsonParse<string[]>(row.target_words_json, []),
    translation:checkedTranslation(safeJsonParse(row.translation_json,null),String(row.content)) ??
      (row.source_type==="seed"&&row.content===SEED_ARTICLE.content&&row.title===SEED_ARTICLE.title?seedTranslation:undefined),
    position: safeJsonParse<Article["position"]>(row.reading_position, undefined),
    sourceType: (row.source_type as Article["sourceType"]) ?? "ai",
    createdAt: String(row.created_at ?? ""),
  };
}

export function mapSentenceNoteRow(row: Record<string, unknown>): SentenceNote {
  return {
    id: Number(row.id),
    articleId: row.article_id ? Number(row.article_id) : null,
    wholeArticle: row.note_scope === 'article',
    articleTitle: row.article_title ? String(row.article_title) : undefined,
    sentence: String(row.sentence),
    analysis: safeJsonParse<SentenceAnalysis>(row.analysis_json, {
      translation: "",
      skeleton: { subject: "", verb: "", objectOrComplement: "", summary: "" },
      clauses: [],
      grammarPoints: [],
      keyPhrases: [],
    }),
    chatHistory: safeJsonParse<ChatTurn[]>(row.chat_history_json, []),
    isBookmarked: Boolean(row.is_bookmarked),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapSpeakingSessionRow(
  row: Record<string, unknown>
): SpeakingSession {
  return {
    id: Number(row.id),
    title: String(row.title),
    mode: (row.mode as SpeakingMode) ?? "daily_vocab",
    topic: String(row.topic ?? ""),
    targetWords: safeJsonParse<string[]>(row.target_words_json, []),
    articleId: row.article_id ? Number(row.article_id) : null,
    personaId: String(row.persona_id || "anna"),
    cefrLevel: String(row.cefr_level || "B2"),
    review: row.review_json ? String(row.review_json) : null,
    practiceMode: row.practice_mode === "live" ? "live" : row.practice_mode === "free" ? "free" : "practice",
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
    messageCount:
      row.message_count !== undefined ? Number(row.message_count) : undefined,
  };
}

export function mapSpeakingMessageRow(
  row: Record<string, unknown>
): SpeakingMessage {
  return {
    id: Number(row.id),
    sessionId: Number(row.session_id),
    role: row.role === "user" ? "user" : "assistant",
    content: String(row.content),
    replyZh: row.reply_zh ? String(row.reply_zh) : null,
    feedback: row.feedback_json
      ? safeJsonParse<SpeakingFeedback | null>(row.feedback_json, null)
      : null,
    audioUrl: row.audio_url ? String(row.audio_url) : null,
    createdAt: String(row.created_at ?? ""),
  };
}

export function getRawSettings(): AppSettings {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM settings WHERE key = 'app_settings'")
    .get() as { value: string } | undefined;

  if (!row) return structuredClone(DEFAULT_SETTINGS);
  const parsed = safeJsonParse<Partial<AppSettings>>(row.value, {});

  const mergedProviders: Record<string, ProviderConfig> = {
    deepseek: { ...DEFAULT_PROVIDERS.deepseek, ...(parsed.providers?.deepseek ?? {}) },
    kimi: { ...DEFAULT_PROVIDERS.kimi, ...(parsed.providers?.kimi ?? {}) },
    openai: { ...DEFAULT_PROVIDERS.openai, ...(parsed.providers?.openai ?? {}) },
    custom: { ...DEFAULT_PROVIDERS.custom, ...(parsed.providers?.custom ?? {}) },
  };

  return {
    ...DEFAULT_SETTINGS,
    ...parsed,
    spelling: validSpelling(parsed.spelling) ? parsed.spelling : {...defaultSpelling, pause: 0},
    providers: mergedProviders,
  };
}

export function maskApiKey(key?: string): string {
  if (!key || key.length < 8) return key ? "••••••" : "";
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

export function getPublicSettings(): AppSettings {
  const raw = getRawSettings();
  const providers = {} as Record<ProviderId, ProviderConfig>;
  (Object.keys(raw.providers) as ProviderId[]).forEach((id) => {
    const p = raw.providers[id];
    providers[id] = {
      ...p,
      hasKey: Boolean(p.apiKey && p.apiKey.trim().length > 0),
      maskedKey: maskApiKey(p.apiKey),
      apiKey: undefined,
    };
  });
  return {
    ...raw,
    providers,
  };
}

export function saveSettings(next: AppSettings): AppSettings {
  const db = getDb();
  db.prepare(
    `INSERT INTO settings (key, value) VALUES ('app_settings', ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(JSON.stringify(next));
  return getPublicSettings();
}

export function incrementDailyLog(
  field: "words_reviewed" | "articles_read" | "speaking_turns" | "sentences_analyzed",
  amount = 1
) {
  const db = getDb();
  const today = getTodayDateStr();
  db.prepare(
    `INSERT INTO daily_logs (date, ${field}) VALUES (?, ?)
     ON CONFLICT(date) DO UPDATE SET ${field} = ${field} + ?`
  ).run(today, amount, amount);
}

/**
 * Lightweight SM-2 Spaced Repetition calculation
 * rating: 'unfamiliar' (1), 'fuzzy' (3), 'mastered' (5)
 */
export function computeSM2(
  current: {
    easeFactor: number;
    intervalDays: number;
    repetitions: number;
  },
  rating: "unfamiliar" | "fuzzy" | "mastered"
) {
  let { easeFactor, intervalDays, repetitions } = current;
  let status: WordStatus = "learning";

  if (rating === "unfamiliar") {
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    status = "learning";
  } else if (rating === "fuzzy") {
    repetitions = Math.max(1, repetitions);
    intervalDays = Math.max(1, Math.round((intervalDays || 1) * 1.2));
    easeFactor = Math.max(1.3, easeFactor - 0.08);
    status = "fuzzy";
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 4;
    else intervalDays = Math.round(intervalDays * easeFactor);
    easeFactor = Math.min(3.0, easeFactor + 0.1);
    status = "mastered";
  }

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + Math.max(1, intervalDays));
  const nextReviewAt = nextDate.toISOString();

  return {
    status,
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    repetitions,
    nextReviewAt,
  };
}

export function mapWordbookRow(row: Record<string, unknown>): Wordbook {
  return {
    id: Number(row.id),
    name: String(row.name),
    description: String(row.description ?? ""),
    catalogTag: String(row.catalog_tag ?? "") || undefined,
    catalogVersion: String(row.catalog_version ?? "") || undefined,
    sourceType: (row.source_type as WordbookSourceType) ?? "builtin",
    level: String(row.level ?? "Band 7.0"),
    isActive: Boolean(row.is_active),
    totalWords: Number(row.total_words ?? 0),
    learnedWords:Number(row.learned_words??0),
    sharedLearned:Number(row.shared_learned??0),
    masteredWords: Number(row.mastered_words ?? 0),
    createdAt: String(row.created_at ?? ""),
  };
}

export function listWordbooks(db = getDb()): Wordbook[] {
  const rows = db
    .prepare(
      `SELECT wb.*,
              COUNT(ww.word_id) as total_words,
              SUM(CASE WHEN w.status!='new' THEN 1 ELSE 0 END) AS learned_words,
              SUM(CASE WHEN w.status!='new' AND EXISTS(SELECT 1 FROM wordbook_words other WHERE other.word_id=w.id AND other.wordbook_id!=wb.id) THEN 1 ELSE 0 END) AS shared_learned,
              SUM(CASE WHEN w.status = 'mastered' THEN 1 ELSE 0 END) as mastered_words
       FROM wordbooks wb
       LEFT JOIN wordbook_words ww ON wb.id = ww.wordbook_id
       LEFT JOIN words w ON ww.word_id = w.id
       GROUP BY wb.id
       ORDER BY wb.is_active DESC, wb.id ASC`
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapWordbookRow);
}

export function getActiveWordbook(db = getDb()): Wordbook | null {
  const books = listWordbooks(db);
  return books.find((b) => b.isActive) ?? books[0] ?? null;
}

export function setActiveWordbook(wordbookId: number, db = getDb()): Wordbook | null {
  db.prepare("UPDATE wordbooks SET is_active = 0").run();
  db.prepare("UPDATE wordbooks SET is_active = 1 WHERE id = ?").run(wordbookId);
  return getActiveWordbook(db);
}

export function addWordToWordbook(
  wordbookId: number,
  wordId: number,
  db = getDb()
): void {
  db.prepare(
    "INSERT OR IGNORE INTO wordbook_words (wordbook_id, word_id) VALUES (?, ?)"
  ).run(wordbookId, wordId);
}

export function getDictCache(
  word: string,
  db = getDb()
): Record<string, unknown> | null {
  const row = db
    .prepare("SELECT entry_json FROM dict_cache WHERE LOWER(word) = LOWER(?)")
    .get(word) as { entry_json: string } | undefined;
  if (!row) return null;
  db.prepare(
    "UPDATE dict_cache SET hit_count = hit_count + 1, updated_at = datetime('now') WHERE LOWER(word) = LOWER(?)"
  ).run(word);
  return safeJsonParse<Record<string, unknown> | null>(row.entry_json, null);
}

export function setDictCache(
  word: string,
  entry: Record<string, unknown>,
  db = getDb()
): void {
  db.prepare(
    `INSERT INTO dict_cache (word, entry_json, hit_count, updated_at)
     VALUES (LOWER(?), ?, 0, datetime('now'))
     ON CONFLICT(word) DO UPDATE SET
       entry_json = excluded.entry_json,
       updated_at = datetime('now')`
  ).run(word, JSON.stringify(entry));
}

export function recordLLMUsage(
  params: {
    provider: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
    cachedTokens: number;
    totalTokens: number;
  },
  db = getDb()
): void {
  try {
    db.prepare(
      `INSERT INTO llm_usage_logs (
        provider, model, prompt_tokens, completion_tokens, cached_tokens, total_tokens
      ) VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      params.provider,
      params.model,
      params.promptTokens,
      params.completionTokens,
      params.cachedTokens,
      params.totalTokens
    );
  } catch {
    // Non-critical telemetry
  }
}
