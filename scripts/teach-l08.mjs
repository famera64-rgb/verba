export function teachL08({part,say,read,ask}){
  part("从习惯到建议");
  say("start","上次演出前，麦克风突然没声音了。复盘会上，大家谈起负责音响的本。先听他的日常工作。",["演出复盘 · 检查音响"],1.14);
  read("often","Ben checks the sound before every show.",["Ben checks the sound before every show."],0.85);
  say("oftenZh","本每次演出前都检查音响。这是说平时做的事，动词跟着第三人称单数变化。",["Ben *checks* the sound before every show."],1.27);
  read("plan","The director suggested that Ben check the sound again.",["The director suggested that Ben check the sound again."],0.85);
  say("planZh","导演建议本再检查一次音响。后面说的是建议的内容。注意，同样是本，这回检查这个动词用的是原形。",["The director suggested that Ben *check* the sound again."],1.53);
  say("learn","前面的动词告诉我们，建议已经提出来了。后面的检查，到底做了没有，这句话还没交代。",["The director *suggested* that Ben check the sound again.::提出建议 ≠ 已经检查"],1.5);

  part("原形与另一种常见写法");
  say("second","还有一种说法，在英式英语里很常见。",["同一项建议"],1.14);
  read("should","The director suggested that Ben should check the sound again.",["The director suggested that Ben should check the sound again."],0.85);
  say("shouldZh","导演建议本再检查一次。在原形前加上这个助动词，仍然是同一项建议。",["The director suggested that Ben *should check* the sound again."],1.46);
  read("be","The rules require that every door be unlocked.",["The rules require that every door be unlocked."],0.85);
  say("beZh","规定要求每扇门都得开锁。要求后面也能这样用。这里要说门处于什么状态，所以连系动词也保留原形。",["The rules require that every door *be* unlocked."],1.53);
  ask("check1","按要求完成通知","beZh","现在写一条正式通知。用不带助动词的原形写法，把要求补完整。",{
    "sentence":"We request that each guest ___ a ticket.","pieces":["show","shows","showed"],"answer":"show","hint":"宾客是单数，但这里写的是要求。想想刚才门的例子。","gloss":"request 要求 · each guest 每位来宾 · show 出示"
  });
  read("ticket","We request that each guest show a ticket.",["We request that each guest show a ticket."],0.85);
  say("ticketZh","请每位来宾出示一张票。这句话也能加上刚才的助动词。两种写法里，出示这个动词都用原形。",["We request that each guest *show* a ticket.","We request that each guest *should show* a ticket."],1.59);

  part("建议与迹象的区别");
  say("change","最后再听一句。刚才表示建议的那个词，换了主语，意思也可能变。",["散场以后 · 一份记录"],1.14);
  read("list","The empty seats suggest that sales are slow.",["The empty seats suggest that sales are slow."],0.85);
  say("listZh","空座位说明，票可能卖得不太好。座位不会提建议。这里是迹象表明某种情况，就按一般的陈述来读。",["The empty seats *suggest* that sales are slow."],1.54);
  ask("check2","转达会议内容","listZh","换一份会议纪要。只圈出经理建议大家做的事，从执行者开始。",{
    "sentence":"The manager suggested that we open a second door.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@4-8","hint":"先把提建议的人拿开。谁去做，具体做什么？","gloss":"manager 经理 · second 第二个"
  });
  read("meeting","The manager suggested that we open a second door.",["The manager suggested that we open a second door."],0.85);
  say("end","经理建议我们再开一道门。转达时要保留是谁的建议，也别替他加上一句，门已经打开了。",["The manager suggested that *we open a second door*."],1.54);
}
