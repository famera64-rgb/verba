export const taskKinds = {
  translation: ["reading", "文章翻译", "查看译文"],
  article: ["reading", "AI 短文", "查看文章"],
  book: ["vocab", "专属词书", "查看词书"],
  qa: ["qa", "AI 问答", "查看回答"],
  session: ["speaking", "口语会话", "查看会话"],
  turn: ["speaking", "口语回复", "查看回复"],
  analysis: ["reading", "语法解析", "查看解析"],
  followup: ["reading", "阅读追问", "查看回答"],
} as const;

export type TaskKind = keyof typeof taskKinds;
export type TaskTab = (typeof taskKinds)[TaskKind][0];
export type Task = {
  id: string;
  kind: TaskKind;
  state: "running" | "done" | "failed" | "unknown";
  target: string | null;
};

export function taskKind(path: string, body: Record<string, unknown>): TaskKind | undefined {
  if (path === "/api/articles/translate") return "translation";
  if (path === "/api/articles/generate") return "article";
  if (path === "/api/wordbooks/ai-test" && body.action !== "get_quiz") return "book";
  if (path === "/api/qa/history" && body.askAI) return "qa";
  if (path === "/api/speaking/sessions") return "session";
  if (/^\/api\/speaking\/sessions\/\d+\/turn$/.test(path)) return "turn";
  if (path === "/api/grammar/analyze") return "analysis";
  if (path === "/api/grammar/ask") return "followup";
}
