export function teachC08({part,say,read,ask}){
  part("放在名词后面的线索");
  say("start","图书馆有两个一模一样的文件夹。朋友让你帮忙取一个，你得听到哪儿才知道拿哪个？",["帮朋友取材料"],1.15);
  read("both","I need the folder on the desk.");
  say("which","我要书桌上的文件夹。听到文件夹，还分不清。听到在书桌上，才知道是哪一个。",["I need the folder *on the desk*."],1.36);
  say("inside","这几个词从介词开始，带上后面的名词，合成介词短语。",["I need the folder *on the desk*.::介词短语"],1.17);
  say("name","它跟在名词后面，回过头限定文件夹。这就是后置修饰。",["I need the *folder* on the desk."],1.36);
  read("shelf","I need the folder on the shelf.");
  say("shelfZh","我要架子上的文件夹。只换最后的地点，你拿的东西就换了。",["I need the folder *on the shelf*."],1.27);
  ask("pick","根据描述取物品","both","现在轮到你了。按这句话，选出要取的东西。",{
    sentence:"Bring me the book on the chair.",pieces:["书桌上的书","椅子上的书","椅子上的文件夹"],
    answer:"椅子上的书",hint:"先找书，再用书后面的那几个词确定位置。",gloss:"bring me 给我拿来 · chair 椅子"
  });
  say("pickZh","帮我拿椅子上的书。物品和后面的线索要一起对上。",["Bring me *the book on the chair*."],1.26);

  part("确定修饰的范围");
  read("girl","The girl with a red hat is my sister.");
  say("girlZh","戴红帽子的女孩是我妹妹。英语先说女孩，再用帽子帮你认出她。",["The *girl* with a red hat is my sister."],1.19);
  say("edge","从介词开始，读到一顶红帽子。到这里，描述就完整了。后面才说她是我妹妹。",["The girl *with a red hat* is my sister."],1.38);
  ask("phrase","圈出描述的完整范围","edge","从介词开始，点首尾两个词，圈出说明是哪位男孩的整段话。",{
    sentence:"The boy in the blue shirt is Leo.",
    answer:"in the blue shirt",hint:"从表示穿着的介词开始，蓝色后面还要说是哪件衣服。",gloss:"shirt 衬衫 · Leo 利奥",kind:"span",rangeFeedback:"bounds"
  });
  read("boy","The boy in the blue shirt is Leo.");
  say("boyZh","穿蓝色衬衫的男孩叫利奥。蓝色和衬衫要一起留下，名字不在描述里。",["The boy *in the blue shirt* is Leo."],1.33);

  part("修饰名词还是交代动作");
  read("map","The map in the hall is new.");
  say("mapZh","大厅里的地图是新的。问哪张地图，在大厅里给出答案。",["The map *in the hall* is new."],1.27);
  read("met","We met in the hall.",["The map in the hall is new.","We met in the hall."]);
  say("metZh","我们在大厅里碰面。还是同一个地点短语，现在回答的是在哪儿碰面。",["The map in the hall is new.","We met *in the hall*."],1.3);
  say("guide","别只找离它最近的词。试着问，是在认出哪个人或哪件东西，还是在说明动作怎么发生？",["Which map?","Where did we meet?"],1.39);
  ask("test","判断信息的作用","met","这句话里，最后的小短语在交代什么？",{
    sentence:"The children played in the garden.",pieces:["哪一群孩子","在哪儿玩","什么时候玩"],
    answer:"在哪儿玩",hint:"先读出孩子们在玩，再问花园提供了什么信息。",gloss:"garden 花园 · play 玩"
  });
  say("testZh","孩子们在花园里玩。这里交代玩耍的地点。",["The children played *in the garden*."],1.32);

  part("有两种读法时找线索");
  read("glass","I saw the man with binoculars.");
  say("case","这句话可以有两幅画面。望远镜在谁手里？先别急着选。",["I saw the man with binoculars."],1.73);
  say("man","如果那个人拿着望远镜，后面这段就在帮你认出他。",["I saw *the man with binoculars*."],1.24);
  say("me","如果是我举起望远镜，它交代的就是我怎么看到那个人。没有更多背景，两种都说得通。",["I saw the man *with binoculars*."],1.38);
  say("hold","回到图书馆。材料装在一个盒子里。找一找，句子里哪段话帮你认出了盒子？",["The box by the window is yours."],3.48);
  read("box","The box by the window is yours.");
  say("sum","窗边的盒子是你的。先圈出完整的介词短语，再看它回答什么问题。这里回答的是哪个盒子。",["The box *by the window* is yours."],1.64);
}
