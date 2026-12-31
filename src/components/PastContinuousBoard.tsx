import type {CSSProperties} from "react";
import {timeBoard,Lines,Prompt,TextLine,ScriptLines,type TimeFrame} from "./TimeBoard";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {Incident,ReadingTime,Overlap} from "./ProcessScenes";
import s from "./TimeBoard.module.css";

export const pastContinuous=timeBoard({
  "0:ring":[7.2],"0:shift":[.73,3.86,5.26],"0:change":[.68,2.69],"0:during":[3.62],
  "0:match":[2.2,4.13,7.5],"1:point":[2.34,6.39],"1:connect":[1.65,3.47],"1:scene":[3.16,6.22,8.79],
  "1:open":[1.65,6.1],"2:two":[3.55,6.19],"2:overlap":[6.7],"2:reverse":[2.82],
  "2:why":[5.58],"3:dark":[1.13],"3:ask":[2.15],"3:together":[1.35],
  "3:sum":[3.26,5.3,7.71,11.04,14.47]
},[PastWindow,Ring,Kitchen,Station],{"3:sum":[[3,2],[5,4]]});

function PastWindow({p,b}:TimeFrame){
  const {id}=p;
  if(id==="we")return <ScriptLines p={p}/>;
  if(id==="together"||id==="match")return <Lines label="昨晚八点">
    {["I","We"].map((who,i)=><Line key={who} hidden={!i&&!b}>{who}{" "}
      <Part tone={b===1||b===3?(i?"focus":"reference"):false}>{i?"were":"was"}</Part>{" "}
      <Part tone={b===2&&(i?"focus":"reference")}>reading</Part>.</Line>)}
  </Lines>;
  const intro=id==="ring";
  const change=id==="change",during=id==="during";
  const old=["present","now"].includes(id)||id==="shift"&&b===0;
  const past=change&&b>=2||id==="then"||during;
  const replace=id==="shift"&&b>=2||change&&!past;
  return <Lines>
    {intro?<div>{!b?<Prompt>昨晚八点，电话响了。</Prompt>:<ReadingTime p={p} now={false}/>}</div>:
      <ReadingTime p={p} now={old}/>}
    <Line hidden={intro||id==="present"}>{old?"I’m":<>I{" "}<span className={s.replace} data-out={replace}><Part tone={change&&b>0&&"focus"}>{past?"was":"am"}</Part></span></>}{" "}
      <Part tone={(id==="shift"&&b===3||during&&b===1)&&"focus"}>reading</Part>.</Line>
  </Lines>;
}

function Ring({p,b}:TimeFrame){
  const {id}=p;
  if(id==="unknown")return <ScriptLines p={p}/>;
  const split=["sound","rang","point"].includes(id)||id==="connect"&&b===0;
  const scene=id==="scene",connect=id==="connect";
  return <Lines>
    <Incident p={p}/>
    {split?<Lines compact>
      <Line hidden={id!=="connect"&&!(id==="point"&&b>=2)}>I was reading.</Line>
      <Line hidden={id==="sound"}>The phone <Part tone={id==="point"&&b===1&&"focus"}>rang</Part>.</Line>
    </Lines>:<Line>I <Part tone={scene&&b===1&&"focus"} note="当时的背景">was reading</Part>{" "}
      <Part tone={connect&&b===2&&"focus"} note="当……时">when</Part> the phone{" "}
      <Part tone={scene&&b>=2&&"focus"} note={b===3?"一般过去时":"新发生的事"}>rang</Part>.</Line>}
    {id==="open"&&<span className={s.caption} data-hold={!b}>{b===1?"继续读？放下书？":"铃响以后，句子没有交代。"}</span>}
  </Lines>;
}

function Kitchen({p,b}:TimeFrame){
  const {id}=p;
  const shift=useBoardMotion(p,id==="reverse",.6,2.14);
  if(id==="order")return <ScriptLines p={p}/>;
  if(id==="kitchen")return <Prompt>昨晚七点 · 厨房</Prompt>;
  const together=id==="two"&&b===2||["both","overlap","reverse","reversed","why"].includes(id);
  const position=id==="reverse"?shift:id==="reversed"||id==="why"?1:0;
  const reversed=position>=.5;
  const whileFocus=id==="two"&&b===2;
  // Make room on either side before changing rows. A narrow board keeps the
  // longer clause legible while the shorter one yields its place.
  const arc=Math.min(1,position/.29,(1-position)/.29);
  const travel=Math.max(0,Math.min(1,(position-.27)/.46));
  const route={"--arc":arc,"--travel":travel,"--fade-short":Math.max(0,1-arc*1.12)} as CSSProperties;
  const cooks=<Line>I was cooking{together&&!reversed?"":"."}</Line>;
  const dishes=<Line hidden={id==="cook"||id==="other"}>
    {together&&<><Part tone={whileFocus&&"focus"}>{reversed?"While":"while"}</Part>{" "}</>}
    Leo was washing the dishes{reversed?",":"."}
  </Line>;
  // Only the wording swaps places. The graphic above it never swaps rows.
  return <Lines>
    <Overlap p={p}/>
    <div className={s.clauses} data-reverse={reversed} style={route}>
      <div>{cooks}</div>
      <div>{dishes}</div>
    </div>
    <span className={s.caption} data-hold={!(whileFocus||id==="why"&&b===1||id==="overlap"&&b===1)}>
      {whileFocus?"while　与此同时":"知道有重合，不能确定谁先开始。"}
    </span>
  </Lines>;
}

function Station({p,b}:TimeFrame){
  const {id}=p;
  const ask=id==="ask";
  if(id==="sum"&&b===5)return <Lines label="再看两个同时进行的过程">
    <Overlap p={p}/>
    <TextLine text="I was cooking while Leo was washing the dishes." focus="while"/>
  </Lines>;
  const combined=id==="message"||id==="sum";
  return <Lines>
    <Incident p={p} light/>
    {combined?<Lines compact>
      <Line>When the lights <Part tone={(b===1||b===3)&&"focus"}>went out</Part>,</Line>
      <Line>we <Part tone={(b===2||b===4)&&"focus"}>were waiting</Part> for the bus.</Line>
    </Lines>:<Lines compact>
      <Line hidden={id==="cut"}>The lights went out.</Line>
      <Line hidden={!(ask&&b||id==="at"||id==="together")}>{ask?<span data-light>we · wait for the bus</span>:"We were waiting for the bus."}</Line>
    </Lines>}
  </Lines>;
}
