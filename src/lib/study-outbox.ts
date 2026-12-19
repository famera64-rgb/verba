import type { StudyAction, StudyPlan } from "./study";
import { knownWindow, applyAnswer, type answerPatch } from "./study-wire";

type Answer = StudyAction & {op:"answer"; id:number; parent:string; generation:string};
type Reply = {token?:string; plan?:StudyPlan; patch?:NonNullable<ReturnType<typeof answerPatch>>};
type Phase = "ready" | "sending" | "offline" | "conflict" | "storage";
export type Snapshot = {items:Answer[]; phase:Phase};
export const emptySnapshot:Snapshot = {items:[],phase:"ready"};
export type Input = Pick<Answer,"id"|"kind"|"retry"|"attempt">;
export const maxPending = 12;

// Other tabs may have independent submissions at the same version.
export function conflictBranch(items:Answer[]){
  const rejected=new Set<string>();
  return items.filter((item,index)=>{
    if(index && !rejected.has(item.parent))return false;
    rejected.add(item.token);
    return true;
  });
}

export function remaining<T extends {id:number}>(words:T[], items:Answer[], retry:boolean) {
  return words.filter(w=>!items.some(a=>a.id===w.id && !!a.retry===retry));
}

// A separate key per attempt prevents two tabs overwriting an entire queue.
// A server-side compare-and-swap decides which branch may advance the day.
export class StudyOutbox {
  private readonly prefix:string;
  private snapshot=emptySnapshot;
  private listeners=new Set<()=>void>();
  private running=false;
  private active=false;
  private failures=0;
  private timer?:ReturnType<typeof setTimeout>;
  private controller?:AbortController;
  private base?:StudyPlan;
  constructor(
    readonly owner:number,
    private storage: Pick<Storage,"length"|"key"|"getItem"|"setItem"|"removeItem">,
    private post:(action:StudyAction & {known?:number[]},compact:boolean,signal:AbortSignal)=>Promise<Response>,
    private accept:(plan:StudyPlan)=>void,
  ) {
    this.prefix="verba:study:v1:"+owner+":";
  }

  subscribe=(listener:()=>void)=>{
    this.listeners.add(listener);
    return ()=>{this.listeners.delete(listener)};
  };
  read=()=>this.snapshot;
  private publish(phase:Phase,items=this.snapshot.items){
    this.snapshot={phase,items};
    for(const notify of this.listeners)notify();
  }
  private load(){
    const items:Answer[]=[];
    for(let i=0;i<this.storage.length;i++){
      const key=this.storage.key(i);
      if(!key?.startsWith(this.prefix))continue;
      const raw=this.storage.getItem(key);
      if(!raw)continue;
      const a:Answer=JSON.parse(raw);
      if(a.op!=="answer" || key!==this.prefix+a.token || typeof a.parent!=="string" ||
         !Number.isInteger(a.version)||typeof a.day!=="string")throw Error("Invalid saved answer");
      items.push(a);
    }
    return items.sort((a,b)=>a.day.localeCompare(b.day)||a.version-b.version||a.token.localeCompare(b.token));
  }
  start(){
    this.active=true;
    this.retry();
  }
  stop(){
    this.active=false;
    clearTimeout(this.timer);
    this.controller?.abort();
  }
  retry=()=>{
    if(!this.active || this.running)return;
    clearTimeout(this.timer);
    try{
      const items=this.load();
      this.publish(items.length?"sending":"ready",items);
      if(items.length)void this.drain();
    }catch{this.publish("storage")}
  };
  // No storage or quota failure: the caller must wait for an online receipt.
  enqueue(plan:StudyPlan,input:Input,token:string){
    const {items,phase}=this.snapshot;
    if(!this.active || phase==="conflict" || phase==="storage" || !plan.head || !plan.generation ||
        items.length>=maxPending)return false;
    const tail=items.at(-1);
    if(tail && (tail.day!==plan.day || tail.generation!==plan.generation ||
       tail.bookId!==plan.bookId || tail.kind!==input.kind || !!tail.retry!==!!input.retry ||
       items.some(a=>a.id===input.id)))return false;
    if(!tail)this.base=plan;
    const answer:Answer={
      ...input,op:"answer",day:plan.day,bookId:plan.bookId,token,generation:plan.generation,
      parent:tail?.token??plan.head,version:tail?tail.version+1:plan.version,
    };
    try{
      this.storage.setItem(this.prefix+token,JSON.stringify(answer));
    }catch{
      if(!items.length)this.publish("storage");
      return false;
    }
    this.publish(phase==="offline"?"offline":"sending",[...items,answer]);
    if(phase!=="offline")void this.drain();
    return true;
  }
  // Only a user-confirmed conflict resolution can drop unacknowledged entries.
  discardConflict=(expected:Answer[])=>{
    if(this.snapshot.phase!=="conflict"||this.running||this.snapshot.items!==expected)throw Error("进度已变化，请重新核对");
    try{
      for(const item of conflictBranch(expected))this.storage.removeItem(this.prefix+item.token);
      this.base=undefined;
      this.retry();
    }catch{this.publish("storage")}
  };
  private async drain(){
    if(this.running)return;
    this.running=true;
    try{
      while(this.active && this.snapshot.items.length){
        const action=this.snapshot.items[0];
        const base=this.base;
        const compact=base?.head===action.parent && base.version===action.version;
        const controller=this.controller=new AbortController();
        const timeout=setTimeout(()=>controller.abort(),10000);
        try{
          const response=await this.post(compact ? {...action,known:knownWindow(base)} : action,compact,controller.signal);
          const body:Reply=await response.json();
          if(!this.active)return;
          if(response.status===409 || response.status===400){
            if(body.plan)this.accept(body.plan);
            this.publish("conflict");
            return;
          }
          if(!response.ok || body.token!==action.token)throw Error("Missing receipt");
          const next=body.patch && base ? applyAnswer(base,action,body.patch) : body.plan;
          if(!next || next.day!==action.day || next.version<=action.version){
            this.base=undefined;
            throw Error("Need full receipt");
          }
          this.base=next;
          this.accept(next);
          this.storage.removeItem(this.prefix+action.token);
          this.failures=0;
          const items=this.snapshot.items.slice(1);
          this.publish(items.length?"sending":"ready",items);
        }finally{clearTimeout(timeout)}
      }
    }catch{
      if(this.active){
        this.publish("offline");
        this.timer=setTimeout(this.retry,Math.min(30000,1000*2**this.failures++));
      }
    }finally{
      this.running=false;
      if(!this.snapshot.items.length)this.base=undefined;
    }
  }
}
