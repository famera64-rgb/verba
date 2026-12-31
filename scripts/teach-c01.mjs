export function teachC01({part,say,read,ask}){
  const one="I packed one apple.",two="I packed two apples.",water="I need some water.";
  part("可数名词与单复数");
  say("lunch","明天全班去野餐。收拾午餐的时候，你往包里放了一个苹果。听听你会怎么说。",["准备午餐"],.52);
  read("one",one);
  say("more","我装了一个苹果。又临时加了一个。听听，除了数字，后面还有哪里变了？",[one],.65);
  read("two",two,[one,two]);
  say("count","我装了两个苹果。苹果可以一个一个地数。一个用单数，两个就用复数。你看，第二行的词尾多了一个字母。",[one,two],1.1);
  say("name","在英语里，像这样可以直接和数字搭配，表示一个、两个的名词，叫可数名词。",[one,two],1.15);
  ask("pear","把一个换成两个","count","换成梨。你带了两个，怎么写？",{
    sentence:"I packed two ___.",pieces:["pear","pears"],answer:"pears",gloss:"pear 梨",
    hint:"梨也可以一只一只数。两个梨，名词该用单数还是复数？"
  });
  read("pears","I packed two pears.");
  say("plural","我装了两个梨。数字说了有几个，名词也要跟着变。",["I packed two pears."],1.2);

  part("不可数名词的用法");
  say("pour","再给水杯加点水。先倒一点，又添了一点。看，水多了。能说杯子里有两个水吗？",["往杯里加水"],1.8);
  read("drink",water);
  say("amount","我需要一些水。这里说的是水这种东西，英语里通常把它当作一个整体。再多添一点，这个词也不用变成复数。",[water],1.1);
  say("mass","这样的用法叫不可数。真要说两份，可以数装水的瓶子。要数的东西换了，水这个词还是原样。",["water","two bottles of water"],1.34);
  read("bottles","I packed two bottles of water.");
  say("zh","我装了两瓶水。再想想米饭。我们盛饭的时候，英语里通常也把米饭当作一个整体。",["rice"],.93);
  ask("rice","选一份用餐请求","zh","只想再要点米饭，不说几碗。你会选哪一个？",{
    sentence:"Can I have some ___?",pieces:["rices","rice"],answer:"rice",
    gloss:"rice 米饭",hint:"这里没有在数品种或份数。想想刚才往杯里添水的时候，哪个词没有变化。"
  });
  read("riceLine","Can I have some rice?");
  say("grains","我能要些米饭吗？你当然能数米粒。只是说到米饭，英语里通常不用这个词直接数。",["Can I have some rice?"],1.35);

  part("同一个词的不同含义");
  say("recycle","午餐准备好了。把空瓶子拿去回收。看看回收箱上的字。",["回收箱"],.52);
  read("material","We recycle glass.");
  say("made","我们回收玻璃。这里说的是材料。再听一句，这回你要找个东西喝水。",["We recycle glass."],.82);
  read("cup","I need a glass.",["We recycle glass.","I need a glass."]);
  say("object","我需要一个玻璃杯。同一个词，刚才是做瓶子的玻璃，现在是手里能拿的杯子。这时候，就能数了。",["We recycle glass.","I need a glass."],1.46);
  ask("table","根据说话场景换词义","cup","要给两位客人一人摆一个玻璃杯。补好这句话。",{
    sentence:"We need two ___.",pieces:["glasses","glass"],answer:"glasses",gloss:"glass 玻璃或玻璃杯",
    hint:"客人要用的是一件一件的东西，还是做杯子的材料？选表示多个杯子的形式。"
  });
  read("tableLine","We need two glasses.");
  say("confirm","我们需要两个玻璃杯。这个复数多了两个字母。下一课我们再仔细看它是怎么变的。",["glass","two glasses"],1.1);
  say("dictionary","换个例子。英语里，说写字用的纸，通常按材料说。说一份试卷，就能按份数了。拿不准的时候，查词典里你要用的那个意思。",["paper　纸","a paper　一份试卷"],1.3);

  part("用词义判断单复数");
  say("prompt","现在回到午餐包。你带了两个苹果，还需要一些水。看着提示，自己说说这两句话。",["I packed two ___.","I need some ___."],5.9);
  read("fruit",two);
  read("water",water,[two,water]);
  say("sum","我装了两个苹果，还需要一些水。先看名词在这句话里的意思。能直接数的，注意单复数。说水这样的东西，量多了，名词也不用跟着变。",[two,water],2.05);
}
