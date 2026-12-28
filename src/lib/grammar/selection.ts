// New exercises identify occurrences, not spellings. Coordinates include both ends, starting at zero.
export type Bounds=readonly [number,number];
export type WordTask={
  breakBefore?:number;
  scope?:Bounds;
  extend?:Bounds;
  linkFrom?:number;
};

export function wordTask(sentence:string,task?:WordTask,legacyPrefix?:string){
  const words=sentence.trim().replace(/[.?!]$/,"").split(/\s+/);
  const [left,right]=task?.scope??[0,legacyPrefix?legacyPrefix.split(" ").length-1:words.length-1];
  const valid=(i:number)=>Number.isInteger(i)&&i>=0&&i<words.length;
  const inside=(i:number)=>i>=left&&i<=right;
  const kept=task?.extend;
  const retained=(i:number)=>!!kept&&i>=kept[0]&&i<=kept[1];
  if(!valid(left)||!valid(right)||left>right||(task?.breakBefore!==undefined&&(!valid(task.breakBefore)||!task.breakBefore))||
    (kept&&(!valid(kept[0])||!valid(kept[1])||kept[0]>kept[1]||
      ![kept[0]-1,kept[1]+1].some(inside)))||
    (task?.linkFrom!==undefined&&!valid(task.linkFrom)))throw Error("请检查选词范围 "+sentence);

  function key(a:number,b=a){
    const start=Math.min(a,b),end=Math.max(a,b);
    if(!inside(start)||!inside(end)||retained(start)||retained(end))return "";
    if(!task)return words.slice(start,end+1).join(" ");
    return start===end?"@"+start:"@"+start+"-"+end;
  }
  function locate(value:string):Bounds|undefined{
    if(!value)return;
    if(task){
      const pair=/^@(\d+)(?:-(\d+))?$/.exec(value);
      if(!pair)return;
      const a=Number(pair[1]),b=Number(pair[2]??pair[1]);
      if(key(a,b)===value)return [a,b];
      return;
    }
    const size=value.split(" ").length;
    const index=words.findIndex((_,i)=>key(i,i+size-1)===value);
    if(index!==-1)return [index,index+size-1];
  }
  function label(value:string){
    if(!task)return value;
    const bounds=locate(value);
    if(!bounds)return "";
    const [a,b]=bounds;
    const phrase=words.slice(a,b+1).join(" ").replace(/[.,?!;:]$/,"");
    return phrase+"（第 "+(a+1)+(a===b?"":" 至 "+(b+1))+" 个词）";
  }
  return {words,key,locate,label,inside,retained};
}

// Build the same ordered options for scoring and rendering. Only the option index is persisted.
export function positionOptions(sentence:string,kind:"word"|"span",task:WordTask){
  if(task.extend&&kind==="span")throw Error("扩展已有范围时只需点一个词");
  const {words,key}=wordTask(sentence,task);
  return words.flatMap((_,i)=>kind==="word"?[key(i)]:words.slice(i).map((_,j)=>key(i,i+j))).filter(Boolean);
}
