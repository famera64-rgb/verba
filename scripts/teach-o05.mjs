export function teachO05({part,say,read,ask}){
  part("转折对预期的修正");
  say("lead","学校要办毕业典礼。你正担心座位，朋友带来了一个好消息。",["毕业典礼 · 场地安排"],1.14);
  read("hall","The new hall has twice as many seats.",["The new hall has twice as many seats.","However, every seat is already taken."],1.1);
  say("hope","新礼堂的座位是原来的两倍。听到这里，你大概会想，应该还有空位吧。",["The new hall has *twice as many seats*.","However, every seat is already taken."],1.33);
  read("but","However, every seat is already taken.",["The new hall has twice as many seats.","However, every seat is already taken."],1.05);
  say("fact","然而，所有座位都订满了。听到「然而」，前面说座位变多，这个事实还成立吗？",["The new hall has twice as many seats.","*However*, every seat is already taken."],1.48);
  say("expect","成立。被推翻的，是咱们心里那句「应该还有空位」。",["The new hall has ~twice as many seats~.","However, *every seat is already taken*."],1.46);
  say("middle","转折词也可以放在一句话中间。",["转折词的位置"],1.14);
  read("wind","The park is open.",["The park is open.","The lake, however, is closed to swimmers."],0.94);
  read("lake","The lake, however, is closed to swimmers.",["The park is open.","The lake, however, is closed to swimmers."],1.15);
  ask("check1","核对周末安排","wind","朋友打算去公园游泳。你会怎么提醒他？",{
    "sentence":"The park is open.\nThe lake, however, is closed to swimmers.","pieces":["公园和湖都不开放","可以进公园，但不能下湖游泳","只能游泳，其他活动暂停"],"answer":"可以进公园，但不能下湖游泳","hint":"两句话各说了哪个地方？后一句特别限制的是哪项活动？","gloss":"swimmer 游泳的人 · closed to 不向……开放"
  });
  say("park","公园开放。不过，湖里不能游泳。把转折词先拿开，这一句的主语和动词就靠在一起了。",["The lake is closed to swimmers.::暂放 · however"],1.1);
  say("back","放回来，再和前一句连着读，它提醒你收窄刚才的理解。",["The lake, however, is closed to swimmers."],1.19);

  part("让步中的程度");
  say("different","同样的拼法，跟一个表示程度的词搭在一起，读法就要变一变。",["换一种用法"],1.14);
  read("busy","However busy the cafe is, Jo always finds a seat.",["However busy the cafe is, Jo always finds a seat."],1.01);
  say("busyZh","咖啡馆不管多忙，乔总能找到座位。这里开头两个词要连起来，表示「无论多忙」。",["*However busy* the cafe is, Jo always finds a seat."],1.24);
  say("condition","一直读到逗号，是先让一步。再往后看，哪件事始终不变？乔总能找到座位。",["~However busy the cafe is~, *Jo always finds a seat*."],1.46);
  say("transfer","这次看比赛通知，先把表示「无论多早」的部分认出来。",["比赛入场须知"],1.14);
  ask("check2","认出让步","busy","请圈出相当于「无论多早」的词。",{
    "sentence":"However early you arrive, you need a ticket.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-1","hint":"只圈表示程度的部分。谁到达、做什么，先留在外面。","gloss":"early 早 · arrive 到达"
  });
  say("correct","无论你到得多早，都得有票。这里说明早到也改变不了的要求。",["*However early* you arrive, you need a ticket."],1.26);
  say("end","所以，先看看它跟谁在一起。独立地转个弯，还是带着后面的词一起说「无论多么」。",["*However*, every seat is taken.::然而，全满了。","*However early* you arrive, you need a ticket.::无论多早，都得有票。"],1.64);
}
