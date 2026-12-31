"use client";

import {message,reply,request} from "@/lib/grammar/equipment";
import type {ChapterReviewProps} from "./ChapterReview";
import MessageReview from "./MessageReview";

const questions=[
  {prompt:"检查记录里，哪一样已经确认能正常使用？",
    choices:["门口的灯","舞台上方的灯","箱子上的锁"],answer:1,
    clues:["门口是接下来要去的地方。","","先找 work 前面提到的是什么设备。"],
    line:0,action:"work",evidence:"The lights above the stage",result:"舞台上方的灯能用。",
    reason:"above the stage 补充灯的位置。主语中心是 lights，所以句尾用 work。"},
  {prompt:"要去门边找什么？",
    choices:["装器材的箱子","舞台上方的灯","开箱子的钥匙"],answer:2,
    clues:["把 to the box 暂时拿开，再读一遍这句话。","灯已经试好了。再看看前一句里少了什么。",""],
    line:1,action:"are missing",evidence:"The keys to the box",result:"去门边找开箱子的钥匙。",
    reason:"to the box 说明是哪几把钥匙。把这段放轻，就能读出 The keys are missing. 下一句的 them 指这些钥匙，放在介词 for 后面。"}
];
const skills=[
  ["核对隔着位置说明的主谓关系",message[0]],
  ["隔着修饰语找出丢失的物品",message[1]],
  ["按代词指向找回要做的事",message[2]]
];

export default function EquipmentReview(props:ChapterReviewProps){
  return <MessageReview {...props} chapter="第九章" heading="核对器材，把下一步说清楚" skills={skills}
    title="演出前的设备检查" intro="开场前，同伴试了灯，又去清点器材。请根据留言补好检查记录。"
    message={message} questions={questions}
    audio={{file:"/grammar/ninth/equipment.mp3",label:"朋友的留言",title:"Backstage",
      glossary:"stage　舞台　　key　钥匙　　box　箱子　　missing　不见了"}}
    response={{intro:"灯已试好，演出前要先关掉。同伴问你下一步做什么。",glossary:"be done with　做完了",
      request,requestFile:"/grammar/ninth/equipment-prompt.mp3",prompt:"用代词指代这些灯，请同伴把它们关掉。",sample:reply,
      sampleFile:"/grammar/ninth/equipment-reply.mp3",reason:"关掉用 turn off。指前面说到的几盏灯，用 them，放到两个词中间。也可以说 Could you turn them off?"}}/>;
}
