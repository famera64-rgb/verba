import type { WordExample, VocabWord, WordSense } from "./types";

export const exampleLimit=2;

// For a personal word outside the public catalog, use the account's own definition.
export function privateSense(word:VocabWord):WordSense {
  return {senseId:"private",pos:word.partOfSpeech,gloss:word.meaningZh};
}

export function readExamples(raw:string):WordExample[]{
  const entries=JSON.parse(raw);
  if(!Array.isArray(entries))throw Error("Invalid examples");
  const counts=new Map<string,number>();
  const ids=new Set<string>();
  for(const item of entries){
    if(typeof item?.en!=="string"||typeof item.zh!=="string")throw Error("Invalid sentence");
    if(item.senseId===undefined && item.personalId===undefined)continue;
    if(typeof item.senseId!=="string"||!/^(?:private|[a-f0-9]{24})$/.test(item.senseId)||
      typeof item.personalId!=="string"||!item.personalId||ids.has(item.personalId)||
      typeof item.senseLabel!=="string")throw Error("Invalid personal example");
    ids.add(item.personalId);
    const count=(counts.get(item.senseId)??0)+1;
    if(count>exampleLimit)throw Error("Too many personal examples");
    counts.set(item.senseId,count);
  }
  return entries;
}
