import {Part,useBoardMotion} from "./StructureBoard";
import {Lines,TextLine,ScriptLines,timeBoard,type TimeFrame} from "./TimeBoard";
import {Scene} from "./PronounScenes";
import {Directions} from "./PronounDirections";
import s from "./SixthBoard.module.css";

function Photos({p,b}:TimeFrame){
  const {id}=p;
  const forward=useBoardMotion(p,id==="firstZh",2.04,2.51);
  const reverse=useBoardMotion(p,id==="secondZh",1.52,1.53);
  const start=id==="photo"||id==="first";
  const first=start||id==="firstZh";
  const together=id==="both"||id==="bothZh";
  const path={
    across:start?0:id==="firstZh"?forward:1,
    back:together?1:reverse
  };
  return <Scene>
    <Directions action="拍照" path={path} focus={reverse>0&&b===0?"back":undefined}/>
    <div lang="en" data-light={together} data-show={id!=="photo"}>Mia took a photo of Ben.</div>
    <div lang="en" data-light={together} data-show={!first}>Ben took a photo of Mia.</div>
    <div lang="en" data-show={together} className={s.annotated}>
      They took photos of <Part tone={id==="bothZh"&&b>0&&"focus"} note={b===2?"相互代词":undefined}>each other</Part>.
    </div>
  </Scene>;
}

function Portraits({p,b}:TimeFrame){
  const {id}=p;
  const mia=useBoardMotion(p,id==="turn",1.8,1.51);
  const ben=useBoardMotion(p,id==="turn",3.78,1.1);
  const compare=id==="compare";
  // Finish with the two meanings side by side in the text. The next
  // decision is about a drawing, so don't leave a matching diagram lit.
  const clear=useBoardMotion(p,compare,5.27,.67);
  // Draw as each name is heard. The step controls land on complete arrows.
  const across=useBoardMotion(p,id==="drewZh",1.58,.99);
  const back=useBoardMotion(p,id==="drewZh",2.91,.92);
  if(id==="path")return <ScriptLines p={p}/>;
  if(id==="drew"||id==="drewZh")return <Scene>
    <Directions action="画画" path={{across,back}} focus={back>0&&b<2?"back":undefined}/>
    <div lang="en">They drew <Part tone={b===2&&"focus"}>each other</Part>.</div>
  </Scene>;
  const summary=compare&&b===3;
  return <Scene>
    <Directions action="拍照" path={id==="turn"?{self:mia,otherSelf:ben}:{self:1-clear,otherSelf:1-clear}}/>
    <div lang="en" data-show={id!=="turn"}>
      They took photos of <Part tone={summary?"reference":(id==="selvesZh"&&b===1||compare&&b===1)&&"focus"} note="给自己拍">themselves</Part>.
    </div>
    <div lang="en" data-show={compare&&b>=2}>
      They took photos of <Part tone={summary?"reference":compare&&b===2&&"focus"} note="给对方拍">each other</Part>.
    </div>
  </Scene>;
}

function Thanks({p,b}:TimeFrame){
  const {id}=p;
  const thanks=useBoardMotion(p,id==="pair",.79,1.26);
  if(id==="team")return <ScriptLines p={p}/>;
  if(id==="help"||id==="helpZh")return <Lines>
    <TextLine text="They help one another."/>
    <TextLine text="They help each other." focus={id==="helpZh"&&b>0&&"each other"}/>
  </Lines>;
  return <Scene>
    <Directions path={id==="pair"?{across:thanks,back:thanks}:{across:1,back:1}} action="道谢"/>
    <div lang="en" data-show={id!=="pair"}>They thanked <Part tone={id==="meaning"&&b===1&&"focus"}>each other</Part>.</div>
    <div lang="en" data-show={id==="also"||id==="meaning"}>They thanked <Part tone={id==="meaning"&&b===1&&"focus"}>one another</Part>.</div>
  </Scene>;
}

function Direction({b}:TimeFrame){
  return <Scene>
    <Directions path={b===0?{}:b===1?{self:1,otherSelf:1}:{across:1,back:1}}/>
    <div lang="en" data-show={b>0} data-light={b>=2}>themselves</div>
    <div lang="en" data-show={b>=2}>each other <span data-show={b===3}>· one another</span></div>
  </Scene>;
}

export const reciprocalBoard=timeBoard({
  "0:firstZh":[4.67],"0:secondZh":[3.55],"0:bothZh":[1.47,4.6],
  "1:turn":[3.45,4.96],"1:selvesZh":[2.24,5.94],"1:compare":[4.71,5.97,7.08],"1:drewZh":[2.64,4.24],
  "2:meaning":[1.45,4.16],"2:helpZh":[1.48],"3:sum":[3.47,5.85,8.14]
},[Photos,Portraits,Thanks,Direction],{
  "0:secondZh":[[1,2]],"0:bothZh":[[2,2]],"1:selvesZh":[[2,2]],"1:compare":[[1,2]],"1:drewZh":[[2,2]],
  "2:meaning":[[2,2]],"3:sum":[[2,2]]
});
