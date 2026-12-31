export function teachB10({part,say,read,ask}){
  const one="There is a book on the desk.",known="The book is on the desk.",two="There are two books on the desk.";
  const books=[one,known],numbers=[one,two];
  const rain=["There is an umbrella by the door.","The umbrella is by the door."];
  const box="There is a box of pencils on the desk.",bags="There are two bags on the chair.";
  const man="There is a young man by the gate.",dogs="There are two small dogs in the garden.";

  part("用 there be 引出人或物");
  say("phone","你正在帮朋友布置教室。电话里，他问你，桌上有什么？看看桌面，听听可以怎么说。",["桌上有什么？"],.68);
  read("book",one);
  say("bookZh","桌上有一本书。先在心里念一念，一本书怎么说？",[one],2.23);
  say("item","对照一下，是中间这两个词。",[one],1.05);
  say("start","回到开头。前两个词先告诉我们，有这么一样东西。",[one],1.1);
  say("what","有什么？一本书。",[one],.95);
  say("where","在哪儿？在桌子上。",[one],1.13);
  say("name","像这样介绍某个地方有什么人、有什么东西，就可以用存在句。开头的第一个词，在这里不用单独翻成那里。",[one],1.35);
  read("again",one,[one],1.32);

  part("介绍新事物与说明位置");
  say("another","还是这张桌子。另一位同学打来电话。他找了半天，问你，那本书在哪儿？",[one],1.04);
  read("known",known,books);
  say("knownZh","那本书在桌上。同一幅画面，为什么说法变了？",books,1.56);
  say("new","第一回，朋友想知道桌上有什么。你要介绍一样他还不知道的东西，一本书。",books,1.13);
  say("place","第二回，你们都知道说的是哪本书了。先提那本书，再告诉他位置，在桌上。",books,1.4);
  say("rain","出门前，你们说好了要带那把伞。朋友现在问，伞在哪儿？听两种回答。",["那把伞在哪儿？"],.58);
  read("umbrella",rain[0]);
  read("which",rain[1],rain);
  ask("reply","选更直接的回答","rain","朋友问那把伞在哪儿。哪一句回答得更直接？",{
    sentence:rain.join("\n"),pieces:rain,answer:rain[1],gloss:"umbrella 雨伞 · by 在……旁边",
    hint:"你们都知道说的是哪把伞了。该先提什么？",
    wordHints:{[rain[0]]:"这句介绍门边有一把伞。对方在找那把说好了要带的伞，怎样直接告诉他位置？"}});
  say("right","第二句，那把伞在门边。直接告诉朋友，他要找的伞在哪儿。",rain,1.01);
  say("other","第一句，门边有一把伞。要介绍门边有什么，就可以这么说。",rain,1.43);

  part("存在句中 is 与 are 的选择");
  say("back","回到教室。刚才桌上有一本书。",["桌上的书"],.55);
  read("one",one);
  say("add","再放上一本。听听除了书的数量，还有哪里变了。",[one],.9);
  read("two",two,numbers);
  say("twoZh","桌上有两本书。对照着看，一本书，两本书。",numbers,1.04);
  say("singular","看上面。介绍一本书，开头这里用的是单数形式。",numbers,.89);
  read("thereIs","There is.",numbers,.82);
  say("plural","下面介绍两本书，换成复数形式。",numbers,.78);
  read("thereAre","There are.",numbers,.87);
  say("key","两句说的都是同一张桌子。要看的是新介绍的人或东西，有一个，还是有好几个。",numbers,1.31);
  say("pens","那一盒铅笔呢？",["一盒铅笔"],.61);
  read("box",box);
  say("boxZh","桌上有一盒铅笔。铅笔明明有好几支，为什么开头用的是单数？",[box],1.7);
  say("group","先把一盒铅笔，作为一整组来读。",[box],.89);
  say("head","找找中心词。是盒子。后面的铅笔只是说里面装了什么。",[box],1.02);
  say("single","我们按盒来数，只有一盒，所以这里用单数。",[box],1.38);
  ask("be","按数量选词","group","椅子上有两个包。请给空格选一个合适的词。",{
    sentence:"There ___ two bags on the chair.",pieces:["is","are"],answer:"are",gloss:"bag 包 · chair 椅子",
    hint:"一把椅子，两个包。你要介绍的是哪一个？",
    wordHints:{is:"椅子告诉我们地点。想一想，要介绍的东西有几个？"}});
  read("bags",bags);
  say("bagsZh","椅子上有两个包。要介绍的是两个包，所以用复数。椅子只告诉我们地点。",[bags],1.46);

  part("新介绍的人或物的完整范围");
  say("gate","也可以用存在句介绍人。到大门口看看。",["大门边有谁？"],.66);
  read("man",man);
  say("manZh","大门边有一位年轻人。说的是谁呢？",[man],1.09);
  say("whole","一位，年轻的，男士。这三个词合在一起，才是完整的一组。",[man],1.2);
  say("end","再往后，大门边，说的是他在哪儿。找人的时候，就不用把地点圈进来了。",[man],1.2);
  say("garden","换你来。听听花园里有什么。",["花园里有什么？"],.63);
  read("dogs",dogs);
  ask("pick","圈全新介绍的动物","dogs","请圈出新介绍的动物，把数量和描述它们的词也带上。",{
    kind:"span",sentence:dogs,selection:{},answer:"@2-4",rangeFeedback:"bounds",gloss:"small 小的 · garden 花园",
    hint:"圈到动物的名字为止。再看看前面说了几只、什么样。",
    wordHints:{"@0":"开头帮你引出新东西。动物在哪组词里？","@4":"动物找对了。有几只？什么样的？","@3-4":"还少了一个表示数量的词。","@2-7":"花园说明在哪儿。把地点留在外面。","@0-4":"把引出动物的两个词留在外面，从数量开始。"}});
  say("dogsZh","花园里有两只小狗。数量、大小和动物的名字，合起来就是我们要找的这一组。",[dogs],1.52);

  part("根据问题选择说法");
  say("recall","最后，再接一次电话。这次你先试着用英语回答，再听一遍。",["试着说给朋友听"],.84);
  say("new","朋友问，桌上有什么？告诉他，桌上有一本书。",["桌上有什么？"],3.75);
  read("one",one,[one],1.25);
  say("find","另一位同学在找那本书，问你，书在哪儿？",["那本书在哪儿？"],3.65);
  read("known",known,books,1.25);
  say("more","如果要介绍桌上有两本书呢？",["桌上有两本书，怎么说？"],3.85);
  read("two",two,numbers,1.2);
  say("rule","先听清对方问什么。介绍有什么，可以用存在句，留心数量。要说明已知的东西在哪儿，就先提那样东西，再说位置。",books,2.1);

  return {
    [one]:{filter:"atempo=0.91"},
    [known]:{filter:"atempo=0.88"},
    [rain[0]]:{spoken:"There IS an umbrella by the door."},
    [rain[1]]:{filter:"atempo=0.91"},
    "There is.":{spoken:"There IS."},
    [box]:{spoken:"There IS a box of pencils on the desk."},
    [man]:{spoken:"There IS a young man by the gate"},
    [bags]:{filter:"atempo=0.92"},
    "There are three pictures on the wall.":{spoken:"There ARE three pictures on the wall."},
    "There is a bag of apples on the table.":{spoken:"There IS a bag of apples on the table",filter:"atempo=0.92"},
    // Keep the uncontracted second sentence of the paired recording.
    "There is a ticket in my bag.":{spoken:"The ticket is in my bag. There is a ticket in my bag.",
      filter:"atrim=start=1.965,asetpts=PTS-STARTPTS,atempo=0.92"}
  };
}
