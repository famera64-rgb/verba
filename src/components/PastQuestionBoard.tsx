import {Line,Part,useBoardMotion} from "./StructureBoard";
import {Lines,Prompt,ScriptLines,timeBoard,TextLine,type TimeFrame} from "./TimeBoard";
import s from "./PastBoard.module.css";
import t from "./TimeBoard.module.css";

export const pastQuestions=timeBoard({
  "0:rumour":[2.6,4.03],"0:front":[2.5,4.04,6.92],"0:short":[3.1,4.7,6.04,7.16],
  "0:plural":[2.35,4.8],"0:theyZh":[1.95,3.72],
  "1:check":[1.57],"1:help":[.69,1.95,5.85,7.1],"1:listen":[3.66,5.5],
  "1:affirm":[2.33,4.52],"1:another":[1.94,3.49],"1:parkZh":[2.94,4.45],
  "2:noMiss":[2.92,6.58],"2:wasNot":[1.98,3.32,4.78],"2:didNot":[2.23,3.65,6.42,7.49],
  "2:compare":[3.73,6.49],"2:earlyZh":[1.81],
  "3:visit":[1.42],"3:turn":[2.68],"3:sum":[1.74,6,8.1,10.8,12.62]
},[MoveBe,AskDid,Repair,Reply],{"3:sum":[[2,2],[5,4]]});

function MoveBe({p,b}:TimeFrame){
  const {id}=p;
  const pos=useBoardMotion(p,id==="front",5.68,1.16);
  const u=id==="was"?1:pos;
  const question=u>.55;
  if(id==="rumour")return <Lines label="昨天 · 两条待核实的消息">
    <span data-hold={b<1}><Prompt>她迟到了？</Prompt></span>
    <span data-hold={b<2}><Prompt>她没赶上火车？</Prompt></span>
  </Lines>;
  if(["they","theyLine","theyZh"].includes(id))return <Line>
    <Part tone={b===1?"focus":b===2&&"reference"}>{id==="they"?"___":"Were"}</Part>{" "}
    <Part tone={b===2&&"focus"}>they</Part> late?
  </Line>;
  if(id==="plural"&&b>0)return <Lines>
    <Line>She was late.</Line>
    <Line><Part tone={b===1&&"focus"}>They</Part>{" "}<Part tone={b===2&&"focus"}>were</Part> late.</Line>
  </Lines>;
  if(["short","no","plural"].includes(id)){
    const show=id!=="short"||b>0;
    return <Lines>
      <Line><Part tone={id==="short"&&b===2&&"reference"}>Was</Part> she late?</Line>
      <Line hidden={!show}>No, she <Part tone={!!b&&"focus"}>{id!=="short"||b===4?"wasn’t":b===3?"was not":b===2?"was ___":"___"}</Part>.</Line>
    </Lines>;
  }
  // The source stays still. On the copy, was travels above she so their
  // letters never intersect, including when paused midway through a seek.
  const show=id==="was"||id==="front"&&b>0;
  return <Lines>
    <Line>She <Part tone={show&&"reference"}>was</Part> late.</Line>
    <div className={s.swap} data-hold={!show} lang="en" aria-label={question?"Was she late?":"She was late."}>
      <span aria-hidden="true" style={{transform:"translateX("+u*100+"%)"}}>{question?"she":"She"}</span>
      <span aria-hidden="true" data-emphasis={b>1||id==="was"}
        style={{transform:"translate("+(-u*100)+"%,"+(-Math.sin(u*Math.PI)*1.31)+"em)"}}>{question?"Was":"was"}</span>
      <span aria-hidden="true">late{question?"?":"."}</span>
    </div>
  </Lines>;
}

function AskDid({p,b}:TimeFrame){
  const {id}=p;
  if(id==="first"||id==="second")return <ScriptLines p={p}/>;
  if(id==="another"&&b>0||id==="park"||id==="parkZh")return <Lines>
    <Line>She <Part tone={b===2&&"reference"}>went</Part> to the park.</Line>
    <Line hidden={id==="another"}>
      <Part tone={id==="parkZh"&&b===1&&"focus"}>Did</Part> she <Part tone={id==="parkZh"&&b===2&&"focus"}>go</Part> to the park?
    </Line>
  </Lines>;
  if(["affirm","yes","another"].includes(id))return <Lines>
    <Line><Part tone={id==="affirm"&&b===2&&"reference"}>Did</Part> she take the bus?</Line>
    <Line hidden={id==="affirm"&&!b}>Yes, she <Part tone={b===2&&"focus"}>{id==="affirm"&&b===1?"___":"did"}</Part>.</Line>
  </Lines>;
  const scaffold=id==="help";
  const show=scaffold&&b>0||id==="did"||id==="listen";
  const did=!scaffold||b>=2;
  const root=!scaffold||b>=4;
  const atDid=scaffold&&b===2||id==="listen"&&b===1;
  const atRoot=scaffold&&b===4||id==="listen"&&b===2;
  return <Lines>
    <Line>She <Part tone={id==="check"&&b?"focus":show&&"reference"} note={id==="check"?"过去式":undefined}>took</Part> the bus.</Line>
    <Line hidden={!show}><span className={s.reserve} data-emphasis={atDid}>
      <span data-hold={!did}>Did</span></span>{" "}she{" "}<span className={s.reserve} data-emphasis={atRoot}>
      <span data-hold={!root}>take</span></span> the bus?</Line>
  </Lines>;
}

function Repair({p,b}:TimeFrame){
  const {id}=p;
  if(["truth","miss","reply","leave"].includes(id)||id==="noMiss"&&b<2){
    if(id==="noMiss")return <Lines label={b?"原来她本来就打算坐公交车":undefined}>
      <Line>Did she miss the train?</Line><Line>No, she didn’t.</Line>
    </Lines>;
    return <ScriptLines p={p}/>;
  }
  if(id==="early"||id==="earlyZh")return <TextLine text="They didn’t leave early." focus={!!b&&"didn’t"}/>;
  const changeBe=id==="wasNot",changeDo=id==="didNot";
  const revised=changeBe?b>=2:id!=="noMiss";
  const expanded=changeBe&&b===2;
  const remove=changeDo&&b>=1||id==="correct"||id==="compare";
  const add=changeDo&&b>=2||id==="correct"||id==="compare";
  const root=changeDo&&b>=4||id==="correct"||id==="compare";
  return <Lines>
    <Line>She <Part tone={(changeBe&&!!b||id==="compare"&&b===1)&&"focus"}>
      {revised?(expanded?"was not":"wasn’t"):"was"}</Part> late.</Line>
    <Line>She{" "}
      <span className={s.add} aria-hidden={!add} data-in={add}><span><Part tone={(changeDo&&b===2||id==="compare"&&b===2)&&"focus"}>didn’t</Part>{" "}</span></span>
      <Part tone={changeDo&&b===4&&"focus"}>miss<span className={s.cut} aria-hidden={remove} data-cross={remove} data-shut={root}>ed</span></Part> the train.
    </Line>
  </Lines>;
}

function Reply({p,b}:TimeFrame){
  const {id}=p;
  if(id==="visit")return <Lines label="问一问朋友"><span data-hold={!b} className={t.cue} lang="en">you · go to the museum · yesterday</span></Lines>;
  if(id!=="sum"||!b)return <Lines>
    <Line>Did you go to the museum yesterday?</Line>
    <Line hidden={id!=="answer"&&id!=="sum"&&!(id==="turn"&&b)}>{id==="turn"?"Yes, I ___.":"Yes, I did."}</Line>
  </Lines>;
  return <Lines compact>
    <Line><Part tone={b===2?"focus":b===5&&"reference"}>Was</Part> she late?</Line>
    <Line>No, she <Part tone={b===5&&"focus"}>wasn’t</Part>.</Line>
    <Line><Part tone={b===3?"focus":b>=4&&"reference"}>Did</Part> she <Part tone={b===4&&"focus"}>take</Part> the bus?</Line>
    <Line>Yes, she <Part tone={b===5&&"focus"}>did</Part>.</Line>
  </Lines>;
}
