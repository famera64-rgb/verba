export function teachD07({part,say,read,ask}){
  part("同一次寄件的两个角度");
  say("intro","本去给朋友寄包裹。一个同事问本做了什么，另一个只关心包裹怎么样了。",["快递柜台 · 一次寄件"],1.14);
  read("send","Ben sent the parcel.",["Ben sent the parcel."],0.85);
  say("active","本寄出了包裹。从本说起，他是动作的发出者。包裹在后面，是被寄出去的东西。",["*Ben* sent the parcel."],1.5);
  read("received","The parcel was sent by Ben.",["The parcel was sent by Ben."],0.85);
  say("passive","包裹是本寄出的。这一次从包裹说起。它到了主语的位置，实际做寄件动作的人还是本。",["*The parcel* was sent by Ben."],1.48);
  say("agent","要把做事的人也说明白，可以把他放到这个小词后面。动作的方向并没有倒过来。",["The parcel was sent *by Ben*."],1.4);

  part("be 加过去分词");
  say("shape","主语换成被寄出的东西，动词也要跟着调整。先找表示时间和单复数的那个词。",["The parcel *was* sent by Ben."],1.26);
  say("time","昨天寄的，一个包裹，前面用单数过去式。后面接寄出的过去分词。它恰好跟过去式长得一样。",["send → sent → *sent*","The parcel was *sent*."],1.46);
  read("many","Two parcels were sent yesterday.",["Two parcels were sent yesterday."],0.85);
  say("manyZh","昨天寄出了两个包裹。这次主语变成两个，前面跟着换成复数，过去分词保持不变。",["One parcel ~was~ sent.","Two parcels *were* sent."],1.42);
  read("every","The mail is collected every morning.",["The mail is collected every morning."],0.85);
  say("everyZh","每天早上都有人收邮件。说现在的常规安排，这里用一般现在时的单数形式。收取这个词按规则加词尾。",["collect → collect*ed*","The mail *is* collected every morning."],1.46);
  ask("check1","自己填通知","many","昨晚送达了三箱书。按过去的被动说法，补全通知。",{
    "sentence":"Three boxes of books ___ last night.","pieces":["was delivered","were delivered","were deliver"],"answer":"were delivered","hint":"先看有几箱，再找送达的过去分词。","gloss":"deliver → delivered 送达 · box 箱子"
  });
  read("boxes","Three boxes of books were delivered last night.",["Three boxes of books were delivered last night."],0.85);
  say("boxesZh","昨晚三箱书送到了。说的是三箱，前面要用复数。后面是送达的过去分词。",["Three boxes of books *were delivered* last night."],1.46);

  part("没有写出的人物");
  say("news","回到寄件的事。收件人手机上可能只看到这样一句。",["手机通知"],1.0);
  read("unknown","Your parcel was sent yesterday.",["Your parcel was sent yesterday."],0.85);
  say("unknownZh","你的包裹昨天寄出了。这一次没有提寄件人。知道包裹被寄，不等于知道谁寄的。",["Your parcel *was sent* yesterday."],1.36);
  ask("check2","分清收件人与寄件人","unknown","换一份通知，登记表上可以确定的是什么？",{
    "sentence":"A card was sent to Mia.","pieces":["米娅寄了卡片","本是寄件人","卡片寄给米娅"],"answer":"卡片寄给米娅","hint":"找找米娅前面的小词表示寄给谁，还是由谁寄。","gloss":"card 卡片 · send … to … 把……寄给……"
  });
  read("card","A card was sent to Mia.",["A card was sent to Mia."],0.85);
  say("to","有人给米娅寄了一张卡片。她是收件人，寄件人的名字没有出现。收件人和寄件人得分两栏。",["A card was sent *to Mia*."],1.45);

  part("把被动还原成动作");
  say("end","最后来读一份寄件记录。这里两个名字都有了。",["寄件记录"],1.05);
  ask("check3","找动作发出者","end","现在可以给寄件人打电话了。请点出寄件人的名字。",{
    "sentence":"The tickets were sent to Ben by Lisa.","selection":{},"answer":"@7","hint":"先按小词把两个名字分成寄给谁和由谁寄。","gloss":"ticket 票"
  });
  read("lisa","The tickets were sent to Ben by Lisa.",["The tickets were sent to Ben by Lisa."],0.85);
  say("meaning","这些票是丽莎寄给本的。从名字说起，就能还原成这样。",["The tickets were sent to Ben *by Lisa*."],1.23);
  read("restored","Lisa sent the tickets to Ben.",["Lisa sent the tickets to Ben."],0.85);
  say("summary","丽莎把票寄给了本。先看主语是做事的，还是动作落到的对象。再看有没有交代由谁做。",["*Lisa* sent the tickets to Ben."],1.52);
}
