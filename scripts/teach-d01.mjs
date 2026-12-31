export function teachD01({part,say,read,ask}){
  const now="The library opens at nine.",last="It opened at ten every day last winter.";
  const friday="The doors opened late.",question="What happened on Friday?";
  const before="Last year, the bus stopped here.",today="Now it stops at the gate.";
  part("现在的规律与过去的习惯");
  say("notice","你在帮学校更新一份新生指南。手里有两张通知，图书馆到底是九点开门，还是十点开门？",["新生指南","图书馆几点开门？"],.99);
  say("first","先看现在还在用的这张通知。",["现行通知"],.49);
  read("now",now);
  say("usual","图书馆九点开门。表示开门的词在这里带着一个小尾巴。用一般现在时，介绍现在的常规安排。",[now],1.03);
  say("file","再翻出去年冬天的记录。这里的它，还是指图书馆。",[now],.54);
  read("last",last,[now,last]);
  say("repeat","去年冬天，图书馆每天十点开门。看到每天，先别急着判断。这一排点，说明那件事反复发生。",[now,last],1.08);
  say("window","可这些天，全都在去年冬天。回头说那段时间的习惯，用一般过去时。看，开门这个词也换了词尾。",[now,last],1.41);
  ask("time","根据用途选通知","window","新同学想知道现在的常规安排。你会告诉他几点开门？",{
    sentence:now+"\n"+last,pieces:["十点","九点","每天都不一样"],answer:"九点",hint:"先找出哪份记录只说去年冬天。现在的指南应该参考另一份。"
  });
  say("nine","填九点。两份通知都讲规律，区别是这条规律适用于哪段时间。",[now,last],1.15);

  part("一次事件和过去的常态");
  say("delay","上周五，管理员迟到了。那天的记录只有这么一句。",["上周五"],.49);
  read("doors",friday);
  say("single","那天开门晚了。这里说的是上周五那一次。把刚才冬天那排点也放回来。",[last,friday],.98);
  say("compare","两句都用了相同的过去式。上面讲那段时间每天的事，下面只讲周五那一次。单看动词，分不出有几次。",[last,friday],1.19);
  ask("fact","判断过去的记录能说明什么","compare","如果只剩去年冬天那一条记录，能确定图书馆今天已经改了开门时间吗？",{
    sentence:last,pieces:["能确定改过了","能确定一直没变","两种都有可能"],answer:"两种都有可能",hint:"记录写到什么时候为止？今天的情况也写进去了吗？"
  });
  say("limit","两种都有可能。过去式把事情放在过去。到今天变没变，还得看有没有新的消息。",[last],1.17);

  part("跨句寻找时间背景");
  say("interview","有时候，时间要到上一句去找。来听一小段采访。",["校报记者采访管理员"],.47);
  read("ask",question);
  read("reply",friday,[question,friday]);
  say("translate","周五发生了什么？开门晚了。回答里没写日期，怎么知道说的是哪天？",[question,friday],1.83);
  say("linked","回到问句，找到了周五。把这个时间带进答句，开门晚了，说的就是过去那一天的事。",[question,friday],1.28);
  say("reset","接着，记者问起现在的规定。听，时间换回来了。",[friday],.48);
  read("again","We open at nine now.",[friday,"We open at nine now."]);
  say("resume","我们现在九点开门。上一句的时间能接着用。可说到现行规定时，得跟着新的时间走。",[friday,"We open at nine now."],1.1);

  part("按时间核对报道");
  say("article","轮到你改一条班车消息。去年，车停在这里。现在，停在校门口。先读第一句。",["去年 · 这里","现在 · 校门口"],.64);
  read("before",before);
  ask("stop","切回现行安排","article","去年班车停在这里。现在要介绍现行站点，第二句里表示停靠的词怎么写？",{
    sentence:before+"\nNow it ___ at the gate.",pieces:["stopped","stop","stops"],answer:"stops",hint:"第二句说现在的路线。it 指的是一辆车。",
    wordHints:{stop:"时态方向对了。主语换成 it，动词末尾还缺点什么？",stopped:"去年那件事已经说完了。第二句说现在的规则。"}
  });
  read("today",today,[before,today]);
  say("write","现在车停在校门口。看看这两行信息，合上原稿，自己说一遍变化。",["去年 · 这里","现在 · 校门口"],5.65);
  say("sum","核对时间，先找每句话说的是哪一段。现在的常规，用一般现在时。说过去，发生一次也好，反复发生也好，都可以用一般过去时。时间藏在上文里，也要带下来读。",[before,today],2.18);
}
