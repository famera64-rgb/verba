import {Part,Line,useBoardMotion} from "./StructureBoard";
import {Lines,ScriptLines,TextLine,timeBoard,type TimeFrame} from "./TimeBoard";
import {Bag} from "./NounScenes";
import s from "./FifthBoard.module.css";

function Row({rank=0,all=false,fourth=0,lift=0,sweep=0}:{
  rank?:number;all?:boolean;fourth?:number;lift?:number;sweep?:number;
}){
  const pitch=77-fourth*14;
  return <svg className={s.picture} viewBox="0 0 260 105" role="img"
    aria-label={(fourth>.5?"四":"三")+"个包，从左往右"+(rank?"，指出第"+rank+"个":"")} fill="none">
    <g transform="translate(130 78)" strokeLinecap="round" strokeLinejoin="round">
      {[1,2,3,4].map(index=>{
        const target=index===rank;
        return <g key={index} transform={"translate("+((index-2-fourth/2)*pitch)+" "+(target?-lift*10:0)+")"}
          opacity={index===4?fourth:1}>
          <g className={s.object} data-dim={!!rank&&!target} transform={"scale("+(0.86-fourth*.14)+")"}><Bag/></g>
        </g>;
      })}
      <path d="M-105 4H105" stroke="var(--rule)"/>
      {sweep>0&&<g stroke="var(--green)" strokeWidth="1.6">
        <path d={"M-99 16h"+sweep*198}/>
        <path d="M-5-4L0 0L-5 4" transform={"translate("+(-99+198*sweep)+" 16)"}/>
      </g>}
      <path className={s.object} opacity={all?1:0} d="M-100 11v5h200v-5" stroke="var(--green)" strokeWidth="2"/>
    </g>
  </svg>;
}

function Select({p,b}:TimeFrame){
  const {id}=p;
  const sweep=useBoardMotion(p,id==="one",2.89,1.46);
  const pick=useBoardMotion(p,id==="place",.04,.72);
  if(id==="choose")return <ScriptLines p={p}/>;
  const compare=id==="place"||id==="single";
  const before=id==="arrive"||id==="one";
  const all=id==="count"||id==="three"||id==="place"&&b===1||id==="single"&&b===1;
  const target=id==="right"||id==="place"&&b!==1||id==="single"&&b>1;
  return <div className={s.figure}>
    <Row all={all} rank={target?3:0} sweep={sweep} lift={id==="place"&&!b?pick:1}/>
    <div className={s.gloss}>{id==="count"&&b?"基数词 · 有几个":id==="one"?"从左往右":id==="place"&&b>=2?"序数词 · 第几个":
      id==="right"?"只拿一个":"　"}</div>
    <div className={s.sentence} lang="en" data-hold={before||!all&&!compare}>
      We have <Part tone={id==="count"||id==="place"&&b===1?"focus":false}>three</Part> bag<span data-emphasis={id==="single"&&b===1}>s</span>.
    </div>
    <div className={s.sentence} lang="en" data-hold={id!=="third"&&!target&&!compare}>
      Take <span data-emphasis={id==="single"&&b===3}>the</span>{" "}
      <Part tone={id==="place"&&b!==1||id==="right"?"focus":false}>third</Part> <span data-emphasis={id==="single"&&b===2}>bag</span>.
    </div>
  </div>;
}

const names=["first","second","third"];
function Ending({word,mark}:{word:string;mark:boolean}){
  return <>{word.slice(0,-2)}<span data-emphasis={mark}>{word.slice(-2)}</span></>;
}
function Spell({p,b}:TimeFrame){
  const {id}=p;
  const arrival=useBoardMotion(p,id==="more",.4,.8);
  if(id==="row")return <ScriptLines p={p}/>;
  if(id==="twelfth"||id==="rowZh")return <Lines label="第十二排">
    <Line>the <Ending word="twelfth" mark={id==="rowZh"&&!b}/> row</Line>
    <Line hidden={id==="twelfth"}>11th　12<span data-emphasis={!b}>th</span>　13th</Line>
    <Line hidden={!b}>2nd　22<span data-emphasis>nd</span></Line>
  </Lines>;
  if(id==="teens")return <Lines label="看最后两位">
    <Line>11<span data-emphasis={b>0}>th</span>　12…　13<span data-emphasis={b>0}>th</span></Line>
    <Line>21st　22nd　23rd</Line>
  </Lines>;
  if(id==="ticket"||id==="twenty")return <Lines>
    <Line>twenty-<span data-emphasis={id==="ticket"&&!b}>one</span></Line>
    <Line hidden={id==="ticket"&&!b}>twenty-<span data-emphasis>first</span>　<span data-hold={id==="ticket"&&b<2}>21<span data-emphasis>st</span></span></Line>
  </Lines>;
  if(id==="notice"||id==="fifth"||id==="fifthWord"){
    const stage=id==="notice"?-1:id==="fifthWord"?3:b;
    const start=id==="notice"&&!b;
    return <Lines compact label={start?"第四":stage<0?"再看第五的拼写":["看末尾的 ve","把 ve 换成 f","再加 th","第五"][stage]}>
      <Line><span data-light={!start}>four　→　four<span data-emphasis={start}>th</span>　4<span data-emphasis={start}>th</span></span></Line>
      <Line hidden={start}>fi<span className={s.remove} data-out={stage>0} data-emphasis={stage===0}>ve</span>
        <span data-hold={stage<1}>　→　fi<span data-emphasis={stage===1}>f</span><span className={s.change}
          data-visible={stage>1} data-mark={stage===2}>th</span></span>
        <span data-hold={stage<3}>　5<span data-emphasis>th</span></span>
      </Line>
    </Lines>;
  }
  if(["more","four","fourth"].includes(id)){
    const show=id!=="more"||b>0;
    return <div className={s.figure}>
      <Row fourth={id==="more"?arrival:1} rank={id==="more"&&!b?0:4}/>
      <div className={s.sentence} lang="en">
        <span data-emphasis={id==="four"}>four</span><span data-hold={!show}>　→　four<span data-emphasis={show&&id!=="four"}>th</span></span>
      </div>
    </div>;
  }
  const rank=names.indexOf(id)+1;
  const compare=id==="three",short=compare&&b>0;
  return <div className={s.figure}>
    <Row rank={rank} lift={1}/>
    <div className={s.order} lang="en">
      {names.map((word,i)=><div data-hold={!compare&&i>=rank} key={word}>
        <div data-emphasis={i===rank-1}><Ending word={word} mark={short}/></div>
        <div data-hold={!short}>{i+1}<span data-emphasis>{word.slice(-2)}</span></div>
      </div>)}
    </div>
  </div>;
}

function Calendar({p,b}:TimeFrame){
  const {id}=p;
  if(id==="date")return <ScriptLines p={p}/>;
  if(id==="left"||id==="howLong"||id==="days")return <Lines label={id==="days"?(b?"日期 · 第三天":"时长 · 共三天"):"　"}>
    <TextLine text={id==="howLong"?"three days":"We have three days left."} focus={id!=="howLong"&&!b&&"three days"}/>
    <TextLine text="Our picnic is on May third." hidden={id!=="days"} focus={b>0&&"May third"}/>
  </Lines>;
  const second=id==="meet"||id==="meetZh",word=second?"second":"third";
  return <div className={s.figure}>
    <svg className={s.picture} viewBox="0 0 260 105" role="img" aria-label={second?"五月二日":"五月三日"}>
      <rect x="90" y="10" width="80" height="89" rx="9" fill="var(--green)"/>
      <rect x="92" y="40" width="76" height="57" rx="7" fill="#fffcf3"/>
      <text x="130" y="31" fontSize="17" fontWeight="600" fill="white" textAnchor="middle">May</text>
      <text x="130" y="83" fontSize="43" fill="var(--green)" textAnchor="middle" fontFamily="var(--font-reading)">{second?2:3}</text>
    </svg>
    <div className={s.sentence} lang="en" data-hold={id==="plan"}>{second?"Let’s meet":"Our picnic is"} on May{" "}
      <Part tone={id==="meetZh"||id==="day"&&b>0?"focus":false}>{word}</Part>.</div>
  </div>;
}
function Recall({p,b}:TimeFrame){
  const {id}=p;
  if(id==="prompt")return <ScriptLines p={p}/>;
  return <Lines compact label={id==="sum"?(b===0?"数量":b===1?"位置":"这个月的第几天"):"　"}>
    <TextLine text="three bags" focus={id==="sum"&&!b&&"three"}/>
    <TextLine text="the third bag" hidden={id==="count"} focus={b===1&&"third"}/>
    <TextLine text="May third" hidden={id==="count"||id==="place"} focus={b>=1&&"third"}/>
  </Lines>;
}
export const ordinalBoard=timeBoard({
  "0:count":[4.14],"0:place":[1.52,3.25],"0:single":[1.92,4.15,7.59],
  "1:three":[4.96],"1:more":[4.36],"1:notice":[3.59],"1:fifth":[1.76,2.94],
  "1:ticket":[2.8,4.62],"1:teens":[6.08],"1:rowZh":[4.81],"2:day":[4.42],"2:days":[1.34],
  "3:sum":[3.48,6.53]
},[Select,Spell,Calendar,Recall],{
  "0:single":[[2,2]],"1:three":[[1,2]],"1:notice":[[1,1]],"1:teens":[[1,1]],
  "2:day":[[1,2]],"3:sum":[[1,1],[2,2]]
});
