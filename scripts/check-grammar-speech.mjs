// Offline triage only. A long gap may be intentional, and timing cannot detect a misread word.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {units,script} from "./first-chapter.mjs";
import {chapterNames,guidedChapter} from "./guided-chapters.mjs";
import * as questions from "./questions-takes.mjs";
import * as subject from "./subject-takes.mjs";
import {run,pcm,seconds} from "./grammar-mix.mjs";

const load=name=>JSON.parse(readFileSync("src/lib/grammar/"+name+"-guided.json","utf8"));
let chinese=0,checked=0,flags=0,tracksChecked=0,explanations=0,unsplit=0;
function voiceFrames(clip){
  const active=[];
  // 10 ms windows of 24 kHz mono PCM. Exclude leading and trailing room tone.
  for(let i=0;i+480<=clip.length;i+=480){
    let power=0;
    for(let j=i;j<i+480;j+=2)power+=clip.readInt16LE(j)**2;
    if(power/240>200**2)active.push(i/480);
  }
  return active;
}
function scan(file,at,text,clip){
  const active=voiceFrames(clip);
  assert(active.length,file+" "+at+" missing voice: "+text);
  checked++;
  const span=active.at(-1)-active[0]+1;
  const words=text.trim().split(/\s+/).length;
  const reasons=[];
  if(words>=2&&words<=5&&span>words*56+25)reasons.push("slow");
  for(let i=1;i<active.length;i++){
    const gap=active[i]-active[i-1]-1;
    // A short sound isolated at either end can be a false start or stray
    // syllable. Listen before changing anything, including genuine short words.
    if(gap>=20&&active[i-1]-active[0]<28)reasons.push("lead");
    else if(gap>=20&&active.at(-1)-active[i]<20)reasons.push("tail");
    else if(gap>=(/[.?!]\s+\w/.test(text)?75:37)&&!/[，,;:…]/.test(text))reasons.push("pause");
  }
  if(reasons.length){
    flags++;
    console.log(file,at+"s",text,span/100+"s",[...new Set(reasons)].join(", "));
  }
}

function checkNarration(file,at,text,clip){
  const active=voiceFrames(clip);
  assert(active.length>5,file+" silent narration "+at);
  chinese++;
  const span=(active.at(-1)-active[0]+1)/100;
  const speed=text.replace(/[\p{P}\s]/gu,"").length/span;
  const reasons=[];
  if(span>2.6&&speed<2.85||speed>6.3)reasons.push("pace");
  if(active[0]>52||clip.length/480-active.at(-1)>52)reasons.push("edge");
  // A full sentence break often takes about 0.7 seconds. Flag longer holds
  // and unexpected gaps inside a single clause.
  const boundary=/[。？！]./u.test(text)?101:66;
  if(active.some((n,i)=>i>0&&n-active[i-1]>boundary))reasons.push("pause");
  if(reasons.length){
    flags++;
    console.log(file,at+"s",text.slice(0,28),speed.toFixed(1)+"字/秒",reasons.join(", "));
  }
}

function decode(file){
  assert(/^\/grammar\/(?:[\w-]+\/)*[\w-]+\.mp3$/.test(file),"Expected local grammar MP3: "+file);
  return run(["-protocol_whitelist","file","-f","mp3","-i","public"+file,...pcm]);
}

function timed(track,rows){
  const {file,cues,seconds:duration}=track;
  assert(cues?.length&&Number.isFinite(duration)&&duration>0,file+" timing");
  if(rows)assert.equal(rows.length,cues.length,file);
  const audio=decode(file);
  assert(Math.abs(seconds(audio.length)-duration)<.12,file+" duration");
  for(const [i,cue] of cues.entries()){
    const row=rows?.[i]??cue;
    assert(typeof row.text==="string"&&row.text.trim(),file+" missing text "+i);
    const start=cue.at,next=cues[i+1]?.at??duration,gap=row.gap??0;
    assert(Number.isFinite(start)&&start>=0&&Number.isFinite(gap)&&gap>=0&&next-gap>start,file+" cue "+i);
    const clip=audio.subarray(Math.round(start*24000)*2,Math.round((next-gap)*24000)*2);
    if(row.voice==="Jennifer"||(!row.voice&&!/\p{Script=Han}/u.test(row.text)))scan(file,start,row.text,clip);
    else checkNarration(file,start,row.text,clip);
  }
  tracksChecked++;
}

// Older exercise explanations lack cue sheets. Only estimate cuts when each planned
// inter-speaker pause has a unique match. Never write the estimates back to the track.
function explanation(file,rows){
  const audio=decode(file),active=voiceFrames(audio);
  assert(active.length,file+" missing voice");
  explanations++;
  const gaps=[];
  for(let i=1;i<active.length;i++){
    const length=active[i]-active[i-1]-1;
    if(length>=Math.min(...rows.slice(0,-1).map(r=>r.gap))*100-4)
      gaps.push({length,at:Math.round((active[i]+active[i-1])/2)});
  }
  if(gaps.length!==rows.length-1||gaps.some((gap,i)=>gap.length<rows[i].gap*100-4)){
    unsplit++;
    console.log(file,"uncertain pauses, listen to whole explanation");
    return;
  }
  const bounds=[0,...gaps.map(g=>g.at),Math.ceil(audio.length/480)];
  for(const [i,row] of rows.entries()){
    if(row.voice==="Jennifer")scan(file,bounds[i]/100,row.text,audio.subarray(bounds[i]*480,bounds[i+1]*480));
  }
}

function lesson(base,tracks,groups,solutions){
  assert.equal(tracks.length,groups.length,base);
  tracks.forEach((track,i)=>timed(track,groups[i]));
  solutions.forEach((rows,i)=>explanation("/grammar/"+base+"/explain-"+(i+1)+".mp3",rows));
}

const chapterOnly=process.argv[2]?.match(/^--chapter=(\w+)$/)?.[1];
if(chapterOnly){
  assert(process.argv.length===3&&chapterOnly!=="first","Use a chapter with timed explanations");
  checkChapter(chapterOnly,await guidedChapter(chapterOnly));
}else if(process.argv.length>2){
  const file=process.argv[2].match(/^--manifest=(.+)$/)?.[1];
  assert(file&&process.argv.length===3,"Expected --manifest=path/to/local.json");
  const data=JSON.parse(readFileSync(file,"utf8"));
  const tracks=Array.isArray(data)?data:data.tracks;
  assert(Array.isArray(tracks)&&tracks.length,"Missing timed tracks");
  for(const track of tracks)timed(track);
}else{
  const first=load("first");
  for(const unit of units){
    const {chapters,solutions}=script(unit);
    lesson("first/"+unit,first[unit].tracks,chapters.map(c=>c.rows),solutions);
  }
  for(const [base,{chapters,solutions}] of Object.entries({questions,subject}))
    lesson(base,load(base),chapters,solutions);
  for(const track of JSON.parse(readFileSync("src/lib/grammar/first-review.json","utf8")))timed(track);
  for(const name of chapterNames.filter(name=>name!=="first"))checkChapter(name,await guidedChapter(name));
}

function checkChapter(name,chapter){
  const data=load(name);
  assert.deepEqual(Object.keys(data).sort(),[...chapter.units].sort(),name+" recorded lesson mismatch");
  for(const unit of chapter.units){
    const {chapters,solutions}=chapter.script(unit);
    const {tracks,explanations}=data[unit];
    assert.equal(tracks.length,chapters.length);
    assert.equal(explanations.length,solutions.length);
    tracks.forEach((t,i)=>{
      assert.deepEqual(t.cues.map(c=>c.id),chapters[i].rows.map(r=>r.id),t.file+" narration order");
      timed(t,chapters[i].rows);
    });
    explanations.forEach((t,i)=>timed(t,solutions[i]));
  }
}
console.log(tracksChecked+" timed tracks, "+explanations+" legacy explanations ("+unsplit+" uncertain), "+
  chinese+" Mandarin, "+checked+" English clips scanned, "+flags+" for listening review.");
