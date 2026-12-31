import {Line,Part} from "./StructureBoard";
import {timeBoard,Lines,Prompt,ScriptLines,TextLine,type TimeFrame} from "./TimeBoard";
import s from "./ItineraryBoard.module.css";
import t from "./TimeBoard.module.css";

export const itinerary=timeBoard({
  "0:note":[2.42,3.97],"0:fixed":[1.92,4.55,7.94],"0:date":[1.86,3.22,5.73],
  "0:proof":[3.72],"0:compare":[.14,1.2,2.71,4.47,7.77],
  "1:intend":[2.42,5.22],"1:turn":[4.89],"1:respond":[1.32,2.86,5.66],"1:past":[.62,3.83],
  "2:emphasis":[1.96,6.37],"2:fine":[1.53,5.25],"2:sum":[1.16,5.31,6.14,6.87,7.56,9.36]
},[Timetable,MapOffer,Tomorrow],{"2:sum":[[2,1],[6,2]]});

function Timetable({p:{id},b}:TimeFrame){
  if(id==="when"||id==="proof")return <Lines label="周六 · 朋友的消息">
    <TextLine text="We’re meeting at eight." focus={id==="proof"&&!b&&"meeting"} note="约好碰头"/>
    <span className={t.caption} data-hold={!b}>发车时间要查车站时刻表</span>
  </Lines>;
  const intro=id==="note",wrap=id==="compare";
  const early=!intro&&["meet","date","compare"].includes(id);
  const train=!intro&&id!=="ticket";
  const showPast=wrap&&b===5;
  return <Lines>
    <span className={t.caption} data-emphasis={showPast||id==="date"&&b===1}>周六 · 出发</span>
    <div className={s.hours} data-simple={intro}>
      <div data-hold={intro?b<1:!early} data-emphasis={wrap&&b===1}><time>08:00</time><span data-hold={intro||!early}>碰头</span></div>
      <div data-hold={intro?b<2:!train} data-emphasis={wrap&&b===2}><time>09:00</time><span data-hold={intro||!train}>发车</span></div>
    </div>
    <Line hidden={!train}>The train <Part tone={(id==="fixed"&&!!b||wrap&&b===3)&&"focus"}
      note={wrap?"班次":b<2?"一般现在时":"公开时刻表"}>leaves</Part> at nine.</Line>
    <Line hidden={!early}>We<Part tone={(id==="date"&&b>=2||wrap&&b===4)&&"focus"} note={wrap?"约定":b<3?"现在进行时":"已经约好"}>’re meeting</Part> at eight.</Line>
  </Lines>;
}

function MapOffer({p,b}:TimeFrame){
  const {id}=p;
  if(["map","town"].includes(id))return <ScriptLines p={p}/>;
  if(id==="plan"||id==="intend")return <Lines label="到了那座城市以后">
    <TextLine text="I’m going to visit the museum." focus={b===1&&"’m going to"} note="打算"/>
    <span className={t.caption} data-hold={b<2}>这句话没有说是否订了票。</span>
  </Lines>;
  if(id==="past")return <Lines>
    <TextLine text="I’m going to visit the museum." focus={b===2&&"’m going to"} note="原有打算"/>
    <TextLine text="We need a map. — I’ll bring one." focus={b===1&&"’ll"} note="刚刚决定"/>
  </Lines>;
  return <Lines label="出发前的对话">
    <Line>We need <Part tone={id==="respond"&&b===2&&"reference"}>a map</Part>.</Line>
    <Line hidden={id==="need"||id==="turn"&&!b}>
      {id==="turn"?<span data-light>bring <span lang="zh" className={t.caption}>带来</span></span>:
        <>I<Part tone={b===3&&"focus"}>’ll</Part> bring <Part tone={(b===1||b===2)&&"focus"}>one</Part>.</>}
    </Line>
  </Lines>;
}

function Tomorrow({p,b}:TimeFrame){
  const {id}=p;
  if(id==="sam")return <Prompt>明天见山姆</Prompt>;
  if(id==="can")return <ScriptLines p={p}/>;
  if(id==="sum"&&b>0)return <Lines compact label="周六 · 同一次行程">
    <TextLine text="The train leaves at nine." focus={b===2&&"leaves"}/>
    <TextLine text="We’re meeting at eight." focus={b===3&&"’re meeting"}/>
    <TextLine text="I’m going to visit the museum." focus={b===4&&"’m going to"}/>
    <TextLine text="We need a map. — I’ll bring one." focus={b===5&&"’ll"}/>
  </Lines>;
  const intention=id==="emphasis"&&b===2||id==="fine"&&b===1;
  const appointment=id==="emphasis"&&b===1||id==="fine"&&b===2;
  return <Lines label="明天见山姆">
    <TextLine text="I’m going to meet Sam tomorrow." focus={intention&&"’m going to meet"} note="侧重打算"/>
    <TextLine text="I’m meeting Sam tomorrow." focus={appointment&&"’m meeting"} note="侧重约定" hidden={id==="one"||id==="zh"}/>
  </Lines>;
}
