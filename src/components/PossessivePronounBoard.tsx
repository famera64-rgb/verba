import {Part,useBoardMotion} from "./StructureBoard";
import {Lines,ScriptLines,TextLine,timeBoard,type TimeFrame} from "./TimeBoard";
import {Pairs,People,Replace,Scene} from "./PronounScenes";
import s from "./SixthBoard.module.css";

function Owner({p,b}:TimeFrame){
  const {id}=p;
  const pronoun=useBoardMotion(p,id==="bag",.18,.84);
  if(id==="story")return <ScriptLines p={p}/>;
  if(["you","your","yourBag","withNoun"].includes(id))return <Lines>
    <TextLine text={id==="your"||id==="you"?"It’s ___ bag.":"It’s your bag."} focus={id==="withNoun"&&(b===1?"bag":b===2?"your":false)}/>
  </Lines>;
  const known=id==="known"&&b===1;
  return <Scene>
    <div lang="en">It’s <Part tone={known&&"focus"}>Mia’s</Part> bag.</div>
    <div lang="en" data-show={id==="bag"||id==="det"}>It’s{" "}
      <Part tone={id==="det"&&b>0&&"focus"} note={b>=2?"物主限定词":"谁的"}>
        {id==="bag"?<Replace from="Mia’s" to="her" at={pronoun}/>:"her"}
      </Part> bag.
    </div>
  </Scene>;
}

function Whole({p,b}:TimeFrame){
  const {id}=p;
  const gather=useBoardMotion(p,id==="whole",3.31,1.48);
  const change=useBoardMotion(p,id==="replaceCoat",1.66,1.03);
  if(id==="alone"||id==="label")return <ScriptLines p={p}/>;
  if(id==="replaceCoat"||id==="coat"||id==="coatZh")return <Scene>
    <div lang="en" data-light={id!=="replaceCoat"||change>.5}>
      It’s <Part tone={id==="replaceCoat"&&change<.5&&"focus"}>her coat</Part>.
    </div>
    <div lang="en" data-show={id!=="replaceCoat"||change>0}>
      {id==="replaceCoat"?<Replace from="It’s her coat." to="It’s hers." at={change}/>:
        <>It’s <Part tone={id==="coatZh"&&"focus"}>hers</Part>.</>}
    </div>
  </Scene>;
  if(["object","call","person"].includes(id))return <Lines>
    <TextLine text="I called her." focus={id==="person"&&b===1&&"her"} note="她"/>
    <TextLine text="It’s her bag." focus={id==="person"&&b===2&&"her"} note="她的" hidden={id!=="person"||b<2}/>
  </Lines>;
  const alone=id==="hers"||id==="pronoun";
  return <Scene>
    <div lang="en">It’s <Part tone={id==="whole"&&b>0&&"focus"}>her bag</Part>.</div>
    <div lang="en" data-show={alone||gather>0}>
      {alone?<>It’s <Part tone={id==="pronoun"&&b>0&&"focus"} note={b>=2?"物主代词":"她的包"}>hers</Part>.</>:
        <Replace from="It’s her bag." to="It’s hers." at={gather}/>}
    </div>
  </Scene>;
}

function Desk({p,b}:TimeFrame){
  const {id}=p;
  if(id==="table")return <Scene>
    <span className={s.note}>名词前 → 独立使用</span>
    <Pairs rows={[["my","mine"],["your","yours"],["his","his"],["her","hers"],["our","ours"],["their","theirs"]]}
      reveal={b===0?3:6} heading={["名词前","独立使用"]} focus={b===2?2:-1}/>
  </Scene>;
  if(id==="ours")return <ScriptLines p={p}/>;
  if(id==="oursLine"||id==="last")return <Lines>
    <TextLine text="This umbrella is ours." focus={id==="last"&&(b===1?"umbrella":b===2?"ours":false)}/>
  </Lines>;
  const answer=id==="mine"||id==="reply"||id==="askZh"&&b>0;
  return <Scene>
    <People left="服务台" right="你" speaker={answer?"right":"left"}/>
    <div lang="en" data-show={id!=="desk"}>Is this <Part tone={id==="askZh"&&b===0&&"focus"}>your</Part> umbrella?</div>
    <div lang="en" data-show={id==="mine"||id==="reply"}>Yes, it’s <Part tone={id==="reply"&&b===1&&"focus"}>mine</Part>.</div>
    <div lang="en" data-show={id==="reply"}><span data-lit={b===0}>my umbrella</span><span data-show={b>0}> → mine</span></div>
  </Scene>;
}

function His({p:{id},b}:TimeFrame){
  return <Scene>
    <div lang="en">It’s <Part tone={id==="sum"&&b===1&&"focus"} note="物主限定词">{id==="prompt"?"___":"his"}</Part> bike.</div>
    <div lang="en">The bike is <Part tone={id==="sum"&&b===2&&"focus"} note="物主代词">{id==="hisEnd"||id==="sum"?"his":"___"}</Part>.</div>
  </Scene>;
}

export const possessivePronounBoard=timeBoard({
  "0:known":[1.72,6.25],"0:det":[1.32,5.37],"0:withNoun":[1.38,3.23],
  "1:whole":[.59],"1:pronoun":[.97,3.3],"1:person":[1.27,2.99],
  "2:askZh":[4.06],"2:reply":[1.46,2.88],"2:table":[1.61,6.56,9.51],"2:last":[1.98,3.77],
  "3:sum":[4.9,7.87]
},[Owner,Whole,Desk,His],{
  "0:det":[[2,2]],"1:pronoun":[[2,2]],"2:reply":[[2,2]],"2:table":[[2,3]],"3:sum":[[2,3]]
});
