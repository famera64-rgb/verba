// Offline only. The en-US message is one take, so the reader can connect the sentences.
import {existsSync,readFileSync} from "node:fs";
import {chapterNames} from "./guided-chapters.mjs";
import {reviewTakes} from "./grammar-review-takes.mjs";
import {atomicAudio,speechKey,validMP3} from "../src/lib/speech-library.ts";
import {model} from "./grammar-class-takes.mjs";
import {run,pcm,encode,english} from "./grammar-mix.mjs";

const flags=process.argv.filter(arg=>arg.startsWith("--")&&arg!=="--check");
if(flags.length>1||flags.length&&!chapterNames.slice(1).some(name=>flags[0]==="--"+name))throw Error("Choose one chapter review");
const chapter=flags[0]?.slice(2)??"second";
for(const {id,text,filter,voice} of reviewTakes(chapter)){
  const name=chapter+"/"+id;
  const source="build/grammar-recordings/"+speechKey(model+":"+voice,text)+".mp3";
  if(!existsSync(source))throw Error("Missing Jennifer review recording: "+source);
  const file="public/grammar/"+name+".mp3";
  const bytes=encode(english(run(["-i",source,"-af",filter,...pcm])));
  if(!validMP3(bytes))throw Error("Invalid review recording");
  if(process.argv.includes("--check")){
    if(!bytes.equals(readFileSync(file)))throw Error("Rebuild "+name+" with the same FFmpeg version");
  }else await atomicAudio(file,bytes);
}
