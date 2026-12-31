export function teachR13({part,say,read,ask}){

  part("指回物品与说明时间");
  say("bag","你正要出门，忽然想起自己的包还在楼下。服务台的朋友告诉你两件事。",["我的包呢？"],.7);
  read("place","It’s at the front desk.");
  say("placeZh","它在服务台。这个它，指的就是刚才说的包。把包放回句首，意思还是一样。",["It’s at the front desk.","My bag is at the front desk."],1.18);
  read("clock","It’s six o’clock.");
  say("clockZh","六点了。开头看上去一样。可这次，把包放回去就说不通了。我们说的是现在几点。",["It’s six o’clock."],1.6);
  say("subject","说几点钟，不需要找一样东西来当它。英语的完整陈述句通常要有主语，这里由这个词来占位。我们叫它虚主语。",["It’s six o’clock."],1.31);
  ask("time","找出表示时间的句子","clock","再看两句话。哪句话开头没有指那只包？",{
    sentence:"My bag is here.",pieces:["It’s on the chair.","It’s seven o’clock."],answer:"It’s seven o’clock.",gloss:"chair 椅子 · here 在这儿",hint:"试着换回我的包。哪一句说的内容跟包无关？"
  });
  read("seven","It’s seven o’clock.");
  say("timeZh","七点了。这里报告的是时间，开头不指具体东西。",["It’s seven o’clock."],1.1);

  part("天气句里的主语");
  say("window","你拿到包，走到门口。外面下雨了。中文里，直接说下雨了就很自然。",["下雨了"],.7);
  read("rain","It’s raining.");
  say("rainZh","下雨了。英语里，开头还是有主语。把包从画面里拿走，雨照样在下。",["It’s raining."],1.31);
  read("wet","My bag is wet.");
  say("wetZh","我的包湿了。说过包以后，朋友接着指着这个包说。",["My bag is wet."],.67);
  read("itWet","It’s still wet.");
  ask("ref","从上下文判断所指","wet","这次开头的词指什么？",{
    sentence:"My bag is wet.\nIt’s still wet.",pieces:["刚才那只包","不指具体东西"],answer:"刚才那只包",gloss:"still wet 还是湿的",hint:"朋友现在说的是外面的天气，还是包的情况？"
  });
  say("wetAgain","它还是湿的。这里说的是包。就算前面聊过天气，也要看眼前这句话在说什么。",["My bag is wet.","It’s still wet."],1.31);

  part("两地之间的距离");
  say("route","雨停了，你准备去车站。朋友拿出地图，指给你看。",["这里 · 车站"],.65);
  read("far","It’s two kilometers from here to the station.");
  say("farZh","从这里到车站有两公里。开头的词没有代替车站，也没有代替包。它在句首占位，后面说出两地的距离。",["It’s two kilometers from here to the station."],1.41);
  say("km","再看近一点的公园。地图上这段路，只有一公里。听听这次句子是怎么开头的。",["这里 · 公园"],.75);
  read("park","It is one kilometer to the park.");
  say("kmZh","到公园有一公里。这里把开头两个词分开写。前面听到的缩写，也是这两个词合在一起。",["It is one kilometer to the park.","It’s one kilometer to the park."],1.39);

  part("判断 it 有没有具体所指");
  say("sum","看到句首这个词，先读完整句话。说某件东西怎么样，可以试着把名称放回去。报告时间、天气或距离时，它常常只是占住主语的位置。翻成中文，就不用硬加一个它。",["It’s still wet.","It’s six o’clock.","It’s raining.","It’s two kilometers to the station."],2.19);
}
