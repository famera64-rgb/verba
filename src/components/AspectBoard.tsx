import {useId} from "react";
import {timeBoard,Lines,Prompt,ScriptLines,TextLine,type TimeFrame} from "./TimeBoard";
import {Line,Part,useBoardMotion,type StructureProps} from "./StructureBoard";
import s from "./TimeBoard.module.css";

export const aspect=timeBoard({
  "0:report":[2.9,5.62],"0:whole":[2.43,4.48],"0:photo":[2.2],"0:inside":[3.1,6.42,8.55],"0:why":[1.23,3.51],
  "1:hide":[1.94,4.91],"1:paths":[3.33,6.57],"1:howFar":[1.96,4.38],
  "2:letter":[2.36,5.4],"2:moment":[2.3],"2:translate":[2.82],"2:sum":[1.43,4.57,8.46]
},[Report,Evidence,Letter],{"2:sum":[[2,2]]});

function Shoe(){
  return <g strokeLinejoin="round">
    <path d="M-19-12q6 3 10-5l8 4q3 7 15 8 6 0 7 5h-41Z" fill="#40916b" stroke="#235541" strokeWidth="1.6"/>
    <path d="M-20-2Q8 1 21-3v5q-6 3-41 1Z" fill="#fff0c8" stroke="#235541" strokeWidth="1.6"/>
    <path d="M-3-13l-4 5m9-2-4 4" fill="none" stroke="#fff0d4" strokeWidth="1.85"/>
  </g>;
}

// Distance is visible only when we have the record. Once it's removed,
// the viewfinder is not a position on a calibrated distance scale.
function Run({p,record,framed,alternatives=false}:{p:StructureProps;record:boolean;framed:boolean;alternatives?:boolean}){
  const {id}=p;
  const blur=useId();
  const zoom=useBoardMotion(p,id==="photo",.39,1.8);
  const hide=useBoardMotion(p,id==="hide",.31,1.49);
  const complete=useBoardMotion(p,id==="paths",1.05,1.55);
  const shorter=useBoardMotion(p,id==="paths",3.76,1.66);
  const frame=id==="photo"?zoom:framed?1:0;
  const result=id==="hide"?1-hide:record?1:0;
  const x=291-147*frame;
  return <svg className={s.scene} viewBox="0 0 366 109" role="img"
    aria-label={alternatives?"同一张途中照片，可能跑了五公里，也可能提前停下":result?"有五公里的跑步记录":"只看到途中跑步的一刻"}>
    <linearGradient id={blur}>
      <stop stopColor="#82a497" stopOpacity="0"/><stop offset=".28" stopColor="#82a497"/>
      <stop offset=".52" stopColor="#82a497"/><stop offset=".9" stopColor="#82a497" stopOpacity="0"/>
    </linearGradient>
    <g opacity={result} aria-hidden={!result}>
      <path d="M24 71H310" stroke="var(--green)" strokeWidth="3.8" strokeLinecap="round"/>
      <path d="M24 65v12m288-40v40" stroke="#3b6555" strokeWidth="2"/>
      <path d="M312 38h21l-4 6 4 6h-21Z" fill="#ecad50"/>
      <text x="313" y="99" fontSize="16" fill="var(--green)" textAnchor="middle">5 km</text>
    </g>
    <path d="M24 71H297" stroke={"url(#"+blur+")"} opacity={1-result} strokeWidth="3.8" strokeLinecap="round"/>
    <g transform={"translate("+x+" 61)"}>
      <g opacity={frame} fill="none" stroke="var(--green)" strokeWidth="2.35" strokeLinecap="round">
        <path d="M-31-20v-10h10m42 0h10v10m0 28v10H21m-42 0h-10V8"/>
      </g>
      <Shoe/>
      <text x="0" y="39" fill="var(--muted)" opacity={frame} aria-hidden={!frame} fontSize="14" textAnchor="middle">途中</text>
    </g>
    {alternatives&&<>
      <path d="M178 71C219 71 203 26 242 26H299" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1-complete} stroke="var(--green)" strokeWidth="2.5"/>
      <path d="M178 71H251" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1-shorter} stroke="#b3803c" strokeWidth="2.5"/>
      <text x="306" y="31" fill="var(--green)" opacity={complete} aria-hidden={!complete} fontSize="15">5 km</text>
      <text x="258" y="76" fill="#9c6b29" opacity={shorter} aria-hidden={!shorter} fontSize="15">3 km</text>
    </>}
  </svg>;
}

function Report({p,b}:TimeFrame){
  const {id}=p;
  if(id==="both")return <ScriptLines p={p}/>;
  if(id==="report")return <Lines label="运动会 · 利奥">
    <span data-hold={b<1}><Prompt>跑步记录</Prompt></span>
    <span data-hold={b<2}><Prompt>途中照片</Prompt></span>
  </Lines>;
  const partial=["picture","inside","why"].includes(id);
  const process=id==="inside"&&b>0||id==="why"&&b===1;
  return <Lines>
    <Run p={p} record framed={partial}/>
    <Line hidden={id==="total"}>Leo <Part tone={id==="whole"&&b===1&&"focus"}>ran</Part>{" "}
      <Part tone={(id==="whole"&&b===2||id==="why"&&b===2)&&"focus"}>five kilometres</Part>.</Line>
    <Line hidden={!partial}>Leo <Part tone={process&&"focus"} note={b===2?"进行体":b===3?"过去进行时":undefined}>was running</Part> when I saw him.</Line>
  </Lines>;
}

function Evidence({p,b}:TimeFrame){
  const {id}=p;
  if(id==="goal")return <ScriptLines p={p}/>;
  if(id==="minutes"||id==="time"||id==="howFar"){
    return <Lines label="另一张训练记录">
      <Line hidden={id==="minutes"}>Leo ran <Part tone={id==="howFar"&&b===1&&"focus"}>for half an hour</Part>.</Line>
      <span data-hold={!b} className={s.caption}>用时 30 分钟　<span data-hold={b<2}>距离 ？</span></span>
    </Lines>;
  }
  const branching=id==="paths";
  return <Lines>
    <Run p={p} record={false} framed alternatives={branching}/>
    <Line>Leo was running when I saw him.</Line>
    <span data-hold={branching?!b:b<2} className={s.caption}>{branching?"可能的结果":"目标是五公里"}</span>
  </Lines>;
}

function Letter({p,b}:TimeFrame){
  const {id}=p;
  const progress=useBoardMotion(p,id==="letter",1.41,3.95);
  if(id==="finished")return <ScriptLines p={p}/>;
  const done=id==="letterDone"||id==="sum"&&b!==1&&b!==3;
  const full=id==="letter"?progress:done?1:.52;
  const context=id==="letter"?(b===1?"进门时":b===2?"晚饭前":"安娜的信"):done?"晚饭前":"进门时";
  return <Lines label={context}>
    <svg className={s.scene} viewBox="0 0 360 80" role="img" aria-label={full===1?"一封写好的信":"一封正在写的信"}>
      <path d="M119 7h122v68H119Z" fill="#e9d9b3"/>
      <path d="M119 75l61-41 61 41ZM119 7l61 46 61-46Z" fill="#f8e6c1"/>
      <rect x="136" y="2" width="88" height="65" rx="2" fill="#fffaf0" stroke="#cab996"/>
      {[28,58,64,59,38,19].map((w,i)=><path key={i} d={"M"+(i===5?194:147)+" "+(12+8.8*i)+"h"+w}
        pathLength="1" strokeDasharray="1" strokeDashoffset={1-Math.min(1,Math.max(0,full*6-i))}
        stroke={i===5?"#267b51":"#887856"} strokeLinecap="round" strokeWidth="2.2"/>)}
    </svg>
    {id==="letter"?<Prompt>{b===2?"信写好了":b===1?"正在写信":" "}</Prompt>:
      id==="moment"?<span data-hold={!b} className={s.cue} lang="en">Anna · write a letter</span>:
      <Lines compact>
        <TextLine hidden={id==="letterDone"||id==="sum"&&!b} text="Anna was writing a letter when I came in." focus={(id==="translate"&&!!b||id==="sum"&&(b===1||b===3))&&"was writing"}/>
        <TextLine hidden={id!=="letterDone"&&id!=="sum"} text="Anna wrote a letter." focus={id==="sum"&&b===2&&"wrote a letter"}/>
      </Lines>}
  </Lines>;
}
