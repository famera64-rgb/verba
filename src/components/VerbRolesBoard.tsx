"use client";

import {motion,useReducedMotion} from "framer-motion";
import {ChefHat,Camera,Utensils} from "lucide-react";
import {wordTask} from "@/lib/grammar/selection";
import {formTiming} from "./FormBoard";
import s from "./VerbRolesBoard.module.css";

type Choice={value:string;choose:(value:string)=>void;locked:boolean};
type Props={
  cues:{id:string;at:number;lines:string[]}[];
  id:string;elapsed:number;selection?:Choice;
};
type Emphasis="link"|"meaning"|"pair"|"helper"|"subject";
type Annotation={focus?:Emphasis;note?:string};
const notes:Record<string,Annotation[]>={
  identity:[{focus:"link",note:"说明身份"}],
  link:[{focus:"link",note:"系动词 · 连接身份"}],
  verb:[{},{focus:"meaning"}],
  meaning:[{},{focus:"meaning",note:"实义动词 · 做饭"}],
  pair:[{},{focus:"helper"}],
  together:[{},{focus:"pair",note:"正在做饭"}],
  help:[{},{focus:"helper",note:"助动词 · 帮助表达正在做"}],
  difference:[{focus:"link",note:"系动词 · 连接身份"},{focus:"helper",note:"助动词 · 帮助表示进行"}],
  whyRun:[{},{focus:"pair",note:"正在跑步"}],
  whyState:[{focus:"link",note:"系动词 · 连接状态"},{note:"正在跑步"}],
  possess:[{focus:"helper",note:"实义动词 · 拥有"}],
  hasPhoto:[{},{focus:"pair",note:"已经拍了照"}],
  person:[{focus:"subject"},{focus:"subject"}],
  herCamera:[{focus:"helper",note:"实义动词 · 拥有"}],
  herPhoto:[{focus:"helper"},{focus:"helper"}],
  same:[{focus:"helper",note:"实义动词 · 拥有"},{focus:"helper",note:"助动词 · 和 taken 一起用"}],
};

export const roleTiming=formTiming({
  "4:cookingRole":[1.4,5.15,6.85],"4:recipeRole":[1.24,3.58],
  "4:soupWhy":[.91,3.15,4.55,5.8],"4:happyWhy":[1.12,3.9,6.18],
  "4:method":[4.76,6.96,8.79,10.9]
});

function kitchenNotes(id:string,elapsed:number):Annotation[]{
  const beat=roleTiming.beat(4,id,elapsed);
  switch(id){
    case "cookingRole":return [{focus:beat===0?undefined:beat===1?"meaning":beat===2?"helper":"pair",
      note:beat===3?"is 帮助表达正在做":undefined}];
    case "recipeRole":return [{},{focus:beat?"helper":undefined,note:beat===2?"实义动词 · 拥有":undefined}];
    case "soupWhy":return [{focus:beat===0?undefined:beat<3?"meaning":beat===3?"helper":"pair",
      note:beat===2?"made · 过去分词":beat>=3?"has 是助动词":undefined}];
    case "happyWhy":return [{},{focus:beat===0?undefined:beat===1?"meaning":"link",
      note:beat===3?"系动词 · 连接状态":undefined}];
    case "method":return ["系动词 · 连接状态","实义动词 · 拥有","助动词 · 帮助表达完成"].map((note,i)=>({
      focus:beat===i+1?(i===0?"link":"helper"):undefined,note:beat>i?note:undefined
    }));
    default:return [];
  }
}

function Contrast({lines,id,selection,elapsed,kitchen}:{
  lines:string[];id:string;selection?:Choice;elapsed:number;kitchen:boolean;
}){
  const annotations=notes[id]??kitchenNotes(id,elapsed);
  const summary=id==="method";
  const shifted=id==="sheOwn"||id==="sheShot";
  const rest=lines[1]??"";
  const rows=lines.length===1?[lines[0],""]:lines;
  return <div className={s.comparison} data-pick={!!selection} data-camera={/camera|photo/.test(lines.join(" "))} data-kitchen={kitchen} data-summary={summary}>
    {rows.map((line,i)=>{
      const [subject,verb,next,...tail]=line.split(" ");
      const {note}=annotations[i]??{};
      let focus=annotations[i]?.focus;
      if(id==="help"&&i===1&&elapsed<2.2)focus="pair";
      if(id==="whyRun"&&i===1&&elapsed>2.7)focus="helper";
      if(id==="hasPhoto"&&i===1)focus=elapsed<3.8?"meaning":elapsed>6?"helper":"pair";
      if(id==="now"&&elapsed>1.7)focus="helper";
      if(id==="whyState"&&i===0&&elapsed<2)focus=undefined;
      const quiet=!!rest&&!selection&&!focus&&annotations.some(row=>row.focus);
      const phrase=<>
        <span className={s.subject} data-focus={focus==="subject"}><span key={subject}>{subject}</span></span>{" "}
        <span className={s.group} data-pair={focus==="pair"}>
          <span className={s.verb} data-link={focus==="link"} data-focus={focus==="helper"||focus==="link"}>
            <span key={verb}>{verb}</span>
          </span>{" "}<span data-focus={focus==="meaning"}>{next}</span>
        </span>{tail.length?" "+tail.join(" "):""}
      </>;
      const selected=!!selection&&selection.value===line;
      return <div key={summary?line:i} className={s.entry} data-quiet={quiet} data-shift={shifted&&i===(id==="sheOwn"?0:1)}
        data-arrive={line&&!selection&&["cook","tired","camera","cooking","running","taken","actionAgain","recipe","soup","pleased"].includes(id)&&i===lines.length-1}>
        {line&&(selection?<button lang="en" className={s.line} aria-pressed={selected}
          data-state={selected?(selection.locked?"correct":"wrong"):undefined} disabled={selection.locked}
          onClick={()=>selection.choose(line)}>{phrase}</button>:<div lang="en" className={s.line}>{phrase}</div>)}
        {note&&<small className={s.note} key={note}>{note}</small>}
      </div>;
    })}
  </div>;
}

function QuestionLine({line,id,selection,elapsed}:{line:string;id:string;selection?:Choice;elapsed:number}){
  const reduced=useReducedMotion();
  const {words,key,label}=wordTask(line,{});
  const double=line.startsWith("Do you do ");
  const chess=line.startsWith("Does ");
  const keep=id==="otherDo"||id==="both";
  const main=chess||double?2:1;
  const which=selection?.value;
  const active=id==="both"?(elapsed<3.9?2:0):id==="whyChess"?(elapsed<4.6?2:0):
    id==="doMeaning"?1:id==="again"?(elapsed<.64?0:elapsed<1.5?2:-1):-1;
  const role=(index:number)=>{
    if(index===main&&(keep||id==="doMeaning"||id==="whyChess"||(selection?.locked&&which===key(main))))
      return chess?"主要动作":double?"做作业":"实义动词 · 做";
    if(index===0&&(id==="both"||id==="whyChess"&&active===0||(selection?.locked&&which===key(0))))return "帮助提问";
  };
  return <div className={s.example}>
    <div className={s.words} lang="en">
      {words.map((word,i)=>{
        const tag=role(i);
        const kept=keep&&i===main;
        const picked=which===key(i);
        const state=picked?(selection?.locked?"correct":"wrong"):undefined;
        const token=word+(i===words.length-1?line.slice(-1):"");
        // Keep the action and the shared ending in place as the speaker changes.
        const anchor=chess?i:i===main?"action":i>main+1?"end-"+(i-main):"prefix-"+i;
        return <motion.span key={anchor} className={s.unit} data-retained={kept} data-active={active===i}
          layout={!selection&&!reduced?"position":false} layoutDependency={line}
          transition={{layout:{duration:.46,ease:[.22,.68,.26,1]}}}
          data-arrive={id==="double"&&i!==main&&i<=main+1}
          data-pair={id==="play"&&i>=2}>
          {selection?<button type="button" aria-label={label(key(i))} aria-pressed={picked||kept} data-state={state}
            disabled={selection.locked||kept} onClick={()=>selection.choose(key(i))}>{token}</button>:<span>{token}</span>}
          {tag&&<small className={s.role} lang="zh">{tag}</small>}
        </motion.span>;
      })}
    </div>
  </div>;
}

export default function VerbRolesBoard({cues,id,elapsed,selection}:Props){
  const {lines}=cues.find(c=>c.id===id)!;
  if(/[一-龥]/.test(lines[0])){
    const Icon=id==="photos"?Camera:id==="dinner"?Utensils:ChefHat;
    return <div className={s.intro} key={id}>
      {id!=="transfer"&&<Icon size={30} strokeWidth={1.45} aria-hidden="true"/>}
      {lines.map(line=><p key={line} lang="zh">{line}</p>)}
    </div>;
  }
  return cues[0].id==="dinner"?
    <QuestionLine line={lines[0]} id={id} selection={selection} elapsed={elapsed}/>:
    <Contrast kitchen={cues[0].id==="back"} lines={lines} id={id} selection={selection} elapsed={elapsed}/>;
}
