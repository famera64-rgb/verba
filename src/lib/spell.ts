export const empty = { typed: "", errors: 0, consecutive: 0, hint: 0 as 0 | 1 | 2 };
export function typeLetter(s: typeof empty, letter: string, word: string) {
  if (letter.toLowerCase() === word[s.typed.length]?.toLowerCase())
    return { ...s, typed: s.typed + word[s.typed.length], consecutive: 0 };
  const errors = s.errors + 1,
    consecutive = s.consecutive + 1;
  const hint = s.hint > 0 ? 2 : consecutive >= 3 || errors >= 5 ? 1 : 0;
  return {
    ...s,
    typed: hint === 2 && s.hint !== 2 ? "" : s.typed,
    errors,
    consecutive,
    hint: hint as 0 | 1 | 2,
  };
}
