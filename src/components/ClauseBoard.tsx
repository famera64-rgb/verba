import {motion} from "framer-motion";
import type {Frame} from "@/lib/grammar/relative-guided";
import {phases} from "@/lib/grammar/relative";
import o from "./ClauseOpening.module.css";
import c from "./ClauseClass.module.css";
import s from "./ClauseGuided.module.css";

type Part=string|{value:string;style:"ink"|"line"|"strike"|"dim"};
const ink=(value:string):Part=>({value,style:"ink"});
const line=(value:string):Part=>({value,style:"line"});
const strike=(value:string):Part=>({value,style:"strike"});
const dim=(value:string):Part=>({value,style:"dim"});
type Row=[Part[],string?];
function row(parts:Part[],note?:string):Row{return [parts,note];}
const book="The book",interesting="is interesting.",description="that I bought",alternate="which I bought";
const bookZh="我买的那本书很有意思。",firstZh="这本书很有意思。";
const price="The price of the tickets",bought="that we bought",rose="went up.";
const writer="The writer",lives="lives nearby.",caller="who called me",receiver="who I called";
const nurse="The nurse",thanked="I thanked",morning="this morning",smile="smiled.";
const subject="The measures",detail="that the government introduced last year",result="have significantly reduced pollution.";
const meaning="政府去年推出的那些措施，已经显著减少了污染。";
const original=row([subject,detail,result]);
const both=[row([writer,caller,lives]),row([writer,receiver,lives])];

// Keep words that move together in one span. The stroke and layout motion belong to the phrase.
function rows(frame:Frame):Row[]{
  switch(frame){
    case "cover":return [];
    case "book":return [row([book,interesting])];
    case "bookZh":return [row([book,interesting],firstZh)];
    case "bought":case "boughtZh":return [row([book,interesting],firstZh),row(["I bought","the book."],frame==="boughtZh"?"我买了这本书。":"")];
    case "same":return [row([ink(book),interesting]),row(["I bought",ink("the book.")])];
    case "dropBook":return [row([book,interesting]),row(["I bought",strike("the book.")])];
    case "ready":return [row([book,interesting]),row([ink(description)])];
    case "joined":case "joinedZh":return [row([book,ink(description),interesting],frame==="joinedZh"?bookZh:"")];
    case "apartWords":return [row([line(book),dim(description),line(interesting)],"主语和谓语之间插入了一段描述")];
    case "that":case "which":return [row([book,ink(frame),"I bought",interesting],bookZh)];
    case "readWhich":case "readWhichZh":return [row([book,alternate,interesting],frame==="readWhichZh"?bookZh:"")];
    case "picked":case "finalBook":return [row([book,ink(alternate),interesting],frame==="finalBook"?bookZh:"")];
    case "mainBook":case "splitBook":return [row([book,interesting],frame==="mainBook"?firstZh:""),row([dim(alternate)])];

    case "tickets":case "ticketZh":return [row([price,bought,rose],frame==="ticketZh"?"我们买的那些票涨价了。":"")];
    case "nouns":return [row(["The",line("price"),"of the",line("tickets"),bought,rose])];
    case "ticketNoun":return [row(["The price of the",ink("tickets"),bought,rose]),row(["We bought",ink("the tickets.")])];
    case "ticketClause":return [row(["The price of the",line("tickets"),ink(bought),rose])];
    case "splitPrice":return [row([price,rose]),row([dim(bought)])];
    case "priceOnly":return [row([price,rose])];
    case "priceHead":return [row(["The",ink("price"),"of the tickets",rose],"中心词")];
    case "subjectGroup":return [row([ink(price),rose],"完整主语")];
    case "core":return [row(["The",ink("price"),dim("of the tickets"),line(rose)],"票价上涨了。")];
    case "relationOnly":return [row([price,ink("that"),"we bought",rose],"只拿掉关系词，也可以吗？")];

    case "caller":case "callerZh":return [row([writer,caller,lives],frame==="callerZh"?"给我打电话的那位作家住在附近。":"")];
    case "callerFull":case "writer":return [row([writer,ink(caller),lives]),row([frame==="writer"?ink("The writer"):"The writer","called me."])];
    case "callerSubject":return [row([writer,ink("who"),"called me",lives],"who 作 called 的主语")];
    case "missing":return [row([writer,"___ called me",lives],"待修改 · 从句缺少主语")];
    case "double":return [row([writer,"who",strike("he"),"called me",lives],"待修改 · 从句的主语重复了")];
    case "receiver":case "receiverZh":return [row([writer,receiver,lives],frame==="receiverZh"?"我打过电话的那位作家住在附近。":"")];
    case "receiverI":return [row([writer,"who",ink("I"),"called",lives])];
    case "receiverFull":return [row([writer,ink(receiver),lives]),row(["I called",line("the writer.")])];
    case "receiverObject":return [row([writer,ink("who"),"I called",lives],"who 作 called 的宾语")];
    case "omitted":return [row([writer,ink("I called"),lives],"省去 who，I 仍然是从句的主语")];
    case "both":return both;
    case "mustKeep":case "canDrop":return [row([writer,ink("who"),"called me",lives],"作主语 · 不能直接省略"),
      row([writer,frame==="canDrop"?strike("who"):"who","I called",lives],frame==="canDrop"?"作动词的宾语 · 可以省略":"")];
    case "shelf":case "shelfZh":return [row([book,"which fell off the shelf","is mine."],frame==="shelfZh"?"从架子上掉下来的那本书是我的。":"")];
    case "shelfFull":return [row([ink(book),"fell off the shelf."])];
    case "shelfWho":return [row([book,ink("which"),"fell off the shelf is mine."],"which 作 fell 的主语，不能直接省略")];
    case "it":case "itZh":return [row(["I bought",ink("it.")],frame==="itZh"?"我买了它。":"")];
    case "error":return [row([book,description,"it",interesting],"待修改 · 同一本书说了两次")];
    case "objectThat":return [row([book,ink("that"),"I bought",interesting],"that 代替书，作 bought 的宾语")];
    case "withoutThat":return [row([book,ink("I bought"),interesting],bookZh)];
    case "nurse":case "nurseZh":return [row([nurse,thanked,smile],frame==="nurseZh"?"我道过谢的那位护士笑了。":"")];
    case "nurseMain":return [row([nurse,smile],"那位护士笑了。")];
    case "thank":return [row([nurse,smile]),row([thanked,ink("the nurse.")],"我向那位护士道了谢。")];
    case "addWho":case "nurseWho":return [row([nurse,ink("who"),thanked,smile],frame==="nurseWho"?"我道过谢的那位护士笑了。":"")];
    case "hidden":return [row([nurse,ink(thanked),smile],"省略了作宾语的关系词")];
    case "morning":return [row([thanked,"the nurse",ink("this morning.")],"我今天早上向那位护士道了谢。")];
    case "ordered":return [row([nurse,thanked,morning,smile])];
    case "timeZh":case "smiled":return [row([nurse,thanked,frame==="smiled"?morning:ink(morning),frame==="smiled"?ink(smile):smile],"我今天早上道过谢的那位护士笑了。")];
    case "mix":return [row([nurse,"…",smile],"我今天早上道过谢的那位护士笑了。")];

    case "verb":case "verbZh":return [row(["Ticket prices","have","significantly","increased."],frame==="verbZh"?"票价已经显著上涨。":"")];
    case "perfect":return [row(["Ticket prices",ink("have increased.")],"现在完成时")];
    case "helper":case "mainVerb":return [row(["Ticket prices",frame==="helper"?ink("have"):line("have"),frame==="mainVerb"?ink("increased."):"increased."],frame==="helper"?"have · 助动词":"increased · 实义动词")];
    case "adverb":return [row(["Ticket prices","have",ink("significantly"),"increased."],"significantly · 显著地")];
    case "policy":return [original];
    case "policyZh":return [row([subject,detail,result],meaning)];
    case "reduced":case "has":return [row([subject,dim(detail),frame==="has"?line("have significantly"):"have significantly",ink("reduced"),"pollution."],"reduced · 减少了")];
    case "selected":return [row([subject,ink(detail),result])];
    case "split":case "result":return [row([subject,result],frame==="result"?"这些措施已经显著减少了污染。":""),row([dim(detail)])];
    case "introduced":return [row([subject,result]),row(["The government introduced",ink("the measures"),"last year."],"政府去年推出了这些措施。")];
    case "practice":return [row([subject,ink(detail),result],"找描述 · 读主句 · 放回细节")];
  }
}

export default function ClauseBoard({frame,text,phase}:{frame:Frame;text:string;phase:number}){
  const lines=rows(frame);
  return <>
    <div className={o.board}>{frame==="cover"?<div className={o.cover}>
      <em lang="en">Relative clauses</em><h1><span className={o.mark}>{phases[phase]}</span></h1>
    </div>:<div className={s.sheet} data-long={lines.some(([parts])=>parts.map(p=>typeof p==="string"?p:p.value).join(" ").length>64)}>
      {lines.map(([parts,note],i)=><div key={i}>
        <div className={s.row} lang="en">{parts.map(part=>{
          const {value,style}=typeof part==="string"?{value:part,style:""}:part;
          const id=(frame==="both"||frame==="mustKeep"||frame==="canDrop"||frame==="thank"?i+"-":"")+value;
          return <motion.span key={id} layoutId={id} layout="position" data-line={style==="line"} data-tone={style}
            className={style==="ink"?c.ink:undefined} initial={{opacity:0}} animate={{opacity:style==="dim" ? .45 : 1}}
            transition={{layout:{duration:.66,ease:[.22,.72,.2,1]},opacity:{duration:.26}}}>{value}</motion.span>;
        })}</div>
        {note&&<p key={note}>{note}</p>}
      </div>)}
    </div>}</div>
    <div className={o.subtitle} aria-live="polite">{text&&!lines.some(([,note])=>note===text)&&<p key={text}>{text}</p>}</div>
  </>;
}
