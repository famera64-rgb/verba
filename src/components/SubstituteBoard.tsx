import {Part,useBoardMotion} from "./StructureBoard";
import {Lines,TextLine,ScriptLines,timeBoard,type TimeFrame} from "./TimeBoard";
import {Scene,Replace} from "./PronounScenes";
import s from "./SixthBoard.module.css";

function TwoBags({focus}:{focus?:number}){
  const bag=(x:number,y:number,i:number)=><g transform={"translate("+x+" "+y+")"} data-light={focus!==undefined&&focus!==i} data-emphasis={focus===i}>
    <path d="M4 16h32l3 27q0 4-4 4H5q-4 0-4-4Z" fill="var(--green)" fillOpacity={focus===i?0.34:0.13} stroke="var(--green)"/>
    <path d="M12 20V12a8 8 0 1 1 16 0v8" stroke="var(--green)"/>
  </g>;
  return <svg className={s.bags} viewBox="0 0 318 108" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none"
    role="img" aria-label="门边和椅子上各有一个绿包">
    <path d="M5 98H137m46 0h130M17 98V9h57v89m-12-43h4M206 59h63V13m-60 46v39m57-39v39m-57-33h57" opacity=".65"/>
    {bag(81,50,0)}{bag(218,11,1)}
  </svg>;
}

function Bags({p,b}:TimeFrame){
  const {id}=p;
  const back=useBoardMotion(p,id==="chairZh",4.74,1.24);
  const restore=useBoardMotion(p,id==="back",2.29,1);
  if(id==="fill")return <ScriptLines p={p}/>;
  if(id==="hat"||id==="hatZh")return <Lines>
    <TextLine text="I want the one by the window." focus={id==="hatZh"&&b>0&&"one"}/>
    <TextLine text="the hat by the window" hidden={id!=="hatZh"||b<2} focus="hat"/>
  </Lines>;
  const chair=id==="chair"||id==="chairZh"||id==="back";
  return <Scene>
    <TwoBags focus={id==="picnic"?undefined:chair?1:0}/>
    <div lang="en" data-show={id!=="picnic"}>Take the green <Part tone={id==="chairZh"&&b===2&&"focus"}>bag</Part> by the door.</div>
    <div lang="en" data-show={chair}>The{" "}
      <Part tone={(id==="chairZh"&&b>0||id==="back"&&b<2)&&"focus"}>
        <Replace from="one" to="bag" at={id==="back"?1-restore:back}/>
      </Part>{" "}<Part tone={id==="back"&&b===2&&"focus"}>on the chair</Part> is Sam’s.</div>
  </Scene>;
}

function Colors({p,b}:TimeFrame){
  const {id}=p;
  const sEnding=useBoardMotion(p,id==="change",4.38,1.11);
  if(id==="plural")return <ScriptLines p={p}/>;
  if(id==="white"||id==="whiteZh")return <Lines>
    <TextLine text="I want the white ones." focus={id==="whiteZh"&&b>0&&"ones"}/>
    <TextLine text="the white chairs" hidden={id!=="whiteZh"||!b}/>
  </Lines>;
  if(id==="change")return <Scene>
    <div lang="en" data-lit={b===1}>the blue one</div>
    <div lang="en" data-show={b>=2}>the green one<span data-lit style={{opacity:sEnding}}>s</span></div>
    <span className={s.note}>{["代替可数名词","一个","不止一个","保留颜色和数量"][b]}</span>
  </Scene>;
  return <Scene>
    <div lang="en" data-light={id!=="row"}><span className={s.dots} data-ink="blue"/> blue cups</div>
    <div lang="en"><span className={s.dots}/> <Part tone={id==="greenZh"&&b===1&&"focus"}>green</Part>{" "}
      <Part tone={id==="greenZh"&&b===2&&"focus"}>cups</Part></div>
    <div lang="en" data-show={id!=="row"}>I like the green <Part tone={id==="greenZh"&&b===2&&"focus"}>ones</Part>.</div>
  </Scene>;
}

function Original({p,b}:TimeFrame){
  const {id}=p;
  if(["lost","same"].includes(id))return <ScriptLines p={p}/>;
  if(id==="found"||id==="foundZh")return <Lines><TextLine text="I found it!" focus={id==="foundZh"&&"it"} note="原来那一支"/></Lines>;
  const it=id==="lostZh"&&b>0;
  const one=id==="oneZh"&&b>0;
  return <Scene>
    <div lang="en">I bought a <Part tone={(it||one)&&"focus"}>pen</Part>.</div>
    <div lang="en" data-show={id!=="pen"}>I lost <Part tone={it&&"focus"} note="刚买的那支">it</Part>.</div>
    <div lang="en" data-show={id==="borrow"||id==="oneZh"}>Can I borrow <Part tone={one&&"focus"} note="一支笔">one</Part>?</div>
  </Scene>;
}

function ReplaceName({b}:TimeFrame){
  return <Scene>
    <div lang="en">the green <Part tone={b===1&&"focus"}>one</Part></div>
    <div lang="en">the green <Part tone={b===2&&"focus"}>ones</Part></div>
    <div lang="en" data-show={b>=4}>I found <Part tone={b===4&&"focus"}>it</Part>!</div>
    <span className={s.note}>{["还原名词","单数可数名词","复数名词","保留辨认线索","指回原来的东西"][b]}</span>
  </Scene>;
}

export const substituteBoard=timeBoard({
  "0:chairZh":[1.91,4.66],"0:back":[3.39,6.33],"0:hatZh":[1.58,3.77],
  "1:greenZh":[1.65,5.43],"1:change":[2.51,4.36,6.76],"1:whiteZh":[1.78],
  "2:lostZh":[2.59],"2:oneZh":[1.34],"3:sum":[2.94,5.65,8.2,13.62]
},[Bags,Colors,Original,ReplaceName],{
  "0:back":[[2,2]],"1:change":[[3,2]],"3:sum":[[2,2],[3,3],[4,4]]
});
