import {Part,useBoardMotion} from "./StructureBoard";
import {Lines,TextLine,ScriptLines,timeBoard,type TimeFrame} from "./TimeBoard";
import {Scene} from "./PronounScenes";
import {Directions} from "./PronounDirections";
import s from "./SixthBoard.module.css";

function Mirror({p,b}:TimeFrame){
  const {id}=p;
  const see=useBoardMotion(p,id==="anna",.1,1.1);
  const close=useBoardMotion(p,id==="self",1.12,1);
  const turn=useBoardMotion(p,id==="self",2.18,1.4);
  const back=useBoardMotion(p,id==="answer",.08,.93);
  const withdraw=useBoardMotion(p,id==="turn",.49,.8);
  const reflect=useBoardMotion(p,id==="turn",1.55,1.43);
  if(id==="who")return <ScriptLines p={p}/>;
  if(["answer","answerZh","turn","again","againZh"].includes(id)){
    const returned=id==="again"||id==="againZh";
    const path=returned?{otherSelf:1}:id==="turn"?{back:1-withdraw,otherSelf:reflect}:{back:id==="answer"?back:1};
    return <Scene>
      <Directions right="Anna" action="看" path={path}/>
      <div lang="en" data-light={returned||id==="turn"&&b>0}>Anna looked at <Part tone={id==="answerZh"&&"focus"}>her</Part>.</div>
      <div lang="en" data-show={returned||id==="turn"&&b>0}>Anna looked at <Part tone={(id==="turn"||id==="againZh")&&"focus"}>herself</Part>.</div>
    </Scene>;
  }
  const original=id==="anna"||id==="herZh";
  const both=id==="herself"||id==="selfZh";
  const path=both?{self:1}:id==="self"?{across:1-close,self:turn}:{across:id==="mirror"?0:original&&id==="anna"?see:1};
  return <Scene>
    <Directions right="Anna" action="看" path={path}/>
      <div lang="en" data-show={id!=="mirror"} data-light={both||id==="self"&&b>0}>Mia looked at {original?"Anna":"her"}.</div>
      <div lang="en" data-show={both}>Mia looked at <Part tone={id==="selfZh"&&b>0&&"focus"}>herself</Part>.</div>
  </Scene>;
}

const forms=[["I","my","we","our"],["you","your","you","your"],["he","him","they","them"],["she","her"],["it","it"]];
function Forms({p,b}:TimeFrame){
  const {id}=p;
  if(id==="form"||id==="plural"){
    const multi=id==="plural";
    return <Scene>
      <div className={s.forms}>
        <span/><span className={s.note}>单数</span><span/><span className={s.note} data-show={multi}>复数</span>
        {forms.map(([single,first,group,second],i)=><div key={single} className={s.formRow} lang="en"
          data-lit={multi?b===4?i===1:b===i+1:undefined}>
          <span>{single}</span><span>{first}<span data-emphasis={!multi&&b>0}>self</span></span>
          <span data-show={multi}>{group}</span><span data-show={multi}>{group&&second+"selves"}</span>
        </div>)}
      </div>
    </Scene>;
  }
  if(id==="you")return <ScriptLines p={p}/>;
  if(id==="team"||id==="teamZh")return <Lines><TextLine text="Take care of yourselves." focus={id==="teamZh"&&"yourselves"}/></Lines>;
  const plural=id==="we"||id==="weZh";
  return <Scene>
    <div lang="en">I saw <Part tone={id==="meZh"&&b>0&&"focus"}>myself</Part> in the mirror.</div>
    <div lang="en" data-show={plural}>We saw <Part tone={id==="weZh"&&b===0&&"focus"}>our<Part tone={id==="weZh"&&b===1&&"focus"}>selves</Part></Part> in the mirror.</div>
    <div lang="en" data-show={id==="weZh"&&b>=2}>
      -sel<span data-emphasis={b===2}>f</span><span data-show={b===3}> → -sel<span data-emphasis>ves</span></span>
    </div>
  </Scene>;
}

function Emphasis({p,b}:TimeFrame){
  const {id}=p;
  if(id==="job"||id==="poster")return <ScriptLines p={p}/>;
  if(id==="cake"||id==="cakeZh")return <Lines>
    <TextLine text="Ben made the cake himself." focus={id==="cakeZh"&&(b===1?"the cake":b===2?"himself":false)}/>
  </Lines>;
  const drop=id==="plain"||id==="less";
  return <Scene>
    <div lang="en">Mia made <Part tone={id==="madeZh"&&b===1&&"focus"}>the poster</Part>{" "}
      <Part tone={id==="madeZh"&&b===2&&"focus"}><span className={s.removed} data-out={drop}>herself</span></Part>.</div>
    <div lang="en" data-show={drop}>Mia made the poster.</div>
  </Scene>;
}

function Job({b}:TimeFrame){
  return <Lines>
    <TextLine text="She saw herself." focus={b===1&&"herself"} note="看到的对象"/>
    <TextLine text="She made it herself." focus={b===2&&"herself"} note="亲自动手"/>
  </Lines>;
}

export const reflexiveBoard=timeBoard({
  "0:self":[1.11],"0:selfZh":[1.42],"0:turn":[3.1],
  "1:form":[6.72],"1:meZh":[1.99],"1:weZh":[2.15,5.29,7.95],"1:plural":[1.4,2.52,3.52,4.67],
  "2:madeZh":[1.88,3.58],"2:cakeZh":[1.86,4.86],"3:sum":[2.7,8.31]
},[Mirror,Forms,Emphasis,Job],{
  "0:self":[[1,1]],"1:weZh":[[2,2]],"1:plural":[[4,2]],"2:madeZh":[[2,2]],"3:sum":[[2,2]]
});
