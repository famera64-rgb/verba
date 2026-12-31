export function teachQ12({part,say,read,ask}){
  part("what 和名词短语");
  say("start","穿过树林，眼前突然出现一片湖。听听同伴脱口而出的第一句话。",["山路尽头"],1.2);
  read("lake","What a beautiful lake!");
  say("lakeZh","好美的湖啊！这是感叹句。这里开头的词没有在提问，它带出了后面一整组词。",["*What* a beautiful lake!"]);
  say("group","这一组的中心是湖。有了一个名词短语，就能用这种方式感叹。",["What *a beautiful lake*!::名词短语"],1.25);
  say("one","一片湖，湖是单数可数名词。别漏掉前面的冠词。选哪一个，要听紧跟它的声音。",["What *a* beautiful lake!"],1.21);
  read("island","What an amazing island!");
  say("islandZh","多美妙的一座岛啊！这里形容词开头是元音，所以冠词也跟着换。",["What *an* amazing island!"],1.22);
  say("crossing","再试一句，多古老的一座桥啊！",["湖边的古桥"],.56);
  read("sound","Old.",["old　·　古老的"],1.12);
  ask("old","赞叹古桥","sound","把这句感叹补完整。",{
    sentence:"多古老的一座桥啊！\nWhat ___ old bridge!",pieces:["a","an","不加冠词"],
    answer:"an",hint:"一座桥要有冠词。听紧跟在空格后面的 old，开头是什么音？",
    listening:{cue:"old 的开头像 open，读 /oʊ/。",mutedReview:"one"},
    wordHints:{a:"一座桥确实要用冠词。紧跟在空格后的 old 以元音 /oʊ/ 开头。","不加冠词":"说的是一座桥。bridge 是单数可数名词，这里需要一个冠词。"}
  });
  read("bridge","What an old bridge!");
  say("bridgeZh","多古老的一座桥啊！冠词后面直接跟着的，是古老这个词。",["What an *old* bridge!"],.42);
  say("soundRule","这个词读出来，是元音开头。冠词也要跟着换。",["What *an* old bridge!"],1.35);

  part("复数和不可数名词");
  say("start","再把目光移向湖边。先看那一排树，再抬头看看天气。",["树木　·　天气"]);
  read("trees","What tall trees!");
  say("treesZh","这些树好高啊！这回树是复数，前面不用表示一个的冠词。",["What tall *trees*!"],1.25);
  read("sky","What lovely weather!");
  say("skyZh","天气真好！这里天气是不可数名词，同样不用表示一个的冠词。",["What lovely *weather*!"],1.34);
  ask("birds","换成一群鸟","treesZh","一群鸟飞了过来。怎么赞叹它们真漂亮？",{
    sentence:"birds",pieces:["What a beautiful birds!","How a beautiful bird!","What beautiful birds!"],
    answer:"What beautiful birds!",hint:"看看鸟是单数还是复数。",gloss:"birds 鸟 · beautiful 漂亮的"
  });
  read("answer","What beautiful birds!");
  say("birdsZh","多漂亮的鸟啊！这一群鸟可以一起说，不需要单数的冠词。",["What beautiful *birds*!"]);

  part("感叹特点与动作");
  say("start","同一片湖，这次想把美这个特点直接说出来。",["What a beautiful lake!"]);
  read("beauty","How beautiful the lake is!");
  say("beautyZh","这湖多美啊！开头的词直接带出形容词。后面要保留主语和动词，就按陈述的顺序放。",["How *beautiful* the lake is!::形容词"],1.3);
  say("short","说话时，如果大家都看着这片湖，后面那部分也可以省去。",["How beautiful the lake is!"],1.15);
  read("shorter","How beautiful!");
  say("look","真美啊！再听听，同伴这次夸的是鸟飞得怎么样。",["How beautiful!"]);
  read("fly","How high they fly!");
  say("flyZh","它们飞得真高！这里的高说明飞得怎么样，是副词，也能放在这个位置。",["How *high* they fly!::副词"],1.24);
  ask("swim","夸朋友游得快","flyZh","看到朋友游得很快。补全这句感叹。",{
    sentence:"___ fast you swim!",pieces:["How","What a","What"],
    answer:"How",hint:"现在要突出的是游得怎么样，后面没有名词短语。",gloss:"fast 快 · swim 游泳"
  });
  read("swimmer","How fast you swim!");
  say("swimZh","你游得真快！后面先说你，再说游，保留了陈述的顺序。",["How fast *you swim*!"],1.15);

  part("同一景色的两种表达");
  say("hold","回到湖边。一次先想一片美丽的湖，一次只想真美。试着换两个不同的开头。",["a beautiful lake","beautiful"],2.4);
  read("noun","What a beautiful lake!");
  read("quality","How beautiful!",["What a beautiful lake!","How beautiful!"]);
  say("sum","好美的湖啊！真美啊！第一句带出整个名词短语。第二句直接突出美这个特点。",["What a beautiful lake!","How beautiful!"],1.53);
}
