import {Part,useBoardMotion} from "./StructureBoard";
import {Lines,ScriptLines,TextLine,timeBoard,type TimeFrame} from "./TimeBoard";
import {Scene} from "./PronounScenes";
import s from "./SixthBoard.module.css";

function Cup({fill=0,hidden=false}:{fill?:number;hidden?:boolean}){
  return <svg width="74" height="65" viewBox="0 0 76 65" aria-hidden fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7">
    <path d="M55 24h5c15 0 9 20-5 20M13 21h42v18a18 18 0 0 1-18 18h-6a18 18 0 0 1-18-18ZM6 58h58" opacity=".72"/>
    {hidden?<text x="34" y="47" fontSize="25" textAnchor="middle" fill="currentColor" stroke="none">?</text>:
      <g opacity={fill} stroke="var(--green)">
        <path d="M17 31q8-4 17 0t17 0v8a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z" stroke="none" fill="var(--green)" fillOpacity=".48"
          transform={"translate(0 "+(53-53*fill)+") scale(1 "+fill+")"}/>
        <path d="M25 16c6-6-5-6 0-12m9 12c6-6-5-6 0-12m9 12c6-6-5-6 0-12"/>
      </g>}
  </svg>;
}

function Tea({p,b}:TimeFrame){
  const {id}=p;
  const pour=useBoardMotion(p,id==="yes",.26,1.06);
  const empty=useBoardMotion(p,id==="no",.3,1.18);
  if(["intent","juice","juiceZh"].includes(id))return <Lines><TextLine text="Would you like some juice?" focus={id==="juiceZh"&&b>0&&"some"}/></Lines>;
  const neutral=["tea","askTea","check"].includes(id);
  const offer=id==="serve"||id==="offer";
  const no=id==="no"||id==="none";
  return <Scene>
    <Cup hidden={neutral} fill={id==="yes"?pour:no?id==="no"?1-empty:0:1}/>
    <div lang="en" data-show={id!=="tea"}>
      {neutral||offer?<>Do we have <Part tone={(id==="check"&&b>0||id==="offer"&&b===1)&&"focus"}>any</Part> tea?</>:
        <>We have <Part tone={id==="amount"&&"focus"}>some</Part> tea.</>}
    </div>
    <div lang="en" data-show={offer||no}>
      {no?<>We <Part tone={id==="none"&&b>0&&"focus"}>don’t</Part> have <Part tone={id==="none"&&b>0&&"focus"}>any</Part> tea.</>:
      <>Would you like <Part tone={id==="offer"&&b>=2&&"focus"}>some</Part> tea?</>}
    </div>
    <span className={s.note}>{neutral?"确认有没有":offer?"主动招待":no?"一点也没有":"有一些"}</span>
  </Scene>;
}

function Compounds({p,b}:TimeFrame){
  const id=p.id;
  const together=useBoardMotion(p,id==="who",4.38,1);
  if(id==="who"||id==="someone")return <Scene>
    <div lang="en">Someone called.</div>
    <div lang="en" data-show={id==="who"&&b>0}>some<span data-lit style={{marginInlineStart:((1-together)*.86)+"em"}}>one</span></div>
  </Scene>;
  if(id==="something"||id==="what"||id==="anyone"||id==="question"){
    const ask=id==="anyone"||id==="question";
    const focus=id==="what"&&b===1||id==="question"&&b===1;
    return <Scene>
      <div lang="en">{ask?"Did anyone call?":"I brought something."}</div>
      <div className={s.distance}>
        <span/><span>人</span><span>物</span>
        <span/><span lang="en">some<span data-lit={focus}>one</span></span><span lang="en">some<span data-lit={focus}>thing</span></span>
        <span/><span lang="en" data-show={ask}>anyone</span><span lang="en" data-show={ask} data-lit={id==="question"&&b===2}>anything</span>
      </div>
      <span className={s.note} data-show={ask||b>=2}>不定代词</span>
    </Scene>;
  }
  if(id==="empty"||id==="emptyZh")return <Lines>
    <TextLine text="I can’t see anyone in the room." focus={id==="emptyZh"&&!b&&"anyone"}/>
    <TextLine text="I can’t see anything in the room." hidden={!b} focus={!!b&&"anything"}/>
  </Lines>;
  return <ScriptLines p={p}/>;
}

function Choice({p:{id},b}:TimeFrame){
  const join=id==="join"||id==="joinZh";
  return <Scene>
    <div className={s.mugs} data-show={!join} aria-label="三只杯子">
      {[0,1,2].map(i=><span key={i} data-lit={id==="free"&&b===i}><Cup/></span>)}
    </div>
    <div lang="en" data-show={id!=="cups"} data-light={join}>You can choose <Part tone={id==="free"&&b===3&&"focus"}>any</Part> cup.</div>
    <div lang="en" data-show={join}><Part tone={id==="joinZh"&&b>0&&"focus"}>Anyone</Part> can join.</div>
  </Scene>;
}

function Purpose({b}:TimeFrame){
  return <Scene>
    <div lang="en" data-lit={b===0}>some <span className={s.note}>有一些 · 主动招待</span></div>
    <div lang="en" data-lit={b===1||b===2}>any <span className={s.note}>询问有无 · 否定<span data-show={b>=2}> · 任选</span></span></div>
    <div lang="en" data-show={b===3}>some<span data-lit>one</span> · some<span data-lit>thing</span></div>
  </Scene>;
}

export const someAnyBoard=timeBoard({
  "0:check":[1.07],"0:none":[1.7],"0:offer":[1.23,2.47,5.68],"0:juiceZh":[1.59],
  "1:who":[1.37,4.34],"1:what":[1.23,5.74],"1:question":[1.48,4.72],"1:emptyZh":[2.81],
  "2:free":[1.77,4.05,5.83],"2:joinZh":[1.22],"3:sum":[4.66,9.12,11.82]
},[Tea,Compounds,Choice,Purpose],{
  "0:offer":[[3,3]],"1:who":[[2,2]],"1:what":[[2,2]],"1:question":[[2,2]],"1:emptyZh":[[1,1]],"2:free":[[2,2]],
  "3:sum":[[1,2],[3,4]]
});
