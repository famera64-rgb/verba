export function teachC04({part,say,read,ask}){
  const drinks="How much water do we need?",bottles="How many bottles do we need?";
  const food="We have a lot of food.",cups="We have a lot of cups.";
  part("问水量和瓶数");
  say("pack","同学请你去买水。你最想问的问题，可能是要买多少。可要是对方让你数一数空瓶子呢？",["野餐前的采购"],.92);
  read("howMuch",drinks);
  say("what","我们需要多少水？这里想知道水的量。回答可以是两升，也可以是一整桶。", [drinks],1.03);
  read("howMany",bottles,[drinks,bottles]);
  say("switch","那我们需要多少个瓶子？名词换成了瓶子，前面问多少的那个词，也跟着变了。",[drinks,bottles],1.26);
  say("choose","水，按不可数的用法来问，用 much。瓶子，可以一个一个数，用 many。再看后面的名词，问有多少个，瓶子要用复数。",[drinks,bottles],1.51);
  ask("plates","根据名词补问句","howMany","现在要数盘子。我们需要多少个盘子？",{
    sentence:"How ___ plates do we need?",pieces:["much","many"],answer:"many",gloss:"plate 盘子",
    hint:"想想盘子能不能一个一个地数。你看到的是单数，还是复数？"
  });
  read("plateLine","How many plates do we need?");
  say("plateZh","我们需要多少个盘子？盘子和瓶子一样，都是在问有几个。",["How many plates do we need?"],1.02);

  part("单位改变问法");
  say("milk","还有牛奶。先问问大家，我们需要多少牛奶。",["milk"],.48);
  read("amount","How much milk do we need?");
  say("milkZh","我们需要多少牛奶？刚才问的是牛奶的量。现在超市里只有一种大小的瓶装奶。你只想知道拿几瓶。",["How much milk do we need?"],1.12);
  ask("bottle","看清这次在数什么","amount","同样是买牛奶，要问拿几瓶。选哪一组？",{
    sentence:"How ___ of milk do we need?",pieces:["much bottles","many bottle","many bottles"],answer:"many bottles",
    gloss:"bottle 瓶子 · milk 牛奶",hint:"先决定问瓶数用什么，再看单位需要哪一种形式。",wordHints:{"much bottles":"最后的 milk 是不可数的。可这次空格里还要放能数的瓶子。","many bottle":"问几个的词选对了。它后面的单位要用复数。"}
  });
  read("quantity","How many bottles of milk do we need?");
  say("unit","我们需要几瓶牛奶？你看，牛奶这个词没变。我们改问有几个单位，前面就用另一种问法。",["How much milk do we need?","How many bottles of milk do we need?"],1.33);
  say("reply","同学伸出三根手指。你已经知道说的是瓶子了，回答可以很短。",["How many bottles of milk do we need?"],.47);
  read("three","Three bottles.");
  say("short","三瓶。听到别人问数量，先弄清单位，再报数字，双方就不容易听岔了。",["Three bottles."],1.2);

  part("日常陈述里的大量和不多");
  say("check","到了野餐的地方，朋友问，带的东西够吗？先看看吃的。",["food"],.49);
  read("food",food);
  say("foodZh","我们有很多吃的。中间这三个词连在一起，表示很多。换成能一个个数的杯子呢？",[food],1.05);
  read("cups",cups,[food,cups]);
  say("both","我们有很多杯子。不可数的食物，可数的杯子，都能跟在这三个词后面。聊天时要说很多，这是一种很常用的说法。",[food,cups],1.34);
  say("less","可要是想说带的水不多呢？听听这句。",["water"],.47);
  read("little","We don’t have much water.");
  say("negative","我们没带多少水。说不多，跟刚才提问一样，也要看后面说的是量还是个数。",["We don’t have much water."],1.15);
  ask("few","换名词说不多","little","这次要说我们没带几个盘子。把句子补完整。",{
    sentence:"We don’t have ___ plates.",pieces:["many","much"],answer:"many",gloss:"plate 盘子",hint:"盘子能一个个数。想想刚才问多少个盘子的问法。"
  });
  read("fewLine","We don’t have many plates.");
  say("fewZh","我们没带几个盘子。问多少，或者说不多，常用这两种表达。日常聊天说有很多，用刚才那组三个词就很自然。",["We don’t have much water.","We don’t have many plates.","We have a lot of cups."],1.3);

  part("区分数量和单位");
  say("prompt","你现在要去买水。先问，我们需要多少水？再问，我们需要多少个瓶子？自己说说看。",["water","bottles"],6.12);
  read("water",drinks);
  read("containers",bottles,[drinks,bottles]);
  say("sum","问多少，先看你想知道什么。问水的量，用 much。问几个瓶子，用 many 加复数。要说有很多，两类名词前面都能放这三个词。",[drinks,bottles,"a lot of water · a lot of bottles"],2.26);
}
