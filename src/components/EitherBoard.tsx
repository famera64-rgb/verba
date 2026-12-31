import {Part,useBoardMotion} from "./StructureBoard";
import {timeBoard,type TimeFrame} from "./TimeBoard";
import {KeyRound,KeySquare,X} from "lucide-react";
import {Scene} from "./PronounScenes";
import {PenCase} from "./PronounRange";
import s from "./SixthBoard.module.css";
import range from "./PronounRange.module.css";

function Pack({p,b}:TimeFrame){
  const {id}=p;
  const lower=useBoardMotion(p,id==="bothZh",2.38,1.69);
  const fill=id==="packed"?1:lower;
  return <Scene>
    <div lang="en" data-show={id!=="pair"}>Take <Part tone={id==="bothZh"&&b>0&&b<3&&"focus"}>both</Part>{" "}
      <Part tone={id==="bothZh"&&b===3&&"focus"}>pens</Part>.</div>
    <PenCase progress={[fill,fill]}/>
  </Scene>;
}

// A possible choice lights up on its own. Exclusions accumulate.
function DemoPair({keys=false,beat,prompt}:{keys?:boolean;beat:number;prompt:string}){
  return <div className={range.models}>
    <span className={s.note}>{prompt}</span>
    <div className={range.pair}>
      {[KeyRound,KeySquare].map((Key,i)=>{
        const excluded=keys&&beat>i;
        const choice=!keys&&beat===i+1;
        const name=(i?"右边":"左边")+(keys?"的钥匙":"的笔袋");
        return <span key={i} role="img" aria-label={name+(excluded?"不合适":choice?"可以选":"")}
          data-choice={choice} data-excluded={excluded}>
          {keys?<Key size={48} strokeWidth={1.15} aria-hidden/>:
            <svg width="78" height="48" viewBox="0 0 78 48" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <rect x="4" y="7" width="70" height="35" rx={i?12:5} fill="currentColor" fillOpacity=".06"/>
              <path d="M5 17H73" strokeDasharray="2 1.7"/>
              <path d={i?"M60 17v9m-3 0h6M15 34h16":"M18 17v9m-3 0h6M47 34h16"} strokeLinecap="round"/>
            </svg>}
          {keys&&<X size={18} strokeWidth={2.3} data-show={excluded} aria-hidden/>}
        </span>;
      })}
    </div>
  </div>;
}

function Either({p,b}:TimeFrame){
  const {id}=p;
  const choice=id==="choice";
  const blue=useBoardMotion(p,choice,1.39,.56);
  const restore=useBoardMotion(p,choice,2.28,.46);
  const orange=useBoardMotion(p,choice,2.83,.63);
  const reset=useBoardMotion(p,choice,4.31,.55);
  const travel=[blue-restore,orange-reset];
  if(id==="either"||id==="eitherZh")return <Scene>
    <DemoPair prompt={p.cues[0].lines[0]} beat={b}/>
    <div lang="en" data-show={p.elapsed>=0}><Part tone={id==="eitherZh"&&"focus"}>Either</Part> is fine.</div>
  </Scene>;
  if(id==="fine"||id==="fineZh")return <Scene>
    <div lang="en" data-light>Either is fine.</div>
    <div lang="en">Either <Part tone={id==="fineZh"&&"focus"}>pen</Part> is fine.</div>
  </Scene>;
  return <Scene>
    <div lang="en">Take <Part tone={choice&&b<3&&"focus"}>either</Part>{" "}
      <Part tone={choice&&b===3&&"focus"}>pen</Part>.</div>
    <PenCase progress={travel} focus={travel.findIndex(t=>t>.1)}/>
    <span className={s.note} data-show={choice}>{b===3?"只拿一支 · 名词用单数":"两种选法 · 任选一支"}</span>
  </Scene>;
}

function Neither({p,b}:TimeFrame){
  const {id}=p;
  const first=useBoardMotion(p,id==="test",1.85,1.11);
  const second=useBoardMotion(p,id==="test",3.84,1.24);
  if(id==="keys"||id==="neitherZh")return <Scene>
    <DemoPair keys prompt={p.cues[0].lines[0]} beat={b}/>
    <div lang="en" data-show={p.elapsed>=0}>
      <Part tone={id==="neitherZh"&&b<3&&"focus"}>Neither</Part>{" "}
      <Part tone={b===3&&"focus"} note="单数">key</Part> fits.
    </div>
  </Scene>;
  const progress=id==="test"?[first,second]:id==="zero"?[1,1]:[0,0];
  return <Scene>
    <div lang="en">
      <Part tone={id==="zero"&&b===1&&"focus"}>Neither</Part> pen{" "}
      <Part tone={id==="zero"&&b===2&&"focus"}>works</Part>.
    </div>
    <PenCase style="test" progress={progress} focus={id==="test"?progress.findLastIndex(t=>t>0):-1}/>
    <span className={s.note} data-show={id==="zero"}>能用的笔 · 0 支</span>
  </Scene>;
}

function Two({b}:TimeFrame){
  return <Scene>
    <div lang="en" data-show={b>=1} data-lit={b===1}>both pens <span className={s.note}>两支都要</span></div>
    <div lang="en" data-show={b>=2} data-lit={b===2}>either pen <span className={s.note}>任选一支</span></div>
    <div lang="en" data-show={b>=3} data-lit={b===3}>neither pen <span className={s.note}>两支都不</span></div>
    <span className={s.note}>{b===0?"桌上只有两支笔":b===1?"直接接复数名词":b===4?"后两种直接接单数可数名词":""}</span>
  </Scene>;
}

export const eitherBoard=timeBoard({
  "0:bothZh":[1.78,4.18,7.85],
  "1:eitherZh":[1.21,2.54],"1:choice":[2.07,3.61,4.94],
  "2:neitherZh":[.53,1.32,2.89],"2:test":[3.13,5.29],"2:zero":[2.25,5.68],
  "3:sum":[3.01,6.75,8.05,9.38]
},[Pack,Either,Neither,Two],{
  "0:bothZh":[[3,2]],"1:choice":[[3,2]],"2:zero":[[1,1]],"3:sum":[[2,2]]
});
