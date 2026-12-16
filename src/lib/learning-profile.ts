export const levels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Level = (typeof levels)[number];
export const goals = ["日常提升", "国内考试", "留学备考"] as const;
export type Goal = (typeof goals)[number];

export function validProfile(p: { englishLevel?: unknown; learningGoal?: unknown }) {
  return (p.englishLevel == null || levels.some(v => v === p.englishLevel)) &&
    (p.learningGoal == null || goals.some(v => v === p.learningGoal));
}

export const levelOptions = [
  { value: "", label: "暂不设置" },
  { value: "A1", label: "A1 · 刚开始学英语" },
  { value: "A2", label: "A2 · 能简单交流", sublabel: "参考初中阶段" },
  { value: "B1", label: "B1 · 能聊熟悉话题", sublabel: "参考高中、四级备考阶段" },
  { value: "B2", label: "B2 · 能阐述观点", sublabel: "参考六级、考研、专四备考阶段" },
  { value: "C1", label: "C1 · 能理解复杂内容", sublabel: "参考专八、高阶学术英语学习阶段" },
  { value: "C2", label: "C2 · 能自如表达细微差异" },
];
