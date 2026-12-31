import {Scene} from "./PronounScenes";
import s from "./PronounDirections.module.css";

export type PathKind="across"|"back"|"self"|"otherSelf";
const lines:Record<PathKind,string>={
  across:"M 88 51 C 138 7 222 7 272 51",
  back:"M 272 70 C 222 114 138 114 88 70",
  self:"M 26 41 C -7 -1 105 -3 75 41",
  otherSelf:"M 285 41 C 253 -2 368 -2 334 41"
};
const heads:Record<PathKind,string>={
  across:"m262 50 10 1-2-10",back:"m98 71-10-1 2 10",self:"m73 31 2 10 10-3",otherSelf:"m332 31 2 10 10-3"
};

// A head belongs to its own route. No global SVG IDs or viewport measurements
// are needed when the same drawing is rendered twice in the choice question.
export function Directions({right="Ben",path,focus,action}:{
  right?:string;path:Partial<Record<PathKind,number>>;focus?:PathKind;action?:string
}){
  const descriptions={across:"Mia → "+right,back:right+" → Mia",self:"Mia → Mia",otherSelf:right+" → "+right};
  const keys=(Object.keys(lines) as PathKind[]).filter(key=>(path[key]??0)>0);
  return <div className={s.drawing} role="img" aria-label={[...(keys.length?keys.map(key=>descriptions[key]):["Mia · "+right]),action].filter(Boolean).join("，")}>
    <span className={s.actor} lang="en">Mia</span><span className={s.actor} lang="en">{right}</span>
    {action&&<span className={s.action}>{action}</span>}
    <svg aria-hidden viewBox="0 0 360 120" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {keys.map(key=>{
        const length=path[key]??0;
        return <g key={key} data-quiet={!!focus&&key!==focus}>
          <path d={lines[key]} pathLength="1" strokeDasharray="1" strokeDashoffset={1-length}/>
          <path d={heads[key]} opacity={Math.max(0,length*9-8)}/>
        </g>;
      })}
    </svg>
  </div>;
}

export function DirectionPick({value,choose,locked}:{value:string;choose:(v:string)=>void;locked:boolean}){
  return <Scene>
    <div lang="en">They drew each other.</div>
    <div role="group" aria-label="两个人把谁画在纸上" className={s.choices}>
      {["各自画自己","两人互画对方"].map((answer,i)=><button key={answer} type="button" aria-label={answer}
        aria-pressed={answer===value} disabled={locked} onClick={()=>choose(answer)}>
        <Directions path={i===0?{self:1,otherSelf:1}:{across:1,back:1}}/>
      </button>)}
    </div>
    <span className={s.action}>drew 画了</span>
  </Scene>;
}
