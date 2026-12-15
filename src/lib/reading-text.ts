export type Pair = { en: string; zh: string };
export type Bilingual = { titleZh: string; paragraphs: Pair[][] };
export const MAX_IMPORT_WORDS = 5000;
export const MAX_TRANSLATE_WORDS = 3000;
export function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
export const chinese = (value: unknown): value is string =>
  typeof value === "string" && /\p{Script=Han}/u.test(value);
export function paragraphs(content: string) {
  return content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}
export function english(groups: Pair[][]) {
  return groups.map((group) => group.map((line) => line.en).join(" ")).join("\n\n");
}

// Preserve the source verbatim in storage. Only the display and speech units are split.
export function readingLines(content: string, translation?: Bilingual) {
  let index = 0;
  return (
    translation?.paragraphs ??
    paragraphs(content).map((p) => {
      const parts = p.split(/(?<=[.!?]["”’']?)\s+(?=[A-Z0-9“"‘(])/u);
      const lines: Pair[] = [];
      for (const en of parts) {
        const prev = lines.at(-1);
        if (prev && /\b(?:Mr|Mrs|Ms|Dr|Prof|St|e\.g|i\.e|[A-Z])\.$/.test(prev.en)) prev.en += " " + en;
        else lines.push({ en, zh: "" });
      }
      return lines;
    })
  ).map((group) => group.map((pair) => ({ ...pair, index: index++ })));
}
export function checkedTranslation(value: unknown, source: string): Bilingual | undefined {
  const data = value as Bilingual;
  if (!chinese(data?.titleZh) || !Array.isArray(data.paragraphs) || !data.paragraphs.length) return;
  if (
    !data.paragraphs.every(
      (group) =>
        Array.isArray(group) &&
        group.length &&
        group.every(
          (p) => typeof p?.en === "string" && p.en.trim() && !/[\r\n]/.test(p.en) && chinese(p.zh),
        ),
    )
  )
    return;
  const original = paragraphs(source);
  if (
    original.length !== data.paragraphs.length ||
    data.paragraphs.some(
      (group, i) =>
        group
          .map((p) => p.en)
          .join(" ")
          .replace(/\s+/g, " ") !== original[i].replace(/\s+/g, " "),
    )
  )
    return;
  return data;
}
export function generatedText(raw: { titleZh?: string; paragraphs?: Pair[][]; content?: string }) {
  const groups = raw.paragraphs;
  const valid =
    Array.isArray(groups) &&
    groups.length &&
    groups.every(
      (g) => Array.isArray(g) && g.length && g.every((p) => typeof p?.en === "string" && p.en.trim()),
    );
  const content = valid ? english(groups) : raw.content?.trim();
  if (!content) throw Error("未生成正文，请重试");
  return {
    content,
    translation: checkedTranslation({ titleZh: raw.titleZh, paragraphs: groups }, content),
  };
}
export function withTranslations(content: string, titleZh: string, translations: string[]) {
  const groups = readingLines(content).map((group) =>
    group.map(({ en, index }) => ({ en, zh: translations[index] })),
  );
  return checkedTranslation({ titleZh, paragraphs: groups }, content);
}
