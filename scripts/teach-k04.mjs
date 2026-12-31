export function teachK04({part,say,read,ask}){
  part("整段长度与比较基准");
  say("start","裁缝量了两条带子。蓝色的是三米，绿色的是六米。先拿蓝色的当尺子。",["蓝带 3 米　·　绿带 6 米"],1.06);
  say("fit","从左边对齐。绿带正好能排下两条蓝带。听听这两倍怎么说。",["两段一样长的蓝带"],1.04);
  read("twice","The green ribbon is twice as long as the blue one.");
  say("zh","绿带的长度是蓝带的两倍。表示两倍的词，放在刚学过的同级比较结构前。",["The green ribbon is *twice* as long as the blue one."],1.12);
  say("base","后面这条蓝带，才是用来当尺子的基准。两倍说的是整条绿带。",["The green ribbon is twice as long as *the blue one*."],1.18);
  ask("pick","找出一份的长度","twice","换成红绳和白绳。读这个句子，哪一根被当作一份？",{
    sentence:"The red rope is twice as long as the white one.",pieces:["红绳","白绳"],
    answer:"白绳",hint:"把两倍的长度放在一边，先找拿来作比较的那根绳。",gloss:"rope 绳子 · white 白色的"
  });
  say("right","红绳是白绳的两倍长。所以白绳是一份，红绳有这样的两份。",["The red rope is twice as long as *the white one*."],1.29);

  part("多出来的部分与差值");
  say("start","回到刚才的两条带子。这回，按住一样长的这一截，只看右边多出来多少。",["蓝带 3 米　·　绿带 6 米"],1.1);
  read("delta","The green ribbon is three meters longer than the blue one.");
  say("deltaZh","绿带比蓝带长三米。这里的三米，指的是多出来的那一截。",["The green ribbon is *three meters* longer than the blue one."],1.14);
  say("form","要说多出多少，在比较级前面加上差值和单位。",["three meters *longer* than::比……长三米"],1.2);
  ask("how","从差值读出全长","delta","蓝绳长四米。读读这句话，红绳一共多长？",{
    sentence:"The red rope is two meters longer than the blue one.",pieces:["两米","八米","六米"],
    answer:"六米",hint:"先看蓝绳有多长，再读比较级前面的数量。",wordHints:{"两米":"句子里的两米，是整根红绳，还是多出来的一段？","八米":"这里的 two 后面跟的是长度单位，还是表示倍数的词？"},gloss:"meter 米 · longer 更长的"
  });
  read("longer","The red rope is two meters longer than the blue one.");
  say("solve","红绳比蓝绳长两米。先留出和蓝绳一样长的四米，再接上多出的两米。红绳一共六米。",["4 m + 2 m = 6 m"],1.36);

  part("从结构判断数量关系");
  say("start","两倍有专门的说法。三倍、四倍呢？听听这张新桌子有多长。",["旧桌 1 米"]);
  read("triple","The new table is three times as long as the old one.");
  say("zh","新桌是旧桌的三倍长。三倍用这两个词，后面仍然跟表示一样长的结构。",["The new table is *three times* as long as the old one."],1.04);
  say("hold","旧桌长一米。想一想，新桌长几米？比旧桌多几米？",["旧桌 1 米　·　新桌？"],3.2);
  say("answer","新桌全长三米。去掉旧桌的一米，多出来两米。",["3 m − 1 m = 2 m"],1.03);
  read("diff","The new table is two meters longer.");
  say("sum","新桌比旧桌多了两米。要说全长是几倍，先找一份。要说两者相差多少，只看多出来的那一段。",["three times as long","two meters longer"],1.65);
}
