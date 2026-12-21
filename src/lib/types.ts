export type WordStatus = "new" | "learning" | "fuzzy" | "mastered";

export type WordbookSourceType = "builtin" | "imported" | "ai" | "custom";

export interface Wordbook {
  catalogTag?: string;
  catalogVersion?: string;
  id: number;
  name: string;
  description: string;
  sourceType: WordbookSourceType;
  level: string;
  isActive: boolean;
  totalWords: number;
  learnedWords?:number;
  sharedLearned?:number;
  masteredWords: number;
  createdAt: string;
}

export interface WordSense {
  definition?: string;
  senseId: string;
  pos: string;
  gloss: string;
}

export interface WordExample {
  personalId?: string;
  senseId?: string;
  senseLabel?: string;
  en: string;
  zh: string;
  context?: string;
}

export interface VocabWord {
  dictionaryEn?: string;
  hasPublicExamples?: boolean;
  ipa?:{uk?:string;us?:string};
  originalMeaningZh?: string;
  cefrLevels?: import("./learning-profile").Level[];
  id: number;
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
  status: WordStatus;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string | null;
  lastReviewedAt: string | null;
  studiedTodayDate: string | null;
  memoryRevision?: string;
  isCustom: boolean;
  createdAt: string;
}

export interface DictionaryHit {
  ipa?:{uk?:string;us?:string};
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  meaningZh?: string;
  meaningEn?: string;
  band?: string;
  collocations?: string[];
  source: "vocab" | "ecdict" | "ai" | "catalog";
  personal?: VocabWord;
  inBook?: boolean;
  form?: string;
}

export interface ReadingPosition { paragraph: number; sentence: number; fraction: number; progress: number; updated: number }
export interface Article {
  translation?: import("./reading-text").Bilingual;
  position?: ReadingPosition;
  id: number;
  title: string;
  content: string;
  topic: string;
  band: string;
  targetWords: string[];
  sourceType: "ai" | "custom" | "seed";
  createdAt: string;
}

export interface GrammarClause {
  segment: string;
  role: string;
  explanation: string;
}

export interface GrammarPoint {
  title: string;
  level: string;
  explanation: string;
  ieltsTip: string;
}

export interface GrammarKeyPhrase {
  phrase: string;
  meaning: string;
}

export interface SentenceAnalysis {
  translation: string;
  skeleton: {
    subject: string;
    verb: string;
    objectOrComplement: string;
    summary: string;
  };
  clauses: GrammarClause[];
  grammarPoints: GrammarPoint[];
  keyPhrases: GrammarKeyPhrase[];
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface SentenceNote {
  wholeArticle?: boolean;
  id: number;
  articleId: number | null;
  articleTitle?: string;
  sentence: string;
  analysis: SentenceAnalysis;
  chatHistory: ChatTurn[];
  isBookmarked: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SpeakingMode =
  | "daily_vocab"
  | "ielts_part1"
  | "ielts_part2"
  | "ielts_part3"
  | "free";

export interface SpeakingGrammarNote {
  original: string;
  fix: string;
  reason: string;
}

export interface SpeakingFeedback {
  analysisMode?: "repeat" | "expression" | "waiting" | "incomplete";
  reading?: {
    reference: string;
    step?: number;
    match: number;
    attempts: { id:string; at:number; transcript:string; match:number; result:PronunciationResult }[];
  };
  hasError: boolean;
  corrected: string;
  grammarNotes: SpeakingGrammarNote[];
  bandUpgrade: {
    expression: string;
    expressionZh?: string;
    reason: string;
    estimatedBand: string;
  };
  nativeAlternatives?: Array<{ en: string; zh: string }>;
  suggestedReply?: string;
  suggestedReplyZh?: string;
  usedTargetWords: string[];
  encouragement: string;
}

export interface QANote {
  id: number;
  selectedText: string;
  contextSentence: string;
  question: string;
  answer: string;
  sourcePage: string;
  createdAt: string;
}

export interface PronunciationWordScore {
  word: string;
  accuracy: number; // 0-100
  status: "good" | "fair" | "poor" | "missing";
}

export interface PronunciationPhonemeTip {
  word: string;
  phone: string;
  accuracy: number;
  tip: string;
}

export interface PronunciationLinkingTip {
  phrase: string;
  hint: string;
  gapMs?: number;
}

export interface PronunciationResult {
  notice?: string;
  engine: "tencent_soe" | "browser_align";
  overallScore: number;
  accuracyScore: number;
  fluencyScore: number;
  completenessScore: number;
  words: PronunciationWordScore[];
  phonemeTips?: PronunciationPhonemeTip[];
  linkingTips?: PronunciationLinkingTip[];
  transcript?: string;
}

export interface SpeakingSession {
  id: number;
  title: string;
  mode: SpeakingMode;
  topic: string;
  targetWords: string[];
  articleId: number | null;
  personaId?: string;
  cefrLevel?: string;
  practiceMode?: "practice" | "free" | "live";
  review?: string | null;
  createdAt: string;
  updatedAt: string;
  messageCount?: number;
}

export interface SpeakingMessage {
  coachState?: "pending" | "failed" | "unavailable";
  id: number;
  sessionId: number;
  role: "user" | "assistant";
  content: string;
  replyZh?: string | null;
  feedback?: SpeakingFeedback | null;
  audioUrl?: string | null;
  createdAt: string;
}

export type ProviderId =
  | "deepseek"
  | "openai"
  | "gemini"
  | "claude"
  | "qwen"
  | "kimi"
  | "glm"
  | "siliconflow"
  | "openrouter"
  | "custom";

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  baseUrl: string;
  model: string;
  availableModels: string[];
  apiKey?: string;
  hasKey?: boolean;
  maskedKey?: string;
}

export interface ModelCatalogEntry {
  id: ProviderId;
  name: string;
  baseUrl: string;
  model: string;
  availableModels: string[];
  hint: string;
}

export type PersonalSettings=Omit<AppSettings,"providers"|"activeProvider">;
export interface ModelSettings {
  activeProvider: ProviderId;
  providers: Record<string, ProviderConfig>;
  visibleProviders?: ProviderId[];
  catalog?: ModelCatalogEntry[];
}
export interface AppSettings {
  spelling: import("./spelling-preferences").SpellingPreferences;
  englishLevel?: import("./learning-profile").Level | null;
  learningGoal?: import("./learning-profile").Goal | null;
  activeProvider: ProviderId;
  providers: Record<string, ProviderConfig>;
  dailyWordGoal: number;
  reviewLimit: number;
  reviewMode: "cards" | "dictation" | "spelling";
  repeats: number;
  gap: number;
  speechAccent: "en-GB" | "en-US";
  speechRate: number;
  autoSpeak: boolean;
  targetBand: string;
}

export interface DashboardData {
  plan: import("./study").StudyPlan;
  today: string;
  dailyGoal: number;
  todayStudiedCount: number;
  dueReviewCount: number;
  totalWords: number;
  masteredWords: number;
  todayTargetWords: VocabWord[];
  homeExample?: { word:string; en:string; articleId?:number; senseId?:string };
  latestArticle: Article | null;
  recentArticlesCount: number;
  bookmarkedSentencesCount: number;
  todaySpeakingTurns: number;
  speakingSessionsCount?: number;
  streakDays: number;
  hasConfiguredProvider: boolean;
  activeProviderName: string;
  activeModel: string;
  activeWordbook?: Wordbook | null;
  weeklyActivity: Array<{
    date: string;
    label: string;
    words: number;
    speaking: number;
    sentences: number;
    articles: number;
  }>;
}
