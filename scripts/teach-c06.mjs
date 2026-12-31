export function teachC06({part,say,read,ask}){
  const name="This is Mia’s bag.",one="the girl’s bag",group="the girls’ bag";
  part("单数名词的所有格");
  say("lost","野餐结束，长椅上还放着一个包。朋友问，这是谁的？你认出了包上的名字。",["是谁的包？"],.53);
  read("mia",name);
  say("belong","这是米娅的包。先说米娅的名字，在名字后面加一个撇号，再加字母 s。最后说她的东西。",[name],1.27);
  say("possessive","这种写法叫名词所有格。把它放在另一个名词前面，能告诉我们东西属于谁。",["Mia’s bag"],1.08);
  say("one","如果只知道包属于一个女孩，也能用同样的办法。",[one],.5);
  read("girl","The girl’s bag.",[one]);
  say("girlZh","这个女孩的包。先找到表示一个女孩的词。写完这个词，再加撇号和字母。",[one],1.08);
  ask("boy","写出一个人的所属关系","girl","你想说这个男孩的帽子。选出合适的写法。",{
    sentence:"This is the ___ hat.",pieces:["boys’","boy’s","boys"],answer:"boy’s",gloss:"boy 男孩 · hat 帽子",
    hint:"只有一个男孩。先写下单数名词，想想在哪儿加撇号。",wordHints:{"boys’":"你先写了几个男孩。这里只说一个。",boys:"这样写是男孩的复数，没写出所属关系。"}
  });
  read("hat","This is the boy’s hat.");
  say("hatZh","这是这个男孩的帽子。撇号紧跟在男孩的单数形式后面。",["This is the boy’s hat."],1.15);

  part("复数名词的撇号");
  say("change","再看刚才那个包。包还是这一个。假如它是几个女孩共用的，表示女孩的词要先怎么变？",[one],1.64);
  say("plural","先写出女孩的复数。这个复数末尾，已经有 s 了。要表示她们的，就在末尾加一个撇号。",["girl → girls",group],1.18);
  read("girls","The girls’ bag.",[group]);
  say("same","这几个女孩共用的包。这两种写法，通常读起来一模一样。光听声音分不出来，要看上下文。写的时候，先认清主人有几个。",[one,group],1.42);
  say("bags","反过来。主人只有一个女孩，可她带了两个包。变成复数的，又是哪个词？",[one],1.34);
  read("two","The girl’s bags.",["the girl’s bags"]);
  say("owned","这个女孩的几个包。现在变成复数的是后面的包。女孩还是一个，撇号也留在原位。",[one,"the girl’s bags"],1.22);
  ask("boys","区分几个主人和几件东西","same","几个男孩共用一顶帐篷。哪一种写法说清楚了？",{
    sentence:"一顶帐篷，几个男孩共用",pieces:["the boy’s tent","the boys’ tent"],answer:"the boys’ tent",gloss:"tent 帐篷",
    hint:"两项都是一顶帐篷。先写出男孩的复数，再想撇号放在哪儿。",wordHints:{"the boy’s tent":"这个撇号前面还是一个男孩。要表示几个男孩，先写复数。"}
  });
  read("tent","The boys’ tent.",["the boys’ tent"]);
  say("tentZh","这几个男孩的帐篷。表示男孩的词用复数，撇号放在复数词尾的后面。帐篷只有一顶。",["the boys’ tent"],1.26);

  part("不以 s 结尾的复数");
  say("children","那孩子们的玩具怎么说？先想一下，孩子这个词，复数怎么写？",["child"],2.23);
  say("irregular","孩子们，已经是复数了。可你看，最后一个字母，和刚才女孩那个复数的结尾不一样。",["child → children","girl → girls"],1.18);
  say("add","这种复数，末尾没有字母 s。要说孩子们的，跟单数一样，加撇号和 s。",["children","children’s toys"],1.22);
  read("toys","These are the children’s toys.");
  say("toysZh","这些是孩子们的玩具。先把名词本身写完整，再看结尾，就知道撇号后面要不要加字母了。",["These are the children’s toys."],1.32);
  say("men","再看一个不规则复数。一个男士，和几位男士，听听中间的元音。",["man","men"],.58);
  read("menRead","Man. Men.",["man","men"],1.12);
  say("coats","现在要把外套还给这几位男士。",["man · 一位男士","men · 多位男士"],.82);
  ask("owners","不规则复数的所有格","men","这些是几位男士的外套。空格里怎么写？",{
    sentence:"These are the ___ coats.",pieces:["man’s","men’","men’s"],answer:"men’s",gloss:"men 男士们 · coat 外套",
    hint:"先写出几位男士，再看这个复数末尾有没有 s。",wordHints:{"man’s":"这是一个人的。这里有几位男士。","men’":"复数已经写对了。看看最后一个字母，和 children 的结尾一样吗？"}
  });
  read("coatsLine","These are the men’s coats.");
  say("coatsZh","这些是男士们的外套。男士们这个词，已经是复数，结尾却没有字母 s。所以，要加上撇号和 s。",["These are the men’s coats."],1.17);

  part("用 of 说部分和整体");
  say("pocket","收拾的时候，你发现一把钥匙。它卡在包的最底下。我们来看英语怎么说这个位置。",["包的底部"],.56);
  read("bottom","The key is at the bottom of the bag.");
  say("part","钥匙在包底。中文先说包，再说底。英语这个说法，先指出底部，再用中间的小词，接上整个包。",["the bottom of the bag"],1.24);
  say("relation","我们说的关系，也不一定是谁拥有一件东西。比如，学校的名字。",["the name of the school"],.56);
  read("school","What’s the name of the school?");
  say("link","学校叫什么名字？这里说的是名称和学校的关系。换种说法，学校也可以用所有格。",["the name of the school","the school’s name"],1.25);
  read("also","What’s the school’s name?");
  say("boundary","还是在问校名。所以别把人和东西硬分开。看到这两种结构，先弄清楚，哪两样东西有什么关系。",["the name of the school","the school’s name"],1.38);

  part("从所属关系读回原句");
  say("prompt","最后请你在心里拼一拼。一个女孩的包，几个女孩共用的包。两个说法听起来一样，撇号分别放在哪儿？",["一个女孩 · 一个包","几个女孩 · 一个包"],4.68);
  say("compare","一个女孩，先写单数，再加撇号和字母。几个女孩，先写复数，再把撇号放在最后。",[one,group],1.58);
  say("sum","先写清楚是谁的，再看这个词的结尾。复数已经有了词尾的 s，只加撇号。孩子们这样的复数，撇号后还要加 s。说一个整体的哪一部分，也可以把部分放到前面。",[group,"the children’s toys","the bottom of the bag"],2.36);
}
