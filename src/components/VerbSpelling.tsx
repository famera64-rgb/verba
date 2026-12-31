"use client";

import {motion,useReducedMotion} from "framer-motion";
import s from "./VerbSpelling.module.css";
import ui from "./ClauseClass.module.css";

type Pick={options:string[];choose:(word:string)=>void;value:string;locked:boolean};
type Props={id:string;elapsed:number;selection?:Pick};
type Change="drop"|"replace"|"double";
type Build={
  base:string;ending:string;change?:Change;
  edit?:boolean;join?:boolean;attached?:boolean;inspect?:"last"|"before";pendingEnding?:string;
};

// The audio playhead owns each state. No timer can complete a later step after a seek.
export function Letters({base,ending,change,inspect,pendingEnding,edit=false,join=false,attached=false}:Build){
  const cut=change==="drop"||change==="replace";
  const last=base.slice(-1);
  const replace=change==="replace"?"i":change==="double"?last:"";
  const stem=cut?base.slice(0,-1):base;
  return <span className={s.letters} role="img" aria-label={(join?stem+replace:base)+(ending&&!attached?" + ":"")+ending} lang="en" data-attached={attached}>
    <span>{stem.slice(0,-1)}<span data-lit={inspect==="before"}>{stem.slice(-1)}</span></span>
    {cut&&<span className={s.cut} data-lit={inspect==="last"} data-struck={edit} data-gone={join}><span>{last}</span></span>}
    {replace&&<span className={s.insert} data-copy={change==="double"} data-in={join}><span>{replace}</span></span>}
    <span className={s.ending} data-ready={!!ending} data-in={attached}>
      <span aria-hidden={!ending}>{ending||pendingEnding}</span>
    </span>
  </span>;
}

function BuildLine({label,quiet,...build}:Build&{label:string;quiet?:boolean}){
  const reduced=useReducedMotion();
  return <motion.div layout={reduced?false:"position"} layoutDependency={quiet}
    transition={{layout:{duration:.44,ease:"easeOut"}}} className={s.build} data-quiet={quiet}>
    <small>{label}</small>
    <Letters {...build}/>
  </motion.div>;
}

function ChoiceRow({pick}:{pick?:Pick}){
  return <div className={[ui.bank,s.picks].join(" ")} data-mistake={!!pick?.value&&!pick.locked} data-correct={pick?.locked}>
    {pick?.options.map(word=><button key={word} type="button" disabled={pick.locked}
      aria-pressed={pick.value===word} onClick={()=>pick.choose(word)}>{word}</button>)}
  </div>;
}

// A single word changes its place in the layout. The rest of the sentence never moves.
export function SentenceAssembly({placed,prefix,suffix=".",result,children,...build}:Build&{
  placed:boolean;prefix:string;suffix?:string;result:string;children?:React.ReactNode;
}){
  const reduced=useReducedMotion();
  const word=<motion.span className={s.tile} layoutId={reduced?undefined:`spell-${build.base}`}
    transition={{layout:{duration:.68,ease:[.32,.02,.2,1]}}}>
    <Letters {...build}/>
  </motion.span>;
  return <div className={s.work} data-placed={placed}>
    <div className={s.bench}>{!placed&&word}</div>
    <div className={s.sentence} lang="en">{prefix}{" "}
      <span className={s.blank} data-word={result}>{placed&&word}</span>{suffix}
    </div>
    {children}
  </div>;
}

function ReturnToSentence({id,elapsed:t,selection}:Props){
  const cake=["cake","listenMake","makePick","makeJoin","cakeNow","cakeEnd"].includes(id);
  const asking=id==="makePick"||id==="doublePick";
  const moving=id==="makeJoin"||id==="shopJoin";
  const done=!asking&&!moving&&id!=="cake"&&id!=="listenMake";
  const placed=done||moving&&t>=(cake?3.65:4.85);
  const base=cake?"make":"shop";
  return <SentenceAssembly prefix={cake?"Mia is":"They are"} suffix={cake?" a cake.":"."}
    result={cake?"making":"shopping"} placed={placed} base={base} ending={asking||moving||done?"ing":""}
    change={cake?"drop":"double"} edit={moving||done} join={done||moving&&t>=(cake?1.25:2.55)}
    attached={done||moving&&t>=(cake?2.15:3.6)}>
    <ChoiceRow pick={selection}/>
  </SentenceAssembly>;
}

function Endings({id,elapsed:t}:Props){
  if(["silent","listenTake","drop","takeAgain","like"].includes(id)){
    const like=id==="like",done=id==="takeAgain";
    const dropping=id==="drop";
    return <>
      <BuildLine key="take" base="take" label={like?"-ing 形式":"拍照 · take"} quiet={like}
        ending={done||like||dropping&&t>=3.6?"ing":""} change="drop"
        edit={done||like||dropping&&t>=6.25} join={done||like||dropping&&t>=7.05}
        attached={done||like||dropping&&t>=7.65}/>
      {like&&<BuildLine key="like" label="规则过去式" base="like" ending={t>=5.2?"d":""} attached={t>=7.9}/>}
      <div className={s.note} lang={done?"en":"zh"}>{like?"已有 e，过去式只加 d":done?"Mia is taking a photo.":dropping&&t>=3.6?"单个不发音的 e，通常先去掉再加 -ing":"听听末尾的 e"}</div>
    </>;
  }
  const past=["played","playedNow","regular"].includes(id);
  const ing=id==="playing"||id==="playingNow";
  const intro=id==="build";
  const ending=intro?"":ing?"ing":past?"ed":"s";
  const label=intro?"原形":ing?"-ing 形式":id==="regular"?"过去式 · 过去分词":past?"过去式":"第三人称单数";
  const join=id==="habitS"?6.5:id==="played"?6.1:id==="playing"?4.6:0;
  const ready=t>=join;
  return <>
    <BuildLine base="play" ending={ending} attached={ready} label={label} quiet={!intro}/>
    {!intro&&<div className={s.sentence} lang="en">
      {ing?"Mia is ":"Mia "}<span className={s.slot} data-filled={ready}><span aria-hidden={!ready}>play{ending}</span></span>
      {past?" tennis yesterday.":" tennis."}
    </div>}
    <div className={s.note}>{intro?"打网球 · play tennis":id==="regular"?"规则动词的这两种形式写法相同":"保留原形，直接加词尾"}</div>
  </>;
}

function CompareY({elapsed:t}:{elapsed:number}){
  // Keep both originals readable while the teacher points one letter back.
  return <>
    <div className={s.compare} lang="en" data-look={t<4.6?"last":t<7.85?"before":"result"}>
      <div>stu<span>d</span><span>y</span></div>
      <div>pl<span>a</span><span>y</span></div>
      <Letters base="study" ending="ed" change="replace" join attached/>
      <Letters base="play" ending="ed" attached={t>=8.25}/>
    </div>
    <div className={s.note}>{t>=4.6?"d 是辅音字母，a 是元音字母":"同样以 y 结尾，看看前一个字母"}</div>
  </>;
}

function Spelling({id,elapsed:t}:Props){
  if(id==="playY")return <CompareY elapsed={t}/>;
  if(["study","listenStudy","studied","keepY"].includes(id)){
    const past=id==="studied",compare=id==="keepY";
    return <>
      <BuildLine key="study" label={past||compare?"过去式":"学习 · 观察词尾"} base="study"
        change="replace" ending={past||compare?"ed":""} quiet={id==="keepY"}
        edit={compare||past&&t>=5.3} join={compare||past&&t>=6.35} attached={compare||past&&t>=7.65}/>
      {compare&&<BuildLine label="-ing 形式" base="study" ending="ing" attached={t>=3.2}/>}
      <div className={s.note}>{compare?"加 -ing 时保留 y":past?"辅音字母 + y，规则过去式改 y 为 i 再加 -ed":"study · 学习"}</div>
    </>;
  }
  if(["stop","listenStop","doubleP","doubleRule","rain"].includes(id)){
    const rule=id==="doubleRule",rain=id==="rain";
    if(rule||rain)return <>
      <BuildLine label="过去式" base="stop" ending="ed" change="double" quiet={rain}
        join={rain||t>=4.6} attached={rain||t>=5.5}/>
      <BuildLine key={rain?"rain":"stopping"} label={rain?"过去式":"-ing 形式"} base={rain?"rain":"stop"}
        ending={rain?"ed":"ing"} change={rain?undefined:"double"} join={t>=5.15} attached={t>=6.25}/>
      <div className={s.note}>{rain?"rain 中的 ai 是两个元音字母":"单音节 · 短元音 · 末尾只有一个辅音字母"}</div>
    </>;
    const part=id==="doubleP"?(t<2?0:t<5.75?1:t<8?2:3):0;
    return <><div className={s.inspect} lang="en">st<span data-lit={part===1||part===3}>o</span><span data-lit={part===2}>p</span></div>
      <div className={s.note}>{["stop · 停下","o · 元音字母","p · 辅音字母","这里的 o 读短音"][part]}</div></>;
  }
  const compare=id==="irregular";
  const show=id!=="exceptions";
  return <>
    <div className={s.matrix} data-compare={compare}>
      <small>原形</small><small>过去式</small><small>过去分词</small>
      <span>make</span><span>{show&&"made"}</span><span>{id==="madeZh"&&t>=4||compare?"made":""}</span>
      {compare&&<><span>take</span><span>took</span><span>taken</span></>}
    </div>
    {show&&<div className={s.note} lang={compare?"zh":"en"}>{compare?"不规则动词 · 分栏查，放在一起记":"Mia made a cake yesterday."}</div>}
  </>;
}

export default function VerbSpelling(props:Props){
  const {id}=props;
  const task=["cake","listenMake","makePick","makeJoin","cakeNow","cakeEnd","doublePick","shopJoin","shopNow","shopEnd"].includes(id);
  return <div className={s.board}>
    {task?<ReturnToSentence {...props}/>:["build","habitS","playsNow","played","playedNow","regular","playing","playingNow","silent","listenTake","drop","takeAgain","like"].includes(id)?
      <Endings {...props}/>:<Spelling {...props}/>}
  </div>;
}
