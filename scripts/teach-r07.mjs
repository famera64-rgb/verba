export function teachR07({part,say,read,ask}){

  part("this 和 that 的观察位置");
  say("setup","教室两头各放了一个盒子。米娅站在左边，本在右边。先听米娅怎么跟本说。",["从米娅的位置看"],.7);
  read("near","This box is heavy.");
  say("close","这个盒子很重。她说的是手边的这一个。看看她指到的地方。",["This box is heavy."],1.03);
  read("far","That box is light.",["This box is heavy.","That box is light."]);
  say("point","那个盒子很轻。现在她指的是远处的那一个。像这样指明人或东西的词，叫指示词。",["This box is heavy.","That box is light."],1.24);
  say("shift","盒子没有动。站在另一头的本开口了。",["Ben · 右边"],.86);
  // Keep the referent, change the comment. Repeating "light" would give the box away.
  read("ben","This one is better.",undefined,1.08);
  ask("find","按说话人的位置找盒子","shift","他现在指哪一个？",{
    sentence:"This one is better.",pieces:["左边","右边"],answer:"右边",gloss:"one 代指盒子 · better 更好",
    hint:"先找到正在说话的人。开头的 This 表示离他近，还是离他远？",
    wordHints:{"左边":"左边离米娅近。现在是谁在说 This？从他的位置再看一次。"}
  });
  say("betterZh","这个更好。",["This one is better."],.39);
  say("stable","就是右边这个。米娅说那个，而本就在它旁边，说的是这个。所以先找说话的人，再判断远近。",["That box is light.","This one is better."],1.28);

  part("指示词的单复数变化");
  say("stay","还是本说话。现在他手边又添了一个盒子。数量变了，开头的词也要换。",["This box is light."],.92);
  read("many","These boxes are light.");
  say("manyZh","这些盒子很轻。从这一个到这几个，指示词、名词和后面的动词一起变。",["This box is light.","These boxes are light."],1.33);
  say("other","远处也摆上了两个重盒子。这回，本指向教室另一头。",["远处 · 两个"],.76);
  read("those","Those boxes are heavy.");
  say("otherZh","那些盒子很重。近处的几个说这些，远处的几个说那些。",["These boxes are light.","Those boxes are heavy."],1.35);
  ask("write","把近处的一个换成多个","many","换成你手边的几本书。自己写出表示这些的词。",{
    sentence:"___ books are new.",pieces:["these","this","those"],answer:"these",gloss:"book 书 · new 新的",
    hint:"在你手边，还是近处。从这本变成这几本，要换成复数。",
    wordHints:{this:"远近没错。手边有好几本，试试复数形式。",those:"复数选对了。书就在你手边，要说这些。"}
  });
  read("books","These books are new.");
  say("booksZh","这些书是新的。写在句子开头，别忘了把首字母大写。",["These books are new."],1.12);

  part("指示词单独使用");
  say("carry","你来帮忙。大家都看得见那两堆盒子，本把手搭在身边的两个上面。",["Ben"],.65);
  read("long","I can carry these boxes.");
  say("omit","这些盒子我能搬。既然都看得见，盒子这个词还可以不说。听。",["I can carry these boxes."],.68);
  read("short","I can carry these.");
  say("shortZh","这些我能搬。这里，表示这些的词单独使用，自己就能指出要搬的东西。",["I can carry these boxes.","I can carry these."],1.27);
  ask("which","从一句话里找出所指","short","还是本在说话。读这句话，他请你搬哪一堆？",{
    sentence:"Can you carry those?",pieces:["近处的两个","远处的两个"],answer:"远处的两个",gloss:"carry 搬运",
    hint:"从本的位置看。最后一个词表示的是这些，还是那些？",
    wordHints:{"近处的两个":"本自己要搬的是 these。请你帮忙时，他把最后一个词换成了什么？"}
  });
  read("help","Can you carry those?");
  say("helpZh","你能搬那些吗？他请你搬的，是离他远的那两个盒子。",["Can you carry those?"],1.13);

  part("用远近和数量确定所指");
  say("prompt","轮到你整理桌面。手边一支笔，远处几支笔。说说这支笔，那几支笔。",["一支 · 近","几支 · 远"],4.09);
  read("pen","This pen.",["this pen"]);
  read("pens","Those pens.",["this pen","those pens"]);
  say("sum","现场指东西，先站到说话人的位置看远近，再看指一个还是多个。指示词可以放在名词前。双方都知道指什么时，也可以单独用。",["this · these","that · those"],2.22);
}
