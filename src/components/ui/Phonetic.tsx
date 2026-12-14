export function Phonetic({ value }: { value?: string | null }) {
  if (!value) return null;
  // Two legacy ECDICT plurals encode the KIT vowel in a private-use font slot.
  return <span className="phonetic">{value.replaceAll("\uE143", "ɪ")}</span>;
}
