export function teachC10({part,say,read,ask}){

  part("反身代词与动作的方向");
  say("mirror","演出快开始了。化妆间里，米娅先看了一眼安娜，接着转向镜子。",["Mia · Anna"],.8);
  read("anna","Mia looked at Anna.");
  say("herZh","米娅看了看安娜。要是刚刚说过安娜，后面可以用我们熟悉的宾格。",["Mia looked at Anna."],.68);
  read("her","Mia looked at her.");
  say("self","米娅看着她。现在米娅转向镜子。她看的是谁？看的人和被看的人，成了同一个人。",["Mia looked at her."],1.15);
  read("herself","Mia looked at herself.");
  say("selfZh","米娅看着自己。这里动作回到主语身上，后面要换成表示她自己的反身代词。",["Mia looked at her.","Mia looked at herself."],1.47);
  ask("who","跟着动作找到人","her","换安娜看镜子。这回她看着镜子里的米娅。要把米娅换成代词，选哪一个？",{
    sentence:"Anna looked at ___.",pieces:["herself","her","she"],answer:"her",hint:"从安娜出发，目光落到了谁身上？",
    wordHints:{herself:"镜子里也可能有别人。安娜看的是自己，还是米娅？",she:"想一想，放在介词后面，代词用主格还是宾格？"}
  });
  read("answer","Anna looked at her.");
  say("answerZh","安娜看着她。目光从安娜落到米娅身上，是两个人。就算有镜子，也不用反身代词。",["Anna looked at her."],1.03);
  say("turn","现在，安娜把目光移回自己身上。这时才换成反身代词。",["Anna looked at her.","Anna looked at herself."],.73);
  read("again","Anna looked at herself.");
  say("againZh","安娜看着自己。决定用哪个词的，是看的人和被看的人是不是同一个人。",["Anna looked at herself."],1.15);

  part("反身代词的人称和单复数");
  say("form","说谁自己，先认清是哪个人。请看单数这一列。开头的形式有变化，后半截却都一样。",["myself","yourself","himself","herself","itself"],1.59);
  read("me","I saw myself in the mirror.");
  say("meZh","我在镜子里看到了自己。说我自己，用第一行的形式。再换成我们。",["I saw myself in the mirror."],1.05);
  read("we","We saw ourselves in the mirror.");
  say("weZh","我们在镜子里看到了自己。一个人变成几个人，词尾也要换。看清楚，原来最后的一个字母，换成了三个。",["myself","ourselves"],1.5);
  say("plural","右边是复数。我们自己，你们自己，他们自己。特别留意表示你的那一行，英语里你和你们写法一样，后面却要分开。",["yourself","yourselves"],2.68);
  ask("you","分清你和你们","plural","教练对全队说，好好照顾你们自己。把你自己的形式改成复数。",{
    sentence:"Take care of ___.",pieces:["yourselves","yourself","yourselfs"],answer:"yourselves",hint:"教练在对几个人说？注意复数结尾有几个字母换了。",wordHints:{yourself:"这适合对一个人说。现在面对的是全队。",yourselfs:"已经想到要用复数了。单数末尾的字母也得换。"}
  });
  read("team","Take care of yourselves.");
  say("teamZh","照顾好你们自己。听的人不止一个，写的时候用复数。",["Take care of yourselves."],1.16);

  part("反身代词在句中的作用");
  say("poster","演出结束了。朋友问，门口那么漂亮的海报，是请谁做的？",["谁做的海报？"],.67);
  read("made","Mia made the poster herself.");
  say("madeZh","是米娅亲手做的。她做出来的是海报。最后这个词只是在强调，动手的人就是她本人。",["Mia made the poster herself."],1.17);
  read("plain","Mia made the poster.");
  say("less","米娅做了海报。拿掉最后一个词，谁做了什么还是完整的，只少了亲自这层强调。",["Mia made the poster herself.","Mia made the poster."],1.26);
  ask("job","判断句末代词的作用","madeZh","这里最后一个词起什么作用？",{
    sentence:"Ben made the cake himself.",pieces:["强调本亲自做的","表示蛋糕是给本的"],answer:"强调本亲自做的",gloss:"cake 蛋糕",hint:"先找本做出来的东西。拿掉最后一个词，还知道他做了什么吗？",
    wordHints:{"表示蛋糕是给本的":"这里没有交代谁会吃到蛋糕。再想想，最后一个词给做蛋糕的人加了哪层意思？"}
  });
  read("cake","Ben made the cake himself.");
  say("cakeZh","蛋糕是本亲手做的。想判断作用，先找动作的对象，再看这个词在补充什么。",["Ben made the cake himself."],1.1);

  part("动作对象与强调语");
  say("sum","同一个形式，先看它在做什么。表示动作回到自己身上，要和主语的人称、单复数配合。强调本人时，拿掉它，原来的事情仍然说得清楚，只少了那层强调。",["She saw herself.","She made it herself."],2.3);
}
