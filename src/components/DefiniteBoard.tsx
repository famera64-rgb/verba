import LessonDoor from "./LessonDoor";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {timeBoard,Lines,TextLine,ScriptLines,type TimeFrame} from "./TimeBoard";
import {Bag,StillLife} from "./NounScenes";
import s from "./FifthBoard.module.css";

function FollowBag({p,b}:TimeFrame){
  const {id}=p;
  const lift=useBoardMotion(p,id==="counter",5.36,1.04);
  if(["ticket","ticketLine","ticketZh"].includes(id))return <Lines>
    <TextLine text="I bought a ticket." focus={id==="ticketZh"&&"a ticket"}/>
    <TextLine text={id==="ticket"?"___ ticket was expensive.":"The ticket was expensive."} focus={id==="ticketZh"&&"The ticket"}/>
  </Lines>;
  const single=id==="heavy"||id==="identify"||id==="the";
  const dim=single?.34:1;
  return <div className={s.figure}>
    <StillLife label={id==="counter"?"柜台上有几个袋子":"拿起了中间的袋子"}>
      <g transform="translate(-78 0)" opacity={dim}><Bag tone="sand"/></g>
      <g transform={`translate(0 ${-14*(id==="counter"?lift:1)})`}><Bag tone="pine"/></g>
      <g transform="translate(78 0)" opacity={dim}><Bag/></g>
    </StillLife>
    <div className={s.sentence} data-hold={id==="counter"} lang="en">I picked up <Part tone={id==="one"?"focus":id==="identify"&&b===1&&"reference"}>a bag</Part>.</div>
    <div className={s.sentence} data-hold={!single} lang="en"><Part tone={(id==="identify"&&b===1||id==="the")&&"focus"}>
      <span data-emphasis={id==="identify"&&b>=2}>The</span> bag</Part> was heavy.</div>
    <span className={s.gloss}>{id==="the"?"定冠词 · 听者知道是哪一个":"　"}</span>
  </div>;
}

function Shared({p,b}:TimeFrame){
  const {id}=p;
  const close=useBoardMotion(p,id==="answer",3.54,1.49);
  if(["room","door","shared","answer"].includes(id))return <Lines>
    <LessonDoor kind="room" open={1-close}/>
    <TextLine text="Could you close the door?" hidden={id==="room"} focus={(id==="shared"||id==="answer")&&"the door"}/>
    <span className={s.gloss}>{id==="answer"?"双方都知道是哪一扇":"　"}</span>
  </Lines>;
  if(id==="window")return <ScriptLines p={p}/>;
  const any=id==="any"||id==="anyZh";
  return <Lines label={id==="windowZh"&&b?"好几扇窗，打开任意一扇":id==="anyZh"?"看你想让对方开哪一扇":"　"}>
    <Line>Please open <Part tone={id==="anyZh"?"reference":id==="windowZh"&&!b&&"focus"} note={id==="anyZh"?"知道是哪扇":undefined}>the</Part> window.</Line>
    <Line hidden={!any}>Please open <Part tone={id==="anyZh"&&"focus"} note="任意一扇">a</Part> window.</Line>
  </Lines>;
}

function Groups({p,b}:TimeFrame){
  const {id}=p;
  if(id==="garden"||id==="cup"||id==="cupLine")return <ScriptLines p={p}/>;
  if(["water","general","waterZh","specific"].includes(id))return <Lines>
    <TextLine text="Water is important." focus={id==="waterZh"&&"Water"}/>
    <TextLine text="The water in this glass is cold." hidden={id!=="specific"} focus={id==="specific"&&(b?"The water":"in this glass")}/>
  </Lines>;
  const group=id==="group";
  const all=id==="all"||id==="dogs"||id==="zero";
  return <Lines label={group?"院子里的那一群":all?"一般常识":"　"}>
    <Line><span data-light={all}><Part tone={group&&b>0&&"focus"}>The dogs</Part> <Part tone={group&&!b&&"focus"}>in our garden</Part> are asleep.</span></Line>
    <Line hidden={!all||id==="all"}><Part tone={id==="zero"&&"focus"} note={b?"复数 · 零冠词":undefined}>Dogs</Part> need exercise.</Line>
  </Lines>;
}
function Typical({p,b}:TimeFrame){
  const {id}=p;
  if(["pair","class","child","waiting"].includes(id))return <ScriptLines p={p}/>;
  if(id==="contrast")return <Lines>
    <TextLine text="A child needs sleep."/>
    <TextLine text="A child is waiting outside." focus="A child" note="一个孩子"/>
  </Lines>;
  const child=id==="classZh";
  return <Lines>
    <TextLine text={child?"A child needs sleep.":"Dogs need exercise."} focus={child?"A child":id==="generic"&&"Dogs"}/>
    <TextLine text={child?"Children need sleep.":"A dog needs exercise."} hidden={id==="single"||child&&!b} focus={child?"Children":id==="generic"&&"A dog"}/>
  </Lines>;
}
function Recall({p:{id},b}:TimeFrame){
  const sum=id==="sum",generic=sum&&b>1;
  return <Lines compact>
    <TextLine text={id==="prompt"?"I picked up ___ bag.":"I picked up a bag."} focus={sum&&!b&&"a bag"}/>
    <TextLine text={sum||id==="weight"?"The bag was heavy.":"___ bag was heavy."} focus={sum&&b===1&&"The bag"}/>
    <TextLine text="Dogs need exercise." focus={generic&&"Dogs"} hidden={!generic}/>
  </Lines>;
}

export const definiteBoard=timeBoard({
  "0:identify":[2.35,7.1],"1:room":[4.18],"1:windowZh":[4.17],
  "2:group":[3.35],"2:zero":[5.57],"2:specific":[4.24],"3:classZh":[5.54],"4:sum":[3.6,10.3]
},[FollowBag,Shared,Groups,Typical,Recall],{
  "0:identify":[[1,1],[2,2]],"1:room":[[1,2]],"1:windowZh":[[1,2]],"2:zero":[[1,2]],"2:specific":[[1,2]],"4:sum":[[1,2],[2,4]]
});
