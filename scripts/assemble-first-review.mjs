// Offline only. Use --plan to list missing recordings without contacting a provider.
import {existsSync,readFileSync,mkdirSync} from "node:fs";
import {model} from "./grammar-class-takes.mjs";
import {run,pcm,seconds,encode,english} from "./grammar-mix.mjs";
import {atomicAudio,speechKey,validMP3} from "../src/lib/speech-library.ts";

const scenes=[
  [
    ["intro","班刊的运动专栏要交稿了。帮我核对一下这份介绍吧。",.65],
    ["draft","Ben is a student. Ben plays tennis.",.85],
    ["ask","正好，他本人就在你面前。想问他打不打网球，你会怎么说？",.4],
  ],[
    ["you","Do you play tennis?",.6],
    ["ben","No, I don't. I play basketball.",.95],
    ["check","原来他打的是篮球。那咱们先把稿子里这句，改成他不打网球。",.4],
  ],[
    ["negative","Ben does not play tennis.",.6],
    ["sport","再补上一句，告诉读者他打篮球。这里该选哪个词呢？",.4],
  ],[
    ["ready","稿子改好了。连起来读一遍吧。",.65],
    ["result","Ben is a student. Ben does not play tennis. He plays basketball.",.85],
    ["subject","看最后这句话。说的是谁？",.65],
    ["verb","他做什么？",.65],
    ["object","打的是什么球？",.85],
    ["end","刚才，你先当面提问，听懂了回答，还把他的回答写进了班刊。",.65],
  ]
];
const missing=new Map();
const tracks=[];
const dir="/grammar/first/review";
const plan=process.argv.includes("--plan");
if(!plan)mkdirSync("public"+dir,{recursive:true});
for(const scene of scenes){
  const cues=[],parts=[];
  let n=0;
  const add=buf=>{parts.push(buf);n+=buf.length;};
  const wait=s=>add(Buffer.alloc(2*Math.round(s*24000)));
  wait(.55);
  for(const [id,text,gap] of scene){
    const voice=/^[A-Z]/.test(text)?"Jennifer":"Cherry";
    const path="build/grammar-recordings/"+speechKey(model+":"+voice,text);
    const master=existsSync(path+".pcm");
    if(!master&&!existsSync(path+".mp3"))missing.set(path,{id,voice,text});
    if(plan)continue;
    const clip=master?readFileSync(path+".pcm"):english(run(["-i",path+".mp3",...pcm]));
    if(clip.length<4800)throw Error("Short recording "+id);
    cues.push({id,at:seconds(n),text});
    add(clip);
    wait(gap);
  }
  if(plan)continue;
  const file=dir+"/"+scene[0][0]+".mp3";
  const bytes=encode(Buffer.concat(parts));
  if(!validMP3(bytes))throw Error(file);
  await atomicAudio("public"+file,bytes);
  tracks.push({file,seconds:seconds(n),cues});
}
if(plan)console.log(JSON.stringify([...missing.values()]));
else await atomicAudio("src/lib/grammar/first-review.json",Buffer.from(JSON.stringify(tracks,null,2)+"\n"));
