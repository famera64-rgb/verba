import {motion} from "framer-motion";
import RoleBoard from "./RoleBoard";
import TicketBoard from "./TicketBoard";
import {type Frame,type TicketFrame,type RoleFrame,priceCues,roleCues} from "@/lib/grammar/relative-guided";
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
const subject="The measures",detail="that the government introduced last year",result="have significantly reduced pollution.";
const meaning="政府去年推出的那些措施，已经显著减少了污染。";
const original=row([subject,detail,result]);


// Keep words that move together in one span. The stroke and layout motion belong to the phrase.
function isTicketFrame(frame:Frame):frame is TicketFrame{
  return frame!=="cover"&&priceCues.some(c=>c.frame===frame);
}
function isRoleFrame(frame:Frame):frame is RoleFrame{
  return frame!=="cover"&&roleCues.some(c=>c.frame===frame);
}
function rows(frame:Exclude<Frame,TicketFrame|RoleFrame>):Row[]{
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
    case "readWhich":return [row([book,"which","I bought",interesting])];
    case "picked":case "finalBook":return [row([book,ink(alternate),interesting],frame==="finalBook"?bookZh:"")];
    case "mainBook":case "splitBook":return [row([book,interesting],frame==="mainBook"?firstZh:""),row([dim(alternate)])];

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
  if(isRoleFrame(frame))return <RoleBoard frame={frame} text={text}/>;
  if(isTicketFrame(frame))return <>
    <div className={o.board}><TicketBoard frame={frame}/></div>
    <div className={o.subtitle} aria-live="polite">{frame!=="ticketZh"&&text&&<p key={text}>{text}</p>}</div>
  </>;
  const lines=rows(frame);
  return <>
    <div className={o.board}>{frame==="cover"?<div className={o.cover}>
      <em lang="en">Relative clauses</em><h1><span className={o.mark}>{phases[phase]}</span></h1>
    </div>:<div className={s.sheet} data-long={lines.some(([parts])=>parts.map(p=>typeof p==="string"?p:p.value).join(" ").length>64)}>
      {lines.map(([parts,note],i)=><div key={i}>
        <div className={s.row} lang="en">{parts.map(part=>{
          const {value,style}=typeof part==="string"?{value:part,style:""}:part;
          const id=value;
          return <motion.span key={id} layoutId={id} layout="position" data-line={style==="line"} data-tone={style}
            className={style==="ink"?c.ink:undefined} initial={{opacity:0}} animate={{opacity:style==="dim" ? .45 : 1}}
            transition={{layout:{duration:.66,ease:[.22,.72,.2,1]},opacity:{duration:.26}}}>{value}</motion.span>;
        })}</div>
        {note&&<p key={note} className={phase===1&&lines.length===1?s.translation:undefined}>{note}</p>}
      </div>)}
    </div>}</div>
    <div className={o.subtitle} aria-live="polite">{text&&!lines.some(([,note])=>note===text)&&<p key={text}>{text}</p>}</div>
  </>;
}
