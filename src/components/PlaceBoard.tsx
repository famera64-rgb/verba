import {formTiming} from "./FormBoard";
import {Intro,Line,Part,type StructureProps,type Tone} from "./StructureBoard";
import {Kitchen,Waiting} from "./PlaceScenes";
import s from "./PredicateBoard.module.css";
import board from "./StructureBoard.module.css";
import scene from "./RoleScenes.module.css";

export const timing=formTiming({
  "0:waitZh":[1.51],"0:alone":[.46],"0:extra":[.33,4.66],"0:bag":[1.36],
  "0:action":[1.29,4.37],"0:where":[1.37,2.02],"0:need":[6.19],"0:two":[1.24,3.06],
  "1:scene":[.32],"1:shelf":[1.82,2.19],"1:cardZh":[2.44],"1:follow":[1.45,3.65],
  "1:boxZh":[3.47],"1:outside":[.46],"2:alone":[.44],"2:detail":[.28,2.54],
  "2:parkZh":[1.68,4.55,7.5],"3:wait":[.46,3.28],"3:put":[.5,2.93],"3:rule":[2.19,4.86,8.02]
});

type Step={id:string;beat:number};
function DoorLines({id,beat,recap=false}:{recap?:boolean}&Step){
  const first=recap&&id==="wait"||!recap&&id==="waitZh";
  const second=recap&&id==="put"||!recap&&id==="action";
  const compare=id==="two",rule=id==="rule",verbs=rule&&beat===1;
  const fade=id==="alone"&&beat>0||id==="extra"&&!beat;
  const upper=id==="extra"&&beat>0||recap&&first&&beat===2||compare&&beat===1;
  const lower=id==="where"&&beat>0||id==="need"||(compare||rule||recap&&second)&&beat===2;
  const where=(id==="need"&&beat>0||id==="two")?"必需成分":"放到哪儿";
  const show=recap||["put","putZh","action","where","need","two"].includes(id);
  return <div className={scene.rows}>
    <Line><span className={s.phrase}>Mia <Part tone={(verbs||first&&beat===1)&&"focus"} note={recap?"等":""}>waits</Part></span>{" "}
      <span className={[s.phrase,board.soft].join(" ")} data-soft={fade}>
        <Part tone={upper?"focus":(compare||recap&&second||rule&&!verbs)&&"reference"}
          note={recap?"补充地点":id==="extra"&&beat===1?"在哪儿等":"附加语"}>by the door</Part>.
      </span></Line>
    <Line hidden={!show}><span className={s.phrase}>Mia <Part tone={(verbs||second&&beat===1)&&"focus"} note={recap?"放置":""}>puts</Part>{" "}
      <Part tone={!recap&&second&&beat===2&&"focus"} note="放什么">her bag</Part></span>{" "}
      <Part tone={lower?"focus":(compare||rule&&!verbs)&&"reference"} note={recap?"交代去处":where}>by the door</Part>.</Line>
  </div>;
}

function Placement({props,beat}:{props:StructureProps;beat:number}){
  const {id}=props;
  if(["card","cardZh","follow"].includes(id)){
    return <Line><span className={s.phrase}>Mia <Part tone={id==="cardZh"&&beat>0&&"focus"} note="放置">places</Part></span>{" "}
      <Part tone={id==="follow"&&beat===1?"focus":beat===2&&"reference"} note="放什么">a card</Part>{" "}
      <Part tone={beat===2&&"focus"} note="放到哪儿">on the table</Part>.</Line>;
  }
  const example=id==="cup"||id==="cupZh"||id==="scene"||id==="shelf";
  const start=id==="scene"&&beat>0||id==="outside"&&beat>0;
  const end=id==="shelf"&&beat>0||id==="boxZh"||id==="outside"&&!beat;
  const left:Tone=start?"focus":id==="shelf"&&"reference";
  const right:Tone=end?"focus":id==="outside"&&"reference";
  return <div className={scene.stage}>
    {example&&<Kitchen {...props}/>}
    <Line><Part tone={left} note="事情发生的场景">{example?"In the kitchen":"In the classroom"}</Part>,{" "}
      <span className={s.phrase}>{example?"Mia puts a cup":"Ben places a box"}</span>{" "}
      <Part tone={right} note={example?"杯子的去处":id==="boxZh"&&!beat?undefined:"箱子的去处"}>{example?"on the shelf":"by the window"}</Part>.</Line>
  </div>;
}

function Message({id,beat}:Step){
  if(["park","decide","parkZh"].includes(id))return <Line>
    <span className={s.phrase}>The children <Part tone={beat===2&&"focus"}>play</Part></span>{" "}
    <Part tone={(beat===1||beat===3)&&"focus"} note={beat===3?"附加语":"想知道的地点"}>in the park</Part>.</Line>;
  const fade=id==="alone"&&beat>0||id==="detail"&&!beat;
  const reveal=id==="detail"&&beat>0||id==="enough";
  return <div className={scene.stage}>
    <p lang="zh">你在哪儿等？</p>
    <Line><Part tone={fade&&"focus"} note="我在等">I&apos;m waiting</Part>{" "}
      <span className={[s.phrase,board.soft].join(" ")} data-soft={fade}>
        <Part tone={reveal&&"focus"} note={id==="enough"?"附加语":beat===2?"见面的线索":undefined}>by the gate</Part>
      </span>.
    </Line>
  </div>;
}

export default function PlaceBoard(props:StructureProps){
  const {id,phase,elapsed,cues}=props;
  const step={id,beat:timing.beat(phase,id,elapsed)};
  const intro=["start","kitchen","another","turn","meet","answer","kids"].includes(id);
  return <div className={s.board}>
    {intro?<Intro text={cues.find(c=>c.id===id)!.lines[0]}/>:
      phase===0?<div className={scene.compact}><Waiting {...props}/><DoorLines {...step}/></div>:
      phase===1?<Placement props={props} beat={step.beat}/>:phase===2?<Message {...step}/>:<DoorLines {...step} recap/>}
  </div>;
}
