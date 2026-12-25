import {AnimatePresence,motion} from "framer-motion";
import type {ReactNode} from "react";
import type {RoleFrame} from "@/lib/grammar/relative-guided";
import o from "./ClauseOpening.module.css";
import s from "./RoleBoard.module.css";

// Keep a word in its slot when the clause would be incomplete. Only legal
// omissions close the space. Restoring a word reverses the same transition.
function Word({children,mark=false,cut=false,hidden=false,gap=false}:{
  children:ReactNode;mark?:boolean;cut?:boolean;hidden?:boolean;gap?:boolean
}){
  return <span className={s.word} data-hidden={hidden} data-gap={gap} aria-hidden={hidden}>
    <span data-ink={mark} data-cut={cut} aria-hidden={gap}>{children}</span>
    {gap&&<small lang="zh" className={s.missing}>缺主语</small>}
  </span>;
}

type Scene={group:string;line:ReactNode;note?:string;below?:ReactNode;compare?:boolean};
function scene(f:RoleFrame):Scene{
  const is=(...values:RoleFrame[])=>values.includes(f);
  switch(f){
    case "checkRepeat":return {group:f,line:<span lang="zh" className={s.question}>句子里多了什么？</span>,note:"检查同一个宾语有没有说两次"};
    case "checkMissing":return {group:f,line:<span lang="zh" className={s.question}>没看到关系词，怎么读？</span>,note:"试着还原谁对谁做了什么"};
    case "ticketRecall":case "ticketThat":case "ticketStrike":case "ticketShort":case "ticketMeaning":case "ticketAsk":
      return {group:"ticket",line:<>The price of the tickets<Word mark={f==="ticketThat"} cut={f==="ticketStrike"}
        hidden={is("ticketShort","ticketMeaning","ticketAsk")}>that</Word> we bought went up.</>,
        note:f==="ticketMeaning"?"我们买的那些票涨价了。":undefined};
    case "caller":case "callerZh":case "callerFocus":case "callerFull":case "writer":case "callerSubject":
    case "missing":case "double":case "extra":case "stageI":case "swap":case "receiver":case "receiverZh":case "receiverI":
    case "receiverFull":case "receiverAnswer":case "receiverObject":case "removeWho":case "omitted":{
      const receiving=is("swap","receiver","receiverZh","receiverI","receiverFull","receiverAnswer","receiverObject","removeWho","omitted");
      const note:Partial<Record<RoleFrame,string>>={
        callerZh:"给我打电话的那位作家住在附近。",callerSubject:"who 作 called 的主语",
        missing:"示范 · 这里不能直接省略 who",double:"示范 · 从句多了一个主语",extra:"主语重复",
        receiverZh:"我打过电话的那位作家住在附近。",receiverObject:"who 作 called 的宾语",
        omitted:"省去 who，I 仍然是从句的主语"
      };
      return {group:"writer",line:<><span className={s.writer}>The writer</span><span data-ink={f==="callerFocus"}>
        <Word mark={is("callerSubject","receiverObject")} cut={f==="removeWho"} hidden={f==="omitted"} gap={f==="missing"}>who</Word>
        <Word hidden={!is("double","extra")} cut={f==="extra"}>he</Word>
        <span className={s.caller} data-stage={f==="stageI"} data-inserted={receiving} aria-hidden={!receiving}>
          <span><span data-ink={is("stageI","swap","receiverI")}>I</span></span>
        </span>{" "}called<Word cut={is("stageI","swap")} hidden={receiving}>me</Word>
      </span> lives nearby.</>,note:note[f],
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
    case "it":case "itZh":case "error":case "objectThat":case "removeThat":case "withoutThat":{
      const short=is("it","itZh");
      return {group:"book",line:<>
        <span className={s.bookLead} aria-hidden={short}>The book<Word mark={f==="objectThat"} cut={f==="removeThat"} hidden={f==="withoutThat"}>that</Word>{" "}</span>
        <motion.span layout="position" className={s.bought}>I bought<Word mark={short} hidden={!short&&f!=="error"}>it</Word>{short&&"."}</motion.span>
        <span className={s.bookTail} aria-hidden={short}> is interesting.</span>
      </>,note:f==="error"?"待修改 · 同一本书说了两次":f==="withoutThat"?"我买的那本书很有意思。":undefined};
    }
    case "nurse":case "nurseZh":case "nurseFocus":case "nurseMain":case "thank":case "addWho":case "nurseWho":
    case "nurseI":case "nurseObject":case "nurseStrike":case "hidden":case "morning":case "restoreNurse":case "timeFocus":
    case "ordered":case "timeZh":case "smiled":case "smilingNurse":case "nurseDetail":case "verbQuestion":{
      const main=is("nurseMain","thank","morning");
      const time=is("restoreNurse","timeFocus","ordered","timeZh","smiled","smilingNurse","nurseDetail","verbQuestion");
      const who=is("addWho","nurseWho","nurseI","nurseObject","nurseStrike");
      return {group:"nurse",line:<>The <span data-ink={is("nurseMain","smilingNurse")}>nurse</span><Word mark={is("addWho","nurseObject")} cut={f==="nurseStrike"} hidden={!who}>who</Word>
        <span data-ink={f==="nurseDetail"}><span data-muted={main}><Word mark={f==="hidden"}><span data-ink={f==="nurseI"}>I</span> thanked</Word></span>
        <Word hidden={!time} mark={is("timeFocus","timeZh")}>this morning</Word></span>{" "}
        <span data-ink={is("nurseFocus","smiled")}>smiled</span>.</>,
        note:is("nurseZh","nurseWho")?"我道过谢的那位护士笑了。":f==="nurseMain"?"那位护士笑了。":
          f==="hidden"?"省略了作宾语的关系词":f==="timeFocus"?"这里的 this morning 说明什么时候道谢":f==="timeZh"?"我今天早上道过谢的那位护士笑了。":undefined,
        below:f==="thank"?<>I thanked <span data-ink>the nurse</span>.</>:
          f==="morning"?<>I thanked the nurse <span data-ink>this morning</span>.</>:undefined};
    }
  }
}

export default function RoleBoard({frame,text}:{frame:RoleFrame;text:string}){
  const {line,note,below,group,compare}=scene(frame);
  return <>
    <div className={o.board}>
      <div key={group} className={s.sheet} data-group={group} lang="en">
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
