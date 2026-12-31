export function teachM09({part,say,read,ask}){
  part("提问和肯定中的助动词");
  say("start","活动结束以后，同事找不到那条通知。他问我。",["活动结束 · 核对通知"],1.14);
  read("question","Did you send the message?",["Did you send the message?"],0.85);
  say("questionZh","你发那条消息了吗？提问时，表示过去的助动词在主语前面。",["*Did you* send the message?"],1.34);
  read("reply","I sent it this morning.",["I sent it this morning."],0.85);
  say("replyZh","我今天早上发了。平常告诉别人发生了什么，用过去式就可以了。可是，他还是不信。",["I *sent* it this morning."],1.46);
  read("insist","I did send it this morning.",["I did send it this morning."],0.85);
  say("insistZh","我今天早上确实发了。多出来的这个词放在主语后面，读的时候可以重一点。它在帮我纠正一个误会。",["I *did* send it this morning."],1.54);
  say("base","看看后面。过去这层意思，已经交给了助动词，发送就恢复原形。",["I sent it this morning.","I did *send* it this morning."],1.54);
  ask("check1","听懂反驳","insistZh","乔说了下面这句话。她想纠正的是哪种说法？",{
    "sentence":"I did call the hotel, but nobody answered.","pieces":["你压根没给酒店打电话","你弄错了酒店的号码","你昨晚就订好了房间"],"answer":"你压根没给酒店打电话","hint":"哪个动作被她特别肯定了？电话拨出去，跟有没有人接是两回事。","gloss":"call 打电话 · nobody 没有人 · answer 接听"
  });
  read("hotel","I did call the hotel, but nobody answered.",["I did call the hotel, but nobody answered."],0.85);
  say("hotelZh","我确实给酒店打过电话，可没人接。她强调的是打了电话，不能推断联系上了对方。",["I *did call* the hotel, but nobody answered."],1.48);
  read("deny","I didn't call the hotel.",["I didn't call the hotel."],0.85);
  say("denyZh","我没给酒店打电话。加上否定，意思就反过来了。先看主语在前还是在后，再看有没有否定，最后听语气。",["I did call the hotel.","I *didn't* call the hotel."],1.58);

  part("现在的强调与动词原形");
  say("new","现在，把时间换成平时。有人说米娅从来不帮忙，队友马上替她解释。",["平时 · 米娅帮不帮忙"],1.14);
  read("help","Mia does help us on weekends.",["Mia does help us on weekends."],0.85);
  say("helpZh","米娅周末确实会帮忙。说现在的习惯，主语是一个人，第三人称单数的变化落在助动词上。",["Mia *does* help us on weekends."],1.54);
  read("many","We do help each other.",["We do help each other."],0.85);
  say("manyZh","我们确实会互相帮忙。主语换成我们，助动词也随之改变，后面的帮忙仍然用原形。",["Mia does help us on weekends.","We *do* help each other."],1.55);
  ask("check2","补足语气","manyZh","朋友以为你妹妹不喜欢音乐。请强调她平时确实喜欢。",{
    "sentence":"My sister ___ music.","pieces":["did enjoy","does enjoy","does enjoys"],"answer":"does enjoy","hint":"现在的喜好。谁负责表示第三人称单数？","gloss":"sister 姐姐或妹妹 · enjoy 喜欢"
  });
  read("music","My sister does enjoy music.",["My sister does enjoy music."],0.85);
  say("musicZh","我妹妹确实喜欢音乐。听到这种肯定句，可以顺手想想，说话人为什么要特意强调这件事。",["My sister *does enjoy* music."],1.62);
}
