export function teachR01({part,say,read,ask}){
  const boxes="We need two boxes.",berries="The berries are fresh.",kids="Three children are here.";
  part("常见复数词尾");
  say("start","今天你负责装水果。先拿一个袋子，再多拿一个。听听袋子这个词有什么变化。",["bag"],.5);
  read("bag","One bag.");
  read("bags","Two bags.",["one bag","two bags"]);
  say("normal","一个袋子，两个袋子。多数可数名词变复数，直接在后面加 s。",["bag","bags"],1.05);
  say("box","可袋子容易压坏水果。换成盒子呢？先别急着加，听听词尾。",["box"],.57);
  read("boxes",boxes);
  say("extra","我们需要两个盒子。你听，盒子这个词到了复数，末尾多了一拍。写的时候，加的是 e 和 s。",["box","boxes"],1.1);
  say("like","再看一眼这几种结尾。碰到它们，通常和盒子一样，加上右边这两个字母。",["s · x · sh · ch","box → boxes","glass → glasses"],1.42);
  say("match","还记得上次的两个玻璃杯吗？杯子这个词末尾已经有两个一样的字母了。原来的都留着，接着往后加。",["glass","glasses"],1.23);
  ask("dish","给盘子加词尾","like","装水果的盘子也要两个。怎么写？",{
    sentence:"We need two ___.",gloss:"dish 盘子",pieces:["dishs","dishes","dish"],answer:"dishes",
    hint:"看 dish 最后的两个字母，和刚才表里的哪一组一样？",wordHints:{dishs:"你已经想到要变复数了。这个结尾还要先添一个 e。",dish:"两个盘子需要用复数。看看 sh 后面通常怎么加。"}
  });
  read("dishes","We need two dishes.");
  say("dishZh","我们需要两个盘子。这里也是多读一拍。",["dish","dishes"],1.15);

  part("以 y 结尾的两种变化");
  say("fruit","再看看盒子里的莓果。先留意这个词最后的字母，再往前看一位。",["berry"],1.05);
  say("consonant","这里，尾巴上的 y 前面是辅音字母。变复数的时候，先把 y 换成 i，再加 e 和 s。",["berry","berries"],1.35);
  read("berries",berries);
  say("fruitZh","这些莓果很新鲜。要是只记得换掉最后一个字母，遇到这个表示玩具的词，就容易写错。",["berry","toy"],.78);
  say("vowel","你看，玩具这个词，y 前面是元音字母。这次就保留 y，直接加 s。",["berry → berries","toy → toys"],1.48);
  ask("baby","试写一个新的复数","consonant","换成婴儿这个词。说两个婴儿都睡着了，自己写出复数。",{
    sentence:"Two ___ are asleep.",gloss:"baby 婴儿",pieces:["babies","babys","babyes"],answer:"babies",
    hint:"看 baby 的 y 前面是哪一个字母，试着照 berry 的方法写。",wordHints:{babys:"b 是辅音字母，要先把 y 换掉。",babyes:"想到了 es。前面的 y 也要换成 i。"}
  });
  read("babyLine","Two babies are asleep.");
  say("answer","两个婴儿都睡着了。最后一个字母前面是辅音字母，这里和莓果的变法一样。",["baby","babies"],1.2);

  part("不规则复数和单复数同形");
  say("arrivals","来帮忙的孩子到了。把一个孩子和三个孩子放在一起听。",["child"],.7);
  read("one","One child.");
  read("three",kids,["one child",kids]);
  say("irregular","三个孩子到了。孩子这个词没有按前面的规则变。碰到这种不规则复数，可以在词典里查复数形式，跟单数放在一起记。",["child","children"],1.22);
  say("sheep","再听听农场里的羊。注意，我有没有给它加词尾。",["sheep"],.62);
  read("flock","One sheep.",["one sheep"],.7);
  read("flockMore","Three sheep.",["one sheep","three sheep"]);
  say("same","一只羊，三只羊。这个词单数和复数写法一样，读音也一样。那没说几只的时候呢？",["one sheep","three sheep"],1.05);
  ask("are","从句子里判断数量","flock","看看这句里的动词。说的是一只羊，还是不止一只？",{
    sentence:"The sheep are eating.",pieces:["一只","不止一只","无法判断"],answer:"不止一只",gloss:"eat 吃东西",
    hint:"回想一下，一只羊可以用 it 来说，好几只可以用 they 来说。哪个跟 are 搭配？"
  });
  read("areLine","The sheep are eating.");
  say("why","这些羊正在吃东西。名词看不出来，我们还可以从后面帮忙的动词判断。",["The sheep are eating."],1.05);

  part("从单数写到复数");
  say("recallStart","合上刚才的小表。试试看，你还记得这个词的另一种写法吗？",["child"],.86);
  ask("recall","凭记忆写不规则复数","recallStart","说两个孩子在玩，自己写出孩子的复数。",{
    sentence:"Two ___ are playing.",pieces:["children","childs","childrens"],answer:"children",gloss:"child 孩子",
    hint:"回想那三个来帮忙的孩子。这个词的复数不靠加 s。",wordHints:{childs:"这是不规则复数，试着想起另一种写法。",childrens:"前面的 children 已经是复数了，最后不用再加 s。"}
  });
  read("play","Two children are playing.");
  say("recallZh","两个孩子在玩。这个词已经是复数了，不用再添字母。",["child","children"],1.12);
  say("prompt","最后看看这三个词。说两个盒子，两件玩具，两只羊。先在心里把它们拼出来。",["box","toy","sheep"],5.2);
  read("list","Two boxes. Two toys. Two sheep.",["two boxes","two toys","two sheep"],1.28);
  say("sum","写复数，先看结尾。遇到结尾的 y，还要往前看一位。不按规则变的词，单复数一起记。拼写没变的时候，记得回到句子里找线索。",["box → boxes","toy → toys","one sheep → two sheep"],2.3);
}
