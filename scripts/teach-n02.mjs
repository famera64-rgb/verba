export function teachN02({part,say,read,ask}){
  part("暂时移开个人判断");
  say("begin","你正在帮朋友核对演出时间。有人这样回答。",["朋友问 · 演出几点开始"],1.14);
  read("read","The show, I think, starts at eight.",["The show, I think, starts at eight."],0.85);
  say("zh","我想，演出八点开始。这里有两个动作，想和开始。哪个才和演出连在一起？",["The show, I think, starts at eight."],1.3);
  say("lift","先把说话人的想法轻轻移开。看看剩下的两头能不能接成一句话。",["The show, I think, starts at eight.","The show starts at eight."],1.46);
  read("core","The show starts at eight.",["The show starts at eight."],0.88);
  say("coreZh","演出八点开始。现在一眼就能看出，开始说的是演出。",["The show starts at eight."],1.32);
  say("back","再把中间的评论放回来。说话人是在告诉你，这是自己的判断。转告朋友时，这层意思也要带上。",["The show, I think, starts at eight."],1.58);
  ask("check1","保留把握程度","back","听到这样的答复，哪一种转告最贴近原意？",{
    "sentence":"The doors, I believe, open at seven.","pieces":["对方保证七点开门","对方认为七点开门","对方认为七点演出结束"],"answer":"对方认为七点开门","hint":"先看什么在七点发生，再想说话人有没有作出保证。","gloss":"believe 认为 · open 开门"
  });
  read("door","The doors, I believe, open at seven.",["The doors, I believe, open at seven."],0.85);
  say("doorZh","我认为，七点开门。只说七点开门，听起来就比对方的原话更肯定了。",["The doors, *I believe*, open at seven."],1.51);

  part("插入消息来源");
  say("shift","你想再核实一下，朋友翻出了票上的说明。",["票面信息 · 开门时间"],1.14);
  read("ticket","The doors, according to the ticket, open at six.",["The doors, according to the ticket, open at six."],0.85);
  say("ticketZh","按票面上写的，六点开门。这里插进来的部分交代消息从哪里来。",["The doors, *according to the ticket*, open at six."],1.48);
  say("find","原句说的是门什么时候开。只有把消息来源读回去，才知道六点这个时间是有出处的。",["*The doors*,according to the ticket, *open at six*."],1.4);
  ask("check2","划出完整来源","ticketZh","又来了一条消息。圈出插在主语和动词之间、交代消息来源的整组词。",{
    "sentence":"The concert, according to the band, will end at ten.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@2-5","hint":"从表示「据……说」的词开始，连同给出消息的人一起选。","gloss":"concert 音乐会 · band 乐队 · end 结束"
  });
  read("news","The concert, according to the band, will end at ten.",["The concert, according to the band, will end at ten."],0.85);
  say("newsZh","据乐队说，音乐会十点结束。乐队是提供消息的一方，十点结束的才是音乐会。",["The concert, *according to the band*, will end at ten."],1.5);
}
