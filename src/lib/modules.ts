export const modules = {
  article: ["生成短文", "篇"],
  audio: ["文章语音", "篇"],
  qa: ["解析、翻译与问答", "次"],
  example: ["生成例句", "次"],
  turn: ["口语对话", "轮"],
  live: ["Live", "分钟"],
} as const;
export type Feature = keyof typeof modules;
export type Limits = Record<Feature, number>;
export const defaults: Limits = {
  article: 3,
  audio: 1,
  qa: 50,
  example: 20,
  turn: 50,
  live: 5,
};
export const features = Object.keys(modules) as Feature[];
