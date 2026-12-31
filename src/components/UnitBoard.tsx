import {Line,Part,useBoardMotion} from "./StructureBoard";
import {timeBoard,Lines,TextLine,ScriptLines,type TimeFrame} from "./TimeBoard";
import {StillLife,Tumbler,Bread,Served,Bottle} from "./NounScenes";
import s from "./FifthBoard.module.css";

function Cups({p,b}:TimeFrame){
  const {id}=p;
  const pour=useBoardMotion(p,id==="howMuch",5.78,1.2);
  const add=useBoardMotion(p,id==="another",1.5,.86);
  const fill=useBoardMotion(p,id==="another",2.24,1.15);
  if(id==="three"||id==="counted")return <div className={s.figure}>
    <StillLife label="三瓶水"><Served count={3}><Bottle/></Served></StillLife>
    <TextLine text="We have three bottles of water." focus={id==="counted"&&"bottles"}/>
  </div>;
  if(id==="locate")return <ScriptLines p={p}/>;
  const two=id==="double"||id==="change";
  const level=id==="hot"||id==="some"?0:id==="howMuch"?pour:1;
  const pair=two?1:add;
  const first=id==="glass"||id==="unit"||id==="another"||two;
  const count=id==="change"&&b===0;
  return <div className={s.figure}>
    <StillLife label={pair>0?"两杯水":"一个杯子"}>
      <g transform={`translate(${-37*pair} 0)`}><Tumbler fill={level*.85} stream={Math.sin(Math.PI*pour)}/></g>
      <g transform={`translate(${37+(1-pair)*26} 0)`} opacity={pair}>
        <Tumbler fill={two?.85:fill*.85} stream={Math.sin(Math.PI*fill)}/>
      </g>
    </StillLife>
    <div className={s.sentence} data-hold={id==="hot"} lang="en">
      {first?<><Part tone={id==="unit"&&b===1?"focus":count&&"reference"}>a glass</Part>{" "}
        <Part tone={id==="unit"&&b===2&&"focus"}>of</Part>{" "}<Part tone={id==="unit"&&b===3&&"focus"}>water</Part></>:"I’d like some water."}
    </div>
    <div className={s.sentence} lang="en" data-hold={!two}>
      I need <Part tone={count&&"focus"}>two glass<span data-emphasis={id==="change"&&b===1}>es</span></Part> of <Part tone={id==="change"&&b===2&&"focus"}>water</Part>.
    </div>
  </div>;
}

function Slices({p,b}:TimeFrame){
  const {id}=p;
  const cut=useBoardMotion(p,id==="bread",4.04,1.33);
  if(id==="bread"||id==="slice"||id==="piece")return <div className={s.figure}>
    <StillLife label="从一条面包上切出一片"><Bread cut={id==="bread"?cut:1}/></StillLife>
    <div className={s.sentence} lang="en">{id==="bread"?"bread":<><Part tone={id==="piece"&&"focus"}>a slice</Part> of bread</>}</div>
  </div>;
  if(id==="breadZh"&&!b)return <Lines><Line>I need two slices of bread.</Line></Lines>;
  if(id==="breadZh"&&b)return <Lines label="一条建议"><Line>advice</Line></Lines>;
  if(id==="advice"||id==="tips"||id==="tipsZh"){
    const solo=id==="advice";
    return <Lines label={solo&&b===2?"两条建议，应该怎么说？":"　"}>
      <TextLine text="a piece of advice" focus={solo&&b===0?"advice":solo&&b===1&&"a piece"}/>
      <TextLine text="two pieces of advice" hidden={solo} focus={id==="tipsZh"&&"pieces"}/>
    </Lines>;
  }
  return <ScriptLines p={p}/>;
}

function More({p:{id},b}:TimeFrame){
  if(id==="snacks")return <Lines label="午餐桌上"><Line>bread</Line></Lines>;
  const recover=id==="back"&&b>=1||id==="full";
  return <Lines label={id==="new"?"已经有两片，再要一片":"　"}>
    <TextLine text="You have two slices of bread." focus={id==="back"&&b===1&&"slices of bread"}/>
    <Line hidden={id==="have"||id==="haveZh"}>Can I have <Part tone={(id==="back"&&b===0||id==="new")&&"focus"}>one more</Part>
      {recover&&<> <span className={s.change} data-mark={id==="back"}>slice of bread</span></>}?</Line>
  </Lines>;
}
function Speak({p,b}:TimeFrame){
  if(p.id==="prompt")return <Lines label="我需要两杯水。"><Line>glass　·　water</Line></Lines>;
  return <Lines label={p.id==="sum"?["数量和单位","后面接内容","少说的单位，从上文找"][b]:"　"}>
    <Line>I need <Part tone={p.id==="sum"&&b===0&&"focus"}>two glasses</Part> <Part tone={p.id==="sum"&&b===1&&"focus"}>of water</Part>.</Line>
  </Lines>;
}

export const unitBoard=timeBoard({
  "0:howMuch":[5.68],"0:unit":[2.64,4.29,6.68],"0:another":[1.5,3.4],"0:change":[2.96,5.34],
  "1:breadZh":[4.8],"1:advice":[3.53,6.57],"2:back":[6.35],"3:sum":[7.05,9.52]
},[Cups,Slices,More,Speak],{
  "0:howMuch":[[1,2]],"0:unit":[[1,2],[3,3]],"0:another":[[2,1]],"0:change":[[2,2]],
  "1:breadZh":[[1,2]],"1:advice":[[1,1],[2,2]],"2:back":[[1,2]],"3:sum":[[1,2],[2,3]]
});
