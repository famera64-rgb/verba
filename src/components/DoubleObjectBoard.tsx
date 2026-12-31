import {formTiming} from "./FormBoard";
import {Intro,Line,Part,type StructureProps,type Tone} from "./StructureBoard";
import {ObjectPair} from "./ObjectPair";
import {Cake,Handover} from "./RoleScenes";
import s from "./PredicateBoard.module.css";
import scene from "./RoleScenes.module.css";

export const timing=formTiming({
  "0:what":[.22,3.35],"0:who":[2.72,5.94],"0:two":[3.38,4.84,6.12],"0:person":[.61],"0:thing":[.72],
  "1:show":[2.05,3.31],"1:whole":[2.88],"2:cakeZh":[1.88,3.18],"2:benefit":[4.04],
  "2:beneficiary":[.68],"2:dadZh":[2.12,3.65],"3:move":[.62,3.16,4.54],
  "3:toZh":[3.47,5.25],"3:forZh":[2.23],"3:explain":[1,2.38,5.93],
  "4:people":[.56,3.02,5.17],"4:things":[.64,1.88,2.97],"4:rule":[2.5,4.68,7.14]
});

type Step={id:string;beat:number};
function Pair({lead,who,what,a=false,b=false,person="间接宾语",thing="直接宾语",hidden}:{
  lead:string;who:string;what:string;a?:Tone;b?:Tone;person?:string;thing?:string;hidden?:boolean
}){
  return <ObjectPair lead={lead} hidden={hidden} object={{words:who,tone:a,note:person}} end={{words:what,tone:b,note:thing}}/>;
}

function MapExample({props,beat}:{props:StructureProps;beat:number}){
  const {id}=props;
  if(["boy","boyZh","person","thing"].includes(id)){
    return <Pair lead="Mia gives" who="the new boy" what="a city map"
      a={id==="person"&&beat?"focus":id==="thing"&&"reference"} b={id==="thing"&&beat>0&&"focus"}/>;
  }
  const who=id==="who",two=id==="two";
  return <div className={scene.stage}>
    <Handover {...props}/>
    <Pair lead="Mia gives" who="Ben" what="a map"
      a={who&&beat||two&&beat===1?"focus":two&&"reference"}
      b={id==="what"&&beat||two&&beat===2?"focus":(who||two)&&"reference"}
      person={who&&beat<2?"给谁":"间接宾语"} thing={id==="what"&&beat<2?"给什么":"直接宾语"}/>
  </div>;
}

function Photo({id,beat}:Step){
  if(["visitors","people","picture","whole"].includes(id)){
    return <Pair lead="Ben shows" who="the visitors" what="a photo of the school"
      a={id==="whole"&&"reference"} b={id==="whole"&&"focus"} thing={!beat?"看什么":"直接宾语"}/>;
  }
  return <Pair lead="Ben shows" who="Mia" what="a photo" a={beat===1?"focus":beat===2&&"reference"}
    b={beat===2&&"focus"} person="给谁看" thing="看什么"/>;
}

function Birthday({id,beat}:Step){
  if(["sandwich","pick","dadZh"].includes(id)){
    return <Pair lead="Dad makes" who="me" what="a sandwich"
      a={beat===1?"focus":beat===2&&"reference"} b={beat===2&&"focus"} person="为谁做" thing="做什么"/>;
  }
  const what=id==="cakeZh",who=id==="beneficiary";
  return <div className={scene.stage}>
    <Cake/>
    <Pair lead="They make" who="Mia" what="a cake"
      a={(id==="benefit"&&beat>0||who)&&"focus"} b={what&&beat?"focus":(id==="benefit"||who)&&"reference"}
      person={who&&beat?"间接宾语":"为谁做"} thing={what&&beat===1?"做什么":"直接宾语"}/>
  </div>;
}

function Order({id,beat}:Step){
  if(["penTo","pen","choose","explain"].includes(id)){
    return <div className={s.compare}>
      <Line>I give a pen <Part tone={beat===3&&"focus"} note="介词短语">to Leo</Part>.</Line>
      <Pair lead="I give" who="Leo" what="a pen" hidden={id==="penTo"}
        a={beat===1?"focus":beat>1&&"reference"} b={beat===2?"focus":beat===3&&"reference"}/>
    </div>;
  }
  const cake=["bake","for","forZh","limit"].includes(id);
  const lead=cake?"They make":"Mia gives",person=cake?"Mia":"Ben",thing=cake?"a cake":"a map";
  const move=id==="move",reveal=move?beat:id==="return"||id==="bake"?0:3;
  const marked=id==="toZh"&&beat===2||id==="forZh"&&beat>0;
  const showing=move||marked;
  return <div className={s.compare}>
    <Pair lead={lead} who={person} what={thing} a={move&&beat===2?"focus":showing&&"reference"} b={showing&&"reference"}/>
    <Line hidden={reveal===0}><span className={scene.build}>
      {lead} <span data-show={reveal>0} aria-hidden={reveal===0}>
        <Part tone={move&&beat===1||id==="toZh"&&beat===1?"focus":marked&&"reference"} note={move?"给什么":"直接宾语"}>{thing}</Part>
      </span>{" "}
      <span className={s.phrase} data-show={reveal>2} aria-hidden={reveal<3}>
        <Part tone={marked&&"focus"} note="介词短语">
          <span className={move?scene.added:undefined}>{cake?"for":"to"}</span>{" "}{person}
        </Part>.
      </span>
    </span></Line>
  </div>;
}

function Recap({id,beat}:Step){
  function tone(row:number,person:boolean):Tone{
    if(id==="recall")return false;
    if(id==="rule")return beat===(person?1:2)?"focus":"reference";
    if(person&&id==="things")return "reference";
    if(!person&&id==="people")return false;
    return row===beat?"focus":row<beat&&"reference";
  }
  const example=id==="rule"&&beat===3;
  return <div className={s.compare}>
    <Pair lead="Ben shows" who="Mia" what="a photo" a={tone(1,true)} b={tone(1,false)} person="给谁看" thing="看什么"/>
    <Pair lead="They make" who="Mia" what="a cake" a={tone(2,true)} b={tone(2,false)} person="为谁做" thing="做什么"/>
    <div className={scene.reminder} aria-hidden={!example} lang="zh">
      介词和人名一起读 <span lang="en">to Ben</span> · <span lang="en">for Mia</span>
    </div>
  </div>;
}

export default function DoubleObjectBoard(props:StructureProps){
  const {id,phase,elapsed,cues}=props;
  const step={id,beat:timing.beat(phase,id,elapsed)};
  const intro=["welcome","longer","gallery","try","birthday","dad","compare"].includes(id);
  return <div className={s.board}>
    {intro?<Intro text={cues.find(c=>c.id===id)!.lines[0]}/>:
      phase===0?<MapExample props={props} beat={step.beat}/>:phase===1?<Photo {...step}/>:
      phase===2?<Birthday {...step}/>:phase===3?<Order {...step}/>:<Recap {...step}/>}
  </div>;
}
