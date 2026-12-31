export function teachP07({part,say,read,ask}){
  part("比较中省去的动作");
  say("intro","两家分店在核对周末的售票情况。先用一句短的，看看英语里怎么少说几个词。",["周末票房 · 对数"],1.14);
  read("buy","I bought more tickets than Jo did.",["I bought more tickets than Jo did."],0.85);
  say("more","我买的票比乔多。后面只用了一个助动词，没把买票这个动作再说一遍。",["I bought more tickets than Jo *did*."],1.33);
  say("how","还原时，试着分成两个小问题。我买了多少张？乔又买了多少张？比较的是这两个数。",["I bought … tickets.","Jo bought … tickets."],1.39);
  say("wrong","要是说成了我给乔买票，那就把一起比较的人，误当成收票的人了。",["I bought more tickets than *Jo* did.::两边都有人买票"],1.21);
  say("branches","换成两家店。读到最后一个词时，试着把它没有重复的那件事说出来。",["东店与西店 · 票数"],1.14);
  ask("check1","还原比较的动作","more","读到句尾，西店做了什么？",{
    "sentence":"The east branch sold more tickets than the west branch did.","pieces":["从东店买票","卖票","把票卖给东店"],"answer":"卖票","hint":"把同一个问题分别问东店和西店。","gloss":"branch 分店 · east 东边 · west 西边"
  });
  read("ticket","The east branch sold more tickets than the west branch did.",["The east branch sold more tickets","than the west branch did."],1.1);
  say("answer","东店比西店卖的票多。西店也在卖票。可我们还不知道，两边差了多少。",["The east branch *sold more tickets*","than the west branch ~did~."],1.36);

  part("接着比较关系找所指");
  say("receipt","如果后面又补一句呢？留意，接下来报的是哪一家。",["核对票数 · 再听一句"],1.14);
  read("ten","The east branch sold ten more tickets than the west branch did.",["The east branch sold ten more tickets than the west branch did.","The latter sold ninety."],1.04);
  read("number","The latter sold ninety.",["The east branch sold ten more tickets than the west branch did.","The latter sold ninety."],1.19);
  say("order","东店多卖了十张。下一句说，后者卖了九十张。前后两方都在时，后者就是第二个提到的，西店。",["The east branch sold ten more tickets than ~the west branch~ did.","*The latter* sold ninety."],1.31);
  say("math","西店九十张，东店比它多十张，所以是一百张。把九十张安到东店，结果就算反了。",["the west branch · 90","the east branch · *90 + 10*"],1.44);
  say("transfer","试试这份借阅记录。先还原两边的动作，再看第二句说的是谁。前者是先提到的人。",["图书馆 · 借阅记录"],1.14);
  ask("check2","核对两个人","transfer","请用中文说说两个人各借了几本书。",{
    "sentence":"Jo borrowed two fewer books than Max did.\nThe former borrowed three.","kind":"retell","listen":true,"action":"对照借阅记录","translation":"乔比马克斯少借两本书。乔借了三本，所以马克斯借了五本。","points":[{"label":"谁借三本","source":"The former borrowed three","target":"乔借了三本","why":"前者指乔，三本先归给乔。"},{"label":"差多少","source":"two fewer books","target":"少借两本书","why":"乔少两本，反过来就是马克斯多两本。"},{"label":"省略的动作","source":"Max did","target":"马克斯借了五本","why":"补回动作就知道马克斯也借书。五本是由两条信息推出来的。"}],"hint":"前者是先提到的人。少借两本的是谁？","gloss":"borrow 借入 · fewer 更少 · former 前者"
  });
  say("compare","乔比马克斯少借了两本。前者，也就是乔，借了三本。所以马克斯借了五本。",["Jo borrowed ~two fewer books~ than Max did.","*The former* borrowed three."],1.46);

  part("证据不足的代词");
  say("uncertain","现在把明确的前者、后者换成一个普通的代词。还能照搬刚才的顺序吗？",["两家商店 · 周末营业"],1.14);
  read("shops","The shop near the pier opens earlier than the shop near the park does.",["The shop near the pier opens earlier than the shop near the park does.","It also opens on Sundays."],0.95);
  read("it","It also opens on Sundays.",["The shop near the pier opens earlier than the shop near the park does.","It also opens on Sundays."],0.99);
  say("explain","码头边的店比公园边的店开门早。接着说，它周日也营业。顺着话题，很容易想到第一家。",["~The shop near the pier~ opens earlier than the shop near the park does.","*It* also opens on Sundays."],1.37);
  say("limit","可两家店都能用这个代词。要专程跑一趟，最好问清店名。普通代词没有规定一定指前者或后者。",["The shop near the pier opens earlier than the shop near the park does.","*It* also opens on Sundays."],1.44);
}
