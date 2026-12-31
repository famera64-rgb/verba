export function teachR06({part,say,read,ask}){

  const bag="It’s her bag.",hers="It’s hers.";
  part("物主限定词和名词");
  say("story","排练结束，门口还放着一个包。你认出了米娅的名字，怎么告诉朋友这是谁的？",["这是谁的包？"],1.12);
  read("name","It’s Mia’s bag.");
  say("known","这是米娅的包。你们刚刚聊到米娅，不想再重复她的名字。听听能换成什么。",["It’s Mia’s bag."],.58);
  read("bag",bag,["It’s Mia’s bag.",bag]);
  say("det","这是她的包。表示她的这个词，放在名词前，说明是谁的。我们把它叫作物主限定词。",[bag],1.39);
  say("you","如果包是你的，朋友把它递给你，会怎么说？",["It’s ___ bag."],.83);
  ask("your","保留物品名称","bag","他说，这是你的包。哪个词能放在包的前面？",{
    sentence:"It’s ___ bag.",pieces:["you","your","yours"],answer:"your",
    hint:"物品的名字还在。找一个能放在名词前面、表示所属的词。",wordHints:{you:"这个词可以指你。现在要表示你的。",yours:"先留意后面的名词。这个形式已经能独立表示你的东西。"}
  });
  read("yourBag","It’s your bag.");
  say("withNoun","这是你的包。后面还说出了包，所以选能跟名词搭配的形式。",["It’s your bag."],1.1);

  part("用物主代词代替一整组");
  say("return","回到米娅的包。两个人都知道在说包。能把话说短一点吗？",[bag],1.15);
  read("again",bag);
  say("whole","注意，变短的是她的包这一整组。我们用一个词，把这一组接过来。",[bag],.92);
  read("hers",hers,[bag,hers]);
  say("pronoun","这是她的。刚刚这个词就能代表她的包。这样的词叫物主代词。后面不用再说一遍包。",[bag,hers],1.34);
  say("object","再听一句。这里读出来的她，能表示她的东西吗？",["I called her."],.56);
  read("call","I called her.");
  say("person","我给她打了电话。这里说的是她这个人。放在包的前面，才是表示所属的用法。",["I called her.",bag,hers],1.38);
  read("label","It’s her coat.");
  ask("alone","圈出能一起换掉的词","whole","这是米娅的外套。要用刚才那个物主代词把话说短，圈出要一起换掉的部分。",{
    sentence:"It’s her coat.",kind:"span",selection:{},answer:"@1-2",rangeFeedback:"bounds",gloss:"coat 外套",
    hint:"既要说出是谁的，也要把那件东西一起带上。",
    wordHints:{"@1":"找到了是谁的。她的什么？","@2":"找到了外套。还要把谁的外套说清楚。","@0-2":"开头的 It’s 还要保留。只圈出表示她的东西的那一组。"}
  });
  say("replaceCoat","她的外套，这两个词一起换。听听缩短以后怎么说。",["It’s her coat.","It’s hers."],.84);
  read("coat",hers);
  say("coatZh","这是她的。同一个词，刚才代表她的包，现在代表她的外套。",["her coat","It’s hers."],1.18);

  part("物主形式与说话人");
  say("desk","现在轮到你在服务台找东西。工作人员指着一把伞，问你。",["服务台"],.58);
  read("question","Is this your umbrella?");
  say("askZh","这是你的伞吗？如果伞就是你的，回答时，你要从自己的角度说，这是我的。",["Is this your umbrella?"],1.22);
  read("mine","Yes, it’s mine.",["Is this your umbrella?","Yes, it’s mine."]);
  say("reply","你可以说我的伞。也可以只说我的。这两个词要一起记，第二个可不是在第一个后面加个字母就行了。",["my umbrella","mine"],1.36);
  say("table","顺着每一行读。左边后面还要接东西的名字。右边已经能单独使用。表示他的，左右两边写法一样。",["后面接名词","独立使用"],3.4);
  ask("ours","自己写出物主代词","table","现在是我们队的伞。把我们的写成能单独使用的形式。",{
    sentence:"This umbrella is ___.",pieces:["ours","our","us"],answer:"ours",hint:"先想想我们的伞，再想怎么用一个词表示这一整组。",wordHints:{our:"这个形式后面还要接名词。我们现在已经说过伞了。",us:"这个词表示我们，句子要说的是我们的。"}
  });
  read("oursLine","This umbrella is ours.");
  say("last","这把伞是我们的。开头已经说出了伞，后面的词可以独立表示我们的伞。",["This umbrella is ours."],1.02);

  part("用名词判断物主形式");
  say("prompt","看看这两句。都要说是他的。请你想一想，两处空格的写法会不同吗？",["It’s ___ bike.","The bike is ___."],3.69);
  read("his","It’s his bike.",["It’s his bike.","The bike is ___."]);
  read("hisEnd","The bike is his.",["It’s his bike.","The bike is his."]);
  say("sum","这两句写法相同，用法不同。先想清楚是谁的。后面接名词，用物主限定词。要把整组一起说出来，就用能独立站住的物主代词。",["It’s his bike.","The bike is his."],2.17);
}
