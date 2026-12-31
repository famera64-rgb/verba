"use client";

import {weekendMessage,weekendPrompt,weekendReply} from "@/lib/grammar/weekend";
import type {ChapterReviewProps} from "./ChapterReview";
import MessageReview from "./MessageReview";

const questions=[
  {prompt:"你想和朋友一起去车站。这周六，她打算怎么去？",
    choices:["像往常一样骑车","改坐公交车","还没说怎么去"],answer:1,
    clues:["第一句说平常的习惯。再找找，这周六出现在第几句？","","最后一句说了什么打算？"],
    line:2,action:"this Saturday",evidence:"going to take the bus",
    result:"周六打算坐公交车。",reason:"usually 说的是平常的习惯。this Saturday 说的是这周六。留言里 going to 连读听起来像 gonna，写下来仍用 going to。"},
  {prompt:"昨天你打电话的时候，她正在做什么？",
    choices:["骑车去车站","在车站等车","修自行车"],answer:2,
    clues:["这是她平常的出行方式。电话打过去的那一刻呢？","第三句在计划周六的事，再读一读中间那句。",""],
    line:1,action:"when you called yesterday",evidence:"was fixing it",
    result:"当时正在修自行车。",reason:"it 指上一句的自行车。你打电话的那一刻，她正在修。后来修好了没有，留言没说。"}
];
const skills=[
  ["分清平常的习惯",weekendMessage[0]],
  ["还原来电那一刻的情景",weekendMessage[1]],
  ["说出原有的打算",weekendMessage[2]],
  ["当场答应帮忙",weekendReply]
];

export default function WeekendReview(props:ChapterReviewProps){
  return <MessageReview {...props} chapter="第四章" heading="读懂一次出行里的三个时间" skills={skills}
    title="一次周末旅行" intro="周六要和朋友一起出发。她发来了一段留言，先听听她的打算。"
    message={weekendMessage} questions={questions}
    audio={{file:"/grammar/fourth/weekend.mp3",label:"周末出行留言",title:"This Saturday",
      glossary:"usually　通常　　ride a bike　骑车　　fix　修理　　station　车站"}}
    response={{intro:"到了周六早上，你已经在公交站了。朋友又发来一条留言。",glossary:"bus stop　公交站　　send　发送　　photo　照片",
      request:weekendPrompt,requestFile:"/grammar/fourth/weekend-prompt.mp3",
      prompt:"你刚听完，决定给她发张车站的照片。怎么接话？",sample:weekendReply,
      sampleFile:"/grammar/fourth/weekend-reply.mp3",reason:"我给你发张照片吧。听到她找不到公交站，你当场想到一个办法。这里可以用 I’ll 加动词原形。"}}/>;
}
