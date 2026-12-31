export function teachV05({part,say,read,ask}){
  part("每次都适用的规则");
  say("opening","昨天同事发来两条泳池通知。你要转给队员，哪一条值得长期留在群公告里呢？",["游泳队 · 两条通知"],1.14);
  read("rule","If the alarm rings, everyone leaves the pool.",["If the alarm rings, everyone leaves the pool."],0.85);
  say("ruleZh","警报一响，所有人就离开泳池。这条规定，每次警报响都适用。",["If the alarm rings, everyone *leaves* the pool."],1.42);
  say("both","条件和结果都用一般现在时，能表示这种常规做法。这里没说警报此刻响了。",["If the alarm *rings*, everyone *leaves* the pool.::条件和结果都用一般现在时"],1.56);

  part("这一次可能发生的事");
  say("once","再看教练为明天的比赛写的那一条。",["明天 · 游泳比赛"],1.14);
  read("match","If it rains tomorrow, we'll move the race indoors.",["If it rains tomorrow, we'll move the race indoors."],0.85);
  say("matchZh","明天下雨的话，我们就把比赛移到室内。比赛怎么安排，要看明天的天气。",["If it rains *tomorrow*, we'll move the race indoors."],1.37);
  say("tenses","条件说的是明天会不会下雨，动词却用现在时。主句里，用表示将来的助动词说接下来的安排。",["If it *rains* tomorrow, we'll move the race indoors.","*we'll move* = we will move"],1.54);
  say("compare","回头看第一条，警报一响就得离开。第二条只安排明天这一场。转发给队员时，要把这个区别说清楚。",["If the alarm rings, *everyone leaves* the pool.","If it rains *tomorrow*, we'll move the race indoors."],1.62);
  ask("check1","为通知归类","compare","学校食堂在整理公告。哪一条写的是平时就这样做的事？",{
    "sentence":"A  If we're busy tonight, we'll open another room.\nB  If we're busy, we usually open another room.","pieces":["A","B"],"answer":"B","hint":"看看哪一句把时间限定在了今晚。","gloss":"busy 忙的 · another room 另一个房间"
  });
  read("routine","If we're busy, we usually open another room.",["If we're busy, we usually open another room."],0.85);
  say("routineZh","忙的时候，我们通常会再开一间。这里有「通常」这个线索。另一条说的是今晚的预案。",["If we're busy, we *usually* open another room."],1.44);

  part("保留条件，避免说成定局");
  say("call","还有一条来自车站的消息。听完再决定要不要让朋友动身。",["车站 · 接人"],1.14);
  read("text","If my train arrives early, I'll call you.",["If my train arrives early, I'll call you."],0.85);
  ask("check2","保留前提","call","朋友只听到这段话。他能确定什么？",{
    "sentence":"If my train arrives early, I'll call you.","pieces":["火车一定早到","不管早晚都会打电话","如果早到就会打电话"],"answer":"如果早到就会打电话","hint":"试着暂时拿掉前半句。承诺的范围变了吗？","gloss":"arrive early 提前到达 · call 打电话"
  });
  say("answer","火车要是早到，我就给你打电话。只说了早到时怎么办。要是准点到，他会不会打，就不知道了。",["*If my train arrives early*, I'll call you."],1.6);
}
