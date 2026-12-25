import {motion} from "framer-motion";
import RoleBoard from "./RoleBoard";
import TicketBoard from "./TicketBoard";
import PolicyBoard from "./PolicyBoard";
import {type Frame,type TicketFrame,type RoleFrame,type PolicyFrame,priceCues,roleCues,policyCues} from "@/lib/grammar/relative-guided";
import {phases} from "@/lib/grammar/relative";
import o from "./ClauseOpening.module.css";
import c from "./ClauseClass.module.css";
import s from "./ClauseGuided.module.css";

type Part=string|{value:string;style:"ink"|"insert"|"strike"|"dim"};
const ink=(value:string):Part=>({value,style:"ink"});
const strike=(value:string):Part=>({value,style:"strike"});
const dim=(value:string):Part=>({value,style:"dim"});
type Row=[Part[],string?];
function row(parts:Part[],note?:string):Row{return [parts,note];}
const book="The book",interesting="is interesting.",description="that I bought",alternate="which I bought";
const bookZh="我买的那本书很有意思。",firstZh="这本书很有意思。";

// Keep words that move together in one span. The stroke and layout motion belong to the phrase.
function isTicketFrame(frame:Frame):frame is TicketFrame{
  return frame!=="cover"&&priceCues.some(c=>c.frame===frame);
}
function isRoleFrame(frame:Frame):frame is RoleFrame{
  return frame!=="cover"&&roleCues.some(c=>c.frame===frame);
}
function isPolicyFrame(frame:Frame):frame is PolicyFrame{
  return policyCues.some(c=>c.frame===frame);
}
function rows(frame:Exclude<Frame,TicketFrame|RoleFrame|PolicyFrame>):Row[]{
  switch(frame){
    case "cover":return [];
    case "book":return [row([book,interesting])];
    case "bookZh":return [row([book,interesting],firstZh)];
    case "bought":case "boughtZh":return [row([book,interesting],firstZh),row(["I bought","the book."],frame==="boughtZh"?"我买了这本书。":"")];
    case "same":return [row([ink(book),interesting]),row(["I bought",ink("the book.")])];
    case "dropBook":return [row([book,interesting]),row(["I bought",strike("the book.")])];
    case "ready":return [row([book,interesting]),row([{value:"that",style:"insert"},"I bought"])];
    case "joined":case "readThat":case "joinedZh":case "fullSubject":case "headWord":case "that":case "which":case "readWhich":{
      const notes={joined:"",readThat:"",joinedZh:bookZh,fullSubject:"完整主语",headWord:"主语的中心词是 book",that:bookZh,which:bookZh,readWhich:""};
      return [row([book+" "+(frame==="which"||frame==="readWhich"?alternate:description),interesting],notes[frame])];
    }
    case "picked":case "finalBook":return [row([book,ink(alternate),interesting],frame==="finalBook"?bookZh:"")];
    case "mainBook":case "splitBook":return [row([book,interesting],frame==="mainBook"?firstZh:""),row([dim(alternate)])];

    case "verb":case "verbZh":return [row(["Ticket prices","have","significantly","increased."],frame==="verbZh"?"票价已经显著上涨。":"")];
    case "perfect":return [row(["Ticket prices",ink("have"),dim("significantly"),ink("increased.")],"现在完成时")];
    case "helper":case "mainVerb":return [row(["Ticket prices",frame==="helper"?ink("have"):"have",dim("significantly"),frame==="mainVerb"?ink("increased."):"increased."],frame==="helper"?"have · 助动词":"increased · 实义动词")];
    case "adverb":return [row(["Ticket prices","have",ink("significantly"),"increased."],"significantly · 显著地")];
  }
}

export default function ClauseBoard({frame,text,phase}:{frame:Frame;text:string;phase:number}){
  if(isRoleFrame(frame))return <RoleBoard frame={frame} text={text}/>;
  if(isPolicyFrame(frame))return <PolicyBoard frame={frame} text={text}/>;
  if(isTicketFrame(frame))return <>
    <div className={o.board}><TicketBoard frame={frame}/></div>
    <div className={o.subtitle} aria-live="polite">{frame!=="ticketZh"&&text&&<p key={text}>{text}</p>}</div>
  </>;
  const lines=rows(frame);
  return <>
    <div className={o.board}>{frame==="cover"?<div className={o.cover}>
      <em lang="en">Relative clauses</em><h1><span className={o.mark}>{phases[phase]}</span></h1>
      {phase===3&&<p className={o.goal}>能不能省？先看它在从句里做什么。</p>}
    </div>:<div className={s.sheet}>
      {lines.map(([parts,note],i)=><div className={s.line} key={i}>
        <div className={s.row} lang="en">{parts.map(part=>{
          const {value,style}=typeof part==="string"?{value:part,style:""}:part;
          const id=value;
          if(style==="insert")return <span key={id} className={s.addWord}>{value}</span>;
          if(value===book+" "+description||value===book+" "+alternate){
            const focus=frame==="fullSubject"?"whole":frame==="headWord"?"head":
              frame==="that"||frame==="which"?"word":frame==="joined"?"clause":"none";
            const changed=frame==="which"||frame==="readWhich";
            const brush=<motion.i aria-hidden="true" layoutId="subject-brush" transition={{duration:.55,ease:[.22,.72,.2,1]}}/>;
            return <span key="book-subject" className={s.subject} data-focus={focus}>
              {focus==="whole"&&brush}<motion.span layout="position" className={s.bookName}>The <span>{focus==="head"&&brush}book</span></motion.span>{" "}
              <span>{focus==="clause"&&brush}<span className={o.exchange}>
                <span aria-hidden={changed}>that</span><span aria-hidden={!changed}>which</span>
              </span>{" "}<motion.span layout="position" className={s.bought}>I bought</motion.span></span>
            </span>;
          }
          return <motion.span key={id} layoutId={id} layout="position" data-tone={style}
            className={style==="ink"?c.ink:undefined} initial={{opacity:0}} animate={{opacity:style==="dim" ? .45 : 1}}
            transition={{layout:{duration:.66,ease:[.22,.72,.2,1]},opacity:{duration:.26}}}>{value}</motion.span>;
        })}</div>
        {note&&<p key={note} className={s.translation}>{note}</p>}
      </div>)}
    </div>}</div>
    <div className={o.subtitle} aria-live="polite">{text&&!lines.some(([,note])=>note===text)&&<p key={text}>{text}</p>}</div>
  </>;
}
