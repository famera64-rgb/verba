import {Examples} from "./ExampleBoard";
import {Part,Line,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import {Swap,Omitted} from "./WordChange";

export function ShortForms({p,b}:TimeFrame){
  const {id}=p;
  const meet=useBoardMotion(p,id==="short",.1,.94);
  const negative=useBoardMotion(p,id==="notZh",.96,1.28);
  if(id==="full"||id==="short"||id==="here")return <Lines>
    <Line>We are here.</Line>
    <Line hidden={id==="full"}>
      <span data-emphasis={id==="here"&&b===0}>We<Part tone={id==="here"&&b===1&&"focus"} note="撇号">
        <Swap from=" a" to="’" t={id==="here"?1:meet} mark={id==="short"}/>
      </Part>re</span> here.
    </Line>
  </Lines>;
  if(id==="not"||id==="notZh")return <Lines>
    <Line>We aren’t late.</Line>
    <Line hidden={id!=="notZh"}>We are<Swap from="n’" to=" no" t={negative}/>t late.</Line>
  </Lines>;
  if(id==="both"||id==="same")return <Lines>
    <Line>We aren’t late.</Line>
    <Line><Part tone={id==="same"&&!b&&"focus"}>We’re</Part> <Part tone={!!b&&"focus"}>not</Part> late.</Line>
  </Lines>;
  return <Examples p={p}/>;
}

export function SameLetter({p,b}:TimeFrame){
  const {id}=p;
  const is=useBoardMotion(p,id==="gateZh",3.55,1.36);
  const has=useBoardMotion(p,id==="expand",.96,1.4);
  const gate=id==="gate"||id==="gateZh";
  if(id==="compare")return <Lines>
    <Line>She <Part tone={!b&&"focus"}>is</Part> at the gate.</Line>
    <Line>She <Part tone={!!b&&"focus"}>has</Part> left her bag here.</Line>
  </Lines>;
  if(!gate&&!["bag","bagZh","expand","has"].includes(id))return <Examples p={p}/>;
  const ready=gate?id==="gateZh":id==="expand"||id==="has";
  const location=" at the gate.",action=" left her bag here.";
  return <Lines>
    <Line>She’s{gate?location:<> <Part tone={id==="bagZh"&&"focus"} note="过去分词">left</Part> her bag here.</>}</Line>
    <Line hidden={!ready}>She<Swap from="’s" to={gate?" is":" has"} t={gate?is:id==="has"?1:has}/>{gate?location:action}</Line>
  </Lines>;
}

export function MyReply({p}:TimeFrame){
  const {id}=p;
  const remove=useBoardMotion(p,id==="omit",3.32,1.6);
  if(id==="can"||id==="canZh")return <Lines>
    <Line>Can you see the bus?</Line>
    <Line>Yes, I <Part tone={id==="canZh"&&"focus"}>can</Part>.</Line>
  </Lines>;
  if(!["ask","long","longZh","omit","reply","keep","no","noZh"].includes(id))return <Examples p={p}/>;
  const t=id==="omit"?remove:Number(["reply","keep","no","noZh"].includes(id));
  const negative=id==="no"||id==="noZh";
  return <Lines compact>
    <Line>Are <Part tone={id==="longZh"&&"focus"}>you</Part> at the gate?</Line>
    <Line hidden={id==="ask"}>Yes, <Part tone={id==="longZh"&&"focus"}>I</Part>{" "}
      <Part tone={id==="keep"&&"focus"}>am</Part><Omitted text=" at the gate" t={t}/>.</Line>
    <Line hidden={!negative}>No, I’m <Part tone={id==="noZh"&&"focus"}>not</Part>.</Line>
  </Lines>;
}

export function RecoverReply({p}:TimeFrame){
  const {id}=p;
  const restore=useBoardMotion(p,id==="restore",.83,1.7);
  const expand=useBoardMotion(p,id==="recover",2.51,1.73);
  if(id==="recover"||id==="map"||id==="mapZh"){
    const progress=id==="recover"?expand:1;
    return <Lines>
      <Line>Did Mia <Part tone={id==="recover"&&progress===0&&"focus"}>bring the map</Part>?</Line>
      <Line>Yes, she <Swap from="did" to="brought the map" t={progress} mark={progress>0&&id!=="map"}/>.</Line>
    </Lines>;
  }
  if(!["q","a","aZh","restore","tickets","fullZh"].includes(id))return <Examples p={p}/>;
  const t=id==="restore"?restore:Number(id==="tickets"||id==="fullZh");
  return <Lines>
    <Line>Did Mia <Part tone={id==="restore"&&"focus"}>get the tickets</Part>?</Line>
    <Line hidden={id==="q"}>No, <Part tone={id==="aZh"&&"focus"}>she didn’t</Part>
      <span data-emphasis={id==="restore"}><Omitted text=" get the tickets" t={1-t}/></span>.</Line>
  </Lines>;
}
export function ReplyEnd({p,b}:TimeFrame){
  if(!["listen","answer","all","sum"].includes(p.id))return <Examples p={p}/>;
  return <Lines compact>
    <Line>Are you at the gate?</Line>
    <Line hidden={p.id==="listen"}>Yes, I <Part tone={b===1&&"focus"}>am</Part>.</Line>
    <Line hidden={p.id!=="all"&&p.id!=="sum"}>Yes, <Part tone={b===2&&"focus"}>I’m</Part> at the gate.</Line>
  </Lines>;
}
