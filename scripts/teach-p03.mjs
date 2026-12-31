export function teachP03({part,say,read,ask}){
  part("两层从句的不同作用");
  say("open","我丢了一枚戒指。刚才，朋友带来了好消息。仔细听，里面有两个长得一模一样的词。",["失物招领 · 一条好消息"],1.14);
  read("ring","Mia said that she had found the ring that I lost.",["Mia said","that she had found the ring","that I lost."],1.32);
  say("all","米娅说，她找到了我弄丢的那枚戒指。先留意最外面，说话的人是谁？",["*Mia said*","that she had found the ring","that I lost."],1.32);
  say("speech","米娅说了什么呢？从第一个连接词开始，一直到句尾，都是她说的内容。",["Mia said","*that she had found the ring*","*that I lost.*"],1.43);
  say("object","这么长一段，整个儿作「说」的宾语。所以叫宾语从句。",["Mia said","*that* she had found the ring","that I lost."],1.27);
  say("which","再往里看。找到的是哪枚戒指？第二个连接词带出「我弄丢的」，专门说明这枚戒指。",["Mia said","that she had found ~the ring~","*that I lost.*"],1.35);
  say("jobs","我弄丢了什么？就是戒指。第二个词指回戒指，引出定语从句。这一小段也在米娅说的内容里面。",["Mia said::谁说的","that she had found the ring::说的内容从这里开始","*that I lost.*::哪枚戒指"],1.46);
  say("new","再听一个消息。这次，试着分清谁借过东西，谁把东西还了回来。",["图书角 · 一张便条"],1.14);
  read("borrow","Leo said that Anna had returned the book that Max borrowed.",["Leo said that Anna had returned the book that Max borrowed."],0.85);
  ask("check1","分清动作","new","请点出还书人的名字。",{
    "sentence":"Leo said that Anna had returned the book that Max borrowed.","selection":{},"answer":"@3","hint":"先找到归还这个动作，往前看谁做了这件事。","gloss":"return 归还 · borrow 借入"
  });
  say("actors","利奥说，安娜把马克斯借的那本书还了。说话的、还书的、借书的，刚好是三个人。",["Leo said","*that Anna had returned the book*","that Max borrowed."],1.38);

  part("从句中被隔开的主谓");
  say("move","如果说明插在中间呢？我们要找卖地图的店，门口有张告示。",["街角 · 商店告示"],1.14);
  read("notice","The notice says that the shop that sells maps is closed.",["The notice says","that the shop that sells maps is closed."],1.31);
  say("start","告示上写着，卖地图的店没开门。先锁定告示的内容。",["The notice says","*that the shop that sells maps is closed.*"],1.29);
  say("inside","只读里面。第二个连接词后面说的是哪家店？卖地图的那家。",["the shop *that sells maps* is closed::告示的内容"],1.26);
  say("clear","把这小段暂时移开，店和没开门就连上了。",["the shop is closed::暂放 · that sells maps"],1.36);
  say("back","再放回来。尽管中间隔了一层，没开门的还是那家店。",["the shop that sells maps is closed"],1.32);
  say("task","下面是一封邮件。把消息来源留在外面，试着一次圈全邮件说的内容。",["收件箱 · 确认送达"],1.14);
  ask("check2","圈全消息","start","从第一个连接词起，圈出完整的宾语从句。",{
    "sentence":"The email says that the keys that we ordered have arrived.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@3-10","hint":"只说我们订的钥匙还没完。邮件说这些钥匙怎么了？","gloss":"key 钥匙 · order 订购 · arrive 到达"
  });
  read("keys","The email says that the keys that we ordered have arrived.",["The email says","that the keys that we ordered have arrived."],1.06);
  say("end","邮件说，我们订的钥匙已经到了。我们订的，说明是哪批钥匙。已经到了，才把消息讲完。",["The email says","that the keys ~that we ordered~ *have arrived.*"],1.58);
}
