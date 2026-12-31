"use client";

import {message,reply,request} from "@/lib/grammar/room";
import type {ChapterReviewProps} from "./ChapterReview";
import MessageReview from "./MessageReview";
import s from "./RoomReview.module.css";

const questions=[
  {prompt:"先看人数。哪些房间能让大家都坐下？",choices:["只有 C","A 和 B","B 和 C"],answer:2,
    clues:["不一定要选最大的。还有一间也坐得下。","先拿报名人数跟 A 的座位数比一比。",""],
    line:1,action:"enough",evidence:"big enough",result:"B 和 C 都坐得下。",
    reason:"一共 18 个人。big enough 表示大到能满足需要。20 座和 30 座都够，12 座的 A 就先排除了。"},
  {prompt:"现在替社团订一间。你选哪间？",choices:["A","B","C"],answer:1,
    clues:["A 的价格最低，但要先满足人数要求。","","C 的座位更多。朋友要你比较的是哪一项？"],
    line:2,action:"cheaper",evidence:"the cheaper one",result:"订 B，一小时 80 元。",
    reason:"在坐得下的两间里面比租金。the cheaper one 指其中更便宜的一间。B 比 C 每小时少 20 元。"}
];
const skills=[
  ["弄清比较的条件",message[0]],
  ["判断程度是否足够",message[1]],
  ["在合适的范围内作比较",message[2]]
];

function Rooms(){
  return <ul className={s.rooms} aria-label="可预订的活动室">
    {[[12,60],[20,80],[30,100]].map(([seats,price],i)=><li key={i}>
      <b lang="en">{"ABC"[i]}</b><span>{seats} 座</span><span>¥{price} / 小时</span>
    </li>)}
  </ul>;
}

export default function RoomReview(props:ChapterReviewProps){
  return <MessageReview {...props} chapter="第七章" heading="按人数与租金，选出合适的房间" skills={skills}
    title="为英语社团选活动室" intro="三个房间都有空。听听朋友想订哪一间。" reference={<Rooms/>}
    message={message} questions={questions}
    audio={{file:"/grammar/seventh/room.mp3",label:"朋友的留言",title:"Book a room",
      glossary:"seat　座位　　book　预订　　cheap　便宜的"}}
    response={{intro:"订好房间，另一位朋友有些好奇。",glossary:"Why not …?　为什么不选……？",
      request,requestFile:"/grammar/seventh/room-prompt.mp3",prompt:"说说你选 B 的两个理由。",sample:reply,
      sampleFile:"/grammar/seventh/room-reply.mp3",reason:"先说房间够大，再跟 C 比租金。也可以分两句说，或先说便宜，再说大家都坐得下。"}}/>;
}
