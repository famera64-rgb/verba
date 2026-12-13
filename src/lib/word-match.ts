// Sources only break ties inside the same relevance tier.
export function wordMatchRank(raw: string, query: string, inflection = false) {
  const word = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (word === query) return 0;
  if (inflection) return 1;
  if (word.startsWith(query)) return 2;
  return word.includes(query) ? 3 : 4;
}
