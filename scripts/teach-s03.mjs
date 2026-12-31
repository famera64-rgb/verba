export function teachS03({part,say,read,ask}){
  part("频率与普通动词");
  say("start","翻开上周的日历。米娅骑了好几次车上学，但也有一天坐了公交车。",["上周的上学记录"],1.08);
  read("ride","Mia often rides her bike to school.");
  say("rideZh","米娅经常骑车上学。这里的经常，回答的是这件事多久发生一次。",["Mia *often* rides her bike to school.::经常"],1.15);
  say("rate","一头是从不，另一头是总是。中间这些说法表示大致的频率，没有固定的百分比。",["never　sometimes　often　usually　always"],1.31);
  say("spot","像骑车这样的一般现在时，常把频率副词放在表示动作的动词前面。",["Mia *often* rides her bike to school.::动作之前"],1.22);
  say("listen","再听听本的习惯。注意这里的总是，放在了哪里。",["Ben · 午饭"],.57);
  read("brings","He always brings lunch.");
  say("end","他总是带午饭。总是放在带来这个动作前面。表示第三人称单数的词尾，仍然留在动词上。",["He always brings lunch."],1.37);

  part("be 和助动词旁的中位");
  say("start","还是说米娅。她通常很早到。现在句子里没有骑车这个动作了。",["Mia is early."]);
  read("early","Mia is usually early.");
  say("earlyZh","米娅通常到得早。这里用的是系动词，频率副词常跟在它后面。",["Mia is *usually* early.::在 be 后"],1.32);
  read("can","Mia can usually come early.");
  say("canZh","米娅通常能早点来。动词前有表示能的词，就把通常放在它和主要动词中间。",["Mia can *usually* come early.::在助动词后"],1.16);
  say("mid","找句中这个常用的位置，可以先找第一个助动词。要是只有普通的动作动词呢？",["Mia can usually come early.","Mia comes early."],1.12);
  ask("put","给频率副词找位置","can","她经常在这儿读书。把经常放进去，哪种句中位置更常见？",{
    sentence:"She reads here.",pieces:["She often reads here.","She reads often here."],
    answer:"She often reads here.",hint:"这句没有助动词。找到读书这个动作。",gloss:"read 阅读 · here 这里"
  });
  read("read","She often reads here.");
  say("readZh","她经常在这儿读书。只剩普通的动作动词，位置就回到了它前面。",["She *often* reads here."],1.25);

  part("同一种频率的不同说法");
  read("sometimes","Sometimes I walk home.");
  say("first","有时我走路回家。注意这个词在句首。再听一句。",["*Sometimes* I walk home."],1.04);
  read("inside","I sometimes walk home.",["Sometimes I walk home.","I sometimes walk home."]);
  say("also","这句也自然。像表示有时的这个词，放在句首、句中，甚至句尾都能听到。",["Sometimes I walk home.","I *sometimes* walk home."],1.27);
  say("hold","现在试着说，我从不迟到。用上表示从不的词，想好它和系动词的顺序。",["I　·　never　·　late　·　am"],3);
  read("never","I am never late.",["I’m never late."]);
  say("sum","我从不迟到。跟在系动词后面，表示从不。这个词本身就有否定的意思。",["I am *never* late.::从不"],1.65);
}
