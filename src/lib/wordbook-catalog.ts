import type { Goal, Level } from "./learning-profile";

export const catalog = [
  { tag: "pilot", suggestedLevel: "B1", name: "分级例句体验 · 100 词", level: "跨级体验", desc: "从日常到学术，每词两条例句，支持英美音对照。" },
  { tag: "spoken", suggestedLevel: "A2", name: "日常口语 · NGSL-S", level: "日常提升", desc: "从高频口语用词开始，练习日常交流。", source: "ngsl-spoken" },
  { tag: "ngsl", suggestedLevel: "B1", name: "通用英语 · NGSL", level: "日常提升", desc: "积累日常阅读和交流中常见的词汇。", source: "new-general-service-list" },
  { tag: "zk", suggestedLevel: "A2", name: "中考英语", level: "国内考试", desc: "初中阶段的基础词汇。" },
  { tag: "gk", suggestedLevel: "B1", name: "高考英语", level: "国内考试", desc: "高中阶段的常用词汇。" },
  { tag: "cet4", suggestedLevel: "B1", name: "大学英语四级 CET-4", level: "国内考试", desc: "大学英语四级备考。" },
  { tag: "cet6", suggestedLevel: "B2", name: "大学英语六级 CET-6", level: "国内考试", desc: "大学英语六级备考。" },
  { tag: "ky", suggestedLevel: "B2", name: "考研英语", legacyName: "2027 考研大纲核心词", level: "国内考试", desc: "研究生入学考试英语备考。" },
  { tag: "ielts", suggestedLevel: "B2", name: "雅思 IELTS 核心词库", level: "留学备考", desc: "雅思听说读写练习。" },
  { tag: "toefl", suggestedLevel: "B2", name: "托福 TOEFL 核心词库", level: "留学备考", desc: "托福阅读与听力练习。" },
  { tag: "gre", suggestedLevel: "C1", name: "GRE 学术进阶词库", level: "留学备考", desc: "GRE 进阶阅读练习。" },
  { tag: "nawl", suggestedLevel: "B2", name: "学术英语 · NAWL", level: "留学备考", desc: "适合在通用词汇基础上拓展学术阅读。", source: "new-academic-word-list" },
] as const;

// Only recognize an old import by its name AND known description. Never relabel a custom book.
export function catalogEntry(tag?: string, name?: string, description?: string) {
  if (tag) return catalog.find(book => book.tag === tag);
  return catalog.find(book =>
    (book.name === name && (book.desc === description || description?.startsWith(book.desc + " "))) ||
    ("legacyName" in book && book.legacyName === name && description?.startsWith("基于本地 ECDICT")) ||
    (book.name === name && legacyDescriptions[book.tag] === description && Boolean(description))
  );
}

const legacyDescriptions: Record<string, string> = {
  cet4: "大学英语四级考试核心高频词汇。",
  cet6: "大学英语六级考试核心高频词汇。",
  ielts: "覆盖雅思听读写高频学术与话题核心词。",
  toefl: "覆盖托福阅读与听力高频学科词汇。",
  gre: "高阶学术阅读与 GRE 核心词表。",
};

export function recommendedBooks(goal?: Goal | null, level?: Level | null) {
  if (!goal || !level) return [];
  // Without a specific exam, show matches instead of choosing one on the learner's behalf.
  return catalog.filter(book => book.level === goal &&
    (book.suggestedLevel === level || (level === "A1" && book.suggestedLevel === "A2"))
  ).map(book => book.tag);
}
