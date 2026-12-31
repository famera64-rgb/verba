export function teachI09({part,say,read,ask}){
  part("疑问内容里的陈述语序");
  say("opening","下了飞机，你要找接驳车。赶时间，可以直接问。",["机场 · 找接驳车"],1.14);
  read("direct","Where is the bus?",["Where is the bus?"],0.85);
  say("loc","接驳车在哪儿？地点放在前面问，系动词也跑到了车的前面。",["Where *is* the bus?"],1.46);
  say("outside","这次想客气一点，请别人告诉你。开头已经在提问了，里面只要说清你想问的事。",["Could you tell me … ?","Where is the bus?"],1.45);
  say("move","地点词留在前面。把车放回动词前面，里面就用上了陈述语序。",["Where is the bus?"],1.55);
  read("join","Could you tell me where the bus is?",["Could you tell me where the bus is?"],0.85);
  say("read","能告诉我接驳车在哪儿吗？外面在发问，句末有问号。里面这个小问题，叫间接疑问。",["Could you tell me *where the bus is*?"],1.57);
  ask("check1","问路","move","你还想知道行李在哪里。怎样把问题放进后半句？",{
    "sentence":"Do you know ___?","pieces":["where is my bag","my bag is where","where my bag is"],"answer":"where my bag is","hint":"先保留地点词。剩下的是我的包和动词，谁在前面？","gloss":"bag 包"
  });
  read("bag","Do you know where my bag is?",["Do you know where my bag is?"],0.85);
  say("bagZh","你知道我的包在哪儿吗？地点词开头，接着说我的包，最后才是动词。",["Do you know *where my bag is*?"],1.39);

  part("撤去提问用的助动词");
  say("clock","问班车的发车时间，又会多出一个词。",["机场 · 发车时刻"],1.14);
  read("depart","When does the bus leave?",["When does the bus leave?"],0.85);
  say("depZh","车什么时候开？这里有个帮忙提问的助动词，它还带着一般现在时第三人称单数的信息。",["When *does* the bus leave?"],1.47);
  say("remove","我想说，我不知道它什么时候开。里面不用这个提问的小帮手了。",["When ~does~ the bus leave?"],1.35);
  say("back","车是单数。原先由助动词表示的单数变化，回到了表示出发的动词上。",["when the bus leave*s*"],1.49);
  read("unsure","I don't know when the bus leaves.",["I don't know when the bus leaves."],0.85);
  say("unsureZh","我不知道车什么时候开。整句话只是在说我不知道，所以结尾用句号。",["I don't know *when the bus leaves*."],1.57);
  ask("check2","转述疑问","back","改成“我想知道柜台几点关门”，填好后半句。",{
    "sentence":"When does the desk close?\nI wonder ___.","pieces":["when the desk closes","when does the desk close","when the desk close"],"answer":"when the desk closes","hint":"提问的助动词拿掉后，单数主语后面的动词该怎么变？","gloss":"desk 服务台 · close 关门"
  });
  read("close","I wonder when the desk closes.",["I wonder when the desk closes."],0.85);
  say("closeZh","我想知道服务台什么时候关门。把单数变化留给关门这个动词，意思就完整了。",["I wonder when the desk close*s*."],1.45);

  part("疑问词自己作主语");
  say("last","这回有人拿走了我的包。",["行李区 · 找失物"],1.14);
  read("who","Who took my bag?",["Who took my bag?"],0.85);
  say("whoZh","谁拿了我的包？要找的人就是做动作的人。疑问词自己作主语，已经在动词前面了。",["*Who* took my bag?::谁拿了"],1.46);
  read("lost","Do you know who took my bag?",["Do you know who took my bag?"],0.85);
  say("lostZh","你知道谁拿了我的包吗？里面的顺序直接保留。先找主语，比见到问题就交换两个词可靠。",["Do you know *who took my bag*?"],1.46);
}
