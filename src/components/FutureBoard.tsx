import {Line,Part} from "./StructureBoard";
import {Lines,TextLine,ScriptLines,timeBoard,type TimeFrame} from "./TimeBoard";
import {Bag,Forecast} from "./TravelScenes";
import s from "./TimeBoard.module.css";

export const future=timeBoard({
  "0:offer":[1.9,4.17,5.66],"0:root":[1.22,3.86,5.6],"0:carryZh":[1.48],
  "0:earlier":[1.42,3.9],"0:plan":[4.69,6.93],"0:compare":[.48,3.1,6.49],
  "1:form":[1.95,3.58,6.13],"1:switch":[2.09,3.76,7.62],"1:miaZh":[2.21,3.69],
  "2:think":[1.51,3.27,4.52,6.1],"2:look":[3.4],"2:sign":[1.35,4.65],"2:both":[.66],"2:reason":[.36,4.35],
  "3:ask":[4.2],"3:arrange":[1.43,3.96],"3:sum":[1.96,2.96,4.6,6.27,10]
},[Offer,Hotel,Rain,Speak],{"3:sum":[[4,2],[5,3]]});

function Offer({p,b}:TimeFrame){
  const {id}=p;
  if(id==="carry")return <ScriptLines p={p}/>;
  if(["station","case","weight","help"].includes(id)||id==="offer"&&b<2)return <Lines>
    <Bag p={p}/>
    <Lines compact>
      <Line hidden={id==="station"}>This bag is heavy.</Line>
      <Line hidden={id!=="help"&&id!=="offer"}>I<Part tone={b===1&&"focus"}>’ll</Part> help you.</Line>
    </Lines>
  </Lines>;
  if(id==="offer"||id==="root"){
    const root=id==="root";
    return <Lines label="听到朋友说包重，马上回应">
      <Line hidden={root&&b<2}>{root?<>Sam <Part tone={b===3&&"reference"}>will</Part></>:<>I<Part tone="reference">’ll</Part></>} help you.</Line>
      <Line>I <Part tone={b===3&&"focus"}>will</Part>{" "}
        <Part tone={root&&b===1&&"focus"} note="原形">help</Part> you.</Line>
    </Lines>;
  }
  if(id==="carryLine"||id==="carryZh")return <TextLine text="I’ll carry them." focus={!!b&&"carry"} note="原形"/>;
  if(id==="compare")return <Lines>
    <TextLine text="I’ll help you." focus={b===1&&"’ll"} note="当场答应"/>
    <TextLine text="I’m going to pack tonight." focus={b===2&&"’m going to"} note="早有打算"/>
  </Lines>;
  return <Lines label={id==="earlier"&&!b?"换个时间":"昨天已决定"}>
    <span className={s.caption} data-hold={id==="earlier"&&b<2}>今晚收行李</span>
    <Line hidden={id==="earlier"}>I<Part tone={b===1?"focus":b===2&&"reference"}>’m going to</Part>{" "}
      <Part tone={b===2&&"focus"} note="原形">pack</Part> tonight.</Line>
  </Lines>;
}

function Hotel({p,b}:TimeFrame){
  const {id}=p;
  if(id==="we"||id==="hotel")return <ScriptLines p={p}/>;
  if(id==="she"||id==="mia"||id==="miaZh")return <Lines label="一个人来打">
    <Line><Part tone={id==="miaZh"&&b===1&&"focus"}>Mia</Part>{" "}
      <span data-hold={id==="she"}><Part tone={b===2&&"focus"}>is</Part> going to call the hotel.</span></Line>
  </Lines>;
  const compare=id==="ours"||id==="switch";
  const seeB=id==="form"&&b>0||compare;
  return <Lines label="给酒店打电话">
    <Line hidden={compare&&b===0}>
      {compare?"I ":"I"}<Part tone={id==="form"&&b===1||compare&&b===2?"reference":false}>{compare?"am":"’m"}</Part> going to call the hotel.
    </Line>
    <Line hidden={!seeB}>{compare?"We ":"I "}
      <Part tone={b===2&&"focus"}>{compare?"are":"am"}</Part> going to{" "}
      <Part tone={compare&&b===3&&"focus"} note="原形">call</Part> the hotel.
    </Line>
  </Lines>;
}

function Rain({p,b}:TimeFrame){
  const {id}=p;
  if(id==="change"||id==="leave")return <ScriptLines p={p}/>;
  if(["told","seen","basis","reason"].includes(id)){
    const [sentence,...scenes]=p.cues.find(c=>c.id===id)!.lines;
    return <Lines>
      <Line>{sentence}</Line>
      {scenes.map((line,i)=><div key={line} className={s.caption} data-emphasis={id==="reason"&&b===2-i}>
        {line}{id==="reason"&&b===2-i&&(i?"　·　根据迹象预测":"　·　转述打算")}
      </div>)}
    </Lines>;
  }
  const expanded=id==="think"&&b>=2;
  const signs=id==="look"||id==="cloud"||id==="sign"||id==="both";
  const overlap=id==="both";
  return <Lines label={id==="weather"?"出门要带伞吗？":undefined}>
    <Forecast p={p}/>
    <Lines compact>
      <Line hidden={id==="weather"||signs&&!overlap}>I think it<Part tone={id==="think"&&b===2&&"reference"}>’ll</Part> rain.</Line>
      {signs?<Line hidden={id==="look"}>It<Part tone={id==="sign"&&b===2&&"focus"}>’s going to</Part> rain.</Line>:
        <Line hidden={!expanded}>I think it <Part tone={b===3&&"focus"}>will</Part>{" "}<Part tone={b===4&&"focus"}>rain</Part>.</Line>}
    </Lines>
    <span className={s.caption} data-hold={!(id==="sign"&&b>0||overlap&&b>0||id==="think"&&b===1)}>
      {id==="think"?"我的判断":overlap?"同一片天，两种预测都可以。":"眼前的迹象"}
    </span>
  </Lines>;
}

function Speak({p,b}:TimeFrame){
  const {id}=p;
  if(id==="ask"||id==="arrange"&&b>0)return <Lines label={id==="ask"?"朋友腾不出手":"早就打算今晚买票"}>
    <span className={s.cue} data-hold={id==="ask"?!b:b<2} lang="en">{id==="ask"?"I · open the door":"I · buy the tickets tonight"}</span>
  </Lines>;
  if(id==="sum"&&b===5)return <Lines label="还有一种用法 · 预测"><Forecast p={{...p,id:"both"}}/>
    <Line>I think it’ll rain.</Line><Line>It’s going to rain.</Line>
  </Lines>;
  return <Lines>
    <Line hidden={id==="buy"||id==="sum"&&!b}>I<Part tone={b===2&&"focus"} note="当场回应">’ll</Part>{" "}
      <Part tone={b===4&&"reference"}>open</Part> the door.</Line>
    <Line hidden={id==="door"||id==="arrange"}>I<Part tone={b===3&&"focus"} note="已有打算">’m going to</Part>{" "}
      <Part tone={b===4&&"focus"}>buy</Part> the tickets tonight.</Line>
  </Lines>;
}
