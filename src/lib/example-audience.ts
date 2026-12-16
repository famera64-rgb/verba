import { catalogEntry } from "./wordbook-catalog";
import { getDb, getRawSettings } from "./db";

export function exampleAudience() {
  const { englishLevel, learningGoal } = getRawSettings();
  const row = getDb().prepare("SELECT catalog_tag, name, description FROM wordbooks ORDER BY is_active DESC, id LIMIT 1").get();
  const book = catalogEntry(String(row?.catalog_tag ?? ""), String(row?.name ?? ""), String(row?.description ?? ""));
  const level = englishLevel ?? book?.suggestedLevel ?? "B1";
  const goal = learningGoal ?? (book?.tag === "pilot" ? "日常提升" : book?.level) ?? "日常提升";
  const context = book?.level === goal ? book.name : goal;
  return `Learner CEFR ${level}. Context: ${context}. Keep grammar and surrounding vocabulary accessible at this level even if the target word is harder. Use a familiar concrete situation at A1/A2.`;
}
