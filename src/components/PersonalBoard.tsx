import {Part,useBoardMotion} from "./StructureBoard";
import {ScriptLines,timeBoard,type TimeFrame} from "./TimeBoard";
import {Pairs,People,Replace,Scene} from "./PronounScenes";
import s from "./SixthBoard.module.css";

// Two positions, two paths. The names cross above and below the fixed verb,
// so even pausing at the midpoint never gives a doubled name.
function Exchange({progress}:{progress:number}){
  const lift=1.23*Math.sin(Math.PI*progress);
  const style=(x:number,y:number)=>({
    left:x*100+"%",transform:"translate("+(-x*100)+"%,"+y+"em)"
  });
  return <span className={s.exchange}>
    <span style={style(progress,-lift)}>Mia</span> helps <span style={style(1-progress,lift)}>Ben</span>
  </span>;
}

function Roles({p,b}:TimeFrame){
  const {id}=p;
  const change=useBoardMotion(p,id==="turn",2,2.36);
  const she=useBoardMotion(p,id==="she",0,.68);
  const him=useBoardMotion(p,id==="she",.68,.68);
  const arrow=useBoardMotion(p,id==="start",3.52,1.15);
  const swap=id==="turn"?change:Number(["ben","reverse","he","link"].includes(id));
  const first=id==="case"||id==="she";
  const compare=id==="link";
  const name=id==="name"&&b>0||id==="job"&&b<2;
  const subject=id==="name"?b===1:id==="job"?b===0:b===1;
  const pronoun=id==="case"&&(b===1||b===2);
  return <Scene>
    <People direction={id==="start"?arrow:1-2*swap}/>
    <div lang="en" data-show={id!=="start"} style={id==="turn"?{transform:"translateY("+(.72*Math.sin(Math.PI*change))+"em)"}:undefined}>
      {id==="turn"?<><Exchange progress={change}/><span style={{opacity:1-Math.sin(Math.PI*change)}}>.</span></>:compare?<><Part tone={b===1&&"focus"}>She</Part> helps him.</>:<>
        <Part tone={name&&subject&&"focus"} note={id==="name"?"帮忙的人":"主语"}>{swap?"Ben":"Mia"}</Part>{" helps "}
        <Part tone={name&&!subject&&"focus"} note={id==="name"?"得到帮助":"宾语"}>{swap?"Mia":"Ben"}</Part>.
      </>}
    </div>
    <div lang="en" data-show={first||id==="he"||compare}>
      {compare||id==="he"?<>He helps <Part tone={compare&&b===2&&"focus"}>her</Part>.</>:<>
        <Part tone={pronoun&&subject&&"focus"} note="主格"><Replace from="Mia" to="She" at={id==="she"?she:1}/></Part>{" helps "}
        <Part tone={pronoun&&!subject&&"focus"} note="宾格"><Replace from="Ben" to="him" at={id==="she"?him:1}/></Part>.
      </>}
    </div>
  </Scene>;
}

function Speaker({p,b}:TimeFrame){
  const {id}=p;
  const change=id==="flip"&&b>=1||["me","second","compare"].includes(id);
  const compare=id==="compare";
  const first=id==="firstZh"&&b>0||compare&&b===1;
  const second=compare&&b===2;
  return <Scene>
    <People direction={-1} speaker={compare?undefined:change?"left":id==="keep"&&b===0?undefined:"right"}/>
    <div lang="en" data-lit={false}>Ben helps Mia.</div>
    <div lang="en" data-show={id!=="keep"} data-light={change&&!compare}>
      <Part tone={first&&"focus"} note="本说「我」">I</Part> help her.
    </div>
    <div lang="en" data-show={change}>He helps <Part tone={second&&"focus"} note="米娅说「我」">{compare||id==="second"?"me":"___"}</Part>.</div>
  </Scene>;
}

function With({p,b}:TimeFrame){
  const {id}=p;
  if(id==="map")return <Scene>
    <span className={s.note}>主格 → 宾格</span>
    <Pairs rows={[["I","me"],["you","you"],["he","him"],["she","her"],["it","it"],["we","us"],["they","them"]]}
      reveal={b===0?4:7} heading={["主格","宾格"]} focus={b===2?1:b===3?4:-1}/>
  </Scene>;
  if(id==="go"||id==="goZh")return <Scene><div lang="en">Can I go with <Part tone={id==="goZh"&&b>0&&"focus"}>them</Part>?</div></Scene>;
  if(!["with","prep","us","many"].includes(id))return <ScriptLines p={p}/>;
  return <Scene>
    <div lang="en">Come <Part tone={id==="prep"&&b===1&&"focus"} note="介词">with</Part>{" "}
      <Part tone={(id==="prep"&&b===2||id==="many"&&b===1)&&"focus"} note="宾格">me</Part>.</div>
    <div lang="en" data-show={id==="us"||id==="many"}>Come with <Part tone={id==="many"&&b>=2&&"focus"} note="宾格">us</Part>.</div>
  </Scene>;
}

function Position({p:{id},b}:TimeFrame){
  return <Scene>
    <div lang="en"><Part tone={id==="sum"&&b===1&&"focus"} note="主格">{id==="prompt"?"___":"We"}</Part> help Ben.</div>
    <div lang="en" data-show={id!=="prompt"||b>0}>Ben helps <Part tone={id==="sum"&&b===2&&"focus"} note="宾格">{id==="end"||id==="sum"?"us":"___"}</Part>.</div>
  </Scene>;
}

export const personalBoard=timeBoard({
  "0:name":[2.4,3.67],"0:job":[1.72,2.68],"0:case":[.82,2.04,4.39],"0:turn":[5.96],"0:link":[.78,2.65,4.27],
  "1:keep":[1.6],"1:firstZh":[2.62],"1:flip":[1.21],"1:compare":[2.28,3.94,6.05],
  "2:prep":[.66,4.14],"2:many":[.84,2.46],"2:map":[1.89,6.29,7.77,9.35],"2:goZh":[2.86],
  "3:prompt":[3.04],"3:sum":[1.7,3.72,6.64]
},[Roles,Speaker,With,Position],{
  "0:case":[[3,3]],"0:turn":[[1,2]],"0:link":[[3,2]],"1:compare":[[1,2],[3,3]],
  "2:map":[[2,2]],"3:sum":[[3,3]]
});
