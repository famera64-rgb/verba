import {Line,Part,useBoardMotion} from "./StructureBoard";
import {timeBoard,Lines,TextLine,ScriptLines,Prompt,type TimeFrame} from "./TimeBoard";
import {StillLife,Bag,Served} from "./NounScenes";
import s from "./FifthBoard.module.css";

function AnyBag({p,b}:TimeFrame){
  const id=p.id;
  if(id==="pen"||id==="borrow"||id==="penZh")return <Lines><TextLine text={id==="pen"?"Can I borrow ___?":"Can I borrow a pen?"} focus={id==="penZh"&&"a pen"}/></Lines>;
  const plural=["plural","bags","zh"].includes(id);
  return <div className={s.figure}>
    <StillLife label="柜台上的袋子"><Served count={plural?2:3} spread={66}><Bag/></Served></StillLife>
    <div className={s.sentence} data-hold={id==="ask"} lang="en">I need <Part tone={(id==="open"&&b>0||id==="article"||id==="zh")&&"focus"}>a</Part> bag.</div>
    <div className={s.sentence} data-hold={!plural} lang="en">I need <Part tone={id==="zh"&&"focus"}>two bags</Part>.</div>
    <span className={s.gloss}>{id==="article"?"不定冠词 · 不指定哪一个":id==="ask"?"哪一个都可以":"　"}</span>
  </div>;
}
function FirstSound({p,b}:TimeFrame){
  const {id}=p;
  if(["listen","first","second","hear","rule"].includes(id))return <Lines>
    <TextLine text="I need a bag." focus={id==="hear"&&b>0&&"a"}/>
    <TextLine text="I’d like an apple." focus={id==="hear"&&b>0&&"an"} hidden={id==="listen"||id==="first"}/>
  </Lines>;
  if(["words","appleWord","sounds","aBag","both"].includes(id)){
    const explain=id==="sounds",join=id==="aBag"||id==="both";
    return <Lines>
      <Line><span data-hold={!join&&(!explain||!b)} data-emphasis={explain&&b===1}>a </span><Part tone={explain&&b<2&&"focus"} note="辅音 /b/">b</Part>ag</Line>
      <Line hidden={id==="words"}><span data-hold={!join&&(!explain||b<3)} data-emphasis={explain&&b===3}>an </span><Part tone={explain&&b>=2&&"focus"} note="元音 /æ/">a</Part>pple</Line>
    </Lines>;
  }
  if(["blind","hour","hearHour","campus","university","hearUni"].includes(id)){
    const hour=["blind","hour","hearHour"].includes(id);
    return <Lines label="先听开头的声音"><Prompt>{hour?"一小时":"一所大学"}</Prompt></Lines>;
  }
  if(id==="anHour"||id==="silent")return <Lines label="一小时">
    <Line><Part tone={id==="silent"&&b===2&&"focus"}>an</Part>{" "}<span data-light={id==="silent"&&b>=1}>h</span><Part tone={id==="silent"&&b>=1&&"focus"} note="元音 /aʊ/">ou</Part>r</Line>
  </Lines>;
  if(id==="aUni")return <Lines label="一所大学"><Line>a university</Line></Lines>;
  return <Lines label="一所大学">
    <Line hidden={id==="glide"&&!b}><span data-emphasis={id==="listenFirst"}>y</span>ou</Line>
    <Line><span data-hold={id==="compare"||id==="campusWord"}>a </span><Part tone={id==="listenFirst"&&"focus"} note="辅音 /j/">u</Part>niversity</Line>
  </Lines>;
}

function Insert({p,b}:TimeFrame){
  const {id}=p;
  const insert=useBoardMotion(p,id==="old",3.85,1.12);
  if(id==="green"||id==="greenLine"||id==="book")return <ScriptLines p={p}/>;
  if(id==="greenZh")return <Lines>
    <Line>an apple</Line>
    <Line>a <Part tone="focus" note="辅音 /ɡ/">green</Part> apple</Line>
  </Lines>;
  if(id==="complete"||id==="meaning")return <Lines>
    <TextLine text="I found an old book." focus={id==="meaning"&&"an old"}/>
  </Lines>;
  const adding=id==="old"&&b>0,ready=id==="vowel"&&b>0;
  return <Lines>
    <Line>I found a book.</Line>
    <Line hidden={id==="found"||id==="old"&&!adding}>I found <span className={s.article} data-ready={ready}>{ready?"an":"…"}</span>{" "}
      <span style={{display:"inline-block",opacity:id==="old"?insert:1,transform:id==="old"?`translateY(${(1-insert)*.75}em)`:undefined}}>
        <Part tone={(adding||id==="next"||id==="vowel"&&!ready)&&"focus"} note={id==="vowel"?"元音开头":undefined}>old</Part>
      </span> book.</Line>
  </Lines>;
}

function Recall({p:{id},b}:TimeFrame){
  const sum=id==="sum";
  return <Lines label={sum?["没指定哪一个","听紧挨着的词","辅音前用 a，元音前用 an"][b]:"　"}>
    <TextLine text={id==="prompt"?"I’d like ___ apple.":"I’d like an apple."} focus={sum&&(b===1?"apple":b===2&&"an")}/>
    <TextLine text={sum||id==="green"?"I’d like a green apple.":"I’d like ___ green apple."} focus={sum&&(b===1?"green":b===2&&"a")}/>
  </Lines>;
}
export const indefiniteBoard=timeBoard({
  "0:open":[5.48],"0:article":[5.4],
  "1:hear":[3.06],"1:sounds":[2.57,3.73,6.16],"1:silent":[2.48,7.23],"1:glide":[3.45],
  "2:old":[4.04],"2:vowel":[2.42],"3:sum":[6.09,8.65]
},[AnyBag,FirstSound,Insert,Recall],{
  "0:open":[[1,2]],"0:article":[[1,2]],"1:hear":[[1,2]],"1:sounds":[[2,1]],"1:silent":[[1,2],[2,3]],"2:old":[[1,2]],"3:sum":[[1,2],[2,3]]
});
