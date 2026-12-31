export function teachC02({part,say,read,ask}){
  const bag="I need a bag.",apple="I’d like an apple.",old="I found an old book.";
  part("不定冠词与单数名词");
  say("ask","去超市买东西，手里拿不下了。你想跟店员要个袋子。大一点小一点都行，你会怎么说？",["在收银台"],1.25);
  read("bag",bag);
  say("open","我需要一个袋子。你只说了要一个，没指定货架上的哪一个。这里，名词前面放了一个小词。",[bag],1.18);
  say("article","这就是不定冠词。它常放在单数可数名词前，表示某一个。碰到这种普通名词，单数时，通常不能光把名词放在这里。",[bag],1.28);
  say("plural","朋友也要装东西。要是开口说两个袋子，前面就有数字了。",["I need two bags."],.48);
  read("bags","I need two bags.");
  say("zh","我需要两个袋子。已经说明是两个，不再用刚才那个表示一个的小词。",[bag,"I need two bags."],1.22);
  ask("pen","给单数名词找搭配","open","借支笔，哪支都行。哪一组能把数量也说清楚？",{
    sentence:"Can I borrow ___?",pieces:["pen","a pen","pens"],answer:"a pen",gloss:"borrow 借用 · pen 笔",
    hint:"要的是一支，没有指定哪一支。看哪一组把这两层意思都说清了。",wordHints:{pens:"复数可以说好几支，这里只想借一支。",pen:"这个意思的笔能一支支数。英语里说一支，通常不能只放一个单数名词。"}
  });
  read("borrow","Can I borrow a pen?");
  say("penZh","我能借支笔吗？说一支笔和说一个袋子，用的是同一个小词。",["Can I borrow a pen?"],1.06);

  part("a 和 an 看紧邻的首音");
  say("listen","可同样是说一个，有时候，你还会听到另一种读法。听听这两句话。",[bag],.62);
  read("first",bag);
  read("second",apple,[bag,apple]);
  say("hear","我需要一个袋子。我想要个苹果。第二句，苹果前面多了一个字母。为什么呢？",[bag,apple],1.2);
  say("rule","把这两个名词慢慢读出来。听开头的声音。",[bag,apple],.53);
  read("words","Bag.",["bag"],.61);
  read("appleWord","Apple.",["bag","apple"]);
  say("sounds","袋子这个词以辅音开头，前面用 a。苹果这个词以元音开头，前面用 an。连起来听一遍。",["a bag","an apple"],1.34);
  read("aBag","A bag.",["a bag","an apple"],.58);
  read("both","An apple.",["a bag","an apple"]);
  say("blind","现在先把英文藏起来。听听表示小时的这个词。如果不方便听，可以看读音提示。",["一小时"],.63);
  read("hour","Hour.",["一小时"],1.25);
  ask("hearHour","听一个词的开头","hour","说一小时，前面用哪一个？",{
    sentence:"一小时",listening:{word:"hour",cue:"开头像 out 的 /aʊ/，嘴巴张开直接发元音。"},pieces:["a","an"],answer:"an",
    hint:"这个词开头和 out 很像。听到元音开头，想想苹果前面用的是哪一种。"
  });
  read("anHour","An hour.",["an hour"]);
  say("silent","一小时。现在看拼写。排在最前面的字母没发音，真正听到的第一个音是元音。所以，跟苹果一样。",["an hour"],1.2);
  say("campus","再换个词。说一所大学，先听。",["一所大学"],.58);
  read("university","University.",["一所大学"],1.16);
  ask("hearUni","再听另一种开头","university","这一次呢？",{
    sentence:"一所大学",listening:{word:"university",cue:"开头像 you 的 /j/，先发出一个很轻的辅音。"},pieces:["a","an"],answer:"a",
    hint:"注意 you 开头的那个辅音。前面要用和 bag 一样的形式。"
  });
  read("aUni","A university.",["a university"]);
  say("glide","一所大学。它开头虽然写的是元音字母，读起来却跟英语里说你的时候一样。你听。",["you","university"],.53);
  read("compare","You.",["you","university"],.58);
  read("campusWord","University.",["you","university"]);
  say("listenFirst","两个词开头，都能听到一个很轻的辅音。选冠词的时候，耳朵比眼睛更可靠。",["you","a university"],1.25);

  part("名词前加了修饰语");
  say("book","回家路上，你捡到一本书。先听一句。",["捡到一本书"],.48);
  read("found","I found a book.");
  say("old","我捡到一本书。现在多说一点，这是一本旧书。看，表示旧的词，挤到了冠词和书之间。",["a book","an old book"],1.1);
  say("next","紧跟在冠词后面的词换了。听听这个新邻居开头的声音。",["old book"],.56);
  read("adj","Old.",["old book"]);
  say("vowel","这个词读出来，是元音开头。冠词也要跟着换。",["a book","an old book"],1.09);
  read("complete",old);
  say("meaning","我捡到一本旧书。还是同一本书，我们听的却是离冠词最近的那个音。",[old],1.19);
  ask("green","修饰语改变了首音","next","换成一个青苹果。先读空格后面的词，再选。",{
    sentence:"I’d like ___ green apple.",pieces:["an","a"],answer:"a",gloss:"green 绿色的，开头是 /ɡ/ · apple 苹果",
    hint:"冠词和 apple 中间多了 green。先听 green 开头的辅音。"
  });
  read("greenLine","I’d like a green apple.");
  say("greenZh","我想要一个青苹果。表示绿色的词是辅音开头，所以冠词又回到了短的那一种。",["an apple","a green apple"],1.14);

  part("选不定冠词的两步判断");
  say("prompt","现在请你说，我想要一个苹果。再加上颜色，说我想要一个青苹果。",["I’d like ___ apple.","I’d like ___ green apple."],5.8);
  read("plain",apple);
  read("green","I’d like a green apple.",[apple,"I’d like a green apple."]);
  say("sum","你要的是一个，没指定哪一个。先确定这里能用不定冠词。再听紧挨着它的那个词。辅音开头用 a，元音开头用 an。",[apple,"I’d like a green apple."],2.14);
}
