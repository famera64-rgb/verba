export function teachM07({part,say,read,ask}){
  part("从一句话里挑出重点");
  say("intro","前台正在核对预订。你记得，米娅订了小会议室。同事却把预订人记成了本。先看原记录。",["预订记录 · 小会议室"],1.14);
  read("record","Mia booked the small room.",["Mia booked the small room."],0.85);
  say("recordZh","米娅订了小会议室。房间记得没错，需要纠正的是谁订的。",["*Mia* booked the small room."],1.39);
  read("focus","It was Mia who booked the small room.",["It was Mia who booked the small room."],0.85);
  say("focusZh","订小会议室的是米娅。把要纠正的人放进这个位置，后面保留发生了什么。",["It was *Mia* who booked the small room."],1.45);
  read("place","It was the small room that Mia booked.",["It was the small room that Mia booked."],0.85);
  say("placeZh","这次说，米娅订的是小会议室。还是同一件事，强调的位置换成了她订的房间。",["It was *the small room* that Mia booked."],1.48);
  say("how","读这种强调句，先找夹在中间的那一块。强调人，后面可以用表示人的关系词，也可以用这个通用的连接词。",["It was Mia *who* booked the small room.","It was Mia *that* booked the small room."],1.48);
  ask("check1","找到被纠正的信息","placeZh","换一句。请圈出说话人特意强调的部分，介词也一起圈上。",{
    "sentence":"It was on Friday that Jo paid the bill.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@2-3","hint":"先把谁付账这件事拿开。说话人还特意补了哪段时间？","gloss":"pay the bill 付账 · Friday 周五"
  });
  read("pay","It was on Friday that Jo paid the bill.",["It was on Friday that Jo paid the bill."],0.85);
  say("payZh","乔是在周五付的账。就算你知道付钱的是乔，还得听出，说话人想让你记住的是哪一天。",["It was *on Friday* that Jo paid the bill."],1.5);

  part("还原普通语序");
  say("strip","回到订房记录。先让开头和连接词退到背景里。",["~It was~ the small room ~that~ Mia booked."],1.35);
  say("read","是谁做了什么？米娅订了房间。原来夹在中间的内容，是订的对象，放回动词后面。",["~It was~ *the small room* ~that~ Mia booked."],1.56);
  read("whole","Mia booked the small room.",["Mia booked the small room."],0.85);
  say("wholeZh","这样就回到了原记录。还原以后意思完整，而且能看出中间那部分在原句里做什么。",["Mia booked *the small room*."],1.4);

  part("与形式主语的区别");
  say("other","可是，长得像这副样子，也可能是另一种结构。",["前台的另一条评价"],1.14);
  read("odd","It was surprising that Mia booked the small room.",["It was surprising that Mia booked the small room."],0.85);
  say("oddZh","米娅订了小会议室，这让人意外。后面已经是一件完整的事。前面的形容词，是对整件事的评价。",["It was *surprising* that Mia booked the small room."],1.45);
  say("check","把整件事放到最前面，评价仍然留在后面。原来占着主语位置的词，叫形式主语。",["That Mia booked the small room *was surprising*."],1.54);
  ask("check2","辨别作用","oddZh","同事两次提到了中午。哪一句是在特意强调打电话的时间？",{
    "sentence":"A  It was odd that Lee called at noon.\nB  It was at noon that Lee called.","pieces":["A","B"],"answer":"B","hint":"都有中午。试着还原，哪一句的中午需要放回后半句？","gloss":"odd 奇怪的 · noon 中午 · call 打电话"
  });
  read("time","It was at noon that Lee called.",["It was at noon that Lee called."],0.85);
  say("timeZh","李是在中午打的电话。中午放回去，就是李中午打了电话。另一句还多一层评价，说这件事很奇怪。",["It was *at noon* that Lee called.","It was *odd* that Lee called at noon."],1.58);
}
