export function teachV08({part,say,read,ask}){
  part("对话中的肯定附和");
  say("intro","从图书馆出来，两个人发现彼此是邻居。听听他们是怎么发现的。",["图书馆门口 · 遇到同学"],1.14);
  read("live","I live on Park Road.",["I live on Park Road."],0.85);
  read("agree","So do I.",["So do I."],0.85);
  say("zh","我住在公园路。我也是。第二个人换成了自己，却没有再重复住在公园路这件事。",["I live on Park Road.","So do *I*."],1.53);
  say("how","上一句是肯定的，接话时先表示情况相同。再用一个助动词，接上新主语。",["I live on Park Road.","*So do I.*"],1.54);
  read("sister","So does my sister.",["So does my sister."],0.85);
  say("sisterZh","我妹妹也住在那儿。这里仍然是一般现在时，可主语换成了妹妹，助动词也要跟着她变。",["So *do* I.","So *does* my sister."],1.59);
  say("switch","听到下面这句话，你也有同样的本领。",["路上 · 聊到骑车"],1.14);
  read("ride","I can ride a bike.",["I can ride a bike."],0.85);
  ask("check1","跟着前一句接话","how","你也会骑车。选一句能马上接上去的回答。",{
    "sentence":"I can ride a bike.","pieces":["So do I.","So can I.","So am I."],"answer":"So can I.","hint":"前一句里已经有一个表示能力的词，还需要借别的助动词吗？","gloss":"ride a bike 骑自行车"
  });
  read("echo","So can I.",["So can I."],0.85);
  say("echoZh","我也会。原句里已经有表示能力的情态动词，接话时就把它留下来。系动词也可以这样用。",["I *can* ride a bike.","So *can* I."],1.48);
  read("be","I'm hungry. So am I.",["I'm hungry. So am I."],0.85);
  say("beZh","我饿了。我也是。这次接过来的是系动词。",["I'm hungry.","So *am* I."],1.4);

  part("否定附和与确认");
  say("late","两个人走到一家店门口，才发现今天都没带钱。",["路过面包店"],1.14);
  read("past","I didn't bring any money.",["I didn't bring any money."],0.85);
  read("neither","Neither did I.",["Neither did I."],0.85);
  say("neitherZh","我没带钱。我也没带。听到上一句是否定的，就用这个词接住否定。它本身已经有否定的意思。",["I didn't bring any money.","*Neither* did I."],1.43);
  say("once","带钱是出门时的事，接话保留过去的形式。这里不用再否定一次。",["I *didn't* bring any money.","Neither *did* I."],1.52);
  say("different","刚要走开，朋友指了指你的外套。",["朋友发现了什么？"],1.14);
  read("pocket","You have a coin in your pocket.",["You have a coin in your pocket."],0.85);
  read("sure","So I do!",["So I do!"],0.85);
  say("sureZh","你口袋里有枚硬币。还真有！这次说的还是同一个人。主语在助动词前，表示你发现朋友说得对。",["You have a coin in your pocket.","So *I do*!"],1.57);
  say("end","把两句放在一起看。上面换了人，下面是在确认别人刚指出的事实。",["So *do I*.   我也是。","So *I do*!   还真是！"],1.66);
}
