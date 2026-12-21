"use client";

import { useState } from "react";
import labels from "@/lib/teaching-glosses.json";

type Entry = { word: string; meaningZh?: string };
const reviewed: Record<string, string[]> = labels;

// Match the complete catalog snapshot. Custom text and changed entries pass through.
function lookup({ word, meaningZh }: Entry) {
  const key = word.trim().toLowerCase();
  const row = Object.hasOwn(reviewed, key) ? reviewed[key] : undefined;
  return row && row[0] === meaningZh ? row : undefined;
}

export function coreGloss(entry: Entry) {
  return lookup(entry)?.[1] ?? entry.meaningZh ?? "";
}

// The full drawer shows core and supplementary teaching glosses together.
// Keep private wording intact and separate parts of speech even when translations coincide.
export function detailGloss(entry: Entry & { partOfSpeech: string }) {
  const row = lookup(entry);
  const lines = new Map<string, string[]>();
  const sections = row ? row.slice(1, 3) : [entry.meaningZh];
  for (const section of sections) {
    let pos = entry.partOfSpeech.replace(/\.$/, "");
    for (const part of section?.split("；") ?? []) {
      const value = part.trim();
      if (!value) continue;
      const prefix = value.match(/^([a-z]+(?:\.\/[a-z]+)*)\.\s*/i);
      if (prefix) pos = prefix[1];
      else if (row && /^[a-z]+(?: [a-z]+)+\s+[\u4e00-\u9fff]/i.test(value)) pos = "phr";
      const gloss = value.slice(prefix?.[0].length ?? 0);
      const group = lines.get(pos) ?? [];
      if (gloss && !group.includes(gloss)) group.push(gloss);
      if (group.length) lines.set(pos, group);
    }
  }
  return Array.from(lines, ([pos, meanings]) => ({ pos, meanings }));
}

export function matchesGloss(entry: Entry, query: string) {
  const row = lookup(entry);
  return row ? row.some(text => text.includes(query)) : !!entry.meaningZh?.includes(query);
}

function AdditionalMeanings({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return <>
    {open && <span style={{display:"block", marginTop:4, fontSize:"0.94em", fontWeight:500}}>{text}</span>}
    <button type="button" aria-expanded={open}
      style={{display:"block", minHeight:36, fontSize:13, fontWeight:600, color:"#176243", padding:"4px 0"}}
      onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") event.stopPropagation();
      }}
      onClick={event => { event.stopPropagation(); setOpen(value => !value); }}>
      {open ? "收起释义" : "展开全部释义"}
    </button>
  </>;
}

export function TeachingGloss({ entry, extraOnly = false }: { entry: Entry; extraOnly?: boolean }) {
  const row = lookup(entry);
  return <>
    {!extraOnly && (row?.[1] ?? entry.meaningZh)}
    {row?.[2] && <AdditionalMeanings key={entry.word} text={row[2]} />}
  </>;
}
