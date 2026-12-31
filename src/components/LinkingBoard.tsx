import {formTiming} from "./FormBoard";
import GrammarRelation from "./GrammarRelation";
import {Door,Intro,Line,Part,type StructureProps,type Tone} from "./StructureBoard";
import s from "./PredicateBoard.module.css";
import board from "./StructureBoard.module.css";
import style from "./LinkingBoard.module.css";

// Landmarks are relative to the recorded line. A seek restores the same frame as playback.
export const timing=formTiming({
  "0:pause":[1.46],"0:compare":[.42,4.96],"0:open":[1.52,3.94],
  "1:look":[2.45],"1:back":[.28,1.95],"1:link":[.47,4.26],"1:describe":[.48,3.74],
  "1:pattern":[1.13,1.97,2.92],"1:quietWhy":[1.67,4.5],
  "2:very":[.77],"2:more":[1.84],"2:range":[.53,3.82],"2:musicZh":[2.24,3.6],
  "2:identity":[.45,4.67],"2:jobWhy":[2.24],
  "3:smellZh":[1.98,3.97],"3:goodZh":[1.89],"3:soup":[.18,2.19,5.91],
  "3:use":[1.57,3.18,4.84,6.32],"3:why":[.57,4.36,5.91,7.88],
  "4:same":[2.18,3.26,6.19],"4:other":[2.91,4.96],"4:rule":[3.64,6.77]
});

type Step={id:string;beat:number};
function Film({step,props}:{step:Step;props:StructureProps}){
  const {id,beat}=step;
  const still=id==="pause"?beat>0:id!=="close"&&id!=="opens";
  const pair=id==="compare",words=id==="open";
  const first=pair?beat:words?beat||2:0;
  return <div className={board.demo} data-pair>
    <div className={style.shot} data-still={still}>
      <Door kind="room" fixedWide {...props}/>
    </div>
    <Line hidden={id==="close"}>The door{" "}
      <Part tone={first===1?"focus":first===2&&"reference"} note={words&&beat?"动词":"发生的变化"}>opens</Part>.
    </Line>
    <Line hidden={["close","opens","pause","now"].includes(id)}>The door{" "}
      <Part tone={first===2&&(!words||!beat)&&"focus"} note="现在的状态">is{" "}
        <Part tone={words&&beat===2&&"focus"} note="形容词">open</Part>
      </Part>.
    </Line>
  </div>;
}

// Keep each short sentence on one baseline. The arc only answers "what does this describe?".
function Linked({subject,verb,description,subjectTone=false,verbTone=false,endTone=false,
  arc=false,labels=false,verbNote,endNote,hidden=false}:{
  subject:string;verb:string;description:string;subjectTone?:Tone;verbTone?:Tone;endTone?:Tone;
  arc?:boolean;labels?:boolean;verbNote?:string;endNote?:string;hidden?:boolean
}){
  return <Line hidden={hidden}>
    <span className={[s.phrase,style.caption].join(" ")} data-link={arc} data-trio={labels}>
      <GrammarRelation/>
      <span data-to><Part tone={subjectTone} note={labels?"主语":undefined}>{subject}</Part></span>{" "}
      <Part tone={verbTone} note={verbNote}>{verb}</Part>{" "}
      <span data-from><Part tone={endTone} note={endNote}>{description}</Part></span>.
    </span>
  </Line>;
}

function Roles({id,beat}:Step){
  if(["quiet","pick","quietWhy"].includes(id))return <Line>The classroom is{" "}
    <Part tone={beat>0&&"focus"} note={beat===2?"表语":undefined}>quiet</Part>.</Line>;
  const relate=id==="back",link=id==="link",describe=id==="describe",pattern=id==="pattern";
  const arc=relate&&beat===2||link&&!beat;
  const named=link&&beat===2||describe||pattern;
  const focusSubject=relate&&beat>0||pattern&&beat===1;
  const focusVerb=link&&beat>0||describe&&!beat||pattern&&beat===2;
  const focusEnd=id==="look"&&beat>0||relate&&!beat||describe&&beat>0||pattern&&beat===3;
  return <Linked subject="The door" verb="is" description="open"
    arc={arc} labels={arc||link||describe||pattern}
    subjectTone={focusSubject?"focus":(link||describe||pattern)&&"reference"}
    verbTone={focusVerb?"focus":named&&"reference"} verbNote={named?"系动词":undefined}
    endTone={focusEnd?"focus":(arc||pattern)&&"reference"} endNote={describe&&beat===2||pattern?"表语":undefined}/>;
}

function Scope({id,beat}:Step){
  if(id==="music"||id==="musicZh"||id==="identity"){
    const relate=id==="musicZh"&&beat===2||id==="identity"&&!beat;
    return <Linked subject="Mia" verb="is" description="a music teacher" arc={relate}
      subjectTone={relate&&"focus"} endTone={relate?"reference":beat>0&&"focus"}
      endNote={id==="identity"&&beat===2?"表语 · 身份":undefined}/>;
  }
  if(id==="ben"||id==="job"||id==="jobWhy")return <Line>Ben is{" "}
    <Part tone={beat>0&&"focus"} note="表语 · 身份">a bus driver</Part>.</Line>;
  const added=id==="very"?beat>0:id!=="degree";
  const full=id==="range"&&beat===2;
  return <Line>
    <span className={s.phrase}>The classroom is</span>{" "}
    <span className={[s.phrase,style.meaning].join(" ")} data-range={full}>
      <span className={style.degree} aria-hidden={!added} data-show={added}
        data-focus={id==="more"&&beat>0||id==="range"&&!beat}><span>very{" "}</span></span>
      <span className={style.quality} data-focus={id==="range"&&beat===1}>quiet</span>
      <span className={s.note} data-open={full} lang="zh" aria-hidden={!full}>完整表语</span>
    </span>.
  </Line>;
}

function Kitchen({id,beat}:Step){
  if(["great","tastes","choose","why"].includes(id)){
    const checking=id==="why";
    return <div className={s.compare}>
      <Linked subject="The soup" verb="tastes" description="great" arc={checking&&beat===1}
        subjectTone={beat===1&&"reference"} verbTone={beat===2?"focus":beat>2&&"reference"} verbNote="系动词"
        endTone={beat===1&&"focus"}/>
      <Line hidden={id==="great"}>Mia <Part tone={beat===3&&"focus"}>tastes</Part>{" "}
        <Part tone={beat===4&&"focus"} note="直接宾语">the soup</Part>.</Line>
    </div>;
  }
  const contrast=id==="use";
  const action=id==="smellZh"&&beat===1||contrast&&beat===1;
  const object=id==="smellZh"&&beat===2||contrast&&beat===2;
  const arc=id==="soup"&&beat===1;
  const linking=id==="soup"&&beat>=2||contrast&&beat===3;
  const property=id==="goodZh"&&beat>0||id==="soup"&&!beat||contrast&&beat===4;
  return <div className={s.compare}>
    <Line>Mia <Part tone={action?"focus":object&&"reference"} note="闻一闻">smells</Part>{" "}
      <Part tone={object?"focus":contrast&&beat>2&&"reference"} note="直接宾语">the soup</Part>.</Line>
    <Linked subject="The soup" verb="smells" description="good" arc={arc}
      hidden={["smell","smellZh","change"].includes(id)} subjectTone={arc&&"focus"}
      verbTone={linking?"focus":contrast&&beat===4&&"reference"}
      verbNote={id==="soup"&&beat===2?"闻起来":"系动词"}
      endTone={property?"focus":(arc||id==="soup"&&beat>=2)&&"reference"}
      endNote={contrast&&beat===4?"表语":undefined}/>
  </div>;
}

function Recap({id,beat}:Step){
  const identity=id==="same",other=id==="other",rule=id==="rule";
  const pointBack=identity&&beat===2||rule&&beat===1;
  const person=identity&&beat>0||rule&&beat===1;
  const object=other&&beat>0||rule&&beat===2;
  return <div className={s.compare}>
    <Linked subject="Mia" verb="is" description="a teacher" arc={pointBack}
      subjectTone={pointBack&&"reference"} endTone={person?"focus":(other||rule)&&"reference"}
      endNote={identity&&beat===3||other||rule?"表语 · 本人身份":undefined}/>
    <Line hidden={id==="is"}>Mia meets{" "}
      <Part tone={object?"focus":rule&&"reference"} note={other&&beat===1?"遇见的人":"直接宾语 · 遇见的人"}>a teacher</Part>.</Line>
  </div>;
}

export default function LinkingBoard(props:StructureProps){
  const {id,phase,elapsed,cues}=props;
  const step={id,beat:timing.beat(phase,id,elapsed)};
  const intro=["inside","who","work","kitchen","try","recall"].includes(id);
  return <div className={s.board}>
    {intro?<Intro text={cues.find(c=>c.id===id)!.lines[0]}/>:
      phase===0?<Film step={step} props={props}/>:phase===1?<Roles {...step}/>:
      phase===2?<Scope {...step}/>:phase===3?<Kitchen {...step}/>:<Recap {...step}/>}
  </div>;
}
