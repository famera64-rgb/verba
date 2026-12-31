"use client";

import {advancedChapters} from "@/lib/grammar/advanced-index";
import {chapterCases} from "@/lib/grammar/advanced-reviews";
import type {ChapterReviewProps} from "./ChapterReview";
import MessageReview from "./MessageReview";
import s from "./StationReview.module.css";

export default function AdvancedReview({number,...props}:ChapterReviewProps&{number:number}){
  const chapter=advancedChapters.find(row=>row.chapter===number);
  if(!chapter)throw Error("未登记的章节回顾");
  const {message,skills,audio,response,...story}=chapterCases[number];
  const file="/grammar/"+chapter.name+"/case";
  // The last task changes speakers. The outcome models the handover in the
  // volunteer's voice, rather than showing the Monday recording a second time.
  const handover=number===19;
  const result=handover?[
    "Mia said the hall would be closed today.",
    "She asked me to tell the teams that booked it to use Room 4.",
    response.sample
  ]:number===22?[story.questions[0].evidence,message[0],response.sample]:message;
  return <MessageReview {...props} {...story} message={message}
    reference={handover?<div className={s.relay} aria-label="留言与转达的时间">
      <span>周一下午 · 米娅留言</span><i aria-hidden="true"/><b>周二早上 · 我来转达</b>
    </div>:undefined}
    skills={skills.map((skill,i)=>[skill,result[i]])}
    audio={{...audio,file:file+".mp3"}}
    response={{...response,actionLabel:"试着回应",source:story.context?.firstRead?story.context.followUp:number===22?"后续消息 · 观众乔":handover?"新同事 · 周二早上":number===18?"同事的待改草稿":"接下来的问题",recall:true,
      requestFile:file+"-prompt.mp3",sampleFile:file+"-reply.mp3"}}/>;
}
