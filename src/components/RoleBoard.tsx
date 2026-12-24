import {AnimatePresence,motion} from "framer-motion";
import type {ReactNode} from "react";
import type {RoleFrame} from "@/lib/grammar/relative-guided";
import o from "./ClauseOpening.module.css";
import s from "./RoleBoard.module.css";

// Keep a word in its slot when the clause would be incomplete. Only legal
// omissions close the space. Restoring a word reverses the same transition.
function Word({children,mark=false,cut=false,hidden=false,gap=false}:{
  children:string;mark?:boolean;cut?:boolean;hidden?:boolean;gap?:boolean
}){
  return <span className={s.word} data-hidden={hidden} data-gap={gap} aria-hidden={hidden||gap}>
    <span data-ink={mark} data-cut={cut}>{children}</span>
  </span>;
}

type Scene={group:string;line:ReactNode;note?:string;below?:ReactNode;compare?:boolean};
function scene(f:RoleFrame):Scene{
  const is=(...values:RoleFrame[])=>values.includes(f);
  switch(f){
    case "ticketRecall":case "ticketThat":case "ticketStrike":case "ticketShort":case "ticketMeaning":case "ticketAsk":
      return {group:"ticket",line:<>The price of the tickets<Word mark={f==="ticketThat"} cut={f==="ticketStrike"}
        hidden={is("ticketShort","ticketMeaning","ticketAsk")}>that</Word> we bought went up.</>,
        note:f==="ticketMeaning"?"我们买的那些票涨价了。":undefined};
    case "caller":case "callerZh":case "callerFocus":case "callerFull":case "writer":case "callerSubject":
    case "missing":case "double":case "extra":case "swap":case "receiver":case "receiverZh":case "receiverI":
    case "receiverFull":case "receiverAnswer":case "receiverObject":case "removeWho":case "omitted":{
      const receiving=is("swap","receiver","receiverZh","receiverI","receiverFull","receiverAnswer","receiverObject","removeWho","omitted");
      const note:Partial<Record<RoleFrame,string>>={
        callerZh:"给我打电话的那位作家住在附近。",callerSubject:"who 作 called 的主语",
        missing:"待修改 · 从句缺少主语",double:"待修改 · 从句多了一个主语",extra:"主语重复",
        receiverZh:"我打过电话的那位作家住在附近。",receiverObject:"who 作 called 的宾语",
        omitted:"省去 who，I 仍然是从句的主语"
      };
      return {group:"writer",line:<>The writer<span data-ink={f==="callerFocus"}>
        <Word mark={is("callerSubject","receiverObject")} cut={f==="removeWho"} hidden={f==="omitted"} gap={f==="missing"}>who</Word>
        <Word hidden={!is("double","extra")} cut={f==="extra"}>he</Word>{" "}
        <span className={s.swap}><span data-away={receiving} aria-hidden={receiving}>called me</span>
          <span data-away={!receiving} aria-hidden={!receiving}><span data-ink={f==="receiverI"}>I</span> called</span>
        </span></span> lives nearby.</>,note:note[f],
        below:is("callerFull","writer")?<><span data-ink={f==="writer"}>The writer</span> called me.</>:
          is("receiverFull","receiverAnswer")?<>I called <span data-ink={f==="receiverAnswer"}>the writer</span>.</>:undefined};
    }
    case "both":case "mustKeep":case "canDrop":case "summary":
      return {group:"comparison",compare:true,line:<>
        <div data-muted={f==="canDrop"}>The writer <span data-ink={f==="mustKeep"}>who</span> called me lives nearby.
          <p lang="zh" data-away={f==="both"}>作主语 · 不能直接省略</p></div>
        <div data-muted={f==="mustKeep"}>The writer <span data-ink={f==="canDrop"}>who</span> I called lives nearby.
          <p lang="zh" data-away={is("both","mustKeep")}>作动词的宾语 · 可以省略</p></div>
      </>};
    case "shelf":case "shelfZh":case "shelfFull":case "shelfWho":
      return {group:"shelf",line:<>The book <span data-ink={f==="shelfWho"}>which</span> fell off the shelf is mine.</>,
        note:f==="shelfZh"?"从架子上掉下来的那本书是我的。":f==="shelfWho"?"which 作 fell 的主语，不能直接省略":undefined,
        below:f==="shelfFull"?<><span data-ink>The book</span> fell off the shelf.</>:undefined};
    case "it":case "itZh":
      return {group:"it",line:<>I bought <span data-ink>it</span>.</>,note:f==="itZh"?"我买了它。":undefined};
    case "error":case "objectThat":case "removeThat":case "withoutThat":
      return {group:"book",line:<>The book<Word mark={f==="objectThat"} cut={f==="removeThat"} hidden={f==="withoutThat"}>that</Word> I bought{f==="error"?" it":""} is interesting.</>,
        note:f==="error"?"待修改 · 同一本书说了两次":f==="withoutThat"?"我买的那本书很有意思。":undefined};
    case "nurse":case "nurseZh":case "nurseFocus":case "nurseMain":case "thank":case "addWho":case "nurseWho":
    case "nurseObject":case "nurseStrike":case "hidden":case "morning":case "restoreNurse":case "timeFocus":
    case "ordered":case "timeZh":case "smiled":case "nurseDetail":case "verbQuestion":{
      const main=is("nurseMain","thank","morning");
      const time=is("restoreNurse","timeFocus","ordered","timeZh","smiled","nurseDetail","verbQuestion");
      const who=is("addWho","nurseWho","nurseObject","nurseStrike");
      return {group:"nurse",line:<>The nurse<Word mark={is("addWho","nurseObject")} cut={f==="nurseStrike"} hidden={!who}>who</Word>
        <span data-ink={f==="nurseDetail"}><Word hidden={main} mark={is("nurseFocus","hidden")}>I thanked</Word>
        <Word hidden={!time} mark={is("timeFocus","timeZh")}>this morning</Word></span>{" "}
        <span data-ink={f==="smiled"}>smiled</span>.</>,
        note:is("nurseZh","nurseWho")?"我道过谢的那位护士笑了。":f==="nurseMain"?"那位护士笑了。":
          f==="hidden"?"省略了作宾语的关系词":f==="timeZh"?"我今天早上道过谢的那位护士笑了。":undefined,
        below:f==="thank"?<>I thanked <span data-ink>the nurse</span>.</>:
          f==="morning"?<>I thanked the nurse <span data-ink>this morning</span>.</>:undefined};
    }
  }
}

export default function RoleBoard({frame,text}:{frame:RoleFrame;text:string}){
  const {line,note,below,group,compare}=scene(frame);
  return <>
    <div className={o.board}>
      <div key={group} className={s.sheet} lang="en">
        <div className={compare?s.compare:s.line} data-muted={!!below}>{line}</div>
        {note&&<p key={note} lang="zh">{note}</p>}
        <AnimatePresence>
          {below&&<motion.div key="restore" className={s.lower} exit={{opacity:0}} transition={{duration:.25}}>{below}</motion.div>}
        </AnimatePresence>
      </div>
    </div>
    <div className={o.subtitle} aria-live="polite">{text&&text!==note&&<p key={text}>{text}</p>}</div>
  </>;
}
