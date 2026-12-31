export function teachS05({part,say,read,ask}){
  part("够不够要看需要");
  say("intro","有二十个人报名参加读书会。你推开门，数一数，屋里只有十六个座位。",["读书会　20 人"],1.12);
  read("small","The room is too small.");
  say("smallZh","房间太小了。这里的太小，说的是小到坐不下所有人。还差四个座位。",["The room is *too small*."],1.2);
  say("grow","管理员把隔板拉开，旁边还有四个座位。再数一遍，刚好二十个。",["20 人　·　20 个座位"],1.2);
  read("big","Now the room is big enough.");
  say("bigZh","现在房间够大了。说某个特点达到要求，表示够的这个词放在形容词后面。",["Now the room is big *enough*."],1.23);
  ask("raise","人数变化后重新判断","grow","临时又来了两位朋友。房间没变，现在怎么说？",{
    sentence:"The room is ___.",pieces:["big enough","too small"],
    answer:"too small",hint:"现在有二十二个人，只有二十个座位。",gloss:"room 房间"
  });
  say("no","还是这间屋子，人数一变，又坐不下了。关键是拿实际条件和需要比。",["The room is *too small*."],1.5);

  part("enough 的位置");
  say("start","我们又搬来两把椅子。这下，大家都有座位了。听听怎么说。",["读书会　·　22 人"],1.04);
  read("seats","We have enough seats.");
  say("n","我们有足够的座位。说数量够，表示足够的词通常放在名词前面。",["We have *enough* seats."],1.1);
  say("side","一起读一遍。够大，先说大。座位够，先说够。",["big enough","enough seats"],1.4);
  say("window","你在窗边坐下，朋友问，要不要把窗户关上？",["The room is warm.::屋里很暖和"],1.06);
  ask("where","给 enough 找位置","seats","你想说，屋里够暖和。把表示够的词放到合适的位置。",{
    sentence:"The room is warm.",pieces:["前面","后面"],answer:"后面",
    hint:"暖和说的是房间的特点。回想刚才“够大”是怎么说的。",
    wordHints:{"前面":"这里说的是暖和的程度。想想 big enough 里，哪个词在前面？"}
  });
  read("warm","The room is warm enough.");
  say("warmZh","屋里够暖和，不用关窗。暖和是房间的特点，所以表示够的词，跟在形容词后面。",["The room is warm *enough*."],1.07);
  say("compare","再看座位。说的是数量够，它就放在名词前面。",["The room is warm enough.","We have *enough* seats."],1.46);

  part("so 和 such 的强调方式");
  say("start","读书会结束，朋友夸场地很安静。她只是感叹，并没有说安静得过了头。",["夸一夸场地"]);
  read("so","It’s so quiet!");
  say("soZh","真安静呀！直接强调安静这个特点，用屏幕上这个短词。",["It’s *so* quiet!::强调特点"],1.1);
  read("such","It’s such a quiet room!",["It’s so quiet!","It’s such a quiet room!"]);
  say("suchZh","真是个安静的房间！这次带上了房间这个名词，用下面的结构，别漏掉冠词。",["It’s so quiet!","It’s *such a quiet room*!::带着名词一起说"],1.3);
  ask("showPick","换一种感叹","such","换个场合。演出散场了，你想说，真是场精彩的演出！这里怎么填？",{
    sentence:"It was ___ a great show!",pieces:["so","too","such"],
    answer:"such",hint:"看空后面带冠词的整个名词短语。",gloss:"show 演出 · great 精彩的"
  });
  read("show","It was such a great show!");
  say("showZh","真是一场精彩的演出！如果只说精彩，也可以像这样说。",["It was *such* a great show!"],1.05);
  read("great","It was so great!",["It was such a great show!","It was so great!"],1.2);

  part("程度、要求与句子结构");
  say("hold","茶很烫，茶烫得没法喝。要表达第二种意思，你会选哪个词？",["The tea is so hot!","The tea is too hot to drink."],3.24);
  read("tea","The tea is too hot to drink.",["The tea is so hot!","The tea is *too hot* to drink."]);
  say("sum","茶太烫了，没法喝。先看有没有超过限度。表达程度，还要看接什么词。",["too hot　·　cool enough","enough time","so hot　·　such a hot day"],1.78);
}
