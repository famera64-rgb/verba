export function teachM02({part,say,read,ask}){
  part("疑问词作主语");
  say("start","出发前有人打过一通电话。我们先听完整的消息，再把没听清的地方遮住。",["通话记录"],1.2);
  read("call","Mia called Ben.");
  say("callZh","米娅给本打了电话。现在，假设没听清打电话的人是谁。",["Mia called Ben."],1.32);
  say("gap","空着的正是主语。这里问人，直接把表示谁的疑问词放在主语的位置。",["___ called Ben."],1.36);
  read("who","Who called Ben?");
  say("whoZh","谁给本打了电话？疑问词自己做主语。像这样平常地问，后面照着陈述句的顺序说。",["*Who* called Ben?::主语"],1.22);
  say("meaning","我们要的是具体信息。这类问题叫特殊疑问句。回答这个问题，说出人名就够了。",["Who called Ben?","Mia."],1.24);
  ask("win","找到缺少的角色","whoZh","有人打开了门。想问是谁开的门，把这个问题补完整。",{
    sentence:"Who ___ the door?",pieces:["did opened","opened","open"],
    answer:"opened",hint:"问的是做动作的人，原来的过去式可以保留。",gloss:"opened 打开了 · door 门",wordHints:{"did opened":"不用把过去表示两遍。这里问的是动作的发出者。","open":"门已经打开了，问的是过去发生的事。"}
  });
  read("door","Who opened the door?");
  say("doorZh","谁开的门？疑问词补上了主语，打开这个动词还带着过去的意思。",["*Who* opened the door?"]);

  part("疑问词作宾语");
  say("start","再听一遍原来的消息。这次打电话的人听清了，没听清她打给了谁。",["通话记录　·　接电话的人"]);
  read("call","Mia called Ben.");
  say("hide","米娅给谁打了电话？缺的是动词指向的对象，也就是宾语。主语米娅还在。",["Mia called ___."],1.24);
  say("lead","把问人的词放到最前面。后面，照刚才学的一般疑问句来排。",["Who …"],1.12);
  say("did","打电话这件事发生在过去。米娅前面加上过去式的助动词，后面改用原形。",["Who did Mia call?"],1.28);
  read("other","Who did Mia call?");
  say("otherZh","米娅给谁打了电话？这回，回答的是本。",["Who did Mia call?","Ben."],1.19);
  say("contrast","上下两句都问谁。先看是缺打电话的人，还是缺电话打给的那个人。",["Who called Ben?","Who did Mia call?"],1.64);
  ask("role","读懂问题在问谁","contrast","换一通电话。安在这个问题里是什么角色？",{
    sentence:"Who did Ann call?",pieces:["打电话的人","电话要打给的人","没有说明"],
    answer:"打电话的人",hint:"先找出助动词后面保留下来的人名。",gloss:"Ann 安 · call 打电话"
  });
  say("solve","安给谁打了电话？安仍然是主语。我们要找的是她打给的那个人。",["Who did *Ann* call?::主语"],1.21);

  part("其他疑问词与语序");
  say("start","光知道谁来还不够。我们得确认大家在哪儿等，班车什么时候开。",["集合信息　·　地点与时间"]);
  read("place","They are at the gate.");
  say("placeZh","他们在大门口。要问地点，就用表示哪里的疑问词。后面的动词放到主语前面。",["They are *at the gate*."]);
  read("where","Where are they?");
  say("whereZh","他们在哪儿？主语还在，所以沿用一般疑问句的语序。",["Where *are they*?"]);
  read("leave","The bus leaves at eight.");
  say("leaveZh","班车八点开。现在问时间，先放表示什么时候的词，再按一般现在时来问。",["The bus leaves *at eight*."]);
  ask("time","打听发车时间","whereZh","班车通常什么时候开？请把问题补完整。",{
    sentence:"When ___ the bus leave?",pieces:["is","do","does"],
    answer:"does",hint:"开车这个动作要借助动词提问。再看看主语是几辆车。",gloss:"when 什么时候 · bus 班车 · leave 出发"
  });
  read("when","When does the bus leave?");
  say("whenZh","班车什么时候开？主语是第三人称单数，提问用这个助动词，出发照样用原形。",["When *does* the bus leave?"]);
  read("what","What happened?");
  say("whatZh","发生了什么？问事情也能问到主语。决定语序的是空缺的位置。",["*What* happened?::主语"],1.26);

  part("根据缺口还原问题");
  say("start","回到这条消息。先问打电话的是谁，再问米娅打给了谁。两句都在心里说一遍。",["Mia called Ben."],2.42);
  read("first","Who called Ben?");
  read("second","Who did Mia call?",["Who called Ben?","Who did Mia call?"]);
  say("sum","问谁打的，疑问词就是主语。问打给谁，原来的主语还在。疑问词后面按一般疑问句来排。",["Who called Ben?","Who did Mia call?"],1.55);
}
