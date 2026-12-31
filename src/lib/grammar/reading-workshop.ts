// A classroom pause, never a scored task. Coordinates identify word occurrences;
// translation correspondences must each be unambiguous in both languages.
export type ReadingPoint={label:string;source:string;target:string;why:string};
type Pause={sentence:string;prompt:string;hint:string;gloss?:string;listen?:boolean};
type BreakPoint={label:string;after:string};
export type Comparison=Pause & {
  kind:"retell";translation:string;points:ReadingPoint[];action?:string;alternative?:string;
  // Two readings of the same source. Keep every focus point when switching.
  divisions?:[BreakPoint,BreakPoint & {translation:string;targets:string[]}];
};
export type Part={label:string;start:number;end:number;hint:string;why:string;near?:Record<string,string>};
export type Dissection=Pause & {kind:"structure";parts:[Part,Part]};
export type ReadingStep=Comparison|Dissection;

export function isReadingStep(scene:{kind?:string}):scene is ReadingStep{
  return scene.kind==="retell"||scene.kind==="structure";
}

export function checkReadingStep(scene:ReadingStep){
  const fail=()=>{throw Error("请检查阅读任务与原文是否对应 "+scene.prompt)};
  if(!scene.hint||!scene.prompt||!scene.sentence||scene.prompt.length>42)fail();
  if(scene.kind==="retell"){
    if(!scene.translation||!scene.points.length)fail();
    const other=scene.divisions?.[1];
    if(scene.divisions){
      if(!other?.translation||other.targets?.length!==scene.points.length||
        scene.divisions[0].after===other.after||scene.divisions[0].label===other.label)fail();
      for(const {label,after} of scene.divisions){
        if(!label||!after||scene.sentence.split(after+" ").length!==2)fail();
      }
    }
    for(const [i,{label,source,target,why}] of scene.points.entries()){
      if(other&&(!other.targets[i]||other.translation.split(other.targets[i]).length!==2))fail();
      if(!label||!source||!target||!why||scene.sentence.split(source).length!==2||
        scene.translation.split(target).length!==2)fail();
    }
  }else{
    const words=scene.sentence.trim().split(/\s+/);
    if(scene.parts.length!==2)fail();
    for(const {label,start,end,hint,why} of scene.parts){
      if(!label||!hint||!why||!Number.isInteger(start)||!Number.isInteger(end)||
        start<0||end<start||end>=words.length||[words[start],words[end]].some(w=>/^\p{P}+$/u.test(w)))fail();
    }
    const [a,b]=scene.parts;
    if(a.start<=b.end&&b.start<=a.end)fail();
  }
}
