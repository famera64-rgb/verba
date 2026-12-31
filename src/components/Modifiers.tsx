import {Armchair,Book,Car,Factory,Folder,LibraryBig,Table2} from "lucide-react";
import {ExampleLine,Examples} from "./ExampleBoard";
import {Line,Part,useBoardMotion} from "./StructureBoard";
import {Lines,type TimeFrame} from "./TimeBoard";
import s from "./Modifiers.module.css";

// A bracket sits directly under the words it groups. Both possible readings
// share the middle word and retain the same physical place on the board.
function Grouping({words:[a,b,c],article="a",group,label}:{
  words:[string,string,string];article?:string;group:"right"|"left"|"head"|"none";label?:string
}){
  return <div lang="en" className={s.phrase}>{article}{" "}
    <span className={s.box}>
      <span className={s.one+" "+s.word}>{a}</span>
      <span className={s.two+" "+s.word}>{b}</span>
      <span className={s.three+" "+s.word} data-emphasis={group==="head"}>{c}</span>
      <span className={s.bracket} data-where={group}>{label&&<span lang="zh">{label}</span>}</span>
    </span>
  </div>;
}
export function Driver({p}:TimeFrame){
  if(["busZh","group","redZh","headZh"].includes(p.id))return <Lines>
    <Grouping words={p.id==="redZh"?["red","school","bus"]:p.id==="headZh"?["new","tennis","court"]:["school","bus","driver"]}
      group={p.id==="group"?"left":p.id==="redZh"?"right":"head"} label={["group","redZh"].includes(p.id)?"校车":"中心名词"}/>
  </Lines>;
  return <Examples p={p}/>;
}
export function FactorySize({p}:TimeFrame){
  const {id}=p;
  const t=useBoardMotion(p,id==="other",1.52,1.96);
  if(id==="toy")return <Lines><Grouping words={["small","toy","factory"]} group="left" label="小型玩具"/></Lines>;
  if(id==="context")return <Examples p={p}/>;
  const changed=id==="other"?t:Number(id==="product");
  const active=id!=="cars"&&id!=="limit";
  return <Lines>
    <div className={s.factory} role="img" aria-hidden={!active} data-hold={!active} aria-label={changed>.5?"厂房很大，汽车很小":"厂房很小，生产的车型有大有小"}>
      <Factory style={{transform:"scale("+(.56+.44*changed)+")"}}/>
      {[1,.76,.54].map(n=><Car key={n} style={{transform:"scale("+(n*(1-changed)+.54*changed)+")"}}/>)}
    </div>
    {id==="cars"?<ExampleLine line="It’s a small car factory."/>:
      <Grouping words={["small","car","factory"]} group={id==="place"?"right":id==="product"?"left":id==="limit"?"head":"none"}
        label={id==="place"?"汽车工厂":id==="product"?"小型汽车":id==="limit"?"中心名词":undefined}/>}
  </Lines>;
}
export function Furniture({p,b}:TimeFrame){
  if(p.id!=="sum")return <Examples p={p}/>;
  return <Lines><Grouping article="an" group={b===1?"head":b===2?"none":"left"} words={["old","furniture","shop"]}
    label={b===0?"旧家具":b===1?"中心名词":undefined}/></Lines>;
}

const locations=[Table2,Armchair,LibraryBig];
export function Locate({p}:TimeFrame){
  const {id}=p;
  const move=useBoardMotion(p,id==="shelf",.64,1.04);
  if(id==="pick"||id==="pickZh")return <Examples p={p}/>;
  const focus=id==="shelf"?move:id==="shelfZh"?1:0;
  const cue=p.cues.find(c=>c.id===id)!;
  return <Lines>
    <div className={s.locate} role="img" aria-label="一个文件夹在书桌上，另一个在架子上">
      {[0,2].map((z,i)=>{
        const Icon=locations[z];
        return <div className={s.object} key={z} style={{opacity:id==="start"||id==="both"?1:.33+.67*(i?focus:1-focus)}}>
          <Folder/><Icon/><small>{i?"书架":"书桌"}</small>
        </div>;
      })}
    </div>
    <ExampleLine line={cue.lines[0]}/>
  </Lines>;
}
const objects=["书桌上的书","椅子上的书","椅子上的文件夹"];
export function FetchItem({value,locked,choose}:{value:string;locked:boolean;choose:(v:string)=>void}){
  return <div className={s.task}>
    <p lang="en">Bring me the book on the chair.</p>
    <div className={s.options}>
      {objects.map((obj,i)=>{
        const Top=i===2?Folder:Book;
        const Base=i?Armchair:Table2;
        return <button type="button" key={obj} className={s.object} aria-label={obj} disabled={locked}
          aria-pressed={value===obj} onClick={()=>choose(obj)}>
          <Top/><Base/><small>{obj}</small>
        </button>;
      })}
    </div>
  </div>;
}
export function WhichMap({p,b}:TimeFrame){
  if(p.id==="guide")return <Lines>
    <Line>The map <Part tone={b===1&&"focus"} note="哪张地图">in the hall</Part> is new.</Line>
    <Line>We met <Part tone={b===2&&"focus"} note="在哪里碰面">in the hall</Part>.</Line>
  </Lines>;
  return <Examples p={p}/>;
}
export function Glasses({p,b}:TimeFrame){
  if(["glass","case","man","me"].includes(p.id)){
    const who=p.id==="man",what=p.id==="me";
    return <Lines>
      <Line>I <Part tone={what&&"reference"}>saw</Part> the <Part tone={who&&"reference"}>man</Part>{" "}
        <Part tone={(who||what)&&"focus"} note={who?"哪一个人":what?"怎么看见的":undefined}>with binoculars</Part>.</Line>
      <span data-hold={!who&&!what} className={s.role}>{who?"他带着望远镜":"我用望远镜"}</span>
    </Lines>;
  }
  if(p.id==="sum")return <Lines>
    <Line>The <Part tone={b===2&&"focus"}>box</Part>{" "}<Part tone={b===1&&"focus"}>by the window</Part> is yours.</Line>
  </Lines>;
  return <Examples p={p}/>;
}
