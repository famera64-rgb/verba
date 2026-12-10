export interface SpeakingPersona {
  id: string;
  name: string;
  role: string;
  tagline: string;
  accent: "en-GB" | "en-US";
  voice: string;
  simliFaceId: string;
  avatarUrl: string;
  avatarBg: string;
  initials: string;
  stylePrompt: string;
}

export interface SpeakingScenario {
  id: string;
  title: string;
  subtitle: string;
  topic: string;
  defaultPersonaId: string;
  starters: string[];
}

export interface CEFRLevelOption {
  value: string;
  label: string;
  shortLabel: string;
  desc: string;
  promptHint: string;
}

export const CEFR_LEVELS: CEFRLevelOption[] = [
  {
    value: "A1-A2",
    label: "A1–A2 基础入门（日常简单交流）",
    shortLabel: "A1–A2 入门",
    desc: "高频基础词汇，短句清晰易懂",
    promptHint: "CEFR A1-A2 beginner level: use simple everyday vocabulary, short clear sentences (8-14 words), and gentle encouraging corrections.",
  },
  {
    value: "B1",
    label: "B1 进阶表达（四级 / 旅游生活）",
    shortLabel: "B1 进阶",
    desc: "自然日常表达，常用连词与句型",
    promptHint: "CEFR B1 intermediate level: use natural conversational English, common idioms, and clear paragraph flow.",
  },
  {
    value: "B2",
    label: "B2 流利沟通（六级 / 考研 / 职场）",
    shortLabel: "B2 流利",
    desc: "地道搭配、职场与观点表达",
    promptHint: "CEFR B2 upper-intermediate level: use idiomatic collocations, nuanced vocabulary, and structured reasoning.",
  },
  {
    value: "C1-C2",
    label: "C1–C2 深度精通（学术 / 雅思 7.5+）",
    shortLabel: "C1–C2 精通",
    desc: "母语级精准措辞与深度思辨",
    promptHint: "CEFR C1-C2 advanced level: use sophisticated academic/native phrasing, subtle tone, and rigorous lexical precision.",
  },
];

export const SPEAKING_PERSONAS: SpeakingPersona[] = [
  {
    id: "anna",
    name: "Anna",
    role: "温柔英音导师",
    tagline: "耐心引导 · 擅长纠错与润色",
    accent: "en-GB",
    voice: "en-GB-SoniaNeural",
    simliFaceId: "14c60d62-6ebf-424d-b626-1f4f91c33b04",
    avatarUrl: "/avatars/anna.jpg",
    avatarBg: "linear-gradient(135deg, #2f6f5e 0%, #52a38b 100%)",
    initials: "AN",
    stylePrompt: "You are Anna, a warm, patient British English coach. Speak naturally in British English and gently guide the learner.",
  },
  {
    id: "lukas",
    name: "Lukas",
    role: "美式职场导师",
    tagline: "轻松专业 · 商务与生活实战",
    accent: "en-US",
    voice: "en-US-GuyNeural",
    simliFaceId: "a36d66df-a23d-4569-996b-d0e990019857",
    avatarUrl: "/avatars/lukas.jpg",
    avatarBg: "linear-gradient(135deg, #1e3a5f 0%, #3b6ea5 100%)",
    initials: "LU",
    stylePrompt: "You are Lukas, a sharp, friendly American workplace mentor and conversational partner. Keep responses concise and natural.",
  },
  {
    id: "sara",
    name: "Sara",
    role: "活泼美音朋友",
    tagline: "自然闲聊 · 地道美式表达",
    accent: "en-US",
    voice: "en-US-AriaNeural",
    simliFaceId: "f735e62c-dce7-4c0b-8e85-1c7e21774c45",
    avatarUrl: "/avatars/sara.jpg",
    avatarBg: "linear-gradient(135deg, #b45309 0%, #e08e45 100%)",
    initials: "SA",
    stylePrompt: "You are Sara, an upbeat, expressive American friend. Use casual, authentic everyday expressions and keep the chat fun.",
  },
  {
    id: "jordan",
    name: "Jordan",
    role: "面试与思辨伙伴",
    tagline: "逻辑清晰 · 面试与深度讨论",
    accent: "en-GB",
    voice: "en-GB-RyanNeural",
    simliFaceId: "3dcb9c78-8822-4e6e-913f-b629c602524a",
    avatarUrl: "/avatars/jordan.jpg",
    avatarBg: "linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)",
    initials: "JO",
    stylePrompt: "You are Jordan, a thoughtful, articulate English interviewer and discussion partner who helps learners express ideas clearly.",
  },
];

export const SPEAKING_SCENARIOS: SpeakingScenario[] = [
  {
    id: "coffee_shop",
    title: "咖啡店点单",
    subtitle: "日常高频 · 轻松热身",
    topic: "Ordering coffee and pastries at a cozy café, customizing milk and sweetness",
    defaultPersonaId: "sara",
    starters: [
      "Hi! Could I get an iced oat latte with less ice, please?",
      "What's your most popular drink here today?",
      "Can I have a cappuccino to go, please?",
    ],
  },
  {
    id: "job_interview",
    title: "外企英文面试",
    subtitle: "自我介绍 · 项目亮点",
    topic: "A friendly English job interview covering self-introduction, strengths, and teamwork",
    defaultPersonaId: "jordan",
    starters: [
      "Hi, thanks for having me! I'd love to briefly introduce my background.",
      "One project I'm really proud of is when I led a cross-team launch.",
      "I'm excited about this role because it matches my skills well.",
    ],
  },
  {
    id: "airport_hotel",
    title: "出国旅行 · 酒店入住",
    subtitle: "机场海关 · 办理入住",
    topic: "Checking into a hotel abroad, asking about Wi-Fi, breakfast, and local recommendations",
    defaultPersonaId: "anna",
    starters: [
      "Hello, I have a reservation under my name for three nights.",
      "Could you let me know what time breakfast is served?",
      "Is there a good local restaurant you'd recommend nearby?",
    ],
  },
  {
    id: "daily_chat",
    title: "周末日常闲聊",
    subtitle: "兴趣爱好 · 电影与生活",
    topic: "Casual weekend catch-up with a friend about movies, hobbies, and plans",
    defaultPersonaId: "sara",
    starters: [
      "Hey! How was your weekend? Did you do anything fun?",
      "I just watched a great movie last night and I can't stop thinking about it.",
      "I've been trying to build a better daily routine lately.",
    ],
  },
  {
    id: "workplace_sync",
    title: "职场站会同步",
    subtitle: "进度汇报 · 提出建议",
    topic: "A short workplace team sync discussing progress, blockers, and next steps",
    defaultPersonaId: "lukas",
    starters: [
      "Quick update from my side: I finished the main draft this morning.",
      "I ran into a small blocker and would love your input on it.",
      "Should we prioritize the user feedback before the next release?",
    ],
  },
  {
    id: "deep_debate",
    title: "科技与 AI 观点讨论",
    subtitle: "深度表达 · 逻辑思辨",
    topic: "Discussing how AI is changing learning, work, and creativity",
    defaultPersonaId: "jordan",
    starters: [
      "I think AI is a great assistant, as long as we keep thinking critically.",
      "Do you think AI will replace more jobs or create new ones?",
      "In my daily life, AI saves me a lot of time on repetitive tasks.",
    ],
  },
];

export function getPersonaById(id?: string | null): SpeakingPersona {
  return SPEAKING_PERSONAS.find((p) => p.id === id) ?? SPEAKING_PERSONAS[0];
}

export function getCEFRLevel(value?: string | null): CEFRLevelOption {
  if (!value) return CEFR_LEVELS[2]; // default B2
  const exact = CEFR_LEVELS.find((l) => l.value === value);
  if (exact) return exact;
  if (value.includes("6") || value.includes("B1")) return CEFR_LEVELS[1];
  if (value.includes("8") || value.includes("C")) return CEFR_LEVELS[3];
  return CEFR_LEVELS[2];
}
