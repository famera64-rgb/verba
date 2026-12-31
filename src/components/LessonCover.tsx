import s from "./ClauseOpening.module.css";

export type CoverText=readonly [topic:string,lead:string,focus:string];

// Mark the phrase the teacher wants to stress, independent of punctuation.
export default function LessonCover({text:[topic,lead,focus]}:{text:CoverText}){
  return <div className={s.cover}>
    <em lang="en">{topic}</em>
    <h1><span>{lead}</span><span className={s.mark}>{focus}</span></h1>
  </div>;
}
