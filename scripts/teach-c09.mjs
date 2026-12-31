export function teachC09({part,say,read,ask}){

  part("one 的替代作用");
  say("picnic","准备去野餐。这里有两个绿包，一个在门边，一个在椅子上。朋友发来两句话。",["两个包"],.8);
  read("door","Take the green bag by the door.");
  say("doorZh","拿门边那个绿包。那椅子上的呢？",["Take the green bag by the door."],.8);
  read("chair","The one on the chair is Sam’s.");
  say("chairZh","椅子上那个是萨姆的。这里说的那个，到底是什么？我们把第一句里的名词借过来。",["the green bag by the door","the one on the chair"],1.17);
  say("back","放回去读，就是椅子上的包。前面提过包，后面可以用这个短词替代它。说明位置的部分还得留下。",["the bag on the chair","the one on the chair"],1.38);
  ask("fill","还原被替代的名词","back","换到帽子店。你看中了窗边那顶。还原第二句里的那个。",{
    sentence:"I like these hats.\nI want the one by the window.",pieces:["hat","hats","window"],answer:"hat",gloss:"hat 帽子 · window 窗户",
    hint:"挑的是帽子还是窗户？从一排里挑中几顶？",wordHints:{hats:"物品找对了。后一句只挑中其中的一顶。"}
  });
  read("hat","I want the one by the window.");
  say("hatZh","我想要窗边那顶。前面是一排帽子，挑中一顶，就按一顶来还原。",["the one by the window","the hat by the window"],1.15);

  part("替代词的复数和新限定");
  say("row","现在来挑杯子。桌上有一排蓝杯子，还有一排绿杯子。",["blue cups","green cups"],.67);
  read("green","I like the green ones.");
  say("greenZh","我喜欢绿色的那些。先留下绿色，再想想，那些指的是什么？是杯子，而且有好几个。",["the green ones","the green cups"],1.4);
  say("change","这种用法替代的是可数名词。一个用上面这个，多个就在词尾加上复数标记。颜色可以换，数量也可以换。",["the blue one","the green ones"],1.24);
  ask("plural","自己写出替代形式","change","桌上有好几把椅子，你想要其中白色的那几把。用替代词把句子写短。",{
    sentence:"I want the white ___.",pieces:["ones","one","it","chairs"],answer:"ones",hint:"你选的不止一把。想想替代词的复数形式。",wordHints:{one:"现在这个形式只代表一把。",chairs:"整句话意思对。这次请把椅子这个名词换成替代词。"}
  });
  read("white","I want the white ones.");
  say("whiteZh","我想要白色的那几把。原来的名词不用再说，白色和复数的意思都保住了。",["the white chairs","the white ones"],1.25);

  part("替代名称与指回原物");
  say("lost","你刚买了一支笔，转身就找不到了。",["一支刚买的笔"],.58);
  read("pen","I bought a pen.");
  read("it","I lost it.",["I bought a pen.","I lost it."]);
  say("lostZh","我买了一支笔，结果把它弄丢了。丢的就是刚买的那支。这里直接指回原来那件东西。",["I bought a pen.","I lost it."],1.38);
  read("borrow","Can I borrow one?");
  say("oneZh","能借我一支吗？你想借支笔来用，哪支都行。这里借来的是笔这个名称，不要求是丢掉的那支。",["I lost it.","Can I borrow one?"],1.33);
  ask("same","指回刚提过的东西","lostZh","你找到自己那支笔了。告诉朋友，找到了刚才丢的那一支。",{
    sentence:"I found ___!",pieces:["one","it"],answer:"it",gloss:"found 找到了",hint:"要强调找到了原来丢的那一支，还是随便找到了一支？",wordHints:{one:"这只说找到了一支。听的人能确定是你丢的那支吗？"}
  });
  read("found","I found it!");
  say("foundZh","我找到它了。要让对方知道就是刚才那支，直接指回去。",["I found it!"],1.02);

  part("还原名称再看数量");
  say("sum","名称重复时，先把它放回去。替代单数可数名词，用第一种。替代复数名词，用第二种。颜色、位置这些能帮你认出物品的信息，按需要留下。要直接指回刚才那个东西，就用最后这个词。",["the green one","the green ones","I found it!"],2.2);
}
