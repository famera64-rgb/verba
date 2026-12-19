import type {TurnRequest} from "./turn-receipt";

export type DraftTurn={
  key:string; body:TurnRequest & {turnId:string;content:string}; audio:Blob|null; created:number;
};
const lifetime=24*3600_000;
const store="drafts";
let opening:Promise<IDBDatabase>|undefined;
function open(){
  return opening??=new Promise<IDBDatabase>((resolve,reject)=>{
    const request=indexedDB.open("verba-speaking",1);
    request.onupgradeneeded=()=>request.result.createObjectStore(store,{keyPath:"key"});
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>resolve(request.result);
  });
}

// One outstanding submission per account and conversation. Commit before sending.
// A delayed ACK from another tab must never remove a newer recording.
export async function turnDraft(key:string,action:"read"|"add"|"remove",value?:DraftTurn){
  const db=await open();
  return new Promise<DraftTurn|undefined>((resolve,reject)=>{
    const tx=db.transaction(store,"readwrite");
    const table=tx.objectStore(store);
    let result:DraftTurn|undefined;
    const req=table.get(key);
    req.onsuccess=()=>{
      const current=req.result as DraftTurn|undefined;
      if(current && current.created<Date.now()-lifetime)table.delete(key);
      else result=current;
      if(action==="add" && value && !result){
        if((value.audio?.size??0)>2*1024*1024){tx.abort();return}
        table.add(value);
        result=value;
      }
      if(action==="remove" && result && result.body.turnId===value?.body.turnId){
        table.delete(key);
        result=undefined;
      }
    };
    tx.oncomplete=()=>resolve(result);
    tx.onabort=()=>reject(tx.error??Error("Draft unavailable"));
  });
}

export async function pruneDrafts(){
  const db=await open();
  const cursor=db.transaction(store,"readwrite").objectStore(store).openCursor();
  cursor.onsuccess=()=>{
    const c=cursor.result;
    if(!c)return;
    if(c.value.created<Date.now()-lifetime)c.delete();
    c.continue();
  };
}
