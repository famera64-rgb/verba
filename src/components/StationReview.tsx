"use client";

import {useLayoutEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {motion,MotionConfig} from "framer-motion";
import {ArrowRight,Check,ChevronRight,X} from "lucide-react";
import {message} from "@/lib/grammar/station";
import {ReviewResults,type ChapterReviewProps} from "./ChapterReview";
import ReviewMessage from "./ReviewMessage";
import s from "./ChapterReview.module.css";
import station from "./StationReview.module.css";

const clues=[
  {prompt:"第三句里的 her 指谁？",answers:["My sister","a blue folder"],correct:0,feedback:"her 指拿着蓝色文件夹的那位女士。",hint:"文件夹是她拿着的东西。谁在拿文件夹？"},
  {prompt:"哪一组词告诉你，男士在她旁边？",answers:["by the door","beside her","her"],correct:1,feedback:"beside her 表示「在她身旁」。",hint:"找出和她有关的位置。把表示「在旁边」的词也带上。"},
  {prompt:"The man beside her 这一整组说的是谁？",answers:["her","man"],correct:1,feedback:"这组词说的是男士。再对照留言里的位置找一找。",hint:"先把表示位置的部分放在一旁，看看谁是司机。"}
];
const people=["拿蓝色文件夹的女士","独自站在门边的男士","女士身旁的男士"];
const skills=[
  ["认出特征","a blue folder"],["找到指代","her → my sister"],
  ["读懂位置","beside her"],["找到中心词","the man beside her → man"],["读懂动作","He is waiting by the door."]
];

function Message({clue,solved}:{clue:number;solved:boolean}){
  const [start,rest]=message[2].split("beside her");
  return <ReviewMessage file="/grammar/second/station.mp3" label="朋友的留言" title="At the station"
    glossary="folder　文件夹　　beside　在…旁边　　driver　司机">
    <p>{message[0]}</p><p>{message[1]}</p>
    <p><span data-focus={solved}>{start}<span data-focus={clue===2}>beside <span data-focus={clue===0}>her</span></span></span>{rest}</p>
    <p>{message[3]}</p>
  </ReviewMessage>;
}

export default function StationReview({exit:onExit,...props}:ChapterReviewProps){
  const router=useRouter();
  const exit=onExit??(()=>router.push("/"));
  const [stage,setStage]=useState<"choose"|"solved"|"results">(props.resultsOnly?"results":"choose");
  const [clue,setClue]=useState(-1);
  const [wrong,setWrong]=useState<number>();
  const title=useRef<HTMLHeadingElement>(null);
  const prompt=useRef<HTMLHeadingElement>(null);
  const current=clues[clue];
  const solved=stage==="solved";
  const guide=(index:number)=>{setWrong(undefined);setClue(index);};
  useLayoutEffect(()=>{
    const heading=stage==="results"?title.current:prompt.current;
    heading?.focus({preventScroll:true});
    heading?.scrollIntoView({block:"nearest"});
  },[stage,clue]);
  function answer(i:number){
    if(current){
      if(i!==current.correct){setWrong(i);return;}
      guide(clue+1);
    }else if(i===2){
      guide(-1);
      setStage("solved");
    }else setWrong(i);
  }
  const tip=current?.hint??(wrong===0?"她拿着文件夹。再看看第三句，司机和她是什么关系？":"门边有两位男士。第三句还给了一个位置线索。");
  return <MotionConfig reducedMotion="user" transition={{duration:.32,ease:"easeOut"}}>
    <section className={s.page} aria-busy={props.busy}>
      <header className={s.bar}>
        <button onClick={exit} disabled={props.busy}><X size={17}/>返回目录</button>
        <h1 ref={title} tabIndex={-1}>第二章回顾</h1>
        {stage!=="results"&&<button onClick={()=>setStage("results")}>直接看成果 <ChevronRight size={15}/></button>}
      </header>
      {props.retry}
      {stage==="results"?<ReviewResults {...props} exit={exit} chapter="第二章" heading="从一段留言里读出人物和位置"
        skills={skills} again={()=>{guide(-1);setStage("choose");}}/>:
        <div className={s.scene}>
          <div className={station.intro}><h2>出站后，谁来接你？</h2>
            <p>门边有两位男士，一位站在女士身旁，另一位独自等候。读读朋友的留言，找到司机。</p>
          </div>
          <Message clue={clue} solved={solved}/>
          <motion.div key={solved?"solved":clue} initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} className={station.task}>
            <h3 tabIndex={-1} ref={prompt}>{solved?"找到了，司机就在拿蓝色文件夹的女士身旁。":current?.prompt??"你会走向哪一位？"}</h3>
            {solved?<><p>her 指拿着蓝色文件夹的那位女士。两位男士都在门边，只有一位符合 beside her 这个线索。</p>
              <button className="btn btn-accent" onClick={()=>setStage("results")}><Check size={16}/>查看本章成果</button></>:
              <><div className={s.choices}>{(current?.answers??people).map((text,i)=>
                <button key={text} lang={current?"en":"zh"} data-tried={wrong===i} onClick={()=>answer(i)}>{text}</button>)}</div>
              <div role="status" className={station.hint} data-correct={wrong===undefined&&clue>0}>
                {wrong!==undefined?tip:clue>0&&<><Check size={15}/>上一问答对了，{clues[clue-1].feedback}</>}
              </div>
              <button className="btn btn-ghost" onClick={()=>guide(current?-1:0)}>{current?"自己选人":"带我读一遍"} <ArrowRight size={15}/></button></>}
          </motion.div>
        </div>}
    </section>
  </MotionConfig>;
}
