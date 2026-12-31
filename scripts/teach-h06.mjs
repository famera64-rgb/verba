export function teachH06({part,say,read,ask}){
  part("句首的分词交代行动背景");
  say("old","上次在句首看到拍照这项活动，整件事可以做主语。现在，请你留心逗号后面，看看谁出来了。",["摄影展 · 意外重逢"],1.14);
  read("come","Walking into the room, I saw an old friend.",["Walking into the room, I saw an old friend."],0.85);
  say("comeZh","走进房间时，我看见一位老朋友。先读逗号后面，我看见一位老朋友。这个主句，已经有主语了。",["~Walking into the room,~ *I saw an old friend*."],1.45);
  say("owner","那是谁走进房间？还是我。句首的现在分词短语作状语，交代我是在什么情况下看到朋友的。",["Walking into the room, *I* saw an old friend."],1.57);
  say("full","我们也可以把这里的时间关系说清楚。",["Walking into the room, I saw an old friend."],1.39);
  read("compare","Walking into the room took courage.",["Walking into the room took courage."],0.85);
  say("compareZh","走进那个房间需要勇气。什么需要勇气？是走进去这件事。所以这里开头的整个短语，就是主语。",["*Walking into the room* took courage."],1.53);
  ask("check1","背景还是主语","compareZh","换到后台。开头说的是搬椅子，放在这句话里有什么作用？",{
    "sentence":"Carrying chairs backstage, Jo bumped into Ben.","pieces":["说明乔当时在做什么","是整句的主语","说明本在做什么"],"answer":"说明乔当时在做什么","hint":"先单独读逗号后面的部分。谁撞到了别人？那个动作已经有主语了吗？","gloss":"backstage 在后台 · bump into 撞到 · carry 搬"
  });
  read("fox","Carrying chairs backstage, Jo bumped into Ben.",["Carrying chairs backstage, Jo bumped into Ben."],0.85);
  say("foxZh","乔在后台搬椅子时，撞到了本。后面说的是乔撞到了人，开头的分词短语交代她当时在做什么。",["Carrying chairs backstage, *Jo* bumped into Ben."],1.54);

  part("用语境判断时间和原因");
  say("feel","读懂是谁在做，还要想一想这个背景为什么值得一提。朋友刚来，有点迷路。",["展馆入口 · 问路"],1.14);
  read("know","Not knowing the way, Ben asked a guard for help.",["Not knowing the way, Ben asked a guard for help."],0.85);
  say("knowZh","本不认识路，就找保安帮忙。谁不认识路？本。这里，不认识路正好能解释他为什么求助。",["*Not knowing the way*, Ben asked a guard for help."],1.52);
  ask("check2","确定动作主体","knowZh","门外有点吵。点出听见响声的人。",{
    "sentence":"Hearing a noise, the guard called Ben.","selection":{},"answer":"@4","hint":"不要选被叫来的那个人。主句里是谁主动发出了呼叫？","gloss":"noise 响声 · guard 保安 · call 呼叫"
  });
  read("noise","Hearing a noise, the guard called Ben.",["Hearing a noise, the guard called Ben."],0.85);
  say("noiseZh","保安听见响声，就叫了本。这回听到声音的是保安。我们先认清人，再按语境读出两件事的联系。",["Hearing a noise, the *guard* called Ben."],1.48);

  part("前面整件事引发结果");
  say("result","再往下读，有一种情况不宜只连到主语。留意逗号后面出现了什么结果。",["展馆通告 · 临时闭馆"],1.14);
  read("flood","A pipe burst, flooding the hall.",["A pipe burst, flooding the hall."],0.85);
  say("floodZh","一根水管爆了，结果大厅进了水。这里，造成大厅进水的，是水管爆裂这件事。",["*A pipe burst*, flooding the hall."],1.51);
  ask("check3","选出原因范围","floodZh","通知说有人在门外等。哪一项完整解释了大家为什么得在外面等？",{
    "sentence":"The doors opened late, leaving us outside for an hour.","pieces":["只有门这个物体","我们自己想在外面待着","开门晚了这件事"],"answer":"开门晚了这件事","hint":"把逗号前面的内容读全，哪一项变化让等待发生了？","gloss":"open late 开门晚 · leave us outside 让我们留在外面"
  });
  read("late","The doors opened late, leaving us outside for an hour.",["The doors opened late, leaving us outside for an hour."],0.85);
  say("lateZh","开门晚了，害我们在外面等了一个小时。要解释这个结果，得保留前面整件事。",["*The doors opened late*, leaving us outside for an hour."],1.61);
}
