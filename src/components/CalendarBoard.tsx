import {timeBoard,Lines,Prompt,ScriptLines,type TimeFrame} from "./TimeBoard";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import s from "./CalendarBoard.module.css";
import t from "./TimeBoard.module.css";

export const calendar=timeBoard({
  "0:notice":[3.46,5.7],"0:usual":[1.78,3.5],"0:file":[1],"0:repeat":[3.17,6.17,8.6],
  "0:window":[2.36,7.89],"0:nine":[.63,3.65],
  "1:single":[2.18,5.13],"1:compare":[.78,2.56,5.62,8.1],"1:limit":[4.32],
  "2:linked":[1.17,2.7,4.81],"2:reset":[2.45],"2:resume":[2.13,5.96],
  "3:article":[2.53,4.24],"3:write":[4.25],"3:sum":[.55,3.83,6.8,12.34]
},[Notices,Records,Interview,Rewrite],{"3:sum":[[3,2],[4,3]]});

// The same dots survive the change of scope. There is deliberately no
// connection between the winter record and last Friday's separate event.
function Days({single=false,draw=1,frame=1,label}:{single?:boolean;draw?:number;frame?:number;label:string}){
  const points=single?[145]:[58,87,116,145,174,203,232];
  return <div className={s.days}>
    <svg viewBox="0 0 290 35" aria-hidden="true">
      <path d="M8 17.5H282" stroke="var(--rule)" strokeWidth="1.6" strokeLinecap="round"/>
      {!single&&<rect x={145-110*frame} y="2" width={220*frame} height="31" rx="6" fill="var(--accent-soft)"
        stroke="var(--green)" fillOpacity=".8" opacity={frame}/>}
      {points.map((x,i)=><circle key={x} cx={x} cy="17.5" r={5*Math.min(1,Math.max(0,draw*points.length-i))} fill="currentColor"/>)}
    </svg>
    <span className={t.caption} data-hold={!label}>{label||"时间"}</span>
  </div>;
}

function Notices({p,b}:TimeFrame){
  const {id}=p;
  const dots=useBoardMotion(p,id==="repeat",6.57,1.75);
  const bracket=useBoardMotion(p,id==="window",.63,1.5);
  if(id==="notice")return <Lines label="新生指南 · 图书馆开门时间">
    <div className={s.times} lang="en"><span data-hold={b<1}>09:00</span><span data-hold={b<2}>10:00</span></div>
  </Lines>;
  if(id==="time")return <ScriptLines p={p}/>;
  const both=["last","repeat","window","nine"].includes(id);
  const opened=id==="window"&&b>=2;
  const now=id==="usual",result=id==="nine";
  const scope=id==="window"&&b===1;
  return <Lines label={result&&b?<strong>新生指南 · 09:00</strong>:"图书馆 · 现行通知"}>
    <Line hidden={id==="first"}>The library <Part tone={now&&b===1&&"focus"}>open</Part><Part tone={now&&b>=2&&"focus"}>s</Part> at <Part tone={result&&b===1&&"focus"}>nine</Part>.</Line>
    <div className={s.record} data-hold={!both&&!(id==="file"&&b)}>
      <span className={t.caption}>往期记录</span>
      <Line hidden={!both}>It open<Part tone={opened&&"focus"}>ed</Part> at ten <Part tone={id==="repeat"&&b===1&&"focus"}>every day</Part>{" "}
        <Part tone={scope?"focus":result&&b===2&&"reference"}>last winter</Part>.</Line>
    </div>
    <div data-hold={!["repeat","window","nine"].includes(id)}>
      <Days draw={id==="repeat"?dots:1} frame={id==="repeat"?0:id==="window"?bracket:1}
        label={id==="repeat"?(b>=2?"每天":""):b>=1||result?"去年冬天":""}/>
    </div>
  </Lines>;
}

function Records({p,b}:TimeFrame){
  const {id}=p;
  if(id==="fact")return <ScriptLines p={p}/>;
  const only=id==="limit";
  const show=only||id==="compare"||id==="single"&&b===2;
  return <Lines compact>
    <div className={s.record} data-hold={!show}>
      <Days label="去年冬天 · 每天"/>
      <Line>It <Part tone={id==="compare"&&b===1&&"reference"}>opened</Part> at ten <Part tone={id==="compare"&&b===2&&"focus"}>every day</Part> last winter.</Line>
    </div>
    {only?<span data-hold={!b}><Prompt>今天几点开门？还需要现行通知。</Prompt></span>:
      <div className={s.record}>
        <Days single draw={id==="delay"?0:1} label="上周五 · 这一次"/>
        <Line hidden={id==="delay"}>The doors <Part tone={(id==="compare"&&(b===1||b===3)||id==="single"&&b===1)&&"focus"}>opened</Part> late.</Line>
      </div>}
  </Lines>;
}

function Interview({p,b}:TimeFrame){
  const {id}=p;
  if(id==="interview")return <ScriptLines p={p}/>;
  const follow=["reset","again","resume"].includes(id);
  const linked=id==="linked";
  if(follow)return <Lines label={id==="reset"&&!b?"周五的情况":"记者接着问现行规定"}>
    <Line>The doors <Part tone={id==="resume"&&b===1&&"reference"}>opened</Part> late.</Line>
    <Line hidden={id==="reset"}>We <Part tone={b===2&&"focus"}>open</Part> at nine <Part tone={b===2&&"reference"}>now</Part>.</Line>
  </Lines>;
  return <Lines label="校报记者采访管理员">
    <Line>What happened on <Part tone={linked&&b>0&&(b===1?"focus":"reference")}>Friday</Part>?</Line>
    <span className={s.carry} data-hold={!linked||b<2}>周五</span>
    <Line hidden={id==="ask"}>The doors <Part tone={linked&&b===3&&"focus"}>opened</Part> late.</Line>
  </Lines>;
}

function Rewrite({p,b}:TimeFrame){
  const {id}=p;
  const recall=id==="article"||id==="write"&&b===1;
  if(recall)return <Lines label="班车停靠点">
    <span data-hold={!b}><Prompt>去年 · 这里</Prompt></span>
    <span data-hold={id==="article"&&b<2}><Prompt>现在 · 校门口</Prompt></span>
  </Lines>;
  const sum=id==="sum";
  if(sum&&b===4)return <Lines label="时间在上一句里">
    <Line>What happened on <Part tone="reference">Friday</Part>?</Line>
    <Line>The doors <Part tone="focus">opened</Part> late.</Line>
  </Lines>;
  return <Lines>
    <Line><Part tone={sum&&b===1&&"reference"}>Last year</Part>, the bus <Part tone={sum&&b===3&&"focus"}>stopped</Part> here.</Line>
    <Line hidden={id==="before"}><Part tone={sum&&b===1&&"reference"}>Now</Part> it <Part tone={sum&&b===2&&"focus"}>{id==="stop"?"___":"stops"}</Part> at the gate.</Line>
  </Lines>;
}
