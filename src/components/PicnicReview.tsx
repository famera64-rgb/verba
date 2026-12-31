"use client";

import {picnicMessage,picnicPrompt,picnicReply} from "@/lib/grammar/picnic";
import type {ChapterReviewProps} from "./ChapterReview";
import MessageReview from "./MessageReview";

const questions=[
  {prompt:"同学已经备了一些水。你自己还需要带多少？",
    choices:["两瓶","五瓶","三瓶"],answer:2,
    clues:["这是已经有的数量。再听下一句。","这是把两个人准备的水合起来算的。你要带的是哪一部分？",""],
    line:1,action:"more",evidence:"three more",result:"你再带三瓶水。",
    reason:"前一句说已经有两瓶水。听到 three more，要把前面的 bottles of water 补回来。合起来才是五瓶。"},
  {prompt:"门边和椅子上各有一个绿包。你该拿哪一个？",
    choices:["门边的包","椅子上的包","随便拿一个"],answer:0,
    clues:["","椅子上的那个是谁的？找找留言里说拿包的那一句。","两个包颜色相同，能不能用位置把它们分开？"],
    line:2,action:"Take",evidence:"the green bag by the door",result:"拿门边的那个。",
    reason:"by the door 让你知道是哪一个包。最后一句用 Sam’s 表示萨姆的包。那个包在椅子上，留给他。"}
];

const skills=[
  ["找到计量的单位",picnicMessage[0]],
  ["听出还要加多少",picnicMessage[1]],
  ["根据位置找到指定的包",picnicMessage[2]],
  ["分清物品属于谁",picnicMessage[3]]
];

export default function PicnicReview(props:ChapterReviewProps){
  return <MessageReview {...props} chapter="第五章" heading="把野餐要带的东西说清楚" skills={skills}
    title="准备一次班级野餐" intro="出发前，你和同学分头收拾东西。听听朋友发来的留言，看看还缺什么。"
    message={picnicMessage} questions={questions}
    audio={{file:"/grammar/fifth/picnic.mp3",label:"班级野餐留言",title:"Our picnic",
      glossary:"already　已经　　bring　带来　　by　靠近　　chair　椅子"}}
    response={{intro:"水和包都准备好了。朋友又问起了杯子。",glossary:"cup　杯子　　bring　带来",
      request:picnicPrompt,requestFile:"/grammar/fifth/picnic-prompt.mp3",
      prompt:"请朋友带六个杯子。你会怎么说？",sample:picnicReply,
      sampleFile:"/grammar/fifth/picnic-reply.mp3",reason:"请带六个杯子。这里直接数杯子，用 six 加复数 cups。想说得简短一点，接着朋友的问题说 Six, please. 也可以。"}}/>;
}
