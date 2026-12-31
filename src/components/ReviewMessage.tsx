"use client";

import {useState,type ReactNode} from "react";
import {AnimatePresence,motion,useReducedMotion} from "framer-motion";
import {ChevronRight,Headphones,Pause} from "lucide-react";
import {useRecording} from "./ClauseAudio";
import s from "./ChapterReview.module.css";
import station from "./StationReview.module.css";

export default function ReviewMessage({file,label,title,glossary,original,medium="留言",originalName="原留言",children}:{
  medium?:string;originalName?:string;file:string;label:string;title:string;glossary:string;original?:readonly string[];children:ReactNode;
}){
  const player=useRecording(file);
  const [details,setDetails]=useState(false);
  const [recall,setRecall]=useState(false);
  const reduced=useReducedMotion();
  return <article className={s.paper} aria-label={label}>
    <div className={s.mast}><b lang="en">{title}</b>
      <button onClick={()=>player.active?player.pause():player.play()} className={station.listen}>
        {player.active?<Pause size={15}/>:<Headphones size={15}/>}
        {player.status==="error"?"重新播放":player.status==="loading"?"正在加载":player.active?"暂停":"听"+medium}
      </button>
    </div>
    <audio preload="none" {...player.events} onEnded={player.pause}/>
    <div lang="en" className={s.copy}>{children}</div>
    <button className={station.gloss} aria-expanded={details} onClick={()=>setDetails(!details)}>
      {details?"收起词义":"查看词义"} <ChevronRight size={14}/>
    </button>
    {original&&<button className={station.gloss} aria-expanded={recall} onClick={()=>setRecall(!recall)}>
      {(recall?"收起":"回看")+originalName} <ChevronRight size={14}/>
    </button>}
    {details&&<motion.p className={station.meaning} initial={{opacity:0}} animate={{opacity:1}}>{glossary}</motion.p>}
    {original&&<AnimatePresence initial={false}>
      {recall&&<motion.div className={station.original} lang="en" initial={{height:0,opacity:0}}
        animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={{duration:reduced?0:.23,ease:"easeOut"}}>
        {original.map(line=><p key={line}>{line}</p>)}
      </motion.div>}
    </AnimatePresence>}
  </article>;
}
