import type {ReactNode} from "react";
import {formTiming} from "./FormBoard";
import {Intro,Line,Part,type StructureProps,type Tone} from "./StructureBoard";
import {ObjectPair} from "./ObjectPair";
import {Bench} from "./RoleScenes";
import s from "./PredicateBoard.module.css";
import board from "./StructureBoard.module.css";
import scene from "./RoleScenes.module.css";

export const timing=formTiming({
  "0:two":[2.31,4.69,6.84],"0:happyZh":[.95],"0:back":[.31],"0:object":[.54,3.21],
  "0:name":[.43,3.57,5.68],"0:contrast":[.45,2.61],"0:why":[.78,2.46,3.78],
  "1:subject":[2.19,3.88],"1:paint":[1.62],"1:paintZh":[2.18],
  "1:result":[1.07,3.1,4.58,6.16,8.24],"1:test":[2.05,5.51,6.9],"1:doorZh":[1.95,4.97],
  "2:same":[.21,2.56,4.26],"2:heroZh":[2.26,4.49,5.8],"2:group":[.4],
  "2:samZh":[.5,3.01,4.8],"3:object":[.49,4.07],"3:role":[.43,2.98,5.33],"3:rule":[1.48,3.52,5.32]
});

type Step={id:string;beat:number};
function Result({lead,who,what,link=false,a=false,b=false,note="宾补",name="宾语",hidden=false}:{
  lead:ReactNode;who:string;what:string;link?:boolean;a?:Tone;b?:Tone;note?:string;name?:string;hidden?:boolean
}){
  return <ObjectPair lead={lead} object={{words:who,tone:a,note:name}} end={{words:what,tone:b,note}} link={link} hidden={hidden}/>;
}
function CakeLine({a,b,label=false}:{a:Tone;b:Tone;label?:boolean}){
  return <ObjectPair lead="They make" object={{words:"Mia",tone:a,note:label?"间接宾语":"给谁做"}}
    end={{words:"a cake",tone:b,note:label?"直接宾语":"做什么"}}/>;
}

function Birthday({id,beat}:Step){
  if(["friendsRead","feel","why"].includes(id))return <Result lead="Sam makes" who="Lily" what="happy"
    link={beat===3} a={beat>0&&beat<3?"focus":beat===3&&"reference"} b={beat===3&&"focus"} name={beat>=2?"宾语":""}/>;
  const cake=id==="two",contrast=id==="contrast";
  const quiet=(!cake&&id!=="cake"||beat===3);
  const before=["cake","two","listen"].includes(id);
  const look=id==="back",object=id==="object",name=id==="name";
  const end=id==="happyZh"&&beat>0||look&&beat===0||name&&beat>0||contrast&&beat===2;
  const focus=look&&beat>0||object&&beat===2;
  const pointed=look&&beat>0||name&&beat===1;
  return <div className={s.compare}>
    <CakeLine a={cake&&beat===1?"focus":(quiet||cake&&beat>1)&&"reference"}
      b={cake&&beat===2||contrast&&beat===1?"focus":quiet&&"reference"} label={contrast}/>
    <Result lead={<>They <Part tone={object&&beat===1&&"focus"} note="让">make</Part></>} who="Mia" what="happy" hidden={before}
      link={pointed} a={focus?"focus":(name||contrast)&&"reference"}
      b={end?"focus":(look||contrast||name)&&"reference"}
      name={object||name||contrast?"宾语":""} note={name&&beat===2?"宾语补足语":name&&beat===3||contrast?"宾补":""}/>
  </div>;
}

function Colour({props,beat}:{props:StructureProps;beat:number}){
  const {id}=props;
  if(["door","state","doorZh"].includes(id))return <Result lead="We keep" who="the door" what="open"
    link={beat===1} a={beat>0&&"reference"} b={beat>0&&"focus"} note={beat===2?"宾补":"保持的状态"}/>;
  const rewind=id==="earlier",result=id==="result",test=id==="test",first=id==="subject";
  const arc=id==="paintZh"&&beat===1||result&&beat===4||test&&beat===3;
  const describe=first&&beat===2||test&&beat===2;
  const noun=first&&beat===1||test&&beat===1;
  const role=result&&beat>=3||test;
  return <div className={scene.compact}>
    <Bench {...props}/>
    <Line><span className={[s.phrase,board.soft].join(" ")} data-soft={rewind||id==="paint"&&beat===0}>
      <Part tone={noun?"focus":(describe||test)&&"reference"} note="主语">The bench</Part> is{" "}
      <Part tone={describe?"focus":test&&"reference"} note="表语">blue</Part>.
    </span></Line>
    <Result lead={<><Part tone={result&&beat===1&&"focus"} note="谁刷">We</Part> paint</>} who="the bench" what="blue" hidden={first||rewind||id==="bench"}
      link={arc} name={role?"宾语":""} note={test||result&&beat===5?"宾补":""}
      a={result&&(beat===2||beat===3)?"focus":(arc||role)&&"reference"}
      b={arc||result&&beat===5?"focus":test&&"reference"}/>
  </div>;
}

function Identity({id,beat}:Step){
  const captain=["captain","captainZh","same"].includes(id);
  const sam=["sam","title","samZh"].includes(id);
  const pointed=captain?beat===1:sam?beat===3:id==="heroZh"&&beat===3;
  const group=id==="group",end=group||beat>=2||captain&&beat>0||sam&&beat>0;
  return <Result lead={captain?"They make":sam?"We call":<>They <Part tone={id==="heroZh"&&beat===1&&"focus"} note="称呼">call</Part></>} who={sam?"Sam":"Mia"}
    what={captain?"captain":sam?"a real hero":"a hero"} link={pointed}
    a={pointed||group?"reference":false} b={end&&"focus"} name={end?"宾语":""}
    note={captain&&beat===3?"宾补 · 身份":group&&beat>0||sam&&beat>=2?"完整宾补":captain?"身份":"称呼"}/>;
}

function Compare({id,beat}:Step){
  const first=id==="object",second=id==="role",rule=id==="rule";
  const both=first&&beat===2||rule&&beat===2;
  return <div className={s.compare}>
    <CakeLine a={first&&beat===2?"focus":(second||rule)&&"reference"}
      b={both||first&&beat===1?"focus":(second||rule)&&"reference"} label={first&&beat===2||second||rule}/>
    <Result lead="They make" who="Mia" what="captain" hidden={id==="bake"} link={second&&beat===1||rule&&beat===3}
      a={rule&&beat===1?"focus":(second&&beat>0||rule)&&"reference"} b={second&&beat||rule&&beat===3?"focus":rule&&"reference"}
      note={second&&beat<3?"身份":"宾补"}/>
  </div>;
}

export default function ComplementBoard(props:StructureProps){
  const {id,phase,elapsed,cues}=props;
  const step={id,beat:timing.beat(phase,id,elapsed)};
  return <div className={s.board}>
    {["gift","friends","park","keep","team","game","turn","both"].includes(id)?<Intro text={cues.find(c=>c.id===id)!.lines[0]}/>:
      phase===0?<Birthday {...step}/>:phase===1?<Colour props={props} beat={step.beat}/>:
      phase===2?<Identity {...step}/>:<Compare {...step}/>}
  </div>;
}
