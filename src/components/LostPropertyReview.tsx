"use client";

import {lostMessage,lostPrompt,lostReply} from "@/lib/grammar/lost-property";
import type {ChapterReviewProps} from "./ChapterReview";
import MessageReview from "./MessageReview";

const questions=[
  {prompt:"服务台有一把绿伞、两把蓝伞。米娅要你递出哪几把？",
    choices:["那把绿伞","两把蓝伞","三把都给"],answer:1,
    clues:["再看第二句。留言里说 mine 的人是谁？","","三把伞分属两个人。把单独说到的那把先放在一边。"],
    line:2,action:"others",evidence:"The others",result:"递出两把蓝伞。",
    reason:"米娅说绿伞是她的。The others 指三把里剩下的两把，最后一句的 them 说的也是这两把。"},
  {prompt:"谁应该接过这两把伞？",
    choices:["米娅","你自己","本"],answer:2,
    clues:["米娅在留话。她提到的另一位同学是谁？","你负责递伞。再看 to 后面说的是谁。",""],
    line:3,action:"to",evidence:"to him",result:"把两把蓝伞交给本。",
    reason:"Ben’s 说明这两把伞属于本。give them to him 里，them 指要交的伞，him 指接伞的本。"}
];

const skills=[
  ["圈定物品的范围",lostMessage[0]],
  ["分清谁在说话、东西是谁的",lostMessage[1]],
  ["找出剩下的全部",lostMessage[2]],
  ["分清递什么、递给谁",lostMessage[3]]
];

export default function LostPropertyReview(props:ChapterReviewProps){
  return <MessageReview {...props} chapter="第六章" heading="听懂留言，把东西还给对的人" skills={skills}
    title="失物招领" intro="你在学校服务台值班。朋友米娅找到了三把伞，给你留了言。"
    message={lostMessage} questions={questions}
    audio={{file:"/grammar/sixth/lost.mp3",label:"米娅的留言",title:"At the front desk",
      glossary:"left　留下了　　umbrella　伞　　front desk　服务台"}}
    response={{intro:"伞交还了。米娅又发来一张黑手套的照片。",glossary:"gloves　手套　　too　也",
      request:lostPrompt,requestFile:"/grammar/sixth/lost-prompt.mp3",
      prompt:"你认出这双手套是自己的。怎么回复米娅？",sample:lostReply,
      sampleFile:"/grammar/sixth/lost-reply.mp3",reason:"刚才是米娅说 mine，指她的伞。现在换你说，mine 就指你的手套。也可以直接说 No, those are my gloves."}}/>;
}
