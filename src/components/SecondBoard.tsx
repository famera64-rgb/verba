"use client";

import recordings from "@/lib/grammar/second-guided.json";
import {motion,useReducedMotion} from "framer-motion";
import {second,secondUnits,practiceSelection,secondPairs} from "@/lib/grammar/second";
import type {Classroom} from "./grammarClassrooms";
import {LessonBoard,Speaker,guidedSections} from "./LessonBoard";
import {PrepositionBoard} from "./PrepositionBoard";
import {formTiming} from "./FormBoard";
import {NounBoard,nounQuestionFrame} from "./NounBoard";
import A08Board,{timing as finiteTiming,runnerQuestionFrame} from "./A08Board";
import Q07Board,{timing as modifierTiming,q07QuestionFrame} from "./Q07Board";
import Q08Board,{timing as complementTiming} from "./Q08Board";
import {adverbFrame,adverbTiming} from "./AdverbFormation";
import VerbRolesBoard,{roleTiming} from "./VerbRolesBoard";
import VerbFormsBoard,{VerbReference} from "./VerbFormsBoard";
import sheet from "./SubjectBoard.module.css";
import GrammarRelation from "./GrammarRelation";
import s from "./SecondBoard.module.css";

function marks(text:string){
  return text.split(/(\[[^\]]+\]|\{[^}]+\}|\*[^*]+\*)/).map((part,j)=>{
    if(!j||j%2===0)return part;
    return <span key={j} data-from={part.startsWith("[")} data-to={part.startsWith("{")}
      className={part.startsWith("{")?undefined:s.emphasis}>{part.slice(1,-1)}</span>;
  });
}

// Keep the sentence mounted as the teacher changes focus. Only the marked words and notes change.
function Examples({lines}:{lines:string[]}){
  const movement={layout:useReducedMotion()?false as const:"position" as const,transition:{duration:.46,ease:[.2,.75,.2,1] as const}};
  const linked=lines.some(line=>line.includes("["));
  return <div className={s.examples} data-dialogue={lines[0].includes("|")}>
    {lines.map((raw,i)=>{
      const [speaker,body]=raw.includes("|")?raw.split("|"):["",raw];
      const [text,note]=body.split("::");
      const [before,term,after]=text.split("~");
      const plain=text.replace(/~[^~]*~/,"~").replace(/[\[\]{}*]/g,"");
      return <motion.div key={i} className={s.example} {...movement}>
        {speaker&&<Speaker label={speaker}/>}
        <p key={plain} lang={/[一-龥]/.test(plain)?"zh":"en"}>{term===undefined?marks(text):<>
          {before&&<motion.span className={s.fragment} {...movement}>{marks(before)}</motion.span>}
          <span className={s.edit} key={term.replace(/[\[\]{}*]/g,"")}>{marks(term)}</span>
          {after&&<motion.span className={s.fragment} {...movement}>{marks(after)}</motion.span>}
        </>}</p>
        {note&&<small key={note} className={s.note}>{note}</small>}
      </motion.div>;
    })}
    {linked&&<GrammarRelation key={lines.join("\n")}/>}
  </div>;
}

// Let the comparison stay on screen while the narration moves from one row to the other.
const headTiming=formTiming({"3:positions":[1.11,4.69]});
function comparison(lines:string[],beat:number){
  return lines.map((line,index)=>beat===index+1?line:line.split("::")[0].replaceAll("*",""));
}

// The same two speakers stay in place. Only the word being explained gets a brush.
const pronounTiming=formTiming({
  "2:heRole":[4.45,7.4],"2:himRole":[.65,4.3],"2:meRole":[.5,3.65],
  "2:sheRole":[1.85],"2:herCheck":[1.7,4.2,6.2]
});
function pronounFrame(phase:number,id:string,elapsed:number,lines:string[]){
  const beat=pronounTiming.beat(phase,id,elapsed);
  const first="I walk with him.",second="He walks with me.";
  if(id==="heRole")return [first,beat===0?second:"*He* walks with me."+(beat===2?"::主语 · 主格":"")];
  if(id==="himRole")return [beat===0?first:"I walk with *him*."+(beat===2?"::介词的宾语 · 宾格":""),second];
  if(id==="meRole")return [beat===1?"*I* walk with him.::主语 · 主格":first,
    beat===2?"He walks with *me*.::介词的宾语 · 宾格":second];
  if(id==="sheRole")return [beat?"*She* walks with me.::主语 · 主格":"She walks with me."];
  if(id==="herCheck")return ["She walks with me.",beat===0?"I walk with her.":
    beat===3?"I walk *with her*.::和她一起":"I walk with *her*."+(beat===2?"::she → her · 宾格":"")];
  return lines;
}

export const secondClassrooms:Classroom[]=secondUnits.map(id=>{
  const {title,cover,summary}=second[id];
  const timing={A02:adverbTiming,A03:undefined,A04:pronounTiming,A05:headTiming,A06:undefined,A07:roleTiming,
    A08:finiteTiming,Q07:modifierTiming,Q08:complementTiming}[id];
  const CustomBoard=id==="A08"?A08Board:id==="Q07"?Q07Board:id==="Q08"?Q08Board:undefined;
  const {presentation,...sections}=guidedSections(second[id],recordings[id],timing);
  const {tracks:guided,checks}=presentation;
  return {
    id,point:id,chapter:2,title,summary:[...summary],...sections,
    editionNote:id==="A06"?"新增两节词形变化讲解和两道练习，原有作答已保留。":undefined,
    practice:{Reference:id==="A06"?VerbReference:undefined,markRange:id==="A04",selection:practiceSelection[id],pairs:secondPairs[id],recording:`second/${id}`},
    presentation:{...presentation,
      questionFrame:id==="A05"?nounQuestionFrame:id==="Q07"?q07QuestionFrame:id==="A08"?runnerQuestionFrame:undefined,
      questionInput:id==="A06"||id==="A07"?(phase,step,value,choose,locked)=>{
        const track=guided[phase];
        const stop=track.checkpoints.find(c=>c.step===step)!;
        const cue=track.cues.find(c=>c.at===stop.openAt)!;
        const scene=checks[step];
        const options="pieces" in scene?scene.pieces:undefined;
        return <div className={sheet.sheet}>
          {id==="A07"?<VerbRolesBoard cues={track.cues} id={cue.id} elapsed={0} selection={{value,choose,locked}}/>:
            <VerbFormsBoard cues={track.cues} id={cue.id} elapsed={0} selection={{value,choose,locked,options:options!}}/>}
        </div>;
      }:undefined,
      Board:({phase,time,playing,pause})=>{
        const cues=guided[phase].cues;
        return <LessonBoard phase={phase} time={time} cues={cues}
          cover={phase===0?cover:undefined}
          board={{frame:(_,key,elapsed)=>{
            if(CustomBoard)return <CustomBoard cues={cues} phase={phase} id={key} elapsed={elapsed}/>;
            if(id==="A07")return <VerbRolesBoard cues={cues} id={key} elapsed={elapsed}/>;
            if(id==="A06")return <VerbFormsBoard cues={cues} id={key} elapsed={elapsed} playing={playing} pause={pause}/>;
            if(id==="A04"&&phase===0)return <PrepositionBoard cue={key} elapsed={elapsed}/>;
            const lines=cues.find(c=>c.id===key)!.lines;
            if(id==="A02"&&key==="roomCheck")return <Examples lines={comparison(lines,adverbTiming.beat(phase,key,elapsed))}/>;
            if(id==="A05"&&key==="positions")return <Examples lines={comparison(lines,headTiming.beat(phase,key,elapsed))}/>;
            if(id==="A02"&&phase===2)return adverbFrame(phase,key,elapsed)??<Examples lines={lines}/>;
            if(id==="A04"&&phase===2)return <Examples lines={pronounFrame(phase,key,elapsed,lines)}/>;
            if(id==="A05"&&phase!==3)return <NounBoard phase={phase} cue={key} lines={lines}/>;
            return <Examples lines={lines}/>;
          }}}/>;
      }
    }
  };
});
