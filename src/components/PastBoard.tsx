import {motion,useReducedMotion} from "framer-motion";
import {timeBoard,Lines,TextLine,ScriptLines,Prompt,type TimeFrame} from "./TimeBoard";
import {Line,Part} from "./StructureBoard";
import {Letters,SentenceAssembly} from "./VerbSpelling";
import {BusStop} from "./TimeScenes";
import spell from "./VerbSpelling.module.css";
import s from "./PastBoard.module.css";
import t from "./TimeBoard.module.css";

export const past=timeBoard({
  "0:call":[4.7],"0:anchor":[1.1],"0:where":[1.55],"0:event":[1.9],"0:past":[5.65,7.1],
  "1:back":[1.45,4.4],"1:singular":[.75,4.5,6.9],"1:were":[2.9,4.8],"1:reply":[2.1,4.1],
  "2:train":[3.48],"2:ed":[1.6,2.88,4.25],"2:voice":[1.5,3.7],"2:sound":[1.72,3.5],
  "2:arrive":[2.05,4.4,6.55,7.54,8.42],"2:try":[1.4,3.45,5.8,6.92,8.18,9.29],
  "2:keep":[1.04,3.51,5.4],"2:stop":[5.95,8.34],"2:double":[2.2,4.36,5.48],"2:planZh":[1.8,2.8],
  "3:instead":[4.45,6.4],"3:lookup":[.92,2.42,4.37],"3:insert":[1.21],"3:travel":[4.45,5.95],
  "3:same":[.42,2.36,4.96],"3:homeZh":[1.35],
  "4:prompt":[3.65,5.24,7.48],"4:sum":[4.24,7.32,10.63,14.65]
},[Yesterday,PastBe,Regular,Lookup,Journey],{"4:sum":[[1,2],[3,4],[4,5]]});

function Yesterday({p,b}:TimeFrame){
  const {id}=p;
  if(id==="call")return <Lines>
    <BusStop clock={p} mode="road"/>
    <span data-hold={!b}><Prompt>昨晚怎么回家？</Prompt></span>
  </Lines>;
  const recent=id==="anchor"&&!b;
  const first=id==="where"&&b||id==="past"&&b===1;
  const second=id==="event"&&b||id==="past"&&b===2;
  return <Lines>
    <div className={s.dates} data-recent={recent} lang="zh"><span>昨晚</span><span>现在</span></div>
    <Line hidden={id==="anchor"}>I <Part tone={!!first&&"focus"} note="在哪里">was</Part> at the station.</Line>
    <Line hidden={["anchor","me","where"].includes(id)}>We <Part tone={!!second&&"focus"} note="发生的事">missed</Part> the train.</Line>
  </Lines>;
}

function PastBe({p,b}:TimeFrame){
  const {id}=p;
  if(["you","answer","reply"].includes(id))return <Line>
    <Part tone={b===1&&"focus"}>You</Part>{" "}<Part tone={b===2&&"focus"} note="过去">{id==="you"?"___":"were"}</Part> at the station too.
  </Line>;
  const friends=["join","friends","were"].includes(id);
  const back=id==="back"&&b>0||id==="was"||id==="singular";
  if(friends||id==="singular"&&b>1)return <Lines>
    <Line>{friends?"I":"She"} <Part tone={!friends&&b===3?"focus":friends&&b>0&&"reference"} note="I · he · she · it">was</Part> at the station.</Line>
    <Line hidden={!friends||id==="join"}>My friends <Part tone={!!b&&"focus"} note={b===2?"you · we · they":"we · they"}>were</Part> there too.</Line>
  </Lines>;
  return <Lines>
    <Line>I <Part tone={back&&"reference"} note="现在">am</Part> at the station.</Line>
    <Line hidden={!back}>I <Part tone={(id==="was"||id==="singular"&&!!b||id==="back"&&b===2)&&"focus"} note="昨晚">was</Part> at the station.</Line>
  </Lines>;
}

function Regular({p,b}:TimeFrame){
  const {id}=p;
  if(["play","plan","hearPlan","planSound"].includes(id))return <ScriptLines p={p}/>;
  if(id==="keep")return <Lines>
    <Line hidden={b<2}>t<Part tone={b===3&&"focus"}>r</Part>y　→　tried</Line>
    <Line>pl<Part tone={b===3&&"focus"}>a</Part>y　→　play<Part tone={b===1&&"focus"}>ed</Part></Line>
  </Lines>;
  if(id==="planned"||id==="planZh")return <Line>We plan<Part tone={b===1&&"focus"}>n</Part><Part tone={b===2&&"focus"}>ed</Part> a trip.</Line>;
  if(id==="voice"||id==="wait"||id==="sound"){
    const show=id!=="voice"||b===2;
    return <Lines>
      <Line>We miss<Part tone={id==="voice"&&b===1?"focus":id==="sound"&&b===2&&"reference"}>ed</Part> the train.</Line>
      <Line hidden={!show}>We wait<Part tone={id==="sound"&&!!b&&"focus"}>ed</Part>.</Line>
    </Lines>;
  }
  const trying=id==="try"&&b>0;
  const arriving=id==="arrival"||id==="try"||id==="arrive"&&b>0;
  const doubled=id==="double";
  if(trying||doubled||id==="stop")return <div className={spell.board}>
    {trying?<><span className={t.caption}>尝试</span>
      <Letters base="try" change="replace" inspect={b===2?"before":undefined} edit={b>=3} join={b>=4}
        ending={b>=5?"ed":""} attached={b>=6}/></>:
      <><span className={t.caption}>停下</span>
        {!doubled?<Line>st<Part tone={b===1&&"focus"} note="短元音">o</Part><Part tone={b===2&&"focus"} note="一个辅音字母">p</Part></Line>:
          <Letters base="stop" change="double" join={b>=1} ending={b>=2?"ed":""} attached={b>=3}/>}</>}
  </div>;
  const ready=arriving?(id!=="arrive"||b>=3):id==="ed"&&b>=1||id==="missed"||id==="arrive";
  const inPlace=arriving?(id!=="arrive"||b===5):id==="train"&&!b||id==="ed"&&b===3||id==="missed"||id==="arrive";
  const original=id==="train"&&!b;
  return <div className={spell.board}>
    <SentenceAssembly key={arriving?"arrive":"miss"} base={arriving?"arrive":"miss"} result={arriving?"arrived":"missed"}
      prefix="We" suffix={arriving?" late.":" the train."} placed={inPlace}
      inspect={id==="arrive"&&b===2?"before":undefined}
      ending={original||ready?(arriving?"d":"ed"):""}
      attached={inPlace||(arriving?b>=4:id==="ed"&&b>=2)}/>
  </div>;
}

const rows=[["take","took","taken"],["go","went","gone"],["leave","left","left"]];
type Pick={value:string;locked:boolean;choose:(v:string)=>void};
function Table({count,column=-1,choose,example}:{count:number;column?:number;choose?:Pick;example?:React.ReactNode}){
  return <table className={s.table} aria-label="动词变化">
    <thead><tr>{["原形","过去式","过去分词"].map((title,i)=><th scope="col" key={title} data-on={i===column}>{title}</th>)}</tr></thead>
    <tbody>{(choose?[rows[1]]:rows.slice(0,count)).map(forms=><tr key={forms[0]}>
      {forms.map((word,c)=><td key={c} lang="en" data-on={column===c}>
        {choose?<button type="button" disabled={choose.locked} aria-pressed={choose.value===word}
          onClick={()=>choose.choose(word)}>{word}</button>:word==="took"&&example?example:word}
      </td>)}
    </tr>)}</tbody>
  </table>;
}

export function PastChoice(props:Pick){
  return <Lines>
    <Table count={1} choose={props}/>
    <Line>We <Part tone={props.locked&&"focus"}>{props.locked?props.value:"___"}</Part> home.</Line>
  </Lines>;
}

function Lookup({p,b}:TimeFrame){
  const {id}=p;
  const reduced=useReducedMotion();
  const extra=id==="same"||id==="travel"&&b>0;
  const inserted=id==="insert"&&b===1||id==="bus"||id==="travel";
  const word=<motion.span layoutId={reduced?undefined:"took-example"} className={s.mover}
    transition={{layout:{duration:.78,ease:[.28,.02,.25,1]}}}>took</motion.span>;
  if(id==="went")return <ScriptLines p={p}/>;
  if(id==="home"||id==="homeZh")return <TextLine text="We went home." focus={!!b&&"went"} note="go 的过去式"/>;
  if(id==="instead"&&b<2)return <Lines label="昨晚 · 后来呢？"><Line hidden={!b}>take</Line></Lines>;
  if(extra)return <Lines>
    <Table count={id==="travel"&&b===1?2:3} column={id==="same"&&b===3?1:-1}/>
    <span className={t.caption} data-hold={id!=="same"}>{b===1?"leave 的后两格相同":b===2?"go 的后两格不同":"讲这次经历，用过去式"}</span>
  </Lines>;
  const move=id==="insert"||inserted;
  return <Lines>
    <Table count={1} column={id==="lookup"?b-1:move&&!inserted?1:-1} example={move&&!inserted?word:null}/>
    <Line hidden={!move}>We <span className={s.gap}>{inserted?word:"___"}</span> a bus.</Line>
  </Lines>;
}

function Journey({p:{id},b}:TimeFrame){
  if(id==="prompt")return <Lines label="昨晚">
    {["I · be at the station","we · miss the train","we · take a bus"].map((hint,i)=>
      <span key={hint} data-hold={b<=i} className={t.cue} lang="en">{hint}</span>)}
  </Lines>;
  return <Lines label={<span data-emphasis={b===1}>昨晚</span>}>
    <TextLine text="I was at the station." focus={b===2&&"was"}/>
    <TextLine text="We missed the train." focus={b===3&&"missed"} hidden={id==="start"}/>
    <TextLine text="We took a bus." focus={b===4&&"took"} hidden={id==="start"||id==="next"}/>
  </Lines>;
}
