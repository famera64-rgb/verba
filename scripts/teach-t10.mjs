export function teachT10({part,say,read,ask}){
  part("将来的时刻和进行中的事");
  say("intro","明天早上，主播从八点半工作到九点半。你打算九点给她打电话。先把九点放进值班表。",["明天上午 · 8:30 到 9:30"],1.2);
  read("nine","At nine tomorrow, I’ll be hosting a show.",["At nine tomorrow, I’ll be hosting a show."],0.85);
  say("nineZh","明天九点，我会在主持节目。九点落在节目中间。那是我们看进去的时刻，并不表示节目九点才开始。",["At *nine tomorrow*, I’ll be hosting a show."],1.5);
  say("form","这叫将来进行时。把开头的缩写展开。先指向将来，再接进行的动作。",["I’ll → I *will*","I *will be hosting* a show."],1.45);
  say("now","从现在正在做的事，也可以搭出这个形式。看，换到将来，原来的助动词要用原形，后面的动作保留。",["I ~am~ hosting a show.","I will *be* hosting a show."],1.5);
  ask("check1","把来电放进日程","nine","换到下午的直播。哪通电话正好打在直播当中？",{
    "sentence":"Live show · 2:15–3:00 p.m.","pieces":["下午两点","下午三点半","下午两点半"],"answer":"下午两点半","hint":"看看哪一刻既晚于开播，又早于结束。","gloss":"live show 直播"
  });
  read("live","I’ll be hosting a live show at two thirty.",["I’ll be hosting a live show at two thirty."],0.85);
  say("liveZh","两点半我会在主持直播。节目两点十五分才开始，三点结束，两点半正好在中间。",["I’ll be *hosting* a live show at two thirty."],1.52);

  part("从别人的日程作答");
  say("tomorrow","如果要说整个团队那个时候在做什么呢？听他们的回复。",["明早十点 · 录音室"],1.0);
  read("record","We’ll be recording at ten.",["We’ll be recording at ten."],0.85);
  say("recordZh","十点我们会在录音。人数变了，缩写前面的主语换成我们，后面的结构不变。",["We’ll → We *will*","We *will be recording* at ten."],1.48);
  ask("check2","补全日程说明","record","明天飞机十点起飞，十二点到。用将来进行时说十一点的情况。",{
    "sentence":"At eleven tomorrow, we ___ to Rome.","pieces":["will be flying","will flying","will be fly"],"answer":"will be flying","hint":"把动作放进进行时的结构，看看助动词和动作的形式都齐了吗？","gloss":"fly → flying 飞行 · Rome 罗马"
  });
  read("flight","At eleven tomorrow, we’ll be flying to Rome.",["At eleven tomorrow, we’ll be flying to Rome."],0.85);
  say("flightZh","明天十一点，我们会在飞往罗马的途中。这个时刻在航程中间，动作正在发生。",["At eleven tomorrow, we’ll *be flying* to Rome."],1.38);

  part("正在做和刚开始");
  say("compare","最后，留意一下你给别人约的时间。",["约定时间"],0.88);
  read("begin","The show will start at nine.",["The show will start at nine."],0.85);
  say("beginZh","节目会在九点开始。这一次，说的是起点。",["The show will *start* at nine."],1.25);
  read("ongoing","At nine, we’ll be doing the show.",["At nine, we’ll be doing the show."],0.85);
  say("ongoingZh","九点我们会在做节目。只知道到时在做，至于几点开始，还得另问。",["At nine, we’ll *be doing* the show."],1.5);
}
