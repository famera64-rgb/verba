export function teachI06({part,say,read,ask}){
  part("系动词后的内容");
  say("start","校车还没来，领队正在汇报。前面去听谁说了什么，这次我们直接问，问题是什么？",["出发前 · 校车迟迟未到"],1.14);
  read("delay","The problem is the delay.",["The problem is the delay."],0.85);
  say("noun","问题是延误。前面的主语是问题，中间用系动词接起来，后面的名词把问题说清楚，作表语。",["The problem is *the delay*."],1.45);
  read("bus","The problem is that the bus is late.",["The problem is that the bus is late."],0.85);
  say("content","问题是校车晚点了。现在，用一整句话说明问题的内容。位置还是表语，所以叫表语从句。",["The problem is the delay."],1.6);
  say("verbs","仔细看，两个小词长得一样。前一个把问题和具体内容接起来，后一个留在从句里，说公交车怎么了。",["The problem *is* that the bus ~is~ late."],1.64);
  ask("check1","找出好消息","content","回想当时的好消息。哪个词把好消息和具体内容连成主系表结构？",{
    "sentence":"The good news was that the driver had arrived.","selection":{},"answer":"@3","hint":"找主句的系动词。引出从句的词和司机已经到达的动词都属于后面。","gloss":"driver 司机 · arrive 到达"
  });
  read("news","The good news was that the driver had arrived.",["The good news was that the driver had arrived."],0.85);
  say("explain","好消息是司机已经到了。消息后面的系动词，把好消息和司机已经到了这整件事连在一起。",["The good news *was* that the driver had arrived."],1.55);

  part("表语和宾语的区别");
  say("contrast","都是车晚点了，前面的开头一换，后面整段担任的工作也会变。",["that the bus is late"],1.14);
  read("tell","The driver says that the bus is late.",["The driver says that the bus is late."],0.85);
  say("tells","司机说车晚点了。说这个动作后面，回答说了什么，所以是宾语从句。",["The driver *says* that the bus is late."],1.47);
  say("other","开头换成问题是，同一段话直接说明问题是什么，就成了表语从句。先读它前面的动词，比只看连接词管用。",["The driver *says* that the bus is late.","The problem *is* that the bus is late."],1.72);
  ask("check2","角色对照","other","比较两份简报。哪一句把后半段用作表语，直接说明计划是什么？",{
    "sentence":"A  Our plan is that Jo will drive.\nB  We hope that Jo will drive.","pieces":["A","B"],"answer":"A","hint":"看前面是把计划和内容接起来，还是有人在表达愿望。","gloss":"plan 计划 · hope 希望 · drive 开车"
  });
  read("plan","Our plan is that Jo will drive.",["Our plan is that Jo will drive."],0.85);
  say("idea","我们的计划是让乔来开车。另一句说的是我们希望，后面才是希望的内容。",["Our plan *is* that Jo will drive."],1.54);

  part("表语也可以是待解决的问题");
  say("question","事情还没定下来时，表语位置也能放一个待回答的问题。",["出发时间还没定"],1.14);
  read("time","The question is when we can leave.",["The question is when we can leave."],0.85);
  say("unknown","问题在于我们什么时候可以走。后面交代的是要弄清的时间。它仍在说明前面的主语，至于具体几点，还没有答案。",["The question is *when we can leave*."],1.62);
}
