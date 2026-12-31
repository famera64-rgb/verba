// Split the displayed transcript at natural sentence boundaries, never the audio.
// Use the closest real pause on the mastered track. A seek then reconstructs the
// same page as normal playback, without separate timers in the classroom.
import {run,pcm} from "./grammar-mix.mjs";
import assert from "node:assert/strict";

export function captionSplits(text){
  if(text.length<=34)return [];
  const sentence=text.match(/[^。？！]+[。？！]?/gu)??[];
  assert(sentence.every(s=>s.length<=42),"Long clause, review narration: "+text);
  const cuts=[];
  let start=0;
  while(sentence.slice(start).join("").length>34){
    let best=null;
    const size=sentence.slice(start).join("").length;
    for(let i=start+1;i<sentence.length;i++){
      const before=sentence.slice(start,i).join("").length;
      if(before>42)break;
      if(size<=42&&Math.min(before,size-before)<9)continue;
      const score=Math.abs(before-Math.min(30,size/2))+(size-before>42&&size<=84?40:0);
      if(!best||score<best.score)best={score,i};
    }
    if(!best)break;
    cuts.push(best.i);
    start=best.i;
  }
  return cuts.map(i=>[i,sentence.slice(0,i).join("").length/text.length]);
}

function quiet(pcm,points){
  const voiced=[];
  for(let i=0;i+480<=pcm.length;i+=480){
    let power=0;
    for(let j=i;j<i+480;j+=2)power+=pcm.readInt16LE(j)**2;
    if(power>240*180**2)voiced.push(i/480);
  }
  const end=voiced.at(-1);
  assert(end>0,"Missing narration");
  const gaps=voiced.flatMap((frame,i)=>{
    const width=frame-voiced[i-1];
    return width>=7?[{before:frame-width,after:frame,width}]:[];
  });
  return points.map(([,fraction],index)=>{
    const target=voiced[0]+(end-voiced[0])*fraction;
    const lower=index?(fraction+points[index-1][1])/2:0;
    const upper=index+1<points.length?(fraction+points[index+1][1])/2:1;
    let best,score=Infinity;
    for(const gap of gaps){
      const mid=(gap.before+gap.after)/2;
      if(mid<lower*end||mid>upper*end||mid<64||mid>end-64||Math.abs(mid-target)>Math.min(100,end*.145))continue;
      const error=Math.abs(mid-target)-Math.min(46,gap.width)*1.35;
      if(error<score){best=gap;score=error;}
    }
    // Leave the preceding phrase visible until just before the voice resumes.
    return Math.round(best?best.after-Math.min(14,best.width*.37):target)/100;
  });
}

export function alignCaptions(recording){
  const beats={},captions={};
  for(const [phase,track] of recording.tracks.entries()){
    let audio;
    for(const [i,cue] of track.cues.entries()){
      const splits=captionSplits(cue.caption);
      if(!splits.length)continue;
      audio??=run(["-i","public"+track.file,...pcm]);
      const at=phase+":"+cue.id;
      const until=track.cues[i+1]?.at??track.seconds;
      const raw=audio.subarray(Math.round(cue.at*24000)*2,Math.round(until*24000)*2);
      const offsets=quiet(raw,splits);
      assert(offsets.every((t,j)=>t>(offsets[j-1]??0)+.55&&t<until-cue.at-.55),at+" short page");
      beats[at]=offsets;
      captions[at]=splits.map(([n],j)=>[j+1,n]);
    }
  }
  return {beats,captions};
}
