// Coordinates on a relative 0–100 line. An interval is illustrative, not a date scale.
export type Interval={start:number;end:number;label:string;soft?:boolean;future?:boolean};
export type TimeSketch={kind:"time";anchor:number;label:string;now?:number;events:Interval[]};
export type Sketch=TimeSketch|{kind:"set";count:number;chosen:number[];label:string}|
  {kind:"pair"|"link"|"steps"|"scale"|"role"|"split"|"move"|"restore"|"cut"|"say"|"slot"|"mirror"|"swap"|"form"|"graft"|"focus"|"join"|"route"|"room";items:string[]};
// A spoken comparison can move the emphasis without removing either line.
// Zero-based line indices follow caption beats, or verified offsets within one cue.
type FollowLines={kind:"follow";rows:number[];at?:number[]};
// Full-line transformations retain the source text as the non-animated fallback.
export type ExpressionArt={kind:"fork"|"front"|"unpack"|"aside"|"text"|"lift";items:string[]};
export type Illustrations=Partial<Record<string,Sketch|FollowLines|ExpressionArt>>;

export type PassageLayout={depth:number;notes:boolean[];previous?:number[]};
export const unmarkedLine=(line:string)=>line.split("::")[0].replace(/[*~]/g,"");

// A reading may switch from narration to line-by-line emphasis and back.
// Size it once for the deepest indent and all later notes. No playback state
// is needed to reconstruct an intermediate frame after a seek.
export function passageLayouts(cues:{id:string;lines:string[]}[],art:Illustrations){
  const result=new Map<string,PassageLayout>();
  const signature=(lines:string[])=>lines.map(unmarkedLine).join("\n");
  for(let i=0;i<cues.length;){
    const {lines}=cues[i],key=signature(lines);
    const group:typeof cues=[];
    while(i<cues.length&&signature(cues[i].lines)===key)group.push(cues[i++]);
    if(!group.some(c=>art[c.id]?.kind==="text"))continue;
    const notes=lines.map((_,n)=>group.some(c=>c.lines[n].includes("::")));
    const levels=group.map(c=>{
      const frame=art[c.id];
      const indent=frame?.kind==="text"?frame.items[2]:undefined;
      return indent?indent.split(",").map(Number):lines.map(()=>0);
    });
    const depth=Math.max(0,...levels.flat());
    group.forEach((c,n)=>{
      const mode=art[c.id]?.kind;
      if(!mode||mode==="text"||mode==="follow")result.set(c.id,{notes,depth,previous:levels[n-1]});
    });
  }
  return result;
}
