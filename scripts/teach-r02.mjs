export function teachR02({part,say,read,ask}){
  const one="a glass of water",two="two glasses of water",line="I need two glasses of water.";
  part("从水量到杯数");
  say("hot","野餐那天有点热，朋友想喝水。先听听，她说清楚要多少了吗？",["野餐时"],.42);
  read("some","I’d like some water.");
  say("howMuch","我想喝点水。你只知道她想喝水，还不知道要倒几杯。咱们先倒一杯。",["water"],1.08);
  read("glass","A glass of water.",[one]);
  say("unit","一杯水。把它分开看。前面是一只杯子，中间这个小词把杯子和里面的水接起来。连起来，就能用杯子量水了。",[one],1.3);
  say("another","又来一个朋友，再加一杯。现在要两杯了。你听，变的是哪一部分？",[one],.64);
  read("double",line,[one,line]);
  say("change","两杯水。数的是杯子，所以变复数的是杯子。后面说装的是什么，水还是原来的写法。",[one,two],1.35);
  ask("locate","找出数量变化的位置","another","换成三瓶水。点一下，哪个词用复数来表示有三瓶？",{
    sentence:"We have three bottles of water.",answer:"bottles",gloss:"bottle 瓶子",
    hint:"把三瓶换成一瓶，除了数字，还有哪个词的拼写要跟着变？",wordHints:{water:"这是瓶子里装的东西。我们直接数的是哪个词？",three:"这个数字说有几个，后面哪个名词和它搭配？",of:"这个小词把两边连起来。看看它前面的名词。"}
  });
  read("three","We have three bottles of water.");
  say("counted","我们有三瓶水。用瓶子作单位，变复数的就是瓶子。",["We have three bottles of water."],1.08);

  part("单位和内容的搭配");
  say("bread","午餐还有面包。先想想，你要的是整个面包，还是从上面切下来的一片？",["bread"],.94);
  read("slice","A slice of bread.",["a slice of bread"]);
  say("piece","一片面包。面包通常按不可数来用。切出一片，这一片就可以数了。",["a slice of bread"],1.2);
  ask("twoSlices","给两片面包选单位","slice","想要两片面包做三明治。把话补完整。",{
    sentence:"I need two ___ of bread.",pieces:["slice","slices","bottles"],answer:"slices",gloss:"slice 片 · bottle 瓶",
    hint:"先选和面包搭配的单位，再看要的是几片。",wordHints:{slice:"单位选对了。两片的时候，再给它加上复数词尾。",bottles:"有复数了。不过，切下来的面包，习惯用什么来数？"}
  });
  read("breadLine","I need two slices of bread.");
  say("breadZh","我需要两片面包。换一个摸不着的东西，办法也一样。比如，出发前，老师给了我一条建议。",["I need two slices of bread.","advice"],.82);
  read("tip","My teacher gave me a piece of advice.");
  say("advice","英语里的建议，通常也按不可数来用。说一条，就把前面这一组加上去。两条呢？自己试着改一下。",["a piece of advice"],3.35);
  read("tips","Two pieces of advice.",["a piece of advice","two pieces of advice"]);
  say("tipsZh","两条建议。你看，哪怕没有真的容器，也能用一个合适的单位来说数量。",["a piece of advice","two pieces of advice"],1.35);

  part("接着上文补说数量");
  say("snacks","回到午餐桌。朋友在分面包，你想再要一点。听听你们的对话。",["再来一点"],.45);
  read("have","You have two slices of bread.",["You have two slices of bread."]);
  say("haveZh","你已经有两片面包了。接下来这句，说要再来多少？",["You have two slices of bread."],.5);
  read("extra","Can I have one more?",["You have two slices of bread.","Can I have one more?"]);
  ask("which","听出省去的单位","have","你这次请朋友再给你什么？",{
    sentence:"You have two slices of bread.\nCan I have one more?",pieces:["再来两片","再来一整个面包","再来一片"],answer:"再来一片",gloss:"more 再多",
    hint:"前一句用什么单位来数？后一句的 one 说的是还要增加多少。"
  });
  say("back","我能再要一片吗？两个人都清楚在分什么，所以后一句只说再来一个单位。顺着上文，把省下的那部分补回来。",["one more","one more slice of bread"],1.3);
  read("full","Can I have one more slice of bread?");
  say("new","这里说的是多要一片。已经有的两片，不用算进再要的数量里。",["two slices of bread","one more slice of bread"],1.4);

  part("用单位表达数量");
  say("prompt","现在轮到你招呼朋友了。告诉他，你需要两杯水。先自己用英语说一遍。",["I need ___.","glass · water"],4.8);
  read("line",line);
  say("sum","我需要两杯水。先想用什么来量，再看要几份，把数量的变化写在单位上。后面接着说装的是什么。听到再来几份，就回到上文找单位。",[line],2.05);
}
