import {useReducedMotion,motion} from "framer-motion";
import {useId} from "react";
import s from "./PrepositionBoard.module.css";

function Keys({place,travel}:{place:"on"|"under"|null;travel:boolean}){
  const uid=useId();
  const wood=uid+"wood",gold=uid+"gold";
  const reduced=useReducedMotion();
  const below=place==="under";
  return <svg className={s.drawing} viewBox="0 0 420 220" role="img"
    aria-label={place?below?"钥匙在桌子下面":"钥匙在桌面上":"一张桌子"}>
    <defs>
      <linearGradient id={wood} x2="1" y2=".2">
        <stop stopColor="#cbebd6"/><stop offset="1" stopColor="#92d2b2"/>
      </linearGradient>
      <linearGradient id={gold} x2=".25" y2="1">
        <stop stopColor="#ffe097"/><stop offset="1" stopColor="#efae43"/>
      </linearGradient>
    </defs>
    <ellipse cx="210" cy="188" rx="154" ry="9" fill="#174f3c" opacity=".07"/>
    <path d="M117 77h14l-6 89h-10zm172 0h14l2 89h-10z" fill="#568972"/>
    <path d="M95 91h230v16H95z" fill="#226448"/>
    <path d="M96 94h18l-11 91q-1 5-6 5h-4q-4 0-4-4zm228 0h-18l11 91q1 5 6 5h4q4 0 4-4z" fill="#327c5e"/>
    <path d="M77 85h266v9q0 6-7 6H84q-7 0-7-6Z" fill="#478e6c"/>
    <path d="M80 81l23-22q2-2 9-2h196q7 0 9 2l23 22q8 8-5 8H85q-13 0-5-8Z" fill={"url(#"+wood+")"}/>
    <path d="M89 87h242" stroke="white" opacity=".55" strokeWidth="1.5" strokeLinecap="round"/>
    {place&&<>
      <motion.ellipse key={place} initial={{opacity:0}} animate={{opacity:.15}}
        transition={{delay:travel&&!reduced?1.1:0,duration:reduced?0:.34}}
        cx="211" cy={below?188:74} rx="45" ry="5" fill="#17291d"/>
      <g transform={below?"translate(210 175)":"translate(210 61)"}>
        <g className={travel?s.travel:place==="on"?s.arrive:undefined}>
          <g transform="rotate(18 -14 0) translate(-8 2)" fill="#447968" stroke="#235744" strokeWidth="1.5" strokeLinejoin="round">
            <path fillRule="evenodd" d="M-6-4H30v7h-5v4h-6V3H-6a13 13 0 1 1 0-7Zm-15 4a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z"/>
          </g>
          <g transform="rotate(-9)" strokeLinejoin="round">
            <path fill={"url(#"+gold+")"} stroke="#965c1f" strokeWidth="1.65" fillRule="evenodd"
              d="M-5-5H38l4 4v5h-6v6h-7V5h-6v4h-6V4H-5a15 15 0 1 1 0-9ZM-27 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z"/>
            <path d="M-3-2h39" stroke="#fff0bd" strokeWidth="1.8" strokeLinecap="round"/>
          </g>
          <path d="M-25 5c-18 9-26-14-11-17 8-2 14 4 14 14" stroke="#244c3f" strokeWidth="3.4" fill="none" strokeLinecap="round"/>
        </g>
      </g>
    </>}
  </svg>;
}

// Keep one sentence in place throughout the demonstration. The brush grows left
// from the object to the whole phrase, while the full reading clears the marks.
export function PrepositionBoard({cue,elapsed}:{cue:string;elapsed:number}){
  const reduced=useReducedMotion();
  const place=cue==="intro"?null:cue==="on"||cue==="onZh"?"on":"under";
  const focus=cue==="group"?"phrase":cue==="name"||cue==="object"?"object":cue==="relation"?"prep":"";
  const note=cue==="intro"?"一张桌子":cue==="object"?"在什么下面？":cue==="name"?"介词的宾语 · 那张桌子":
    cue==="group"?"介词短语 · 在那张桌子下面":cue==="relation"&&elapsed>6?"介词 · 表示位置关系":
    cue==="onZh"?"在桌面上":cue==="underZh"?"在桌子下面":"";
  const shift={layout:reduced?false as const:"position" as const,transition:{duration:.42,ease:[.2,.75,.2,1] as const}};
  return <div className={s.scene}>
    <Keys place={place} travel={cue==="under"}/>
    <p lang="en" data-focus={focus} className={s.line} data-reading={cue==="reread"} data-place={place}>
      {place&&<motion.span {...shift}><span className={s.lead}>The keys are </span></motion.span>}
      <span className={s.phrase}>
        {place&&<span className={s.prep} key={place}>{place}</span>}
        {place&&" "}<motion.span {...shift} className={s.object}>the table{place&&<span className={s.period}>.</span>}</motion.span>
      </span>
    </p>
    <div className={s.label}><span key={note}>{note}</span></div>
  </div>;
}
