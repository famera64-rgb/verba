export function teachF08({part,say,read,ask}){
  part("限定范围的定语从句");
  say("intro","读书会有四位成员，只有第一位和第三位预约了座位。你要按通知分发入场券。",["四位成员 · 两位已预约"],1.14);
  read("which","Members who booked seats will get tickets.",["Members who booked seats will get tickets."],0.85);
  say("translate","订了座的成员能拿到票。这里不是先叫来全部四人，再告诉大家有人订了座。要先挑出订了座的成员。",["Members *who booked seats* will get tickets."],1.54);
  say("scope","这段描述帮我们缩小范围，叫限定性定语从句。按照刚才的预约记录，发给第一位和第三位。",["Members who booked seats will get tickets."],1.6);
  say("warning","注意，是预约记录告诉我们有几个人。这句话本身没告诉你，究竟有几位约了座。",["Members *who booked seats* will get tickets.::条件来自通知，人数来自记录"],1.55);

  part("对象已确定后的补充");
  say("new","再看另一个读书会。这次名册上就是这四个人，而且大家都约好了座位。",["另一场读书会 · 名册上的四人"],1.18);
  read("add","Our four members, who booked seats, will get tickets.",["Our four members, who booked seats, will get tickets."],0.85);
  say("more","我们的四位成员都能拿票，他们都预订过座位。一开头四个人就确定了，中间这段补充说说他们做过的事。",["Our four members, *who booked seats*, will get tickets."],1.52);
  say("drop","这叫非限定性定语从句。把两个逗号间的说明放轻，四位成员仍然都能拿票。",["Our four members, ~who booked seats,~ will get tickets."],1.54);
  ask("check1","通知送达范围","drop","这里的读者指本组六人。哪条通知把报名当作全组的共同情况，要求所有人都来？",{
    "sentence":"A  Our readers who signed up must come.\nB  Our readers, who signed up, must come.","pieces":["A","B"],"answer":"B","hint":"留意哪一句先说我们组的读者，再补充他们做过的事。","gloss":"reader 读者 · sign up 报名 · must 必须"
  });
  read("signed","Our readers, who signed up, must come.",["Our readers, who signed up, must come."],0.85);
  say("confirm","我们组的六位读者都要来，他们都报了名。另一句只给出了报名这个条件，还得核对报名名单才知道有几人。",["*Our readers*, ~who signed up,~ must come."],1.55);

  part("标点和关系词的选择");
  say("shelf","补充说明在句中常用一对逗号隔开。放在句末，就从一个逗号开始。听这条借书消息。",["借阅台 · 已知是哪一本书"],1.14);
  read("book","I returned this book, which I borrowed on Monday.",["I returned this book, which I borrowed on Monday."],0.85);
  say("meaning","我还了这本书，书是周一借的。哪一本，手指着就知道。后面的借书日期只是补充。",["I returned this book*, which* I borrowed on Monday."],1.5);
  say("rule","注意板书上逗号后面的词。补充这本书的情况，要用绿色这个关系词。这里它作宾语，也要写出来。",["this book, *which* I borrowed on Monday::保留 which，不用 that"],1.7);
  ask("check2","核对用法","rule","谈的是我唯一的哥哥，后面补充昨天见过他。哪一项能填进去？",{
    "sentence":"My brother, ___ you met yesterday, is here.","pieces":["that","不填","who"],"answer":"who","hint":"先看人还是物，再看这段是不是给已经确定的人补充背景。","gloss":"met 见过 · brother 哥哥"
  });
  read("brother","My brother, who you met yesterday, is here.",["My brother, who you met yesterday, is here."],0.85);
  say("last","我哥哥来了，你昨天见过他。指人用这个关系词。虽然是你见的对象，在补充说明里也不能直接省掉。",["My brother, *who* you met yesterday, is here."],1.54);
}
