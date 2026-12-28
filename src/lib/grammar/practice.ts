export type PairStep={choices:string[];correct:string;hint:string;label:string;nextLabel:string};

// Match complete tokens, so selecting "he" never partially matches "the".
export function rangeCorrection(scene:{answer:string;hint:string;shortHint?:string;longHint?:string},picked:string){
  const chosen=" "+picked+" ", expected=" "+scene.answer+" ";
  if(chosen.includes(expected))return scene.longHint??"需要的词都圈到了。再看看哪里多圈了，试着缩小范围。";
  if(expected.startsWith(chosen))return scene.shortHint??"开头找对了。再往后读，意思说完整了吗？";
  if(expected.endsWith(chosen))return "结尾找对了。往前看看，还有哪个词也属于这一组？";
  if(expected.includes(chosen))return "找对了一部分。看看前后还需要哪些词。";
  return scene.hint;
}

export type Answer = {first:number|null;selected:number|null;hint:boolean};
export const blankAnswer=():Answer=>({first:null,selected:null,hint:false});

// The same two-attempt rule applies to a saved answer and a private rehearsal.
export function respond(state:Answer,selected:number|null,answer:number):Answer{
  const finish=selected!==null&&(selected===answer||state.first!==null);
  return {
    first:state.first??selected,
    selected:finish?selected:null,
    hint:state.hint||selected!==answer,
  };
}

export function nextOpen(finished:boolean[],index:number){
  for(let i=1;i<=finished.length;i++){
    const n=(index+i)%finished.length;
    if(!finished[n])return n;
  }
  return finished.length;
}
