import { readFileSync } from "node:fs";
import { join } from "node:path";

function loadOutline(){
  const source=readFileSync(join(process.cwd(),"docs","语法知识目录.csv"),"utf8");
  const seen=new Set<string>();
  return source.trim().split(/\r?\n/).slice(1).map(line=>{
    const fields=line.split(",");
    const [id,unit,name,goal,,,route,priority]=fields;
    // This editorial sheet contains plain cells only. Reject format changes instead of shifting columns.
    if(fields.length!==8||line.includes('"')||!id||seen.has(id)||!/^\d{2} /.test(unit)||!name||!goal||
      (route==="主线"&&!Number(priority)))throw Error("语法目录格式错误 "+id);
    seen.add(id);
    return {id,chapter:Number(unit.slice(0,2)),unit:unit.slice(3),name,goal,priority:Number(priority)};
  });
}

let outline:ReturnType<typeof loadOutline>|undefined;
export const grammarOutline=()=>outline??=loadOutline();
export type Point=ReturnType<typeof grammarOutline>[number];
