import {type ReactNode} from "react";
import GrammarRelation from "./GrammarRelation";
import {Line,Part,type Tone} from "./StructureBoard";
import s from "./PredicateBoard.module.css";
import style from "./LinkingBoard.module.css";
import pair from "./ObjectPair.module.css";

type Role={words:string;tone:Tone;note?:string};
// Two objects are read separately. A complement instead refers back to the object.
// Keep the endpoints together so the curve can never cross a third group.
export function ObjectPair({lead,object,end,link,hidden=false}:{
  lead:ReactNode;object:Role;end:Role;link?:boolean;hidden?:boolean;
}){
  const target=<Part tone={object.tone} note={object.note}>{object.words}</Part>;
  const final=<Part tone={end.tone} note={end.note}>{end.words}</Part>;
  return <Line hidden={hidden}>
    <span className={s.phrase}>{lead}</span>{" "}
    {link!==undefined?<span className={[s.phrase,style.caption,pair.group].join(" ")} data-link={link}>
      <GrammarRelation/>
      <span data-to>{target}</span>{" "}<span data-from>{final}</span>.
    </span>:<><span className={[s.phrase,pair.first].join(" ")}>{target}</span>{" "}<span className={[s.phrase,pair.last].join(" ")}>{final}.</span></>}
  </Line>;
}
