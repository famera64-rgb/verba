import {PencilLine,Music2,Mail,Footprints,BusFront,Map,Search,Smartphone,Users} from "lucide-react";
import {ExampleLine,Examples} from "./ExampleBoard";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import {Ending,AddWord} from "./WordChange";
import s from "./LittleWords.module.css";

// The same drawing survives the move from an active description to a byline.
// Draw the nib on the actual segment, never across a corner or through the page.
function Poster({draw,tape,credit}:{draw:number;tape:number;credit:number}){
  const x=draw<.5?75+104*draw:127+78*(draw-.5);
  const y=draw<.5?54-60*draw:24+52*(draw-.5);
  return <svg className={s.poster} viewBox="0 0 246 117" role="img" aria-label={credit?"米娅署名的社团海报":"一张手绘的社团海报"}>
    <g transform="rotate(-3 121 59)">
      <rect x="48" y="13" width="149" height="100" rx="3" fill="#a0b9ac" opacity=".24"/>
      <rect x="46" y="10" width="149" height="100" rx="3" fill="#fffbef" stroke="#d4d8cb"/>
      <circle cx="93" cy="31" r="9" fill="#f7c873"/>
      <path d="M75 54L127 24L166 50" stroke="#246d50" strokeWidth="4.5" fill="none" strokeLinejoin="round" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-draw}/>
      <path d="M63 61H177" stroke="#8ab885" strokeWidth="2" strokeLinecap="round"/>
      <text x="121" y="81" fill="#203d30" textAnchor="middle" fontFamily="var(--font-reading)" fontStyle="italic" fontSize="18">Book Club</text>
      <text x="121" y="100" fill="#238458" textAnchor="middle" fontFamily="var(--font-reading)" fontSize="14" opacity={credit}>by Mia</text>
      <g fill="#ebcb91" opacity={.74*tape}>
        <path d="M34 18L63 0L70 10L41 28Z"/><path d="M184 0L208 20L200 29L176 9Z"/>
      </g>
      <g transform={"translate("+x+" "+y+") rotate(53)"} opacity={Math.min(1,(1-draw)*6)}>
        <rect x="-4" y="-43" width="8" height="34" rx="2" fill="#244b3e"/>
        <path d="M-4 -10H4L0 0Z" fill="#eac786"/><path d="M-1 -3H1L0 0Z" fill="#1e4438"/>
      </g>
    </g>
  </svg>;
}

export function Making({p,b}:TimeFrame){
  const {id,phase}=p;
  const pen=useBoardMotion(p,id==="pen",.15,1.76);
  const tape=useBoardMotion(p,id==="tape",.58,.93);
  const credit=useBoardMotion(p,phase===2&&id==="start",2.04,1.34);
  if(id==="photo"||id==="caption")return <Lines>
    <Line>This photo <Part tone={id==="photo"&&b===1&&"focus"}>of Mia</Part> was taken <Part tone={id==="photo"&&b===2&&"focus"}>by Ben</Part>.</Line>
  </Lines>;
  if(["word","done","who"].includes(id))return <Examples p={p}/>;
  const earlier=phase===0;
  return <Lines>
    <Poster draw={id==="pen"?pen:id==="start"&&earlier?0:1}
      tape={earlier?id==="tape"?tape:Number(id==="tapeZh"):1} credit={earlier?0:id==="start"?credit:1}/>
    {id==="tool"?<Line>It was drawn <Part tone={b>0&&"focus"} note="施事">by Mia</Part>{" "}
      <Part tone={!b&&"focus"} note="工具">with a pen</Part>.</Line>:
      <ExampleLine line={p.cues.find(c=>c.id===id)!.lines[0]}/>}
  </Lines>;
}

export function TravelMethod({p}:TimeFrame){
  const {id}=p;
  const ride=useBoardMotion(p,id==="bus",.17,1.3);
  const reveal=useBoardMotion(p,id==="on",.77,.76);
  const bus=["bus","busZh","on","onZh"].includes(id);
  const mail=["mail","mailZh"].includes(id);
  const phone=id==="on"?reveal:Number(id==="onZh");
  if(id==="start")return <Examples p={p}/>;
  return <Lines>
    <div role="img" className={s.action} aria-label={bus?phone>.5?"手机落在公交车上":"乘公交车":mail?"发送邮件":"步行"}>
      {bus?<span className={s.bus} style={{transform:"translateX("+(id==="bus"?-86*(1-ride):0)+"px)"}}>
        <BusFront/><span style={{opacity:phone}}><Smartphone/></span></span>:mail?<Mail/>:<Footprints/>}
    </div>
    <ExampleLine line={p.cues.find(c=>c.id===id)!.lines[0]}/>
  </Lines>;
}
export function Company({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <div className={s.action}>{!b?<Users/>:<><PencilLine/><Users/></>}</div>
    <Line>I went to the show <Part tone={!b&&"focus"}>with Mia</Part>.</Line>
    <Line hidden={!b}>Mia drew the poster <Part tone={!!b&&"focus"}>with a pen</Part>.</Line>
  </Lines>;
}

export function VerbPairs({p}:TimeFrame){
  const {id}=p;
  const t=useBoardMotion(p,id==="wait",.32,.63);
  if(id==="start")return <Lines><Line>I’m waiting ___ you.</Line></Lines>;
  if(["wait","waitZh","bus","busZh"].includes(id))return <Lines>
    <Line>I’m waiting {id==="wait"?<AddWord word="for" t={t}/>:<><Part tone={id==="waitZh"&&"focus"}>for</Part>{" "}</>}you.</Line>
    <Line hidden={id!=="bus"&&id!=="busZh"}>I’m <Part tone={id==="busZh"&&"focus"}>waiting for</Part> the bus.</Line>
  </Lines>;
  if(["listen","listenZh","music","teacher","teacherZh"].includes(id)){
    const next=id==="teacher"||id==="teacherZh";
    return <Lines>
      <div className={s.action}><Music2/></div>
      <Line><Part tone={(id==="listenZh"||id==="music")&&"focus"}>Listen to</Part> this song.</Line>
      <Line hidden={!next}>Please <Part tone={id==="teacherZh"&&"focus"}>listen to</Part> the teacher.</Line>
    </Lines>;
  }
  return <Examples p={p}/>;
}
export function MapVerbs({p}:TimeFrame){
  const {id}=p;
  const search=useBoardMotion(p,id==="for",.32,1.03);
  if(!["at","atZh","for","forZh"].includes(id))return <Examples p={p}/>;
  const t=id==="for"?search:Number(id==="forZh");
  return <Lines>
    <div className={s.find} role="img" aria-label={t>.5?"地图不见了":"眼前有地图"}>
      <Map style={{opacity:1-t}}/><Search style={{opacity:t,transform:"translateX("+(28*Math.sin(Math.PI*t))+"%)"}}/>
    </div>
    <Line>Look <Part tone={id==="atZh"&&"focus"}>at</Part> the map.</Line>
    <Line hidden={id==="at"||id==="atZh"}>Look <Part tone={id==="forZh"&&"focus"}>for</Part> the map.</Line>
  </Lines>;
}
export function Activity({p}:TimeFrame){
  if(p.id==="drop")return <Ending p={p} stem="danc" remove="e" endings={["ing"]} start={3.46}/>;
  return <Examples p={p}/>;
}
export function Swim({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line>She’s <Part tone={b===0&&"focus"}>good at</Part> swimming.</Line>
    <Line>She’s <Part tone={b===1&&"focus"}>interested in</Part> swimming.</Line>
  </Lines>;
}
