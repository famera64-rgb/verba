"use client";

import {motion,useReducedMotion} from "framer-motion";
import {BookOpen,DoorOpen,NotebookPen,Soup,UsersRound} from "lucide-react";
import GrammarRelation from "./GrammarRelation";
import {formTiming} from "./FormBoard";
import board from "./SecondBoard.module.css";
import s from "./Q08Board.module.css";

type Cue={id:string;at:number;lines:string[]};
type Props={cues:Cue[];id:string;elapsed:number;phase:number};
type Mark="noun"|"adjective"|"relation"|"link"|"modifier";
type Frame={mark?:Mark;note?:string;quiet?:boolean};
const rest={quiet:true};

export const timing=formTiming({
  "0:subject":[1.65,5.15],"0:link":[1.56,2.63,4.76],"0:predicative":[5.4],
  "0:blue":[3.72],"0:open":[1.36,3.1],
  "1:request":[4.6],"1:object":[2.32,6.5],"1:extra":[3.64,4.86],"1:name":[4.65],
  "1:compare":[4.65,6.91],"1:difference":[1.86,3.42],"1:deskCheck":[2.35,4.3],
  "2:who":[2.15],"2:back":[2.7,4.46,6.5],"2:secondZh":[2.5,5.26],
  "3:warmObject":[3.17,4.48,7.1],"3:warmSubject":[1.31,2.29,4.28],
  "3:recall":[2.7],"3:finish":[3.48,6.85,9.55]
});

// Show only the current relationship. In a comparison an earlier conclusion may stay as a quiet note.
function annotations(id:string,b:number):Frame[]{
  switch(id){
    case "subject":return [{mark:b?"noun":undefined,note:b===2?"主语 · 这间屋子":undefined},rest];
    case "link":return [{mark:b===0?"noun":b===1?"adjective":b===2?"link":"relation",
      note:b===2?"系动词 · 连接":undefined},rest];
    case "predicative":return [{mark:"relation",note:b?"表语 · 说明主语的状态":undefined},rest];
    case "blue":return [{mark:b?"modifier":"noun",note:b?"哪扇门？":"主语 · 那扇蓝色的门"}];
    case "open":return [{mark:b===0?"adjective":"relation",note:b===2?"表语 · 门开着":undefined}];
    case "request":return [{note:b?"请求对方做事，省略了主语 you":undefined}];
    case "object":return [{mark:b?"noun":undefined,note:b===2?"宾语 · 这间屋子":undefined}];
    case "extra":return [{mark:b===0?"noun":b===1?"adjective":"relation",note:b===2?"说明房间的状态":undefined}];
    case "name":return [{mark:"relation",note:b?"宾语补足语 · 宾补":"说明宾语的状态"}];
    case "compare":return b===0?[]:b===1?[{mark:"noun",note:"主语"},rest]:[{...rest,note:"主语"},{mark:"noun",note:"宾语"}];
    case "difference":return [{mark:b===1?"relation":undefined,note:b?"表语 · 说明主语":"主语",quiet:b===2},
      {mark:b===2?"relation":undefined,note:b===2?"宾补 · 说明宾语":"宾语",quiet:b!==2}];
    case "deskCheck":return [{mark:b===2?"relation":"noun",note:b===0?undefined:b===1?"宾语 · 我的书桌":"宾补 · 书桌保持整洁"}];
    case "who":return [{mark:b?"relation":"adjective"}];
    case "test":case "testZh":return [rest,{note:"核对意思"}];
    case "back":return [{mark:b===0?undefined:b===1?"noun":"relation",note:b===3?"宾补 · 本很开心":b===2?"宾语 · 本":undefined},
      {...rest,note:"核对意思"}];
    case "secondZh":return [{mark:b===2?"relation":"noun",note:b===2?"宾补 · 米娅很开心":b===1?"宾语 · 米娅":undefined}];
    case "warmObject":return [rest,{mark:b===0?undefined:b===1?"noun":"relation",note:b===3?"宾补 · 说明宾语":undefined}];
    case "warmSubject":return [{mark:b===0?undefined:b===1?"noun":"relation",note:b===3?"表语 · 说明主语":undefined},
      {...rest,note:"宾补 · 说明宾语"}];
    case "recall":return b?[{mark:"adjective"},{mark:"adjective"}]:[];
    case "finish":return [{mark:b===1?"relation":undefined,note:b?"表语 · 说明主语":undefined,quiet:b===2},
      {mark:b===2?"relation":undefined,note:b>=2?"宾补 · 说明宾语":undefined,quiet:b===1}];
    default:return [];
  }
}

// Word bounds in the source sentence, including articles and modifiers.
const targets:Record<string,[number,number]>={
  room:[0,1],keep:[2,3],noticeRead:[2,3],compare:[0,1],door:[0,2],desk:[2,3],
  first:[2,2],second:[2,2],test:[0,0],soup:[0,1],pan:[3,4]
};
const icons={start:BookOpen,doorIntro:DoorOpen,notice:DoorOpen,deskIntro:NotebookPen,friends:UsersRound,food:Soup};

function Sentence({source,line,frame}:{source:string;line:string;frame:Frame}){
  const reduced=useReducedMotion();
  const {mark,note,quiet}=frame;
  const [start,end]=targets[source];
  const words=line.slice(0,-1).split(" ");
  const subject=start===0;
  const people=source==="first"||source==="second";
  const linked=mark==="relation";
  return <motion.div className={s.line} data-quiet={quiet} layout={reduced?false:"position"}
    transition={{layout:{duration:.46,ease:[.22,.64,.22,1]}}}>
    <p lang="en">
      {people?<><span key={words[0]} className={s.name}>{words[0]}</span>{" "}{words[1]}{" "}</>:
        !subject&&words.slice(0,start).join(" ")+" "}
      <span className={mark==="noun"?board.emphasis:s.term} data-to={linked}>
        {source==="door"?<>{words[0]} <span className={mark==="modifier"?board.emphasis:undefined}>{words[1]}</span> {words[2]}</>:
          <span key={words[start]} className={people?s.name:undefined}>{words.slice(start,end+1).join(" ")}</span>}
      </span>{" "}
      {subject&&<><span className={mark==="link"?board.emphasis:undefined}>{words[end+1]}</span>{" "}</>}
      <span className={linked||mark==="adjective"?board.emphasis:s.term} data-from={linked}>{words.at(-1)}</span>{line.at(-1)}
      {linked&&<GrammarRelation wrapped/>}
    </p>
    {note&&<small className={board.note} key={note}>{note}</small>}
  </motion.div>;
}

export default function Q08Board({cues,id,elapsed,phase}:Props){
  const {lines}=cues.find(c=>c.id===id)!;
  const Icon=icons[id as keyof typeof icons];
  if(Icon)return <div key={id} className={s.intro}><Icon aria-hidden="true" size={30} strokeWidth={1.5}/><p lang="zh">{lines[0]}</p></div>;
  const frames=annotations(id,timing.beat(phase,id,elapsed));
  return <div className={s.board}>
    {lines.map((line,i)=>{
      const source=cues.find(c=>c.lines.includes(line))!.id;
      // Keep the predicate on screen when the two names trade places.
      return <Sentence key={source==="second"?"first":source} source={source} line={line} frame={frames[i]??{}}/>;
    })}
  </div>;
}
