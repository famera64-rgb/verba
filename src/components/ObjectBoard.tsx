import {ObjectPair} from "./ObjectPair";
import {formTiming} from "./FormBoard";
import {Door,Intro,Line,Part,Writing,type StructureProps,type Tone} from "./StructureBoard";
import s from "./PredicateBoard.module.css";
import board from "./StructureBoard.module.css";

export const timing=formTiming({
  "0:pull":[2.92],"0:action":[.95],"0:what":[1.1],"0:switch":[1.32,4.67],"0:name":[1.1,1.93,2.82],
  "1:compare":[1.55,4.02,6.1],"1:transitive":[2.42],"1:like":[2.12],
  "1:why":[.65,3.1,6.05],"2:verb":[1.03],"2:whole":[.3,1.6,4.2],
  "2:up":[2.31],"2:upZh":[2.52],"2:stop":[.52],"2:appleWhy":[2.9],
  "3:direct":[1.75],"3:through":[.95],"3:preposition":[.45,3.28],
  "3:difference":[4.25,7.36],"3:busWhy":[2.55,4.45],
  "4:verify":[.28,1.34],"4:check":[.32,1.82],"4:rule":[1.33,4.1]
});

type Step={id:string;beat:number};
function MiaOpens({who=false,action=false,what=false,hidden=false}:{
  who?:Tone;action?:Tone;what?:Tone;hidden?:boolean
}){
  return <Line hidden={hidden}><Part tone={who} note="主语">Mia</Part>{" "}
    <Part tone={action} note="动词">opens</Part>{" "}
    <Part tone={what} note="直接宾语">the door</Part>.</Line>;
}

function Room({id,beat,props}:Step&{props:StructureProps}){
  const focus=id==="who"||id==="action"&&!beat?1:id==="action"||id==="what"&&!beat?2:
    id==="what"?3:id==="name"?beat:0;
  const compare=id==="switch";
  const object=focus===3||compare&&beat===2;
  return <div className={board.demo} data-pair>
    <Door kind="room" {...props}/>
    <Line hidden={id==="close"}><Part tone={compare&&beat>0?(beat===1?"focus":"reference"):false} note="主语">The door</Part> opens.</Line>
    <MiaOpens hidden={["close","opens","pull"].includes(id)}
      who={focus===1?"focus":focus>1&&"reference"}
      action={focus===2?"focus":focus===3&&"reference"}
      what={object?"focus":compare&&!beat&&"reference"}/>
  </div>;
}

function Use({id,beat}:Step){
  if(id==="tea"||id==="like")return <Line>I like <Part tone={beat>0&&"focus"} note="直接宾语">tea</Part>.</Line>;
  const game=["end","goal","pick","why"].includes(id);
  const one=id==="compare"&&beat===1||id==="why"&&beat===1;
  const verb=id==="compare"&&beat===2||id==="why"&&beat===2;
  const object=id==="compare"&&beat===3||id==="why"&&beat===3||id==="transitive";
  return <div className={s.compare}>
    <Line><Part tone={one?"focus":(object||verb)&&"reference"} note="主语">{game?"The game":"The lesson"}</Part> {game?"ends":"starts"}.</Line>
    <Line hidden={["end","lesson","lessonZh"].includes(id)}>
      {game?"A goal":"Mr. Lee"}{" "}<Part tone={verb||id==="transitive"&&beat>0?"focus":object&&"reference"}
        note={id==="transitive"&&beat>0?"及物用法":"动词"}>{game?"ends":"starts"}</Part>{" "}
      <Part tone={object?id==="transitive"&&beat>0?"reference":"focus":false} note="直接宾语">{game?"the game":"the lesson"}</Part>.
    </Line>
  </div>;
}

function Carry({id,beat}:Step){
  if(["apple","range","appleWhy"].includes(id))return <Line>Ben buys{" "}
    <Part tone={id==="appleWhy"&&beat>0&&"focus"} note="直接宾语">a red apple</Part> every morning.</Line>;
  const verb=id==="verb"&&beat>0;
  const head=id==="whole"&&beat===2;
  const where=id==="upZh"&&beat>0;
  const group=id==="whole"&&beat>0||["add","up","upZh","stop"].includes(id);
  const longer=id==="up"&&beat>0||id==="upZh"||id==="stop";
  return <Writing extend count={longer?4:3} parts={[
    "Mia",<Part key="verb" tone={verb?"focus":group&&"reference"} note="动词组">is carrying</Part>,
    <Part key="object" tone={!group?false:where||head?"reference":"focus"} note={head?undefined:"直接宾语"}>
      a small <span className={board.head} data-active={head}>box</span>
    </Part>,
    <Part key="where" tone={where&&"focus"} note="方向">upstairs</Part>
  ]}/>;
}

function Music({id,beat}:Step){
  if(["bus","link","busWhy"].includes(id))return <ObjectPair lead="They wait" link={id==="busWhy"&&beat===2}
    object={{words:"for",tone:beat===1?"focus":beat===2&&"reference",note:"介词"}}
    end={{words:"the bus",tone:beat===2&&"focus",note:"介词的宾语"}}/>;
  const direct=id==="direct"&&beat>0||id==="through"&&!beat||id==="check"&&beat===1||id==="difference"&&beat===1;
  const phrase=id==="through"&&beat>0||id==="repeat"||id==="preposition"&&!beat;
  const link=id==="preposition"&&beat===1||id==="difference"&&beat===2||id==="check"&&beat===2;
  const object=id==="preposition"&&beat===2;
  return <div className={s.compare}>
    <Line>I hear <Part tone={direct?"focus":(phrase||link||object)&&"reference"} note="直接宾语">music</Part>.</Line>
    <Line hidden={id==="hear"||id==="hearZh"}>I listen{" "}
      <Part tone={phrase&&"focus"}>
        <Part tone={link?"focus":object&&"reference"} note="介词">to</Part>{" "}
        <Part tone={object&&"focus"} note="宾语">music</Part>
      </Part>.
    </Line>
  </div>;
}

export default function ObjectBoard(props:StructureProps){
  const {id,phase,elapsed,cues}=props;
  const beat=timing.beat(phase,id,elapsed);
  const step={id,beat};
  const intro=["start","feel","match","carry","turn","listen","new"].includes(id);
  return <div className={s.board}>
    {intro?<Intro text={cues.find(c=>c.id===id)!.lines[0]}/>:
      phase===0?<Room {...step} props={props}/>:phase===1?<Use {...step}/>:phase===2?<Carry {...step}/>:
      id==="recall"||id==="verify"?<MiaOpens who={beat===1?"focus":beat===2&&"reference"} what={beat===2&&"focus"}/>:
      <Music {...step}/>}
  </div>;
}
