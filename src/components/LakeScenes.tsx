import {useId} from "react";
import {Examples} from "./ExampleBoard";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import {Omitted} from "./WordChange";
import s from "./LakeScenes.module.css";

// Keep one landscape in view while the focus moves from a single place
// to its features. Hide the illustration for the independent decisions.
function Lake({label,opening=1,birds=0,bridge=false,trees=false,sun=false}:{
  label:string;opening?:number;birds?:number;bridge?:boolean;trees?:boolean;sun?:boolean
}){
  const key=useId();
  return <svg className={s.lake} role="img" aria-label={label} viewBox="0 0 330 112">
    <defs>
      <linearGradient id={key+"sky"} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#daefe9"/><stop stopColor="#faffea" offset="1"/>
      </linearGradient>
      <linearGradient id={key+"water"} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#7ac7bc"/><stop stopColor="#d4eae3" offset="1"/>
      </linearGradient>
      <clipPath id={key+"edge"}><rect x="5" width="320" height="112" rx="56"/></clipPath>
      <g id={key+"pine"}><path d="M0 0v-15" stroke="#365a45" strokeWidth="2"/>
        <path d="M0-52-9-30h4l-7 12h5l-7 10h28L7-18h5L5-30h4Z" fill="currentColor"/>
      </g>
    </defs>
    <g clipPath={"url(#"+key+"edge)"}>
      <path fill={"url(#"+key+"sky)"} d="M0 0h330v72H0z"/>
      <circle cx="225" cy="28" r={sun?14:10} fill="#ffcf75"/>
      <path fill="#a7d2bd" d="M6 66 75 21l29 22 55-30 42 39 63-20 61 20v22H6Z"/>
      <path fill="#6faa8e" d="M8 55q48-23 113 2c45-18 60-4 102 0q48-20 105-5v24H6Z"/>
      <path fill={"url(#"+key+"water)"} d="M0 68h330v48H0Z"/>
      <path stroke="#f0fff6" strokeWidth="1.9" strokeLinecap="round" d="M72 79h42m98 7h12m4 0h6m-98 11h40m-61-10h13m52-9h38"/>
      <path d="M96 69q12-9 27-6 14-18 38-8 19-3 27 14Z" fill="#417d5a"/>
      <g color="#28694e">
        <use href={"#"+key+"pine"} transform="translate(149 64) scale(.52)"/>
        <use href={"#"+key+"pine"} transform="translate(158 65) scale(.38)"/>
      </g>
      <g transform={"translate("+(-80*opening)+" 0)"}>
        <path fill="#357559" d="M0 64q74-10 151 16 18 6 7 7H0Z"/>
        {[40,61,92,115,139].map((x,i)=><use key={i} href={"#"+key+"pine"}
          color={i%2?"#1b6244":"#278359"} transform={"translate("+x+" 80) scale("+(trees?1.28:.97)*(i%2?1.1:.82)+")"}/>)}
      </g>
      <g transform={"translate("+(87*opening)+" 0)"}>
        <path fill="#347858" d="M155 93q28-22 175-24v24Z"/>
        {[207,229,258,276,303].map((x,i)=><use key={i} href={"#"+key+"pine"}
          color={i%2?"#338059":"#1c6048"} transform={"translate("+x+" 87) scale("+(trees?1.3:.91)*(i%2?1.1:.82)+")"}/>)}
      </g>
      {bridge&&<g>
        <path d="M48 87 Q107 36 167 87" fill="none" stroke="#986d47" strokeWidth="7"/>
        <path d="M46 77 Q107 26 169 77m-99-16v10m37-19v9m37 0v10" stroke="#694e32" strokeWidth="2" fill="none"/>
      </g>}
      {!!birds&&[0,1,2].map(i=><g key={i} opacity={Math.min(1,birds*3)}
        transform={"translate("+(91+i*30+birds*40)+" "+(49+i%2*9-birds*(29-i*4))+")"}>
        <path d="M-10-3Q-3-5 0 1Q5-5 11-3" fill="none" stroke="#143e33" strokeWidth="2" strokeLinecap="round"/>
      </g>)}
    </g>
  </svg>;
}

export function Scenery({p,b}:TimeFrame){
  const {id}=p;
  const open=useBoardMotion(p,id==="start",.6,2.6);
  if(id==="old"||id==="birds"||id==="swim")return <Examples p={p}/>;
  const bridge=["crossing","sound","bridge","bridgeZh","soundRule"].includes(id);
  const island=id==="island"||id==="islandZh";
  if(bridge)return <Lines>
    <Lake label="湖边的古桥" bridge/>
    {id==="crossing"||id==="sound"
      ?<Line hidden={id!=="sound"}>old</Line>
      :<Line>What <Part tone={id==="soundRule"&&b===2&&"focus"} note="a → an">an</Part>{" "}
        <Part tone={(id==="bridgeZh"&&b===2||id==="soundRule"&&b<2)&&"focus"}
          note={id==="soundRule"&&b===1?"元音 /oʊ/":undefined}>old</Part> bridge!</Line>}
  </Lines>;
  const trees=id==="trees"||id==="treesZh",sun=id==="sky"||id==="skyZh";
  const flock=id==="answer"||id==="birdsZh";
  return <Examples p={p}>
    <Lake label={island?"湖中有一座小岛":trees?"湖边的树木":sun?"晴朗的天空":flock?"几只飞鸟":"林间的湖"}
      opening={id==="start"?open:1} trees={trees} sun={sun} birds={flock?1:0}/>
  </Examples>;
}
export function Wonderful({p}:TimeFrame){
  const {id}=p;
  const fade=useBoardMotion(p,id==="short",3.5,1.54);
  const fly=useBoardMotion(p,id==="fly",0,1.38);
  if(id==="fly"||id==="flyZh")return <Examples p={p}><Lake label="高飞的鸟" birds={id==="fly"?fly:1}/></Examples>;
  if(!["start","beauty","beautyZh","short","shorter","look"].includes(id))return <Examples p={p}/>;
  return <Lines compact>
    <Lake label="湖面和小岛"/>
    <Line>What a beautiful lake!</Line>
    <Line hidden={id==="start"}>How <Part tone={id==="beautyZh"&&"focus"} note="形容词">beautiful</Part>
      <Omitted text=" the lake is" t={id==="short"?fade:Number(id==="shorter"||id==="look")}/>!</Line>
  </Lines>;
}

export function LakeEnd({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines>
    <Line>What <Part tone={b===1&&"focus"} note="名词短语">a beautiful lake</Part>!</Line>
    <Line>How <Part tone={b===2&&"focus"} note="形容词">beautiful</Part>!</Line>
  </Lines>;
}
