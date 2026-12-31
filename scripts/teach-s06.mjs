export function teachS06({part,say,read,ask}){
  part("月份、日期和时刻");
  say("start","英语社团要办一场读书会。先听第一条消息，你能在日历上圈到哪一步？",["读书会　·　时间待定"],1.09);
  read("month","The meeting is in May.");
  say("monthZh","活动在五月。只知道月份，还不能圈出哪一天。年份、月份这类时间范围常用这个介词。",["The meeting is *in* May."],1.26);
  read("day","It’s on May twelfth.");
  say("dayZh","五月十二日。现在能在日历上圈出具体的一天了。说星期几或某一天的日期，通常这样说。",["It’s *on* May twelfth."],1.34);
  read("hour","It starts at ten.");
  say("hourZh","十点开始。说到钟面上的具体时刻，就换用这个介词。",["It starts *at* ten."],1.25);
  say("line","把三条消息放在一起。月份给出范围，日期选出一天，钟点落在一天里面。",["in May　·　on May twelfth　·　at ten"],1.62);
  ask("daypick","记下新的日期","day","下次活动在星期六。你会怎么通知朋友？",{
    sentence:"The next meeting is ___ Saturday.",pieces:["at","on","in"],
    answer:"on",hint:"星期六表示具体的一天。回想圈出十二号的时候。",gloss:"next 下一次的"
  });
  read("sat","The next meeting is on Saturday.");
  say("satZh","下次活动在星期六。那如果再具体到星期六上午呢？",["The next meeting is *on Saturday*."],1.35);

  part("一天中的时段和特定的一天");
  read("morning","I usually read in the morning.");
  say("ordinary","我平时早上看书。泛指上午、下午或傍晚，常用这种说法。",["I usually read *in the morning*."],1.15);
  read("special","We’ll meet on Saturday morning.",["I usually read in the morning.","We’ll meet on Saturday morning."]);
  say("specialZh","我们星期六上午见。还是上午，这次说的是特定一天的上午，就跟说那一天一样。",["I usually read in the morning.","We’ll meet *on Saturday morning*."],1.33);
  say("night","也别硬按范围的大小来套。泛指夜间有常用的固定说法。",["at night"],1.01);
  read("n","I work at night.");
  say("nZh","我上夜班。还有些时间说法自己就够了，比如明天、下周。",["I work *at night*."],1.1);
  read("next","See you next week!");
  say("nextZh","下周见。前面不用再加时间介词。",["See you *next week*!"],1.22);

  part("持续时长和截止时刻");
  say("start","社团的报名处下午四点开，六点关。听听两小时和六点分别怎么说。",["报名处　16:00 — 18:00"],1.04);
  read("for","It’s open for two hours.");
  say("forZh","开放两小时。从四点到六点，量的是这一整段有多长。",["It’s open *for two hours*."],1.19);
  read("until","It’s open until six.");
  say("untilZh","一直开放到六点。开放的状态持续下去，说的是它到什么时候结束。",["It’s open *until six*."],1.2);
  read("by","Please sign up by six.");
  say("byZh","请最迟六点报好名。报名是要办完的一件事，提前办完也符合要求。",["Please sign up *by six*."],1.35);
  const send="Please send the list by six.",stay="Please stay here until six.";
  say("shift","现在换你在报名处值班。负责人给你留了两句话。",["报名处　·　值班留言"],1.05);
  read("send",send,[send],.75);
  read("stay",stay,[send,stay],1.37);
  ask("deadline","核对两条值班要求","until","你五点半发完名单，马上就离开了。这样做，符合哪条要求？",{
    keepLines:true,sentence:send+"\n"+stay+"\n17:30　发完名单后离开",pieces:["只符合第一条","只符合第二条","两条都符合"],
    answer:"只符合第一条",hint:"哪件事可以提前办完？哪件事要一直做下去？",gloss:"send the list 发出名单 · stay here 留在这里",
    wordHints:{"只符合第二条":"五点半名单已经发出。再看看，离开时到六点了吗？","两条都符合":"名单已经发出。再看第二条，五点半离开，最后半小时还在岗吗？"}
  });
  say("sent","第一条，最迟六点发出名单。五点半就发了，来得及。",["Please send the list *by six*.",stay],1.03);
  say("done","第二条，请一直留到六点。你五点半就走了，还差半个小时。",[send,"Please stay here *until six*."],1.58);

  part("从动作判断时间关系");
  say("hold","换成借书。图书馆开到八点，你得最迟八点把书还回去。先想两个空各填什么。",["The library is open ___ eight.","Please return the book ___ eight."],3.65);
  read("open","The library is open until eight.",["The library is open until eight.","Please return the book ___ eight."]);
  read("return","Please return the book by eight.",["The library is open until eight.","Please return the book by eight."],1.24);
  say("sum","图书馆一直开到八点。还书最晚是八点。判断时要看，是状态一直持续，还是事情要办完。",["The library is open *until* eight.","Please return the book by eight."],1.65);
}
