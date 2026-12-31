import {useLayoutEffect,useRef,type ReactNode} from "react";
import {Part,Line,type StructureProps as Props} from "./StructureBoard";
import {formTiming} from "./FormBoard";
import s from "./PredicateBoard.module.css";

// Offsets inside the teacher's phrases. Both stepping and seeking use the
// same landmarks as playback, including the two ends of the model selection.
const extendAt=3.68;
export const timing=formTiming({
  "0:wholeZh":[1.6],
  "1:finite":[.25,2.05,5.35],"1:book":[1.2,3.5],"1:model":[1.3,2.6],
  "2:one":[.8],"2:two":[.75],
  "3:identify":[1.25],"3:soft":[1.15],"3:carry":[1.9],"3:restore":[.65],
  "3:songZh":[2.6],"3:likes":[1.7],
  "4:single":[1.5],"4:pair":[.7,extendAt],"4:object":[.85],"4:level":[2.05,4.4]
});

// Keep the original two words and the short stroke mounted. The continuation
// starts at the right edge of "is", including its following word space.
function Reading({stage,muted=false,model=0}:{stage:"none"|"past"|"finite"|"named"|"expanding"|"group";muted?:boolean;model?:number}){
  const joined=stage==="expanding"||stage==="group";
  const first=stage!=="none"||model>0;
  return <span className={s.compound} data-guide={model}>
    <span className={s.stem} data-tone={first?muted?"reference":"focus":false}>is
      <span className={s.note} data-open={stage==="past"} lang="zh" aria-hidden={stage!=="past"}>过去用 <span lang="en">was</span></span>
      <span className={s.note} data-open={stage==="named"} aria-hidden={stage!=="named"} lang="zh">限定动词</span>
    </span><span className={s.rest} data-tone={joined||model===2?muted?"reference":"focus":false}> reading</span>
    <span className={s.note} data-open={stage==="group"} aria-hidden={stage!=="group"} data-muted={muted} lang="zh">谓语动词组</span>
  </span>;
}

function WindowBoy({phase,id,beat}:{phase:number;id:string;beat:number}){
  const predicate=["predicate","whole","wholeZh"].includes(id);
  const detail=phase===1&&!["model","listen","again"].includes(id);
  const group=id==="group"||id==="book";
  const object=id==="book"&&beat>=1;
  const stage=group?"group":id==="extend"?"expanding":id==="finite"&&beat===1?"finite":
    id==="finite"&&beat===2?"past":detail&&(id!=="finite"||beat>=3)?"named":"none";
  return <Line>
    <Part tone={id==="subject"?"focus":(predicate||detail)?"reference":false} note="完整主语">The boy by the window</Part>{" "}
    <Part tone={predicate?"focus":false} note={id==="wholeZh"&&beat?"谓语部分":undefined}>
      <Reading stage={stage} muted={object} model={id==="model"?beat:0}/>{" "}
      <Part tone={object?"focus":false} note={beat>=2?"宾语":undefined}>a book</Part>
    </Part>.
  </Line>;
}

function Compare({id,beat,recap}:{id:string;beat:number;recap:boolean}){
  const one=(id==="one"||id==="single")&&beat>0;
  const two=(id==="two"||id==="pair")&&beat>0;
  const object=id==="object"&&beat>0;
  const keepFirst=(id==="two"||id==="pair")&&!beat;
  return <div className={s.compare}>
    <Line>Mia <Part tone={one||keepFirst?"focus":two||id==="object"?"reference":false} note="一个动词">reads</Part> a story every night.</Line>
    <Line hidden={id==="habit"||id==="habitZh"}>Mia{" "}
      <Reading stage={recap&&id==="pair"&&beat===1?"named":two||id==="object"?"group":"none"} muted={object}/>{" "}
      <Part tone={object?"focus":false} note="宾语">a story</Part> now.</Line>
  </div>;
}

function Aside({children,note,show,soft=false}:{children:ReactNode;note:string;show:boolean;soft?:boolean}){
  return <span className={s.aside} data-shown={show} data-soft={soft}>
    <span lang="zh" className={s.above} aria-hidden={!show}>{note}</span><span>{children}</span>
  </span>;
}

function MainClause({id,beat}:{id:string;beat:number}){
  if(id==="bag"||id==="find"||id==="holdWhy")return <Line>
    <span className={s.phrase}>The girl <Aside note="说明哪个女孩" show>who plays the piano</Aside></span>{" "}
    <span className={s.phrase}><Part tone={id==="holdWhy"&&"focus"} note="主句的动词组">is holding</Part> a bag.</span>
  </Line>;
  if(["song","songZh","likes","level"].includes(id)){
    const like=id==="likes"&&beat>=1||id==="level"&&beat>=2;
    return <Line>
      <span className={s.phrase}>Mia <Part tone={like&&"focus"} note="主句动词">likes</Part> the song</span>{" "}
      <Aside note="说明哪首歌" show={id==="likes"||(id!=="song"&&beat>0)}>that Ben sings</Aside>.
    </Line>;
  }
  const soft=(id==="soft"&&beat>0)||id==="short"||id==="carry"||(id==="restore"&&!beat);
  const carry=id==="carry"&&beat>0||id==="restore";
  return <Line>
    <Part tone={id==="withBoy"||id==="soft"&&!beat?"focus":false} note="主句的完整主语">
      The boy <Aside note="说明哪个男孩" show={id!=="box"&&id!=="boxAgain"&&(id!=="identify"||beat>0)} soft={soft}>who plays football</Aside>
    </Part>{" "}
    <span className={s.phrase}><Part tone={carry&&"focus"} note="主句的动词组">is carrying</Part> a box.</span>
  </Line>;
}

export default function PredicateBoard({phase,id,elapsed,cues,playing}:Props){
  const beat=timing.beat(phase,id,elapsed);
  const lines=cues.find(c=>c.id===id)!.lines;
  const expand=phase===1&&id==="extend"?elapsed:phase===4&&id==="pair"?elapsed-extendAt:-1;
  // On a paused mid-stroke seek the correct portion of the line stays visible.
  const board=useRef<HTMLDivElement>(null);
  const drawing=expand>=0&&expand<.72;
  useLayoutEffect(()=>{
    if(!drawing)return;
    const line=board.current?.querySelector("."+s.rest);
    const pen=line?.getAnimations?.({subtree:true}).find(a=>"animationName" in a);
    if(pen&&(!playing||Math.abs(Number(pen.currentTime)-expand*1000)>95))pen.currentTime=expand*1000;
  },[drawing,expand,playing]);
  let frame;
  if(["look","turn","compare","field","next","change"].includes(id))frame=<p lang="zh" key={id}>{lines[0]}</p>;
  else if(["draw","pick","drawWhy"].includes(id))frame=<Line>The girls <Part tone={id==="drawWhy"&&"focus"} note="谓语动词组">are drawing</Part> a map.</Line>;
  else if(phase<2)frame=<WindowBoy phase={phase} id={id} beat={beat}/>;
  else if(["chess","choose","playWhy"].includes(id))frame=<Line>We <Part tone={id==="playWhy"&&"focus"} note="谓语动词">play</Part> chess after school.</Line>;
  else if(phase===3||id==="level")frame=<MainClause key={["bag","find","holdWhy","song","songZh","likes","level"].includes(id)?lines[0]:"box"} id={id} beat={beat}/>;
  else frame=<Compare id={id} beat={beat} recap={phase===4}/>;
  return <div className={s.board} ref={board} data-stroke={drawing} data-playing={playing}>{frame}</div>;
}
