import profiles from "./word-levels.json";
import type { Level } from "./learning-profile";

// The CEFR-J Wordlist v1.5, Yukio Tono (TUFS), and Octanove C1/C2 v1.0.
// See docs/VOCAB_V2.md for attribution and the license of the C1/C2 data.
const byWord: Record<string, string[]> = profiles;
export function wordLevels(word: string) {
  const key = word.trim().toLowerCase();
  if (!Object.hasOwn(byWord, key)) return [];
  return [...new Set(byWord[key].map(item => item.slice(0, 2) as Level))];
}
