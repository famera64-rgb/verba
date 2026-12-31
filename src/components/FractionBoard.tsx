import {Part,Line,useBoardMotion} from "./StructureBoard";
import {Lines,ScriptLines,TextLine,timeBoard,type TimeFrame} from "./TimeBoard";
import {Apple} from "./NounScenes";
import s from "./FifthBoard.module.css";

function arcPoint(degrees:number){
  const a=degrees*Math.PI/180;
  return 44*Math.sin(a)+" "+(-44*Math.cos(a));
}

// Use exact sectors. When we switch to the eaten portion, the outline stays
// in place and only the other three pieces pick up colour.
function Cake({parts=4,taken=1,other=false,cut=1,fade=0,swap=1}:{
  parts?:number;taken?:number;other?:boolean;cut?:number;fade?:number;swap?:number;
}){
  return <svg role="img" className={s.picture} viewBox="0 0 260 105"
    aria-label={cut<1?"一整个蛋糕":parts+" 等份"+(fade===1?"":"，标出其中 "+(swap<.5?parts-taken:taken)+" 份")}>
    <g transform="translate(130 52)" strokeLinecap="round">
      <circle r="50" fill="#dbede6"/>
      <circle r="47" fill="white"/>
      {Array.from({length:parts},(_,i)=>{
        const highlighted=other?i>=parts-taken:i<taken;
        const colour=other?(highlighted?swap:1-swap):highlighted?1:fade;
        const theta=360/parts;
        return <g key={i} transform={"rotate("+theta*i+")"}>
          <path d={"M0 0V-44A44 44 0 0 1 "+arcPoint(theta)+"Z"} fill="#e6ece8"/>
          <g opacity={colour}>
            <path d={"M0 0V-44A44 44 0 0 1 "+arcPoint(theta)+"Z"} fill="#f2c674"/>
            <path d={"M0-44A44 44 0 0 1 "+arcPoint(theta)} fill="none" stroke="#c08648" strokeWidth="2"/>
            <g transform={"rotate("+theta/2+") translate(0 -29)"}>
              <circle r="7" fill="#fff3d6"/><circle r="4.2" cy="-1" fill="#d66947"/>
              <path d="M0-3Q1-10 8-8Q7-2 0-3" fill="#1b7951"/>
            </g>
          </g>
        </g>;
      })}
      {Array.from({length:parts},(_,i)=><path key={i} transform={"rotate("+i*360/parts+")"} d={"M0 0V"+(-45*cut)}
        fill="none" stroke="white" strokeWidth="2.5"/>)}
    </g>
  </svg>;
}
function Ratio({n,d,focus=0}:{n:number;d:number;focus?:number}){
  return <span className={s.ratio} aria-label={n+"/"+d}>
    <span data-emphasis={focus===1}>{n}</span><span data-emphasis={focus===2}>{d}</span>
  </span>;
}

function Fractions({p,b}:TimeFrame){
  const {id}=p;
  const intro=id==="cake",newCake=id==="usual",away=id==="away";
  const cut=useBoardMotion(p,intro||newCake,intro?4.19:1.14,intro?1.63:1.21);
  const isolate=useBoardMotion(p,intro||newCake,intro?6.96:2.62,intro?1.06:.64);
  const swap=useBoardMotion(p,away,.47,.82);
  if(id==="thirds")return <ScriptLines p={p}/>;
  if(id==="learn")return <Lines compact>
    <Line>1/2　one half</Line><Line>1/3　one third</Line><Line>1/4　one quarter</Line>
  </Lines>;
  const half=id==="half"||id==="halfWord";
  const thirds=["usual","third","use","two","twoZh"].includes(id);
  const other=["away","three","plural"].includes(id);
  const denominator=half?2:thirds?3:4;
  const numerator=other?3:id==="two"||id==="twoZh"?2:1;
  const pieces=["","one","two","three"][numerator];
  const unit=half?"half":thirds?"third":"quarter";
  const focus=id==="meaning"?b===1?1:b===2?2:0:id==="use"?b===1?1:b===2?2:0:id==="twoZh"?(b?2:1):0;
  const words=!["cake","usual","away","half"].includes(id);
  const sentence=id==="quarter"||id==="three";
  return <div className={s.figure}>
    <Cake parts={denominator} taken={numerator} other={other} cut={intro||newCake?cut:1} fade={intro||newCake?1-isolate:0} swap={away?swap:1}/>
    {sentence?<div className={s.sentence} lang="en">{id==="quarter"?"One quarter of the cake is left.":"We ate three quarters of the cake."}</div>:
      <div className={s.sentence} lang="en" data-hold={intro||(away||newCake)&&!b}>
        <Ratio n={numerator} d={denominator} focus={focus}/>
        {words&&<>　<span data-emphasis={focus===1}>{pieces}</span>{" "}
          <span data-emphasis={focus===2}>{unit}</span>{numerator>1&&<span className={s.change} data-mark={id==="plural"&&b>0||id==="twoZh"&&b>0}>s</span>}</>}
      </div>}
    <div className={s.gloss}>{id==="use"?(["先读上面，再读下面","分子 · 基数词","分母 · 序数词","多份要用复数"][b]):
      id==="cake"&&b?"平均分成四份":away&&b?"吃掉的部分":id==="plural"&&b?"超过一份":"　"}</div>
  </div>;
}

function SameAmount({p,b}:TimeFrame){
  const {id}=p;
  if(id==="readIt")return <ScriptLines p={p}/>;
  if(["new","check","newPercent","percentZh"].includes(id))return <Lines>
    <TextLine text="0.35　zero point three five" focus={id==="check"&&!b&&"three five"}/>
    <Line hidden={id==="new"||id==="check"&&!b}>35%　<Part tone={id==="check"&&b>0&&"focus"}>thirty-five</Part>{" "}
      <span data-emphasis={id==="percentZh"}>percent</span></Line>
  </Lines>;
  const digits=id==="digits",read=id==="read";
  const initial=id==="same";
  const compact=read&&b>=2;
  const percent=id==="percent"||id==="share"&&b>0||read;
  return <div className={s.figure}>
    <Cake/>
    <div className={s.sentence} lang="en">
      <span data-emphasis={initial&&!b}>1/4</span>
      <span data-hold={initial&&!b}>　=　<span data-emphasis={digits&&!b}>0</span><span data-emphasis={digits&&b===1}>.</span><span data-emphasis={digits&&b===2}>2</span><span data-emphasis={digits&&b===3}>5</span></span>
      <span data-hold={!percent}>　=　<span data-emphasis={read&&!b}>25</span><span data-emphasis={read&&b===1}>%</span></span>
    </div>
    <div className={s.sentence} lang="en" data-hold={initial||id==="share"||compact}>
      {percent?<><span data-emphasis={read&&!b}>twenty-five</span>{" "}<span data-emphasis={read&&b===1}>percent</span></>:
        ["zero","point","two","five"].map((word,i)=><span key={word} data-emphasis={digits&&b===i}>{i?" ":""}{word}</span>)}
    </div>
    <div className={s.gloss}>{compact?"同一个整体，同一部分":"　"}</div>
  </div>;
}

function Basket({rows,show,active}:{rows:number;show:boolean;active:boolean}){
  const top=-(rows-1)*12;
  return <g>
    {Array.from({length:4},(_,i)=><g key={i} transform={"translate("+(i*28-42)+" 0)"}>
      <rect x="-13" y={top-14} width="26" height={-2*top+28} fill={i===0&&show?"#d2f3df":"none"}
        className={s.object} data-on={show} stroke={i===0?"var(--green)":"var(--rule)"} strokeWidth="1.3" rx="6"/>
      {Array.from({length:rows},(_,j)=><g key={j} className={s.object} data-dim={show&&i!==0||!active}
        transform={"translate(0 "+(top+10+24*j)+") scale(.34)"}><Apple/></g>)}
    </g>)}
  </g>;
}
function Whole({p,b}:TimeFrame){
  const {id}=p;
  if(id==="whole")return <ScriptLines p={p}/>;
  if(id==="sold"||id==="soldZh"){
    const first=id==="soldZh"&&b===0,second=id==="soldZh"&&b===1;
    return <Lines label={b===3?"知道比例，瓶数还不确定":"　"}>
      <Line>We sold <Part tone={first?"focus":b===2&&"reference"}>50% of the drinks</Part></Line>
      <Line>and <Part tone={second?"focus":b===2&&"reference"}>20% of the cakes</Part>.</Line>
    </Lines>;
  }
  const left=id==="show"||id==="twelve"||id==="diff",right=id==="diff";
  const compare=right&&b>0;
  const focus=id==="eightZh"&&b>0||compare;
  return <div className={s.figure}>
    <svg role="img" aria-label={"左边八个苹果，右边十二个苹果"+(left?"，左边每组两个":"")+(right?"，右边每组三个":"")}
      viewBox="0 0 260 92" className={s.picture}>
      <g transform="translate(65 46)"><Basket rows={2} show={left} active={compare||id!=="twelve"&&!right}/></g>
      <g transform="translate(195 46)"><Basket rows={3} show={right} active={id==="basket"||id==="twelve"||right}/></g>
    </svg>
    <div className={s.sentence} lang="en" data-hold={id==="basket"}>
      <span data-emphasis={right&&b===1}>one quarter</span>{" "}
      <span data-emphasis={id==="eightZh"&&!b}>of</span>{" "}
      <span data-emphasis={focus&&(!right||b===2)}>the eight apples</span>
    </div>
    <div className={s.sentence} lang="en" data-hold={id!=="twelve"&&!right}>
      <span data-emphasis={right&&b===1}>one quarter</span> of <span data-emphasis={right&&b===2}>the twelve apples</span>
    </div>
    <div className={s.gloss}>{id==="basket"?"一篮 8 个，另一篮 12 个":id==="show"?"8 个里的 2 个":right&&b===3?"2 个和 3 个":"　"}</div>
  </div>;
}
function SayIt({p:{id},b}:TimeFrame){
  const current=["prompt","fraction","decimal","percent","sum"].indexOf(id);
  if(id==="sum"&&b>=3)return <Lines label="先问，谁的百分之二十五？">
    <TextLine text="25% of the drinks" focus="the drinks"/>
  </Lines>;
  return <div className={s.readings} lang="en">
    {["1/4","0.25","25%"].map((x,i)=><div key={x} data-emphasis={id==="sum"&&b===i}>
      <span>{x}</span><span data-hold={i>=current}>{["one quarter","zero point two five","twenty-five percent"][i]}</span>
    </div>)}
  </div>;
}
export const fractionBoard=timeBoard({
  "0:cake":[3.64],"0:meaning":[5.83,7.19],"0:away":[1.31],"0:plural":[2.41],"0:usual":[3.24],"0:use":[2.1,4.78,7.4],"0:twoZh":[2.44],
  "1:same":[3.23],"1:digits":[2.38,5.82,7.06],"1:share":[4.29],"1:read":[3.1,5.65],"1:check":[2.89],
  "2:eightZh":[6.2],"2:diff":[3.95,5.22,6.86],"2:soldZh":[1.57,3.87,6.27],"3:sum":[1.68,3.36,6.34]
},[Fractions,SameAmount,Whole,SayIt],{
  "0:cake":[[1,2]],"0:meaning":[[1,2]],"0:use":[[2,2]],"1:same":[[1,2]],"1:read":[[2,1]],
  "2:eightZh":[[1,2]],"2:diff":[[1,2]],"2:soldZh":[[2,1]],"3:sum":[[3,1]]
});
