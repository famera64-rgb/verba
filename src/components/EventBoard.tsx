import {formTiming} from "./FormBoard";
import {Door,Intro,Line,Part,Writing,type StructureProps,type Tone} from "./StructureBoard";
import s from "./PredicateBoard.module.css";
import board from "./StructureBoard.module.css";

export const timing=formTiming({
  "0:subject":[2.65],"0:event":[1.06],
  "1:bagZh":[2.12],"1:doorAgain":[.85,2.52],"1:why":[1.4,3.23],"1:press":[2.22,4.1],
  "2:long":[.82,1.38,1.93],"2:how":[2.55],"2:where":[1.05],"2:when":[1.36],
  "2:soft":[1.8,3.15],"2:back":[.6],"2:laughWhy":[1.74],
  "3:blue":[1.14],"3:dancing":[1.48],"3:place":[1.92],"3:restore":[2.36],
  "3:boysWhy":[3.38,4.98],"4:answer":[.58,1.27],"4:check":[1.5,2.88],
  "4:method":[1.9,4.52]
});

type Step={id:string;beat:number};
function DoorSentence({subject=false,verb=false,hidden=false}:{subject?:Tone;verb?:Tone;hidden?:boolean}){
  return <Line hidden={hidden}><Part tone={subject} note="主语">The door</Part>{" "}
    <Part tone={verb} note="动词">opens</Part>.</Line>;
}

function Lift({step,props}:{step:Step;props:StructureProps}){
  const {id,beat}=step;
  const verb=id==="event"&&beat>0;
  return <div className={board.demo}>
    <Door kind="lift" {...props}/>
    <DoorSentence hidden={id==="lift"} subject={verb?"reference":(id==="event"||id==="subject"&&beat>0)&&"focus"} verb={verb&&"focus"}/>
  </div>;
}

function DirectObject({id,beat}:Step){
  if(["bell","ben","pick","why","press"].includes(id)){
    const first=id==="why",second=id==="press";
    return <div className={s.compare}>
      <Line><Part tone={first&&beat===1?"focus":(first&&beat===2||second)&&"reference"} note="主语">The bell</Part>{" "}
        <Part tone={first&&beat===2&&"focus"} note="动词">rings</Part>.</Line>
      <Line hidden={id==="bell"}><Part tone={second&&beat===1?"focus":second&&beat===2&&"reference"} note="主语">Ben</Part>{" "}
        rings <Part tone={second&&beat===2&&"focus"} note="直接宾语">the bell</Part>.</Line>
    </div>;
  }
  const resume=id==="doorAgain",both=resume&&beat===2||id==="name";
  return <div className={s.compare}>
    <DoorSentence subject={both?"reference":resume&&beat===1&&"focus"} verb={both&&"focus"}/>
    <Line hidden={id==="compare"||id==="name"}>Mia carries{" "}
      <Part tone={id==="object"||id==="bagZh"&&beat>0?"focus":resume?"reference":false} note="直接宾语">a bag</Part>.</Line>
  </div>;
}

function Details({id,beat}:Step){
  if(["laugh","manner","laughWhy"].includes(id))return <Line>The children laugh{" "}
    <Part tone={id==="laughWhy"&&beat>0&&"focus"} note="方式">loudly</Part>.</Line>;
  const count=id==="short"||id==="sleep"?1:id==="long"?beat+1:4;
  const quiet=id==="soft"&&beat>0||id==="back"&&!beat;
  const marked=id==="soft"&&beat===2||id==="back"&&!beat;
  const index=["how","where","when","soft"].indexOf(id);
  return <Writing count={count} extend parts={[
    <Part key="core" tone={marked&&"focus"} note="主干">The baby sleeps</Part>,
    ...["soundly","at home","every afternoon"].map((word,i)=>
      <span key={word} className={board.soft} data-soft={quiet}>
        <Part tone={index===i&&beat?"focus":index>i&&!quiet?"reference":false} note={["方式","地点","时间"][i]}>{word}</Part>
      </span>)
  ]}/>;
}

function Stage({id,beat}:Step){
  const boys=["boys","range","boysWhy"].includes(id);
  const person=id==="blue"&&beat>0||id==="dancing"&&!beat||id==="restore"&&!beat||
    id==="boysWhy"&&beat===1||id==="check"&&!beat;
  const verb=id==="dancing"&&beat>0||id==="place"&&!beat||id==="boysWhy"&&beat===2||id==="check"&&beat===1;
  const core=id==="place"&&beat>0||id==="skeleton"||id==="method"&&beat===1;
  const location=id==="restore"&&beat>0||id==="check"&&beat===2;
  return <Line>
    <Part tone={person?"focus":(verb||core||location)&&"reference"} note="完整主语">{boys?"The boys in green":"The girl in blue"}</Part>{" "}
    <Part tone={verb||core?"focus":location&&"reference"} note="动词组">{boys?"are running":"is dancing"}</Part>{" "}
    <span className={board.soft} data-soft={core}>
      <Part tone={location&&"focus"} note="地点">{boys?"in the park":"on stage"}</Part>
    </span>.
  </Line>;
}

export default function EventBoard(props:StructureProps){
  const {id,phase,elapsed,cues}=props;
  const beat=timing.beat(phase,id,elapsed);
  const step={id,beat};
  const intro=["hear","more","another","stage","yourTurn"].includes(id);
  return <div className={s.board}>
    {intro?<Intro text={cues.find(c=>c.id===id)!.lines[0]}/>:
      phase===0?<Lift step={step} props={props}/>:phase===1?<DirectObject {...step}/>:phase===2?<Details {...step}/>:
      id==="recall"||id==="answer"?<DoorSentence subject={beat===2?"reference":beat===1&&"focus"} verb={beat===2&&"focus"}/>:
      <Stage {...step}/>}
  </div>;
}
