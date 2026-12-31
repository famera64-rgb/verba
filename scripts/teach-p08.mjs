export function teachP08({part,say,read,ask}){
  part("把名词里的事读出来");
  say("notice","同事看到一则通知，说美术馆周一关门，咱们白跑一趟了。先别改行程，看看原文。",["美术馆 · 出发前"],1.14);
  read("original","The closure of the gallery was announced on Monday.",["The closure of the gallery was announced on Monday."],1.34);
  say("two","这里其实提了两件事。一件是闭馆，藏在开头这个名词里。",["The *closure* of the gallery was announced on Monday."],1.26);
  say("event","把这一组译成「美术馆闭馆」。英语里用名词装着的事，到了中文里，可以用动作讲出来。",["*The closure of the gallery* was announced on Monday.::美术馆闭馆"],1.37);
  say("news","另一件事是消息公布了。星期一，跟的是公布这个动作。",["The closure of the gallery *was announced on Monday.*"],1.29);
  say("plain","周一公布了美术馆闭馆的消息。哪天闭馆呢？还得另查。",["The closure of the gallery was announced on Monday.::周一公布了美术馆闭馆的消息。"],1.49);
  say("new","同事又发来一句话。这次，原文把具体日期给了哪件事？",["改看比赛 · 日程通知"],1.14);
  read("match","The cancellation of the match was confirmed on Friday.",["The cancellation of the match was confirmed on Friday."],0.85);
  ask("check1","日期归谁","news","周五可以确定发生了什么？",{
    "sentence":"The cancellation of the match was confirmed on Friday.","pieces":["原定在周五比赛","周五确认比赛取消","比赛改到了周五"],"answer":"周五确认比赛取消","hint":"先把前半句译成一件事，再看后半段的动作。","gloss":"cancellation 取消 · confirm 确认 · match 比赛"
  });
  say("why","周五确认了比赛取消的消息。比赛原本定在哪天，没说。连作出取消决定的时间，也可能早于周五。",["The cancellation of the match *was confirmed on Friday.*"],1.37);

  part("被动句里有没有执行者");
  say("who","刚才那句话里，谁确认的？有人猜是主办方。合理的猜测，能直接写进译文吗？",["The cancellation of the match *was confirmed* on Friday."],1.32);
  say("missing","原文没有交代。中文说「周五确认了」，意思已经通了，用不着补一个人。",["~The cancellation of the match~ was confirmed on Friday.::周五确认了比赛取消的消息。"],1.25);
  say("change","如果消息末尾多了这样一段呢？",["赛事更新 · 消息来源"],1.14);
  read("added","The cancellation of the match was confirmed by the coach.",["The cancellation of the match was confirmed *by the coach*."],1.17);
  say("active","教练确认，比赛取消了。原文点出了教练，中文可以请他来做主语，顺着说就好。",["The cancellation of the match was confirmed ~by the coach~.::教练确认，比赛取消了。"],1.31);
  say("time","也别一看到这个介词，就等着后面来一个人。听下一句。",["桥梁 · 施工进度"],1.14);
  read("deadline","Work on the bridge was completed by noon.",["Work on the bridge was completed *by noon*."],1.19);
  say("distinguish","到中午，桥上的施工已经完成了。这回跟着的是时间。谁干的活呢？仍然不知道。",["Work on the bridge was completed *by noon*.::最晚到中午，不是执行者"],1.3);
  say("last","最后看一则街区通知。抓住两件事，用自己的话发给邻居。",["街区通知 · 转给邻居"],1.14);
  ask("check2","翻译通知","missing","请自己译一句，留意周二和做事的人。",{
    "sentence":"The reopening of the park was announced on Tuesday.","kind":"retell","listen":true,"translation":"周二公布了公园重新开放的消息。","points":[{"label":"事件","source":"The reopening of the park","target":"公园重新开放","why":"把名词说成一件事，不必硬译成「公园的重新开放」。"},{"label":"日期","source":"on Tuesday","target":"周二","why":"这是发布消息的时间。"},{"label":"执行者","source":"was announced","target":"公布了","why":"原文没点名，市政府或园方都不能擅自补进去。"}],"alternative":"也可以从公园说起。「公园重新开放的消息，是周二公布的。」","hint":"先区分重新开放和公布消息。原文交代了谁发布吗？","gloss":"reopening 重新开放 · announce 公布"
  });
  say("finish","周二公布了公园重开的消息。英语里用了被动，中文不一定要添个「被」字。要紧的是，别多加一个原文没提到的人。",["The reopening of the park *was announced on Tuesday.*::周二公布了公园重开的消息。"],1.53);
}
