import {formTiming} from "./FormBoard";
import {Intro,Line,Part,type StructureProps,type Tone} from "./StructureBoard";
import {Desk,Garden} from "./PlaceScenes";
import s from "./PredicateBoard.module.css";
import board from "./StructureBoard.module.css";
import scene from "./RoleScenes.module.css";

export const timing=formTiming({
  "0:item":[.85],"0:start":[.67],"0:what":[.71],"0:where":[.59],"0:name":[4.32,5.45],
  "1:new":[2.04,4.64],"1:place":[2.73,4.77],"1:right":[.47],"1:other":[.48],
  "2:add":[1.43],"2:twoZh":[2.5,3.46],"2:singular":[1.27,2.99],"2:plural":[.53,1.88],
  "2:key":[4.6,5.77],"2:group":[.74],"2:head":[1.23],"2:single":[1.92,2.87],
  "2:bagsZh":[2.15,4.62],"3:whole":[.46,1.35,2.46,3.59],"3:end":[.76],
  "3:dogsZh":[4.83],"4:rule":[2.56,4.37,7.83]
});

type Step={id:string;beat:number};
function IntroBook({props,beat}:{props:StructureProps;beat:number}){
  const {id}=props;
  const summary=id==="name";
  const reference=(summary||id==="where"||id==="what")&&"reference";
  const opening=id==="start"&&beat||summary&&beat===2;
  return <div className={scene.stage}>
    <Desk props={props} kind="one"/>
    <Line>
      <Part tone={opening?"focus":reference} note={summary&&beat?"存在句":"引出"}>There is</Part>{" "}
      <Part tone={(id==="item"||id==="what")&&beat?"focus":(summary||id==="where")&&"reference"} note="一本书">a book</Part>{" "}
      <Part tone={id==="where"&&beat?"focus":summary&&"reference"} note="在桌上">on the desk</Part>.
    </Line>
  </div>;
}

function Intent({props,beat}:{props:StructureProps;beat:number}){
  const {id}=props;
  if(["umbrella","which","reply","right","other"].includes(id)){
    return <div className={s.compare}>
      <Line>There is <Part tone={id==="other"&&beat>0&&"focus"} note="有什么">an umbrella</Part> by the door.</Line>
      <Line hidden={id==="umbrella"}>The umbrella is{" "}
        <Part tone={id==="right"&&beat?"focus":id==="other"&&"reference"} note="在哪儿">by the door</Part>.</Line>
    </div>;
  }
  const given=id==="place",introduced=id==="new"&&beat>0;
  return <div className={scene.compact}>
    <Desk props={props} kind="one"/>
    <Line>There is <Part tone={introduced?"focus":given&&"reference"} note={beat===1&&!given?"有什么":"新介绍的书"}>a book</Part>{" "}
      <span className={s.phrase}>on the desk.</span></Line>
    <Line hidden={id==="another"}><Part tone={given&&beat===1&&"focus"} note="都知道哪本书">The book</Part> is{" "}
      <Part tone={given&&beat===2&&"focus"} note="想知道的位置">on the desk</Part>.</Line>
  </div>;
}

function Quantity({many=false,be=false,books=false,hidden=false}:{many?:boolean;be?:Tone;books?:Tone;hidden?:boolean}){
  return <Line hidden={hidden}>
    <span className={s.phrase}>There <Part tone={be} note={many?"复数":"单数"}>{many?"are":"is"}</Part></span>{" "}
    <Part tone={books} note={many?"两本书":"一本书"}>{many?"two books":"a book"}</Part>{" "}
    <span className={s.phrase}>on the desk.</span>
  </Line>;
}

function Count({props,beat}:{props:StructureProps;beat:number}){
  const {id}=props;
  if(id==="be")return <Line>There ___ two bags on the chair.</Line>;
  if(id==="bags"||id==="bagsZh")return <Line>
    <span className={s.phrase}>There are</span>{" "}
    <Part tone={beat===1?"focus":beat===2&&"reference"} note="两个包">two bags</Part>{" "}
    <Part tone={beat===2&&"focus"} note="地点">on the chair</Part>.</Line>;
  if(["box","boxZh","group","head","single"].includes(id)){
    const head=id==="head",single=id==="single";
    return <div className={scene.stage}>
      <Desk props={props} kind="pencils"/>
      <Line><span className={s.phrase}>There <Part tone={single&&beat===2&&"focus"} note="单数">is</Part></span>{" "}
        <Part tone={id==="group"&&beat?"focus":(head||single)&&"reference"}
          note={single&&beat?"只有一盒":head&&beat||single?"中心词 · 盒":"一整组"}>
          a <span className={board.head} data-active={head&&beat>0||single&&beat<2}>box</span> of pencils
        </Part>{" "}<span className={s.phrase}>on the desk.</span></Line>
    </div>;
  }
  const count=id==="twoZh",one=id==="singular",two=id==="plural",key=id==="key";
  const first=id==="thereIs"||one&&beat===2;
  const second=id==="thereAre"||two&&beat===2;
  return <div className={scene.compact}>
    <Desk props={props} kind={id==="one"?"one":"two"}/>
    <Quantity be={first?"focus":(two||second||key)&&"reference"}
      books={(count||one||key)&&beat===1?"focus":(count||key)&&beat===2&&"reference"}/>
    <Quantity many hidden={id==="one"||id==="add"} be={second?"focus":key&&"reference"}
      books={(count||key)&&beat===2||two&&beat===1?"focus":false}/>
  </div>;
}

function Groups({id,beat}:Step){
  if(["dogs","pick","dogsZh"].includes(id)){
    const answered=id==="dogsZh";
    return <div className={scene.stage}>
      {answered&&<Garden/>}
      <Line><span className={s.phrase}>There are</span>{" "}
        <Part tone={answered&&"focus"} note={beat?"数量、特点和动物":undefined}>two small dogs</Part>{" "}
        <span className={s.phrase}>in the garden.</span></Line>
    </div>;
  }
  const whole=id==="whole",after=id==="end";
  return <Line><span className={s.phrase}>There is</span>{" "}
    <Part tone={whole&&beat===4?"focus":after&&"reference"} note="新介绍的人">
      {["a","young","man"].map((word,j)=><span key={word} className={board.head} data-active={whole&&beat===j+1}>{j?" ":""}{word}</span>)}
    </Part>{" "}<Part tone={after&&beat>0&&"focus"} note="在哪儿">by the gate</Part>.</Line>;
}

function Recall({id,beat,cues}:Step&Pick<StructureProps,"cues">){
  if(id!=="rule"){
    const question=["new","one"].includes(id)?"new":["find","known"].includes(id)?"find":"more";
    const prompt=cues.find(c=>c.id===question)!.lines[0];
    return <div className={scene.recallPrompt}>
      <Intro text={prompt}/>
      <Line hidden={id===question}>{question==="new"?"There is a book on the desk.":question==="find"?"The book is on the desk.":"There are two books on the desk."}</Line>
    </div>;
  }
  return <div className={scene.recall}>
    <Line><Part tone={beat===1?"focus":beat>1&&"reference"} note="有什么">There is a book</Part> on the desk.</Line>
    <Line><Part tone={beat===2?"focus":beat===3&&"reference"} note="留心数量">There are two books</Part> on the desk.</Line>
    <Line><Part tone={beat===3&&"focus"} note="已知的书">The book</Part> is on the desk.</Line>
  </div>;
}

export default function ExistenceBoard(props:StructureProps){
  const {id,phase,elapsed,cues}=props;
  const step={id,beat:timing.beat(phase,id,elapsed)};
  const intro=["phone","rain","back","pens","gate","garden","recall"].includes(id);
  return <div className={s.board}>
    {intro?<Intro text={cues.find(c=>c.id===id)!.lines[0]}/>:phase===0?<IntroBook props={props} beat={step.beat}/>:
      phase===1?<Intent props={props} beat={step.beat}/>:phase===2?<Count props={props} beat={step.beat}/>:
        phase===3?<Groups {...step}/>:<Recall {...step} cues={cues}/>}
  </div>;
}
