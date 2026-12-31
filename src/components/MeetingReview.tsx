"use client";

import {message,reply,request} from "@/lib/grammar/meeting";
import type {ChapterReviewProps} from "./ChapterReview";
import MessageReview from "./MessageReview";

const questions=[
  {prompt:"你回答了第一句，告诉他还在湖边。现在还要和他商量什么？",
    choices:["去湖边的原因","几点离开湖边","在桥边见还是在大门口见"],answer:2,
    clues:["他先确认你是否还在湖边。再听下一句给出的两个选项。","这句给了两个选项。读一读，它们说的是时间吗？",""],
    line:1,action:"or",evidence:"by the bridge or at the gate",result:"还得约定碰面的地点",
    reason:"第一句确认你现在在哪儿。第二句用 or 给出两个地点，等你选一个。"}
];
const skills=[
  ["听出同伴想确认的现状",message[0]],
  ["从选择问句里找出需要约定的事",message[1]],
  ["听出对方请你做什么并回应",message[2]]
];

export default function MeetingReview(props:ChapterReviewProps){
  return <MessageReview {...props} chapter="第十章" heading="把集合地点、时间和行动都说清楚" skills={skills}
    title="确认一次集合" intro="返程前，同伴在路上给你发来一条留言。听完想想，怎么回复他才能顺利碰面？"
    message={message} questions={questions}
    audio={{file:"/grammar/tenth/meeting.mp3",label:"朋友的留言",title:"Before we leave",
      glossary:"still 还 · lake 湖 · bridge 桥 · gate 大门 · bring 带来 · map 地图"}}
    response={{recall:true,intro:"你们约好在大门口见。你能按时赶到，同伴又发来一句。",glossary:"get to 到达 · by five 最晚五点",
      request,requestFile:"/grammar/tenth/meeting-prompt.mp3",prompt:"先简短回答他，再说清楚你会带什么。",sample:reply,
      sampleFile:"/grammar/tenth/meeting-reply.mp3",reason:"用 Yes, I can. 确认能按时到。上一条留言里的 Please bring the map 是请你带上地图。接着说 I’ll bring the map. 这里的 I’ll 也可以说成 I will。"}}/>;
}
