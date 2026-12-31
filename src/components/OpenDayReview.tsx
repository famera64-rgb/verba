"use client";

import {openDayMessage} from "@/lib/grammar/open-day";
import type {ChapterReviewProps} from "./ChapterReview";
import MessageReview from "./MessageReview";

const questions=[
  {prompt:"一位家长想拿地图。按留言，你会带他去找谁？",
    choices:["穿绿衣服的向导","穿蓝衣服的向导","两位都在发地图"],answer:1,
    clues:["找到发地图的动作，再往前读。衣服的颜色也属于主语。","","第一句只说有两位向导。第二句说的具体是哪一位？"],
    line:1,action:"gives",evidence:"The guide in blue",
    result:"去找穿蓝衣服的向导。",reason:"从 gives 往前读，The guide in blue 是完整主语。再往后读，each visitor 是收地图的人，a map 是递出去的东西。"},
  {prompt:"同学接着问，穿绿衣服的向导负责什么？",
    choices:["告诉访客入口在哪儿","给访客发地图","让入口保持畅通"],answer:2,
    clues:["最后一个词说的是入口的状态。再看看 keeps 要让什么保持这种状态。","发地图的任务已经找到了。最后一句写的还是给谁什么东西吗？",""],
    line:2,action:"keeps",evidence:"the entrance clear",
    result:"绿衣向导负责让入口保持畅通。",reason:"the entrance 是宾语，clear 说的是入口要保持的状态，作宾补。这里没有在传递东西。"}
];
const skills=[
  ["认出说的是哪一个人","The guide in blue"],
  ["读懂东西给谁","gives each visitor a map"],
  ["分清对象和状态","keeps the entrance clear"]
];

export default function OpenDayReview(props:ChapterReviewProps){
  return <MessageReview {...props} chapter="第三章" heading="读懂两位向导的分工" skills={skills}
    title="开放日的第一位访客" intro="负责接待的同学错过了晨会。读读值班留言，帮他给第一位访客指路。"
    message={openDayMessage} questions={questions}
    audio={{file:"/grammar/third/open-day.mp3",label:"值班留言",title:"Open Day",
      glossary:"guide　向导　　visitor　访客　　entrance　入口　　clear　畅通的"}}/>;
}
