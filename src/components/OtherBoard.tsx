import {Part,useBoardMotion} from "./StructureBoard";
import {Lines,TextLine,ScriptLines,timeBoard,type TimeFrame} from "./TimeBoard";
import {Scene} from "./PronounScenes";
import {StickerRow} from "./PronounRange";
import s from "./SixthBoard.module.css";

function Pair({p,b}:TimeFrame){
  const {id}=p;
  const take=useBoardMotion(p,id==="pair",3.57,1.07);
  if(id==="bag")return <ScriptLines p={p}/>;
  if(id==="take"||id==="takeZh")return <Lines>
    <TextLine text="Take the other bag." focus={id==="takeZh"&&b>0&&"the other"}/>
  </Lines>;
  if(["shop","another","extra"].includes(id))return <Scene>
    <span className={s.note}>手里有一枚 · 还想再要一枚</span>
    <div lang="en" data-show={id!=="shop"}>Can I have <Part tone={id==="extra"&&b===1&&"focus"}>another</Part>{" "}
      <Part tone={id==="extra"&&b===2&&"focus"}>sticker</Part>?</div>
  </Scene>;
  return <Scene>
    <StickerRow count={2} taken={id==="pair"?take:1} focus={id==="pair"&&b===0?[]:[1]}/>
    <div lang="en" data-show={id!=="pair"}>Take <Part tone={id==="lastOne"&&b>0&&"focus"}>the</Part>{" "}
      <Part tone={id==="lastOne"&&b===1&&"focus"}>other</Part> sticker.</div>
  </Scene>;
}

function Rest({p,b}:TimeFrame){
  const {id}=p;
  const take=useBoardMotion(p,id==="four",3.55,1.07);
  const show=id==="short"||id==="shortZh"||id==="clear";
  const next=useBoardMotion(p,id==="next",3.41,1.13);
  const task=id==="pick"||id==="next"||id==="clear";
  return <Scene>
    <StickerRow taken={id==="four"?take:1} thirdTaken={id==="next"?next:task?1:0}
      focus={id==="clear"?[1,3]:task||id==="four"?[]:[1,2,3]}/>
    <div lang="en" data-show={id!=="four"&&!task}>Take the other{" "}
      <Part tone={id==="restZh"&&b===1&&"focus"}><span className={s.removed} data-out={id==="restZh"&&b===2||show}>stickers</span></Part>.</div>
    <div lang="en" data-show={show||id==="pick"}>Take <Part tone={id==="shortZh"&&b===2&&"focus"}>the</Part>{" "}
      other<Part tone={id==="shortZh"&&b===1&&"focus"}>s</Part>.</div>
  </Scene>;
}

function Books({p,b}:TimeFrame){
  const {id}=p;
  if(id==="more"||id==="moreZh")return <Lines>
    <TextLine text="Do you have other books?" focus={id==="moreZh"&&(b===1?"books":b===2?"other":false)}/>
  </Lines>;
  if(id==="people"||id==="books")return <ScriptLines p={p}/>;
  if(id==="draw"||id==="drawZh")return <Lines>
    <TextLine text="Other people draw." focus={id==="drawZh"&&b===1&&"Other people"}/>
    <TextLine text="Others draw." hidden={b<2} focus={b===2&&"Others"}/>
  </Lines>;
  return <Lines label={id==="few"&&b===2?"另一些 · 没有明确说其余全部":undefined}>
    <TextLine text="Some books are new."/>
    <TextLine text="Others are old." hidden={id==="some"}
      focus={(id==="few"&&b>0)&&"Others"}/>
  </Lines>;
}

function Remaining({b}:TimeFrame){
  return <Scene>
    <div lang="en"><span data-lit={b===0}>another</span> · <span data-lit={b===1}>the other</span></div>
    <div lang="en" data-show={b>=2}><span data-lit={b===2}>other books</span> · <span data-lit={b===3}>others</span></div>
    <div lang="en" data-show={b>=4}><span data-lit>the</span> others</div>
    <span className={s.note}>{["再一个","两者中剩下的那一个","后面接复数名词","独立代指多个","确定范围中剩下的全部"][b]}</span>
  </Scene>;
}

export const otherBoard=timeBoard({
  "0:extra":[1.71,4.65],"0:pair":[4.97],"0:lastOne":[1.63,4.86],"0:takeZh":[1.38],
  "1:restZh":[1.61,4.18],"1:shortZh":[2.22,5.62],"1:clear":[5.48],
  "2:moreZh":[1.37,4.5],"2:few":[2.9,7.13],"2:drawZh":[1.68,6.04],
  "3:sum":[1.07,3.7,7.74,12.42]
},[Pair,Rest,Books,Remaining],{
  "0:extra":[[2,2]],"0:lastOne":[[2,2]],"1:restZh":[[2,2]],"1:shortZh":[[2,2]],"1:clear":[[1,2]],"2:drawZh":[[2,2]],
  "2:few":[[1,1],[2,2]],"3:sum":[[2,1],[4,3]]
});
