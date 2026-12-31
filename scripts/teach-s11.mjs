export function teachS11({part,say,read,ask}){
  part("可分的短语动词");
  say("start","试音前，请同伴打开麦克风。先听两个说法。注意麦克风出现的位置。",["试音准备"]);
  read("after","Turn on the microphone.");
  say("afterZh","把麦克风打开。前两个词合起来才有打开的意思。麦克风放在它们后面。",["*Turn on* the microphone."]);
  read("middle","Turn the microphone on.",["Turn on the microphone.","Turn the microphone on."]);
  say("middleZh","还是把麦克风打开。把东西的名称放到两个词中间，也很自然。",["Turn on the microphone.","Turn *the microphone* on."]);
  say("define","这种能把宾语放在中间的组合，叫可分的短语动词。",["Turn on the microphone.","Turn the microphone on."],1.42);

  part("短语动词与代词的位置");
  say("repeat","同伴指着麦克风问，是这个吗？你点点头。再提它，可以短一点。",["Turn the microphone on."]);
  say("shrink","用一个代词替换麦克风。看，它留在两个词的中间。",["Turn *it* on."]);
  read("short","Turn it on.");
  say("rule","把它打开。这样的短语动词，用普通的人称代词作宾语时，要把代词放在中间。",["Turn *it* on.::代词放中间"],1.25);
  say("off","反过来，关掉也可以这样说。两盏灯，代词也要跟着换。",["Turn off the lights."]);
  read("lights","Turn off the lights.");
  say("lightsZh","关灯。现在你知道是哪几盏灯了。用它们来替换。",["Turn off *the lights*."]);
  ask("insert","给代词找位置","shrink","请把表示它们的代词，放进这条指令里。",{
    sentence:"Turn off",pieces:["中间","末尾"],
    answer:"中间",hint:"想想刚才让同伴打开麦克风时，代词夹在哪两个词中间。",gloss:"them 它们"
  });
  read("them","Turn them off.");
  say("done","把它们关掉。代词虽然变了，位置跟刚才一样。",["Turn *them* off."]);

  part("两类组合的区别");
  say("start","现在要找一根线。也用了两个词。代词还放在中间吗？先听完整的说法。",["音响接线"]);
  read("cable","Look for the cable.");
  say("cableZh","找找那根线。这里表示寻找，第二个词是介词。",["Look *for* the cable.::介词"]);
  read("find","Look for it.");
  say("findZh","找找它。代词是介词的宾语，跟在介词后面。这种组合不能照刚才那样拆开。",["Look for *it*."]);
  say("next","再听一组。这里说的是照看。",["look after　·　照看"]);
  read("cats","Please look after the cats.");
  say("catsZh","请照看一下这些猫。",["Please look *after* the cats.::介词"],1.68);
  ask("care","说出要照看的对象","cable","这次要照看两只狗。用代词说，请照看一下它们。",{
    sentence:"邻居家的两只狗\nPlease ___.",pieces:["look them after","look after it","look after them"],
    answer:"look after them",hint:"两只狗要用复数代词。表示照看的两个词能分开吗？",gloss:"look after 照看 · after 是介词",wordHints:{"look after it":"位置正确。再看数量，是两只狗。","look them after":"代词选对了。照看这个组合要连在一起。"}
  });
  read("keep","Please look after them.");
  say("keepZh","请照看一下它们。这个组合也不能拆开。",["Please *look after* them."],.54);
  say("contrast","先看是哪种组合，再决定代词放哪儿。",["Please look after them.","Turn them off."],1.55);

  part("从词典例句判断位置");
  say("dict","第一次碰到新组合，先查你要用的意思。留意词典例句里，宾语放在哪儿。",["捡起地上的东西"]);
  read("pick","Pick the keys up.");
  say("pickZh","把钥匙捡起来。例句里，钥匙可以放在中间。这就给了我们一个线索。",["Pick *the keys* up."]);
  say("hold","换成代词，自己先说一遍。",["Pick the keys up."],2.4);
  read("try","Pick them up.");
  say("sum","把它们捡起来。能分开的，代词放中间。碰到不能分开的组合，代词就跟在后面。",["Pick them up.","Look for them."],1.45);
}
