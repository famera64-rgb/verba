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
