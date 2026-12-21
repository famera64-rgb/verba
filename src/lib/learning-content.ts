import sample from "./learning-sample.json";
import type { WordExample } from "./types";
import { levels, type Level } from "./learning-profile";

export const sampleWords = Object.keys(sample);
export function learningContent(word: string) {
  const key = word.trim().toLowerCase();
  return Object.hasOwn(sample, key) ? sample[key as keyof typeof sample] : undefined;
}

export type PublicExample = WordExample & {senseId:string; pos:string; gloss:string};

// Preserve sense order. Compare difficulty only between examples of the same sense.
export function orderedExamples(examples:PublicExample[], level?:Level|null) {
  const groups = new Map<string,PublicExample[]>();
  const distance = (example:PublicExample) => {
    const label = example.context;
    if (label === "基础" || label === "进阶") {
      const advanced = level && ["B2","C1","C2"].includes(level);
      return Number(label !== (advanced ? "进阶" : "基础"));
    }
    return level && label ? Math.abs(levels.indexOf(level) - levels.indexOf(label as Level)) : 6;
  };
  for (const example of examples) {
    const group = groups.get(example.senseId) ?? [];
    group.push(example);
    groups.set(example.senseId,group);
  }
  const sorted = Array.from(groups.values(), group => group.sort((a,b)=>distance(a)-distance(b)));
  return [...sorted.map(group=>group[0]), ...sorted.flatMap(group=>group.slice(1))];
}

// Both entry points show the same initial Live selection. The learner can edit it before starting.
export function suggestedLiveWords(words:readonly {word:string}[]){
  return words.slice(0,6).map(w=>w.word);
}
