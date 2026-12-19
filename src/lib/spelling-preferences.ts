export type SpellingPreferences = {
  prompt: boolean;
  meaning: boolean;
  pronounce: boolean;
  pause: 0 | 1 | 2 | 3 | "manual";
};

export const defaultSpelling: SpellingPreferences = {
  prompt: true, meaning: true, pronounce: true, pause: 2,
};

export function validSpelling(value: unknown): value is SpellingPreferences {
  if (!value || typeof value !== "object") return false;
  const p = value as SpellingPreferences;
  return Object.keys(p).length === 4 && typeof p.prompt === "boolean" &&
    typeof p.meaning === "boolean" && typeof p.pronounce === "boolean" &&
    [0, 1, 2, 3, "manual"].includes(p.pause);
}
