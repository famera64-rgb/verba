export function teachK01({part,say,read,ask}){
  part("两者相比与整组之最");
  say("start","你要帮朋友分行李。先拎一下这两个包，蓝色的两公斤，绿色的四公斤。",["两只背包"],1.16);
  read("heavy","The green bag is heavier than the blue one.");
  say("zh","绿包比蓝包重。两只包比的是重量，绿色的那只更重。",["The green bag is *heavier* than the blue one."],1.2);
  say("than","这就是比较级。先说谁更重，跟在这个小词后面的，是拿来作比较的蓝包。",["The green bag is heavier *than* the blue one."],1.2);
  say("third","门边还有一个橙色的包，重五公斤。刚才那句话还对吗？",["The green bag is heavier than the blue one."],2.65);
  say("keep","当然对。绿包依然比蓝包重。现在换个问题，三只包里哪一只最重？",["The green bag is heavier than the blue one."],1.08);
  ask("choose","换到整组来判断","third","请点出三只包里最重的那一只。",{
    sentence:"Which bag is the heaviest?",pieces:["蓝包","绿包","橙包"],
    answer:"橙包",hint:"这次三只都要看，哪一只的公斤数最大？",gloss:"bag 包 · kg 公斤"
  });
  read("high","The orange bag is the heaviest of the three.");
  say("highZh","三只包中，橙包最重。把它放回整组，重量排在第一，这才用最高级。",["The orange bag is the *heaviest* of the three."],1.38);
  say("the","这里最高级前用定冠词，句尾还交代了比较的范围。",["The orange bag is *the heaviest* of the three."],1.23);

  part("短词的词尾与拼写");
  say("start","比较绳子的长度，怎么说更长，怎么说最长呢？先看看这两个词尾。",["long"],1.06);
  read("long","This rope is longer than mine.");
  say("zh","这根绳子比我的长。许多短的形容词，比较级用左边的词尾，最高级用右边的。",["longer　·　longest"],1.27);
  say("e","如果结尾已经有不发音的 E，就留下它，只补缺的部分。",["nice　→　nicer　·　nicest"],1.22);
  say("g","再看大。这个单音节词末尾是一个短元音，后面只有一个辅音字母。先双写它。",["big　→　bigger　·　biggest"],1.4);
  say("contrast","再看表示长度的这个词。元音后面已经有两个辅音字母，不用双写。下面这三个字母在词尾时，也不用双写。",["long　→　longer","big　→　bigger"],1.23);
  ask("try","自己写比较级","g","今天比昨天热。看看这个词的结尾，试着写出它的比较级。",{
    sentence:"It’s ___ today than it was yesterday.",pieces:["hotter"],
    answer:"hotter",hint:"先双写最后的 t，再接 er。",wordHints:{"hoter":"已经加了 er，还少一次双写。看看结尾的 t。","hottest":"这是最高级。今天只跟昨天比，换一个词尾。"}
  });
  read("hot","It’s hotter today than it was yesterday.");
  say("hotZh","今天比昨天热。中间两个相同的字母，就是双写留下的痕迹。",["It’s *hotter* today than it was yesterday."],1.3);

  part("以辅音字母加 y 结尾的变化");
  say("start","回到刚才的背包。重这个词有两个音节，最后一个字母是 Y，它前面是辅音字母。",["heavy"],1.1);
  say("change","这类常见的双音节形容词，先把 Y 换成 I，再接比较级或最高级的词尾。",["heavy　→　heavier　·　heaviest"],1.45);
  read("big","This is the heaviest bag.");
  say("bigZh","这是最重的包。现在把重换成容易，试着说最容易的那道题。",["This is the *heaviest* bag."],1.16);
  ask("easyTry","把新词放回句中","change","请写出容易的最高级。",{
    sentence:"This is the ___ question.",pieces:["easiest"],
    answer:"easiest",hint:"先换最后一个字母，再用表示整组之最的词尾。",wordHints:{"easyest":"词尾选对了。还要先把 y 换成 i。","easier":"拼写变化做对了，这里要说最容易。"}
  });
  read("easy","This is the easiest question.");
  say("easyZh","这是最容易的一道题。比较级和最高级在这里都得先换字母。",["easier　·　easiest"],1.24);

  part("用 more、most 和不规则形式");
  say("start","下次挑包，朋友更看重舒适度。听听比较这两个包的时候，哪里发生了变化。",["换一个标准　·　舒适度"]);
  read("more","This bag is more comfortable than mine.");
  say("moreZh","这只包比我的更舒服。像这样较长的词，通常让原词保持不动，在前面加一个词。",["This bag is *more* comfortable than mine."],1.12);
  read("most","This is the most comfortable bag.");
  say("mostZh","这是最舒服的包。表示最，就把前面的小词换掉。别再给后面加一次最高级词尾。",["This is the *most* comfortable bag."],1.23);
  say("edge","双音节词有时会有两种常用说法。碰到拿不准的词，可以查词典。",["cleverer　·　more clever"],1.12);
  say("odd","还有两组特别常用，得把它们当一组记。好、更好、最好。差、更差、最差。",["good　　better　　best","bad　　worse　　worst"],1.3);
  read("better","This one is better.");
  read("best","It’s the best of the three.",["This one is better.","It’s the best of the three."]);
  say("bestZh","这个更好，是三个里最好的。现在回到表示差的那一组。",["good　　better　　best","bad　　worse　　worst"],1.2);
  ask("bad","换用不规则形式","odd","昨天已经很冷，今天天气更糟了。怎么补全这句话？",{
    sentence:"The weather is ___ today.",pieces:["worse","worst","badder"],
    answer:"worse",hint:"比较今天和昨天的天气，在表示差的那一组里找比较级。",gloss:"weather 天气"
  });
  read("worse","The weather is worse today.");
  say("worseZh","今天天气更糟。这个比较级整个词都变了。",["The weather is *worse* today."],1.3);

  part("先定范围，再选形式");
  say("hold","最后看三条路。绿线比蓝线长，却不是三条里最长的。想一想，这两个空怎么填？",["The green route is ___ than the blue one.","The orange route is the ___."],3.7);
  read("one","The green route is longer than the blue one.",["The green route is longer than the blue one.","The orange route is the ___."]);
  read("two","The orange route is the longest.",["The green route is longer than the blue one.","The orange route is the longest."],1.4);
  say("sum","绿线比蓝线长，橙线最长。先看比什么、和谁比，还是要在整组里找第一，再选词形。",["The green route is *longer* than the blue one.","The orange route is the longest."],1.73);
}
