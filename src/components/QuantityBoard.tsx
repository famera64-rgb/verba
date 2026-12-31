import {Line,Part} from "./StructureBoard";
import {timeBoard,Lines,TextLine,ScriptLines,type TimeFrame} from "./TimeBoard";
import {StillLife,Tumbler,Bottle,Served} from "./NounScenes";
import s from "./FifthBoard.module.css";

function Need({p,b}:TimeFrame){
  const {id}=p;
  if(id==="plates"||id==="plateLine"||id==="plateZh")return <Lines>
    <TextLine text={id==="plates"?"How ___ plates do we need?":"How many plates do we need?"} focus={id==="plateZh"&&"many plates"}/>
  </Lines>;
  const both=id==="howMany"||id==="switch"||id==="choose";
  const unit=both&&(id!=="choose"||b>0);
  return <div className={s.figure}>
    <StillLife label={unit?"几个瓶子":"水的量"}>
      {unit?<Served count={3}><Bottle/></Served>:<Tumbler fill={.82}/>}
    </StillLife>
    <div lang="en" className={s.sentence} data-hold={id==="pack"}>How{" "}
      <Part tone={(id==="choose"&&!b||id==="switch"&&b===1)&&"focus"}>much</Part>{" "}
      <span data-emphasis={id==="what"||id==="choose"&&!b||id==="switch"&&!b}>water</span> do we need?</div>
    <div lang="en" className={s.sentence} data-hold={!both}>How{" "}
      <Part tone={(id==="choose"&&b===1||id==="switch"&&b===1)&&"focus"}>many</Part>{" "}
      <span data-emphasis={id==="choose"&&b===1||id==="switch"&&!b}>bottle<span data-emphasis={id==="choose"&&b>=2}>s</span></span> do we need?</div>
  </div>;
}

function Milk({p,b}:TimeFrame){
  const {id}=p;
  if(id==="milk"||id==="bottle")return <ScriptLines p={p}/>;
  if(id==="reply"||id==="three"||id==="short")return <Lines>
    <TextLine text="How many bottles of milk do we need?" focus={id==="reply"&&"bottles"}/>
    <Line hidden={id==="reply"}>Three <span data-emphasis={id==="short"}>bottles</span>.</Line>
  </Lines>;
  const after=id==="unit";
  return <Lines label={id==="milkZh"&&b?"改用瓶来数":"　"}>
    <TextLine text="How much milk do we need?" focus={id==="milkZh"?"milk":after&&b>0&&"much milk"}/>
    {(after||id==="quantity")&&<TextLine text="How many bottles of milk do we need?" focus={after&&(b?"many bottles":"milk")}/>}
  </Lines>;
}

function Lots({p,b}:TimeFrame){
  const {id}=p;
  if(id==="fewZh")return <Lines compact>
    <TextLine text="We don’t have much water." hidden={b===0} focus={b===1&&"much"}/>
    <TextLine text="We don’t have many plates." focus={b===1&&"many"}/>
    <TextLine text="We have a lot of cups." hidden={b<2} focus={b===2&&"a lot of"}/>
  </Lines>;
  if(["check","less","little","few","fewLine"].includes(id))return <ScriptLines p={p}/>;
  if(id==="negative")return <Lines><TextLine text="We don’t have much water." focus="much water"/></Lines>;
  return <Lines label={id==="both"&&b?"两种名词都能用":"　"}>
    <TextLine text="We have a lot of food." focus={id==="foodZh"?"a lot of":id==="both"&&(b?"a lot of":"food")}/>
    <TextLine text="We have a lot of cups." hidden={id!=="cups"&&id!=="both"} focus={id==="both"&&(b?"a lot of":"cups")}/>
  </Lines>;
}
function List({p:{id},b}:TimeFrame){
  const sum=id==="sum",think=id==="prompt";
  return <Lines compact>
    <TextLine text={think?"water":"How much water do we need?"} focus={sum&&b===1&&"much water"}/>
    <TextLine text={think?"bottles":"How many bottles do we need?"} hidden={id==="water"} focus={sum&&b===2&&"many bottles"}/>
    <Line hidden={!sum||b<3}><span data-emphasis>a lot of</span> water　·　<span data-emphasis>a lot of</span> bottles</Line>
  </Lines>;
}
export const quantityBoard=timeBoard({
  "0:switch":[4.09],"0:choose":[3.76,7.64],"1:milkZh":[4.49],"1:unit":[4.27],
  "2:both":[5.95],"2:fewZh":[2.16,5.78],"3:sum":[2.69,5.64,9.24]
},[Need,Milk,Lots,List],{
  "0:choose":[[1,1],[2,2]],"1:milkZh":[[1,2]],"1:unit":[[1,2]],"2:both":[[1,2]],"2:fewZh":[[1,1],[2,2]],"3:sum":[[1,1],[2,2],[3,3]]
});
