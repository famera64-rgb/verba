export function isDottedHeadword(text: string) {
  return /^(?:mr|ms|no|b\.c|p\.m|i\.e)\.$/i.test(text);
}

// Treat both letters and internal periods as part of a known abbreviation.
export function dottedHeadwordAt(text: string, index: number) {
  for (let start = Math.max(0, index - 3); start <= index; start++) {
    if (start && /[a-z]/i.test(text[start - 1])) continue;
    for (const length of [3, 4]) {
      const end = start + length;
      if (index >= end || end > text.length || /[a-z]/i.test(text[end] ?? "")) continue;
      const word = text.slice(start, end);
      if (!isDottedHeadword(word)) continue;
      // Distinguish “No. 6” from a sentence ending in “no.”
      if (/^no\.$/i.test(word) && !/^\s*\d/.test(text.slice(end))) continue;
      return {start, end};
    }
  }
  return null;
}

export function lookupHeadword(raw: string) {
  const word = raw.trim().replaceAll("’","'").replace(/^[^a-z]+|[^a-z.-]+$/gi, "");
  return isDottedHeadword(word) ? word : word.replace(/[^a-z-]+$/i, "");
}

// Sources only break ties inside the same relevance tier.
export function wordMatchRank(raw: string, query: string, inflection = false) {
  const word = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (word === query) return 0;
  if (inflection) return 1;
  if (word.startsWith(query)) return 2;
  return word.includes(query) ? 3 : 4;
}

// Clicks and selections use the same lexical boundaries, including contractions.
export function isLookupText(text: string) {
  return isDottedHeadword(text) || (text.length <= 120 &&
    /^[a-z]+(?:['’-][a-z]+)*(?:\s+[a-z]+(?:['’-][a-z]+)*)?$/i.test(text));
}

// Inflected constructions must be matched by sense, never by headword alone.
export function exampleTarget(word:string,senseId?:string) {
  return senseId==="e7066317c66e9b7faa76a3a5" ? "going to" : word;
}
