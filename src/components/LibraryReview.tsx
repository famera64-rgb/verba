"use client";

import {message,reply,request} from "@/lib/grammar/library";
import type {ChapterReviewProps} from "./ChapterReview";
import MessageReview from "./MessageReview";

const questions=[
  {prompt:"按这条留言，最晚几点到图书馆还来得及？",
    choices:["下午三点半","下午四点","下午四点半"],answer:1,
    clues:["这个时间来得及。再想想，还能不能晚一点？","","再看 by 后面的时间。过了这个时间还行吗？"],
    line:0,action:"by",evidence:"by four",result:"最晚下午四点到。",
    reason:"by four 划出了最后期限。三点半到可以，正好四点到也可以，再晚就来不及了。"},
  {prompt:"到了图书馆，你应该拿走哪些文件夹？",
    choices:["前台上的","两处的都拿","窗边的"],answer:0,
    clues:["","有一组要留给本。","最后一句说要把这组留给谁？"],
    line:1,action:"on",evidence:"on the front desk",result:"拿前台上的那一组。",
    reason:"on the front desk 限定前面的 folders。跨过这段，能读出 The folders are for you. 第三句的 ones 替代 folders，指另一组。"}
];
const skills=[
  ["读懂最迟到达的时间",message[0]],
  ["用地点短语选对物品",message[1]],
  ["分清留给谁的那一份",message[2]]
];

export default function LibraryReview(props:ChapterReviewProps){
  return <MessageReview {...props} chapter="第八章" heading="按时到达，取对自己的材料" skills={skills}
    title="到图书馆取材料" intro="读书会开始前，朋友托你和本分别去取材料。"
    message={message} questions={questions}
    audio={{file:"/grammar/eighth/library.mp3",label:"朋友的留言",title:"At the library",
      glossary:"folder　文件夹　　front desk　前台　　leave　留下"}}
    response={{recall:true,intro:"本也到了图书馆，发来一条消息。",glossary:"take　拿走",
      request,requestFile:"/grammar/eighth/library-prompt.mp3",prompt:"告诉本，他该拿哪一组文件夹。",sample:reply,
      sampleFile:"/grammar/eighth/library-reply.mp3",reason:"本要拿的是窗边的文件夹。对话中已经提过文件夹，也可以说 Take the ones by the window."}}/>;
}
