import type {ReactNode} from "react";
import {AudioLines} from "lucide-react";
import s from "./SixthBoard.module.css";

export type Side="left"|"right";

// Changes of speaker and changes of action are independent. The names stay
// still, so following a movement never requires learning a colour code.
export function People({speaker,direction=0,left="Mia",right="Ben",focus,caption="帮忙"}:{
  speaker?:Side;direction?:number;left?:string;right?:string;focus?:Side;caption?:string;
}){
  const toLeft=direction<0;
  const travel=Math.abs(direction);
  const label=(side:Side,name:string)=><span className={s.person} data-on={speaker===side||focus===side}
    role="img" aria-label={(side==="left"?"左边的 ":"右边的 ")+name+(speaker===side?" 在说话":"")}>
    <span className={s.saying} aria-hidden={speaker!==side}><AudioLines size={13}/>在说话</span>
    <span lang={/[一-龥]/.test(name)?"zh":"en"}>{name}</span>
  </span>;
  return <div className={s.people} data-speaker={speaker}>
    {label("left",left)}
    <div className={s.connection} role="img" aria-hidden={travel<=.1} aria-label={travel>.1?(toLeft?right+" → "+left:left+" → "+right)+" · "+caption:""}>
      <span aria-hidden>{travel>.1?caption:""}</span>
      <svg viewBox="0 0 152 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M5 10H147" strokeDasharray="1 6" opacity=".28"/>
        <g opacity={Math.min(1,travel*4)} transform={toLeft?"translate(152 0) scale(-1 1)":undefined}>
          <path d={"M5 10h"+142*travel}/>
          <path d="M-7-5L0 0L-7 5" transform={"translate("+(5+142*travel)+" 10)"}/>
        </g>
      </svg>
    </div>
    {label("right",right)}
  </div>;
}

export function Scene({children}:{children:ReactNode}){
  return <div className={s.scene}>{children}</div>;
}

// Keep the space of both forms while a word changes. A paused or scrubbed
// frame only needs the audio position, including halfway through a change.
export function Replace({from,to,at}:{from:string;to:string;at:number}){
  return <span className={s.replace}>
    <span aria-hidden={at>=.5} style={{opacity:1-at,transform:"translateY("+(-.98*at)+"em)"}}>{from}</span>
    <span aria-hidden={at<.5} style={{opacity:at,transform:"translateY("+(.98*(1-at))+"em)"}}>{to}</span>
  </span>;
}

export function Pairs({rows,reveal,heading,focus=-1}:{rows:string[][];reveal:number;heading:[string,string];focus?:number}){
  return <div className={s.pairs}>
    {rows.map(([a,b],i)=><div key={a} className={s.pairItem} data-hold={i>=reveal} data-emphasis={i===focus} lang="en">
      <span>{a}</span><span className={s.dash} aria-label={heading[0]+" 换成 "+heading[1]}>→</span><span>{b}</span>
    </div>)}
  </div>;
}
