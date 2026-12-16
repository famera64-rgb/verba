import { learningAudio } from "./learning-audio";
import { learningContent, sampleWords } from "./learning-content";
import { learningIndex } from "./learning-index";
import { speechKey } from "./speech-library";

const pilot = new Map<string,string>();
for(const word of sampleWords){
  const entry=learningContent(word)!;
  pilot.set(word,word);
  for(const kind of ["basic","advanced"] as const){
    const text=entry[kind].en;
    pilot.set(text,word+"-"+kind+"-"+speechKey(kind,text).slice(0,12));
  }
}

// Only explicitly released public material may ever use permanent recordings.
export function recordingPath(text:string,accent:keyof typeof learningAudio.voices){
  const key=text.trim().toLowerCase();
  const existing=pilot.get(text.trim())??pilot.get(key);
  if(existing)return [learningAudio.release,accent,existing+".mp3"];
  if(!learningIndex().rows.has(key))return null;
  const hash=speechKey(learningAudio.voices[accent],key);
  return [learningAudio.release,accent,hash.slice(0,2),hash+".mp3"];
}
