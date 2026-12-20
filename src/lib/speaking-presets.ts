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
  /** Optional local transparent WebM videos for LivingPortraitStage */
  videos?: {
    idle: string;
    greeting?: string;
    speaking?: string;
    open?: string;
    talkLoop?: string;
    close?: string;
    poster?: string;
  };
}

export interface ScenarioScriptTurn {
  /** AI prompt/line for this turn */
  ai: string;
  aiZh: string;
  /** Curated user read-aloud response for this turn */
  user: string;
  userZh: string;
}

export interface SpeakingScenario {
  id: string;
  cefrLevel: "A1-A2" | "B1" | "B2" | "C1-C2";
  title: string;
  subtitle: string;
  topic: string;
  defaultPersonaId: string;
  opener: string;
  openerZh: string;
  suggestedReply: string;
  suggestedReplyZh: string;
  starters: string[];
  /** Full 10-turn curated script for zero-latency Read-Aloud mode */
  script: ScenarioScriptTurn[];
}

export const FREE_CHAT_SCENARIO_ID = "free_chat";
export const FREE_CHAT_TOPIC = "Open Free Chat · Anything on Your Mind";

export interface CEFRLevelOption {
  value: string;
  label: string;
  shortLabel: string;
  desc: string;
  promptHint: string;
  replyLimit: string;
  suggestedReplyLimit: string;
  strictRules: string;
  temperature: number;
  rank: number;
}

export const CEFR_LEVELS: CEFRLevelOption[] = [
  {
    value: "A1-A2",
    label: "A1–A2 基础入门（日常简单交流）",
    shortLabel: "A1–A2 入门",
    desc: "高频基础词汇，短句清晰易懂",
    promptHint: "CEFR A1-A2 beginner level: use only top-1000 everyday words and short simple sentences.",
    replyLimit: "1-2 short sentences, STRICTLY under 25 words total",
    suggestedReplyLimit: "1 simple sentence, STRICTLY under 15 words",
    strictRules: "STRICT A1-A2 GUARDRAIL: Use ONLY simple present/past/future tense and basic daily words (like, want, go, nice, good, time). FORBIDDEN: academic/rare words (no mitigate, exacerbate, sustainable, overwhelming), nested relative clauses, passive voice, subjunctive, or advanced idioms.",
    temperature: 0.4,
    rank: 1,
  },
  {
    value: "B1",
    label: "B1 进阶表达（四级 / 旅游生活）",
    shortLabel: "B1 进阶",
    desc: "自然日常表达，常用连词与句型",
    promptHint: "CEFR B1 intermediate level: use natural conversational English and common connectors.",
    replyLimit: "2 sentences, STRICTLY under 35 words total",
    suggestedReplyLimit: "1-2 sentences, STRICTLY under 22 words",
    strictRules: "STRICT B1 GUARDRAIL: Use common everyday connectors (because, when, if, so, actually) and natural daily phrases. FORBIDDEN: rare academic jargon or multi-clause complex sentences.",
    temperature: 0.52,
    rank: 2,
  },
  {
    value: "B2",
    label: "B2 流利沟通（六级 / 考研 / 职场）",
    shortLabel: "B2 流利",
    desc: "地道搭配、职场与观点表达",
    promptHint: "CEFR B2 upper-intermediate level: use idiomatic collocations, nuanced vocabulary, and structured reasoning.",
    replyLimit: "2-3 sentences, STRICTLY under 45 words total",
    suggestedReplyLimit: "1-2 sentences, STRICTLY under 28 words",
    strictRules: "B2 GUIDELINE: Use natural idiomatic expressions, clear opinion contrasts, and moderate complex clauses without sounding overly academic.",
    temperature: 0.62,
    rank: 3,
  },
  {
    value: "C1-C2",
    label: "C1–C2 深度精通（学术 / 雅思 7.5+）",
    shortLabel: "C1–C2 精通",
    desc: "母语级精准措辞与深度思辨",
    promptHint: "CEFR C1-C2 advanced level: use sophisticated academic/native phrasing, subtle tone, and rigorous lexical precision.",
    replyLimit: "2-3 sentences, under 65 words total",
    suggestedReplyLimit: "2 sentences, under 38 words",
    strictRules: "C1-C2 GUIDELINE: Use precise native/academic lexical choices, subtle nuance, and rich sentence variety while keeping conversational rhythm (no essays).",
    temperature: 0.68,
    rank: 4,
  },
];

export function getCefrRank(value: string): number {
  return CEFR_LEVELS.find((l) => l.value === value)?.rank ?? 2;
}

/** Infer minimum appropriate CEFR level for a batch of target vocabulary words */
export function inferMinCefrForWords(words: Array<{ band?: string | null; word?: string }>): string {
  if (!words || words.length === 0) return "B1";
  let maxRank = 2; // default B1
  for (const w of words) {
    const band = (w.band ?? "").toLowerCase();
    const len = (w.word ?? "").trim().length;
    if (band.includes("8") || band.includes("c1") || band.includes("c2") || band.includes("gre")) {
      maxRank = Math.max(maxRank, 4);
    } else if (
      band.includes("7") ||
      band.includes("6.5") ||
      band.includes("考研") ||
      band.includes("雅思") ||
      band.includes("ielts") ||
      band.includes("b2") ||
      len >= 9
    ) {
      maxRank = Math.max(maxRank, 3);
    }
  }
  return CEFR_LEVELS.find((l) => l.rank === maxRank)?.value ?? "B2";
}

export const EDGE_PERSONAS: SpeakingPersona[] = [
  {
    id: "anna",
    name: "Anna",
    role: "温柔美音导师",
    tagline: "耐心引导 · 擅长纠错与润色",
    accent: "en-US",
    voice: "en-US-EmmaMultilingualNeural",
    simliFaceId: "14c60d62-6ebf-424d-b626-1f4f91c33b04",
    avatarUrl: "/avatars/thumbs/anna-82d998e2b474.webp",
    avatarBg: "linear-gradient(135deg, #2f6f5e 0%, #52a38b 100%)",
    initials: "AN",
    stylePrompt: "You are Anna, a warm, patient American English coach. Speak naturally in American English and gently guide the learner.",
    videos: {
      idle: "/avatars/anna-idle.webm",
      greeting: "/avatars/anna-greeting.webm",
      speaking: "/avatars/anna-speaking.webm",
      open: "/avatars/anna-open.webm",
      talkLoop: "/avatars/anna-talk-loop.webm",
      close: "/avatars/anna-close.webm",
      poster: "/avatars/anna-transparent.png",
    },
  },
  {
    id: "lukas",
    name: "Lukas",
    role: "美式职场导师",
    tagline: "轻松专业 · 商务与生活实战",
    accent: "en-US",
    voice: "en-US-AndrewMultilingualNeural",
    simliFaceId: "a36d66df-a23d-4569-996b-d0e990019857",
    avatarUrl: "/avatars/thumbs/lukas-179886f5c39d.webp",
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
    voice: "en-US-AvaMultilingualNeural",
    simliFaceId: "f735e62c-dce7-4c0b-8e85-1c7e21774c45",
    avatarUrl: "/avatars/thumbs/sara-69528afbada4.webp",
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
    avatarUrl: "/avatars/thumbs/jordan-60f84c429f79.webp",
    avatarBg: "linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)",
    initials: "JO",
    stylePrompt: "You are Jordan, a thoughtful, articulate English interviewer and discussion partner who helps learners express ideas clearly.",
  },
];

// The same build flag selects the catalog on the client and the server.
export const qwenEnabled = process.env.NEXT_PUBLIC_VERBA_QWEN_TTS === "true";
export const qwenModel = "qwen3-tts-flash-realtime";
function tutor(name: string, accent: SpeakingPersona["accent"], role: string, tagline: string, style: string): SpeakingPersona {
  const slug = name.toLowerCase();
  return {
    id: "qwen-" + slug, name, role, tagline, accent, voice: qwenModel + ":" + name,
    avatarUrl: "/avatars/thumbs/" + slug + "-v1.webp", avatarBg: "#354a50",
    initials: name.slice(0,2).toUpperCase(), simliFaceId: "",
    stylePrompt: "You are " + name + ", " + style,
  };
}
const aiden = tutor("Aiden", "en-US", "美式口语伙伴", "自然闲聊 · 日常美式表达",
  "a friendly American English coach. Keep your replies conversational and concise.");
const jennifer = tutor("Jennifer", "en-US", "美式表达导师", "情境对话 · 自然表达",
  "an encouraging American English teacher. Guide learners with practical, everyday expressions.");
const andre = tutor("Andre", "en-GB", "英式口语导师", "从容交流 · 英式表达",
  "a thoughtful British English tutor. Use natural British vocabulary and phrasing.");
export const QWEN_PERSONAS = [aiden, jennifer, andre];
export const SPEAKING_PERSONAS = qwenEnabled ? QWEN_PERSONAS : EDGE_PERSONAS;
export function narrationVoice(accent: SpeakingPersona["accent"]) {
  return qwenEnabled ? (accent === "en-GB" ? andre : aiden).voice : undefined;
}
export function isQwenVoice(voice: string) {
  return qwenEnabled && QWEN_PERSONAS.some(p => p.voice === voice);
}
export function practiceTeacher(id?: string | null) {
  return SPEAKING_PERSONAS.find(p => p.id === id) ?? SPEAKING_PERSONAS[0];
}

// Live has its own catalog. Never pass these Omni voices to the Edge TTS player.
export const LIVE_PERSONAS: SpeakingPersona[] = [
  {
    id: "live-aiden", name: "Aiden", accent: "en-US", voice: "Aiden",
    role: "美式口语", tagline: "自然闲聊 · 日常美式表达", initials: "AI",
    avatarUrl: "/avatars/live-aiden.svg", avatarBg: "#214c48",
    simliFaceId: "a36d66df-a23d-4569-996b-d0e990019857",
    stylePrompt: "Speak with a natural General American accent. Use everyday American vocabulary, spelling and idioms. Be relaxed and curious.",
  },
  {
    id: "live-mione", name: "Mione", accent: "en-GB", voice: "Mione",
    role: "英式口语", tagline: "从容交流 · 地道英式表达", initials: "MI",
    avatarUrl: "/avatars/live-mione.svg", avatarBg: "#364668",
    simliFaceId: "14c60d62-6ebf-424d-b626-1f4f91c33b04",
    stylePrompt: "Speak with a natural contemporary British English accent from southern England. Use British vocabulary, spelling and idioms. Be warm and thoughtful.",
  },
];

export function getLivePersona(id?: string | null): SpeakingPersona {
  const chosen = LIVE_PERSONAS.find(p => p.id === id);
  if (chosen) return chosen;
  // Pre-split sessions used the practice catalog. Preserve their stored IDs.
  const old = [...EDGE_PERSONAS, ...QWEN_PERSONAS].find(p => p.id === id);
  return LIVE_PERSONAS.find(p => p.accent === old?.accent) ?? LIVE_PERSONAS[0];
}

export const SPEAKING_SCENARIOS: SpeakingScenario[] = [
  // ── A1–A2 基础入门 ──────────────────────────────────────────────────────────
  {
    id: "a1_coffee_shop",
    cefrLevel: "A1-A2",
    title: "咖啡店点单",
    subtitle: "日常高频 · 轻松热身",
    topic: "Ordering a coffee at a cozy neighborhood café",
    defaultPersonaId: qwenEnabled ? jennifer.id : "sara",
    opener: "Welcome in! What can I get for you today?",
    openerZh: "欢迎光临！今天想喝点什么？",
    suggestedReply: "Hi! Can I have an iced latte, please?",
    suggestedReplyZh: "你好！请给我来一杯冰拿铁。",
    starters: [
      "Hi! Can I have an iced latte, please?",
      "Not too sweet, please. And a small croissant.",
      "For here, thanks! How much is that?",
    ],
    script: [
      {
        ai: "Welcome in! What can I get for you today?",
        aiZh: "欢迎光临！今天想喝点什么？",
        user: "Hi! Can I have an iced latte, please?",
        userZh: "你好！请给我来一杯冰拿铁。",
      },
      {
        ai: "Sure thing! What size would you like—small, medium, or large?",
        aiZh: "好的！您要什么杯型——小杯、中杯还是大杯？",
        user: "A medium one, please.",
        userZh: "请给我中杯的。",
      },
      {
        ai: "Got it. Would you like regular milk, oat milk, or almond milk?",
        aiZh: "明白。您想用普通牛奶、燕麦奶还是杏仁奶？",
        user: "Oat milk, please. I really like the taste.",
        userZh: "请用燕麦奶，我很喜欢它的味道。",
      },
      {
        ai: "Great choice! How about the ice and sweetness?",
        aiZh: "很棒的选择！冰块和甜度有什么要求吗？",
        user: "Less ice and no sugar, please.",
        userZh: "请少冰、不加糖。",
      },
      {
        ai: "Would you like anything to eat? Our croissants are fresh out of the oven.",
        aiZh: "需要来点吃的吗？我们的牛角包刚出炉。",
        user: "Oh, that sounds nice! I'll take one butter croissant.",
        userZh: "听起来不错！我要一个黄油牛角包。",
      },
      {
        ai: "Would you like me to warm that croissant up for you?",
        aiZh: "需要我帮您把牛角包加热一下吗？",
        user: "Yes, please. Warm is much better.",
        userZh: "好的，麻烦了。热一点更好吃。",
      },
      {
        ai: "Is this for here or to go?",
        aiZh: "请问是堂食还是外带？",
        user: "For here, please. I'll sit by the window.",
        userZh: "堂食，谢谢。我坐窗边。",
      },
      {
        ai: "Could I get a name for your order?",
        aiZh: "请问怎么称呼您？方便叫号。",
        user: "Sure, it's Alex.",
        userZh: "好的，叫我 Alex 就行。",
      },
      {
        ai: "Your total is nine dollars and fifty cents. How would you like to pay?",
        aiZh: "一共九美元五十美分，您打算怎么付款？",
        user: "I'll pay by card, please.",
        userZh: "我刷卡，谢谢。",
      },
      {
        ai: "All set! Your latte and croissant will be ready at the counter in two minutes.",
        aiZh: "搞定了！您的拿铁和牛角包两分钟后在吧台取餐。",
        user: "Thank you so much! Have a great day.",
        userZh: "非常感谢！祝您今天愉快。",
      },
    ],
  },
  {
    id: "a1_restaurant",
    cefrLevel: "A1-A2",
    title: "餐厅点餐",
    subtitle: "旅游生活 · 礼貌实用",
    topic: "Ordering food and drinks at a casual restaurant",
    defaultPersonaId: qwenEnabled ? jennifer.id : "anna",
    opener: "Hi there! Are you ready to order, or do you need a few more minutes?",
    openerZh: "你好！现在可以点餐了吗，还是需要再看几分钟？",
    suggestedReply: "I'm ready, thanks. I'd like the chicken salad and some water.",
    suggestedReplyZh: "可以点了，谢谢。我要一份鸡肉沙拉和一杯水。",
    starters: [
      "I'm ready, thanks. I'd like the chicken salad and some water.",
      "Do you have any soup today?",
      "That's all for now, thank you!",
    ],
    script: [
      {
        ai: "Hi there! Are you ready to order, or do you need a few more minutes?",
        aiZh: "你好！现在可以点餐了吗，还是需要再看几分钟？",
        user: "I'm ready, thanks. I'd like the chicken salad and some water.",
        userZh: "可以点了，谢谢。我要一份鸡肉沙拉和一杯水。",
      },
      {
        ai: "Of course! Would you like still water or sparkling water?",
        aiZh: "没问题！您要普通水还是气泡水？",
        user: "Still water with no ice, please.",
        userZh: "普通水，不要冰，谢谢。",
      },
      {
        ai: "What dressing would you like on your chicken salad?",
        aiZh: "鸡肉沙拉您想配什么酱汁？",
        user: "Could I have the dressing on the side, please?",
        userZh: "可以把酱汁单独放吗？谢谢。",
      },
      {
        ai: "Sure, on the side. Would you like to start with a soup or appetizer?",
        aiZh: "好的，单独放。需要来一份例汤或者开胃菜吗？",
        user: "What is today's soup?",
        userZh: "今天的例汤是什么？",
      },
      {
        ai: "Today we have creamy tomato soup with toasted bread.",
        aiZh: "今天是奶油番茄汤配烤面包。",
        user: "That sounds delicious! I'll have a small bowl of tomato soup.",
        userZh: "听起来很好吃！请给我来一小碗番茄汤。",
      },
      {
        ai: "Do you have any food allergies I should let the kitchen know about?",
        aiZh: "请问您有任何食物过敏需要告知厨房吗？",
        user: "No allergies, I can eat everything.",
        userZh: "没有过敏，什么都能吃。",
      },
      {
        ai: "Would you like any dessert or coffee after your meal?",
        aiZh: "餐后需要甜点或者咖啡吗？",
        user: "Not right now, maybe later. Thank you.",
        userZh: "现在先不要，待会儿再说，谢谢。",
      },
      {
        ai: "Here is your soup and salad! How is everything tasting so far?",
        aiZh: "您的汤和沙拉来了！目前味道怎么样？",
        user: "Everything is really fresh and tasty!",
        userZh: "每样都很新鲜、很好吃！",
      },
      {
        ai: "I'm glad you like it! Can I get you anything else, or would you like the check?",
        aiZh: "很高兴您喜欢！还需要别的吗，还是现在买单？",
        user: "Could I have the check, please?",
        userZh: "麻烦给我账单，谢谢。",
      },
      {
        ai: "Here you go! Thank you for dining with us today.",
        aiZh: "给您！感谢今天光临我们餐厅。",
        user: "Thanks for the great service! Goodbye.",
        userZh: "谢谢周到的服务！再见。",
      },
    ],
  },

  // ── B1 进阶表达 ─────────────────────────────────────────────────────────────
  {
    id: "b1_hotel_checkin",
    cefrLevel: "B1",
    title: "酒店入住与咨询",
    subtitle: "出国旅行 · 预订与早餐",
    topic: "Checking into a hotel abroad and asking about breakfast and local tips",
    defaultPersonaId: qwenEnabled ? jennifer.id : "anna",
    opener: "Good afternoon and welcome! Do you have a reservation with us today?",
    openerZh: "下午好，欢迎入住！请问您今天有预订房间吗？",
    suggestedReply: "Yes, I booked a room for three nights under my name.",
    suggestedReplyZh: "有的，我用自己的名字订了三晚的房间。",
    starters: [
      "Yes, I booked a room for three nights under my name.",
      "Could you let me know what time breakfast is served?",
      "Is there a good local restaurant you'd recommend nearby?",
    ],
    script: [
      {
        ai: "Good afternoon and welcome! Do you have a reservation with us today?",
        aiZh: "下午好，欢迎入住！请问您今天有预订房间吗？",
        user: "Yes, I booked a room for three nights under my name.",
        userZh: "有的，我用自己的名字订了三晚的房间。",
      },
      {
        ai: "Great, could I see your passport and a credit card for the deposit, please?",
        aiZh: "好的，麻烦出示一下您的护照和用于押金的信用卡。",
        user: "Sure, here is my passport and my card.",
        userZh: "好的，这是我的护照和银行卡。",
      },
      {
        ai: "Thank you! I see you booked a standard queen room. Would you prefer a higher floor?",
        aiZh: "谢谢！看到您订的是标准大床房，您希望住高一点的楼层吗？",
        user: "Yes, a quiet room on a higher floor would be wonderful.",
        userZh: "是的，高楼层安静一点的房间就太好了。",
      },
      {
        ai: "I've put you on the twelfth floor overlooking the park. Here are your key cards.",
        aiZh: "已经帮您安排在十二楼面朝公园的房间，这是您的房卡。",
        user: "That sounds lovely! Could you tell me what time breakfast is served?",
        userZh: "听起来很棒！请问早餐是几点供应？",
      },
      {
        ai: "Breakfast is served from seven to ten every morning on the second floor.",
        aiZh: "早餐每天早上七点到十点在二楼供应。",
        user: "Got it. Is Wi-Fi included in the room rate?",
        userZh: "明白了。房费里包含 Wi-Fi 吗？",
      },
      {
        ai: "Yes, it's complimentary. The password is printed right inside your key card holder.",
        aiZh: "是的，免费的。密码就印在您的房卡套里面。",
        user: "Awesome! Also, do you have a gym or swimming pool here?",
        userZh: "太好了！另外，酒店里有健身房或游泳池吗？",
      },
      {
        ai: "Both are on the fifth floor and open until ten at night.",
        aiZh: "都在五楼，晚上十点前开放。",
        user: "Is there a good local restaurant you'd recommend nearby for dinner?",
        userZh: "附近有没有您推荐的当地特色餐厅可以吃晚饭？",
      },
      {
        ai: "There's a fantastic neighborhood bistro just two blocks left out the main entrance.",
        aiZh: "出正门向左走两个街区有一家非常棒的本地小酒馆。",
        user: "I'll definitely check it out tonight. What time is check-out?",
        userZh: "今晚我一定去试试。请问几点退房？",
      },
      {
        ai: "Check-out is at noon, and we can also store your luggage if you have a late flight.",
        aiZh: "退房时间是中午十二点，如果您的航班较晚，我们也可以帮您寄存行李。",
        user: "That's really helpful because my flight leaves in the evening.",
        userZh: "那太有帮助了，因为我的航班是晚上的。",
      },
      {
        ai: "The elevators are right around the corner. Please enjoy your stay with us!",
        aiZh: "电梯就在拐角处。祝您在这里住得愉快！",
        user: "Thank you so much for your help!",
        userZh: "非常感谢您的帮助！",
      },
    ],
  },
  {
    id: "b1_weekend_chat",
    cefrLevel: "B1",
    title: "周末日常闲聊",
    subtitle: "朋友互动 · 电影与生活",
    topic: "Casual weekend catch-up with a friend about movies and plans",
    defaultPersonaId: qwenEnabled ? jennifer.id : "sara",
    opener: "Hey! How was your weekend? Did you get a chance to relax or do anything fun?",
    openerZh: "嗨！周末过得怎么样？有好好放松或者做什么好玩的事吗？",
    suggestedReply: "It was pretty nice! I caught up on some sleep and watched a great movie.",
    suggestedReplyZh: "挺不错的！我补了补觉，还看了一部很棒的电影。",
    starters: [
      "It was pretty nice! I caught up on some sleep and watched a great movie.",
      "How about you? Did you go anywhere interesting?",
      "I'm thinking about trying a new café this coming weekend.",
    ],
    script: [
      {
        ai: "Hey! How was your weekend? Did you get a chance to relax or do anything fun?",
        aiZh: "嗨！周末过得怎么样？有好好放松或者做什么好玩的事吗？",
        user: "It was pretty nice! I caught up on some sleep and watched a great movie.",
        userZh: "挺不错的！我补了补觉，还看了一部很棒的电影。",
      },
      {
        ai: "Oh nice! What movie did you watch? I'm always looking for good recommendations.",
        aiZh: "太棒了！你看了什么电影？我一直在找好看的推荐。",
        user: "I watched a sci-fi movie about space travel, and the visuals were amazing.",
        userZh: "我看了一部关于太空旅行的科幻片，画面特别震撼。",
      },
      {
        ai: "That sounds right up my alley! Did you go to the theater or watch it at home?",
        aiZh: "听起来正好合我胃口！你是去电影院看的还是在家看的？",
        user: "I watched it at home with some popcorn because the weather was rainy.",
        userZh: "因为下雨，我就在家配着爆米花看的。",
      },
      {
        ai: "Nothing beats a cozy rainy afternoon at home. Did you cook anything special?",
        aiZh: "下雨天宅在家里最舒服了。你有做什么好吃的吗？",
        user: "Actually, I tried making homemade pasta for the first time, and it turned out well.",
        userZh: "其实我第一次尝试自己做意面，结果还挺成功的。",
      },
      {
        ai: "Impressive! Homemade pasta takes patience. What kind of sauce did you make?",
        aiZh: "厉害！自制意面很需要耐心。你做了什么酱？",
        user: "Just a simple garlic and tomato sauce with fresh basil.",
        userZh: "就做了简单的蒜香番茄酱，加了点新鲜罗勒。",
      },
      {
        ai: "Now you're making me hungry! How about Sunday—did you head outside at all?",
        aiZh: "听得我都饿了！那周日呢，有出去走走吗？",
        user: "Yes, the sun came out on Sunday, so I went for a long walk in the park.",
        userZh: "有的，周日出太阳了，我就去公园散了很长时间的步。",
      },
      {
        ai: "That sounds refreshing. Do you usually exercise on weekends?",
        aiZh: "听起来神清气爽。你周末通常会运动吗？",
        user: "I try to jog or stretch at least twice a week to stay energized.",
        userZh: "我尽量每周慢跑或拉伸至少两次，保持精力充沛。",
      },
      {
        ai: "That's a great habit. Do you have any fun plans for this coming weekend?",
        aiZh: "很棒的习惯。这个周末有什么好玩的计划吗？",
        user: "I'm thinking about visiting a new coffee shop and reading a book there.",
        userZh: "我在想要去一家新开的咖啡馆，在那里看看书。",
      },
      {
        ai: "Count me in if you want company! Which neighborhood is the café in?",
        aiZh: "如果想找个伴算我一个！那家咖啡馆在哪个区？",
        user: "It's right downtown near the bookstore. Let's go together on Saturday afternoon!",
        userZh: "就在市中心书店旁边。我们周六下午一起去吧！",
      },
      {
        ai: "Deal! I'll text you Friday night to confirm the time. Have a great week!",
        aiZh: "一言为定！我周五晚上发消息确认时间。祝你这周愉快！",
        user: "Sounds like a plan! See you on Saturday.",
        userZh: "就这么说定了！周六见。",
      },
    ],
  },

  // ── B2 流利沟通 ─────────────────────────────────────────────────────────────
  {
    id: "b2_job_interview",
    cefrLevel: "B2",
    title: "外企英文面试",
    subtitle: "自我介绍 · 岗位匹配",
    topic: "A professional English job interview covering background and role fit",
    defaultPersonaId: qwenEnabled ? andre.id : "jordan",
    opener:
      "Thanks for coming in today. To kick things off, could you walk me through your background and what drew you to this role?",
    openerZh: "感谢今天来面试。我们先聊聊你的经历，以及是什么吸引你申请这个岗位的？",
    suggestedReply:
      "Thanks for having me! I've spent the past few years working on product projects, and this role really aligns with my strengths.",
    suggestedReplyZh: "谢谢邀请！过去几年我一直在做产品相关项目，这个岗位和我的优势非常契合。",
    starters: [
      "Thanks for having me! I've spent the past few years working on product projects, and this role really aligns with my strengths.",
      "One project I'm really proud of is when I led a cross-team launch.",
      "What does success in the first ninety days look like for this role?",
    ],
    script: [
      {
        ai: "Thanks for coming in today. To kick things off, could you walk me through your background and what drew you to this role?",
        aiZh: "感谢今天来面试。我们先聊聊你的经历，以及是什么吸引你申请这个岗位的？",
        user: "Thanks for having me! I've spent the past few years working on product projects, and this role really aligns with my strengths.",
        userZh: "谢谢邀请！过去几年我一直在做产品相关项目，这个岗位和我的优势非常契合。",
      },
      {
        ai: "That's great to hear. Could you share one project you're particularly proud of and your specific role in it?",
        aiZh: "很高兴听到这个。能分享一个你特别自豪的项目，以及你在其中的具体职责吗？",
        user: "Sure! Last year I led a cross-team redesign that improved user onboarding completion by thirty percent.",
        userZh: "当然！去年我主导了一次跨团队改版，把新手引导完成率提升了百分之三十。",
      },
      {
        ai: "Thirty percent is a solid lift. What was the biggest challenge you ran into during that launch?",
        aiZh: "百分之三十的提升很扎实。在上线过程中你遇到的最大挑战是什么？",
        user: "Aligning engineering and design on a tight timeline was tough, so I set up quick daily check-ins to remove blockers early.",
        userZh: "在紧迫周期内对齐研发和设计很不容易，所以我建立了简短的每日同步机制，提前扫清障碍。",
      },
      {
        ai: "How do you usually handle situations where stakeholders disagree on product priorities?",
        aiZh: "当各方对产品优先级有分歧时，你通常怎么处理？",
        user: "I try to bring the conversation back to user data and clear business goals rather than personal opinions.",
        userZh: "我会尽量把讨论拉回到用户数据和明确的业务目标上，而不是停留在个人观点。",
      },
      {
        ai: "Makes sense. Tell me about a time a decision didn't go as planned—what did you learn from it?",
        aiZh: "很有道理。能讲一次决策没按预期发展的经历吗？你从中吸取了什么教训？",
        user: "Once we shipped a feature without enough user testing, and engagement was low. Since then, I always validate assumptions early.",
        userZh: "有一次我们在用户测试不足的情况下上线了一个功能，活跃度不高。从那以后，我都会尽早验证假设。",
      },
      {
        ai: "That's a valuable lesson. How do you stay organized when juggling multiple deadlines at once?",
        aiZh: "非常宝贵的经验。同时面对多个截止日期时，你如何保持井井有条？",
        user: "I break larger goals into weekly milestones and focus on high-impact tasks first each morning.",
        userZh: "我把大目标拆成每周里程碑，每天早上优先推进高价值任务。",
      },
      {
        ai: "What kind of team culture brings out your best work?",
        aiZh: "什么样的团队文化最能激发你的最佳状态？",
        user: "I thrive in a collaborative environment where feedback is direct, constructive, and everyone shares ownership.",
        userZh: "我喜欢反馈直接且具建设性、大家共同承担责任的协作氛围。",
      },
      {
        ai: "Where do you see yourself growing over the next two to three years?",
        aiZh: "未来两到三年，你希望自己在哪些方面成长？",
        user: "I'd love to deepen my strategic thinking and take on broader end-to-end ownership of core products.",
        userZh: "我希望深化战略思维，并承担核心产品更完整的端到端负责。",
      },
      {
        ai: "We're almost out of time—do you have any questions for me about the team or the role?",
        aiZh: "时间差不多了——你对团队或这个岗位有什么想问我的吗？",
        user: "Yes! What does success in the first ninety days look like for someone stepping into this role?",
        userZh: "有的！对刚接手这个岗位的人来说，前九十天做到什么程度算成功？",
      },
      {
        ai: "Great question—getting familiar with our users and shipping one meaningful improvement in the first quarter. Thanks again for your time!",
        aiZh: "好问题——熟悉我们的用户，并在第一季度上线一项有价值的改进。再次感谢你的时间！",
        user: "Thank you so much! I really enjoyed our conversation and look forward to hearing from you.",
        userZh: "非常感谢！很享受今天的交流，期待您的回复。",
      },
    ],
  },
  {
    id: "b2_workplace_sync",
    cefrLevel: "B2",
    title: "职场站会同步",
    subtitle: "进度汇报 · 卡点协作",
    topic: "A focused workplace team sync covering progress, blockers, and next steps",
    defaultPersonaId: qwenEnabled ? aiden.id : "lukas",
    opener:
      "Morning! Let's do a quick sync—how's your main task coming along, and are there any blockers we should look at?",
    openerZh: "早安！我们快速同步一下——你手头的核心任务进展如何，有没有需要一起解决的卡点？",
    suggestedReply:
      "Morning! I wrapped up the first draft yesterday, though I could use a quick review before we move forward.",
    suggestedReplyZh: "早安！我昨天完成了初稿，不过在推进下一步前，希望能一起快速评审一下。",
    starters: [
      "Morning! I wrapped up the first draft yesterday, though I could use a quick review before we move forward.",
      "I ran into a small dependency issue and would love your input on it.",
      "Once that's cleared, I should be able to ship it by Thursday.",
    ],
    script: [
      {
        ai: "Morning! Let's do a quick sync—how's your main task coming along, and are there any blockers we should look at?",
        aiZh: "早安！我们快速同步一下——你手头的核心任务进展如何，有没有需要一起解决的卡点？",
        user: "Morning! I wrapped up the first draft yesterday, though I could use a quick review before we move forward.",
        userZh: "早安！我昨天完成了初稿，不过在推进下一步前，希望能一起快速评审一下。",
      },
      {
        ai: "Happy to take a look right after stand-up. Did you run into any technical or design dependencies?",
        aiZh: "站会后我马上看。有遇到什么技术或设计上的依赖吗？",
        user: "Yes, we're still waiting on the final API response format from the backend team.",
        userZh: "有的，我们还在等后端团队确认最终的 API 返回格式。",
      },
      {
        ai: "Got it—I'll ping them right now so you're not stuck. What's your plan for the rest of today?",
        aiZh: "明白——我马上联系他们，不让你被卡住。今天剩下的时间你打算怎么安排？",
        user: "I'll polish the edge-case states and write unit tests while waiting for the API update.",
        userZh: "在等接口更新的期间，我会先完善边界状态并补齐单元测试。",
      },
      {
        ai: "Smart move. Do you think we're still on track for Thursday's internal demo?",
        aiZh: "很稳妥。你觉得周四的内部演示还能按期进行吗？",
        user: "As long as the API is ready by tomorrow morning, Thursday's demo is completely doable.",
        userZh: "只要接口明天早上前就绪，周四的演示完全没问题。",
      },
      {
        ai: "Good to know. We also got some fresh user feedback on the navigation bar—have you seen that thread?",
        aiZh: "了解了。我们刚收到一些关于导航栏的新用户反馈——你看到那个讨论了吗？",
        user: "I skimmed it earlier. Should we prioritize those tweaks before or after this release?",
        userZh: "我刚才扫了一眼。那些调整我们应该在这次发布前还是发布后优先处理？",
      },
      {
        ai: "Let's keep this release focused and slot the navigation polish into next week's sprint.",
        aiZh: "这次发布先保持聚焦，把导航优化排到下周迭代里。",
        user: "Agreed, that helps us avoid scope creep and keep quality high.",
        userZh: "同意，这样能避免需求蔓延，保证交付质量。",
      },
      {
        ai: "By the way, QA asked if we need any special test accounts set up for staging.",
        aiZh: "对了，测试同学问预发环境需不需要准备专门的测试账号。",
        user: "Yes, having two sample accounts with different permission levels would save a lot of time.",
        userZh: "需要，准备两个不同权限等级的测试账号会省下很多时间。",
      },
      {
        ai: "I'll ask QA to spin those up this afternoon. Anything else you need from my side?",
        aiZh: "我让测试下午就建好。我这边还有什么需要配合的吗？",
        user: "Just that quick fifteen-minute review on my draft whenever you have a slot.",
        userZh: "就等你方便时花十五分钟帮我评审一下初稿就行。",
      },
      {
        ai: "Let's hop on a quick call at eleven right after I finish my emails.",
        aiZh: "我回完邮件十一点整我们快速连个麦吧。",
        user: "Eleven works great for me. I'll drop the link in our channel.",
        userZh: "十一点我完全方便，我把文档链接发在群里。",
      },
      {
        ai: "Awesome, thanks for the clear update! Talk to you at eleven.",
        aiZh: "太好了，谢谢清晰的同步！十一点聊。",
        user: "Sounds good, talk soon!",
        userZh: "好的，回头聊！",
      },
    ],
  },

  // ── C1–C2 深度精通 ──────────────────────────────────────────────────────────
  {
    id: "c1_ai_future",
    cefrLevel: "C1-C2",
    title: "AI 与未来工作思辨",
    subtitle: "深度思辨 · 观点权衡",
    topic: "Debating whether AI tools elevate human creativity or erode critical thinking",
    defaultPersonaId: qwenEnabled ? andre.id : "jordan",
    opener:
      "With AI tools advancing so rapidly, do you see them primarily as a catalyst for human creativity, or a risk to deeper critical thinking?",
    openerZh: "随着 AI 工具飞速演进，你认为它主要是人类创造力的催化剂，还是会削弱深度批判性思维？",
    suggestedReply:
      "I'd say it cuts both ways—AI accelerates routine execution, but we still need deliberate judgment to avoid becoming overly dependent on it.",
    suggestedReplyZh: "我觉得是把双刃剑——AI 加速了常规执行，但我们仍需保持主动判断，避免过度依赖。",
    starters: [
      "I'd say it cuts both ways—AI accelerates routine execution, but we still need deliberate judgment to avoid becoming overly dependent on it.",
      "The real differentiator going forward will be asking the right questions rather than just producing answers.",
      "In creative fields, I think the best results come from treating AI as a sparring partner.",
    ],
    script: [
      {
        ai: "With AI tools advancing so rapidly, do you see them primarily as a catalyst for human creativity, or a risk to deeper critical thinking?",
        aiZh: "随着 AI 工具飞速演进，你认为它主要是人类创造力的催化剂，还是会削弱深度批判性思维？",
        user: "I'd say it cuts both ways—AI accelerates routine execution, but we still need deliberate judgment to avoid becoming overly dependent on it.",
        userZh: "我觉得是把双刃剑——AI 加速了常规执行，但我们仍需保持主动判断，避免过度依赖。",
      },
      {
        ai: "That's a balanced view. Where do you personally see AI adding the most genuine value in knowledge work today?",
        aiZh: "很平衡的观点。在你看来，如今 AI 在知识型工作中真正价值最大的环节在哪里？",
        user: "Mostly in compressing the blank-page phase—synthesizing research and testing rough hypotheses in minutes instead of days.",
        userZh: "主要在于压缩“从零开始”的阶段——把原本需要几天的资料整合与假设验证缩短到几分钟。",
      },
      {
        ai: "Yet some educators worry that skipping the struggle of a first draft weakens our ability to think rigorously. Do you buy that argument?",
        aiZh: "但不少教育者担心，跳过写初稿的挣扎会削弱严谨思考的能力。你认同这种担忧吗？",
        user: "There's definitely truth to it. If you outsource the reasoning instead of just the formatting, your mental muscles atrophy over time.",
        userZh: "确实有道理。如果你外包的是推理过程而不仅是排版，思维肌肉久而久之就会退化。",
      },
      {
        ai: "So how should professionals redesign their workflow to capture AI's speed without losing originality?",
        aiZh: "那职场人应该如何重构工作流，既享受 AI 的速度又不丧失原创性？",
        user: "I treat AI as a sparring partner—I form my own thesis first, then ask it to stress-test my blind spots.",
        userZh: "我把 AI 当作陪练对手——先形成自己的核心论点，再让它帮我压力测试思维盲区。",
      },
      {
        ai: "That's a compelling mental model. Looking at the job market, which skills do you think will become disproportionately more valuable?",
        aiZh: "很棒的思维模型。放眼就业市场，你认为哪些能力会变得格外稀缺？",
        user: "Taste, problem framing, and cross-disciplinary judgment—knowing what is actually worth building matters far more than raw output.",
        userZh: "审美判断、定义问题的能力以及跨学科权衡——知道什么真正值得做，远比单纯产出重要。",
      },
      {
        ai: "What about entry-level roles? If AI handles junior tasks, how will newcomers build the intuition needed to become seniors?",
        aiZh: "那初级岗位呢？如果 AI 接管了基础任务，新人该如何积累成长为资深专家所需的直觉？",
        user: "Organizations will need intentional apprenticeships, letting juniors audit AI outputs and own smaller end-to-end projects early on.",
        userZh: "企业需要有意识地设计师徒制，让新人通过审校 AI 产出并尽早独立负责小闭环项目来成长。",
      },
      {
        ai: "Do you think regulation can keep pace with this shift, or will industry norms have to lead the way?",
        aiZh: "你觉得监管能跟上这种变化节奏吗，还是只能靠行业自律先行？",
        user: "Regulation inevitably lags behind technology, so transparent industry standards and clear accountability have to bridge the gap first.",
        userZh: "监管不可避免地滞后于技术，因此透明的行业标准和清晰的问责机制必须先补位。",
      },
      {
        ai: "In creative industries like design or writing, do you think audiences will eventually care whether something was human-made?",
        aiZh: "在设计或写作等创意领域，你觉得受众最终会在意作品是否是人类创作的吗？",
        user: "Yes—when polished content becomes abundant and cheap, authentic lived experience and a distinct human point of view become scarce.",
        userZh: "会的——当精致内容变得廉价泛滥时，真实的人生体验和独特的人类视角反而会成为稀缺品。",
      },
      {
        ai: "If you had to give one piece of advice to someone feeling anxious about AI disruption, what would it be?",
        aiZh: "如果让你给对 AI 冲击感到焦虑的人提一条建议，你会说什么？",
        user: "Focus less on competing with machines on speed, and invest deeply in curiosity, communication, and domain mastery.",
        userZh: "别在速度上和机器硬拼，把精力深度投入到好奇心、沟通力和领域洞察上。",
      },
      {
        ai: "Well said—that's a grounded and optimistic way to frame the next decade. Thanks for such a thoughtful discussion!",
        aiZh: "说得太好了——这是看待未来十年既务实又积极的视角。感谢这场极具深度的探讨！",
        user: "Likewise! It's always refreshing to unpack these trade-offs with nuance.",
        userZh: "彼此彼此！能这样细腻地拆解其中的权衡总是让人神清气爽。",
      },
    ],
  },
  {
    id: "c1_product_strategy",
    cefrLevel: "C1-C2",
    title: "产品与商业复盘",
    subtitle: "增长取舍 · 长期留存",
    topic: "Reviewing quarterly product metrics and balancing acquisition against retention",
    defaultPersonaId: qwenEnabled ? aiden.id : "lukas",
    opener:
      "Looking back at our last quarter, we drove strong short-term sign-ups, yet retention lagged. Where would you focus our effort next?",
    openerZh: "复盘上个季度，我们短期新增注册很亮眼，但留存偏弱。下阶段你会把重心放在哪里？",
    suggestedReply:
      "I'd prioritize onboarding and core habit loops over top-of-funnel growth, since acquisition won't compound until users see immediate value.",
    suggestedReplyZh: "我会把重心放在新手引导和核心习惯闭环上，因为用户没感受到即时价值前，拉新无法产生复利。",
    starters: [
      "I'd prioritize onboarding and core habit loops over top-of-funnel growth, since acquisition won't compound until users see immediate value.",
      "We should also segment our churned users to see whether it's a positioning mismatch or a friction issue.",
      "Once day-seven retention stabilizes, scaling paid acquisition will make much more financial sense.",
    ],
    script: [
      {
        ai: "Looking back at our last quarter, we drove strong short-term sign-ups, yet retention lagged. Where would you focus our effort next?",
        aiZh: "复盘上个季度，我们短期新增注册很亮眼，但留存偏弱。下阶段你会把重心放在哪里？",
        user: "I'd prioritize onboarding and core habit loops over top-of-funnel growth, since acquisition won't compound until users see immediate value.",
        userZh: "我会把重心放在新手引导和核心习惯闭环上，因为用户没感受到即时价值前，拉新无法产生复利。",
      },
      {
        ai: "Agreed. How would you diagnose whether the drop-off is caused by product friction or by attracting the wrong audience?",
        aiZh: "同意。你会如何诊断流失究竟是产品体验摩擦导致的，还是拉新人群不够精准？",
        user: "I'd segment churned cohorts by acquisition channel and compare their first-session activation rates side by side.",
        userZh: "我会按获客渠道切分流失人群，并横向对比他们首次访问的激活率。",
      },
      {
        ai: "Suppose we find that organic users retain twice as well as paid ones. What strategic shift would you recommend?",
        aiZh: "假设我们发现自然流量用户的留存是付费流量的两倍，你会建议做什么战略调整？",
        user: "I'd pause broad paid campaigns, study what makes organic users succeed, and tighten our messaging so paid ads attract that same profile.",
        userZh: "我会先暂停泛流量投放，拆解自然用户的成功路径，再收紧广告文案以精准吸引同画像人群。",
      },
      {
        ai: "On the product side, our onboarding currently asks five setup questions before users reach the main screen. Would you cut that down?",
        aiZh: "产品侧，目前新手引导在进入主界面前要问五个设置问题。你会精简掉吗？",
        user: "Absolutely—let users experience the core aha moment within sixty seconds, and collect secondary preferences progressively later.",
        userZh: "必须精简——让用户在六十秒内体验到核心惊喜时刻，次要偏好留到后续渐进式收集。",
      },
      {
        ai: "How would you design a lightweight habit loop without resorting to annoying push notifications?",
        aiZh: "在不依赖令人反感的弹窗推送的前提下，你会如何设计轻量的习惯闭环？",
        user: "Tie reminders to user-chosen routines and celebrate small, tangible milestones so returning feels rewarding rather than nagging.",
        userZh: "把提醒绑定到用户自选的日常节点，并放大微小而真实的里程碑，让回访成为正向奖励而非打扰。",
      },
      {
        ai: "What about pricing? Some team members think offering a longer free trial would boost conversion.",
        aiZh: "定价方面呢？团队里有人觉得拉长免费试用期能提高转化。",
        user: "A longer trial rarely fixes weak engagement; instead, a crisp freemium tier lets users build trust at their own pace.",
        userZh: "拉长试用期很少能解决活跃不足；相反，清晰的免费基础层能让用户按自己的节奏建立信任。",
      },
      {
        ai: "If we have limited engineering bandwidth this quarter, what single metric should be our north star?",
        aiZh: "如果本季度研发资源有限，你会选哪一个指标作为北极星指标？",
        user: "Day-seven retention among activated users—it cleanly captures whether our core workflow delivers repeatable value.",
        userZh: "已激活用户的七日留存——它能最干净地反映核心工作流是否提供了可复用的价值。",
      },
      {
        ai: "How do you balance shipping rapid experiments with maintaining a cohesive, polished user experience?",
        aiZh: "你如何在快速试错实验和保持产品整体精致度之间做平衡？",
        user: "Set non-negotiable quality bars for core flows, and run small, reversible experiments behind feature flags with clear success criteria.",
        userZh: "为核心路径设定不可妥协的体验底线，并用灰度开关和明确成功标准来跑轻量、可回滚的实验。",
      },
      {
        ai: "Once retention stabilizes, what would be your signal that we're truly ready to scale growth again?",
        aiZh: "一旦留存企稳，你认为什么信号出现时才真正具备重新放量增长的条件？",
        user: "When our retention curve flattens above target and unit economics show a healthy payback period across new cohorts.",
        userZh: "当留存曲线在目标线之上趋于平缓，且新批次用户的单客经济模型显示回本周期健康时。",
      },
      {
        ai: "Crystal clear roadmap. Let's align the leadership team around this plan in Monday's review!",
        aiZh: "非常清晰的路线图。周一评审会上我们把管理层对齐到这个方案上！",
        user: "Sounds great—I'll pull the cohort breakdown beforehand so we can make fast, data-backed decisions.",
        userZh: "太好了——我提前把分层留存数据拉出来，方便大家基于数据快速拍板。",
      },
    ],
  },
];

export function getScenariosByCefr(level?: string | null): SpeakingScenario[] {
  const norm = getCEFRLevel(level).value;
  return SPEAKING_SCENARIOS.filter((s) => s.cefrLevel === norm);
}

export function getScenarioById(id?: string | null): SpeakingScenario | undefined {
  if (!id) return undefined;
  return SPEAKING_SCENARIOS.find((s) => s.id === id);
}

export function matchScenarioByTopic(topic?: string | null): SpeakingScenario | undefined {
  if (!topic) return undefined;
  const lower = topic.trim().toLowerCase();
  if (!lower) return undefined;
  return SPEAKING_SCENARIOS.find(
    (s) =>
      s.topic.toLowerCase() === lower ||
      lower.includes(s.topic.slice(0, 22).toLowerCase())
  );
}

export function getPersonaById(id?: string | null): SpeakingPersona {
  return EDGE_PERSONAS.find(p => p.id === id) ?? practiceTeacher(id);
}

export function getCEFRLevel(value?: string | null): CEFRLevelOption {
  if (!value) return CEFR_LEVELS[2]; // default B2
  const exact = CEFR_LEVELS.find((l) => l.value === value);
  if (exact) return exact;
  if (value.includes("6") || value.includes("B1")) return CEFR_LEVELS[1];
  if (value.includes("8") || value.includes("C")) return CEFR_LEVELS[3];
  return CEFR_LEVELS[2];
}
