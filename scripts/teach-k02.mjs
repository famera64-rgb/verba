export function teachK02({part,say,read,ask}){
  part("同一属性达到相同程度");
  say("start","给相机挑个背包。绿包和蓝包往秤上一放，都是两公斤。该怎么说？",["两只包都重两公斤"],1.11);
  read("equal","The green bag is as heavy as the blue one.");
  say("zh","绿包和蓝包一样重。两个相同的小词，把表示重量的形容词夹在了中间。",["The green bag is as *heavy* as the blue one."],1.33);
  say("form","这里直接用原形。我们说的是一样重，用不着再给它加上更重的词尾。",["as *heavy* as::原形"],1.32);
  say("price","不过，绿包只要八十元，蓝包却要一百元。一样重，价钱可不一样。",["¥80　·　¥100"],1.2);
  say("swap","先放下绿色的包，换一个橙色的。看看两张标签。",["蓝包　·　橙包"],1.18);
  const pair="The orange bag is as expensive as the blue one.";
  ask("check","读标签，选择比较的方面","swap","要说清这两只包哪一点相同，怎么把这句话补完整？",{
    sentence:"The orange bag is ___ the blue one.",pieces:["as expensive as","as heavy as"],
    answer:"as expensive as",hint:"对照两张标签。公斤数和价钱，哪一项相同？",gloss:"heavy 重的 · expensive 贵的 · orange 橙色的",
    wordHints:{"as heavy as":"看看两个公斤数。它们真的一样重吗？"}
  });
  read("samePrice",pair);
  say("confirm","橙色的包和蓝色的一样贵。两个都卖一百元，重量却差了一公斤。中间的形容词，决定我们在比什么。",["The orange bag is as *expensive* as the blue one."],1.29);

  part("否定比较的方向");
  say("return","再把八十元的绿包放回来。绿包和蓝包的价格不一样，该怎么说呢？",["蓝包　·　绿包"],.78);
  read("not","The green bag is not as expensive as the blue one.");
  say("zh","绿包没有蓝包贵。绿包是八十元，对照的蓝包是一百元。",["The green bag is *not as expensive as* the blue one."],1.15);
  say("orient","看清谁排在前面。说它没那么贵，指的就是前面的绿包价格更低。",["The *green bag* is not as expensive as the blue one."],1.17);
  ask("new","读出否定方向","not","换成两条路。读这句话，你会选哪条更短的路？",{
    sentence:"The lake road is not as long as the hill road.",pieces:["湖边的路","山上的路","两条一样长"],
    answer:"湖边的路",hint:"前面那条路没达到后面那条路的长度。",gloss:"lake 湖 · hill 山丘 · long 长的"
  });
  read("roads","The lake road is not as long as the hill road.");
  say("roadsZh","湖边的路没有山上的路长。所以想少走一点，选湖边的路。",["The *lake road* is not as long as the hill road."],1.35);

  part("比较两端要对应");
  say("start","要比两个人的书包，听听这句话，末尾指的是什么？",["我的包　·　你的包"]);
  read("mine","My bag is as heavy as yours.");
  say("back","我的包和你的一样重。这里最后一个词，替你省去了你的包这整组词。",["My bag is as heavy as *yours*.::your bag"],1.22);
  ask("which","比较项和名词的保留","mine","我的自行车和你的一样快。看看句尾还留着什么，再填空。",{
    sentence:"My bike is as fast as ___ bike.",pieces:["yours","you","your"],
    answer:"your",hint:"如果要把你的自行车完整说出来，名词前面放哪一个词？",gloss:"bike 自行车 · fast 快的",
    wordHints:{yours:"这个词独自就能代表你的自行车。再读读空格后面。",you:"比较的两端都是自行车。这里要表达的是谁的车。"}
  });
  read("bike","My bike is as fast as your bike.");
  say("bikeZh","我的自行车和你的一样快。句尾还留着自行车这个名词，就用能接名词的形式。要省去名词，才换成下面这个词。",["My bike is as fast as *your bike*.","My bike is as fast as *yours*."],1.38);
  read("run","I run as fast as you.");
  say("runZh","我和你跑得一样快。说跑得怎么样，中间换成了副词，照样用原形。",["I run as *fast* as you.::说明动作"],1.25);
  say("hold","自己试一句。两条丝带一样长，中间用长的原形，还是比较级？",["This ribbon is as ___ as that one."],2.87);
  read("answer","This ribbon is as long as that one.");
  say("sum","这条丝带和那条一样长。先对齐两端，中间放原形，再留意有没有否定。",["This ribbon is as *long* as that one.::一样长"],1.8);
}
