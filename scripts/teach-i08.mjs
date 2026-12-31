export function teachI08({part,say,read,ask}){
  part("整段表示做出来的东西");
  say("opening","朋友上过陶艺课，回来送了我一份礼物。我们还不知道这份礼物叫什么。听我怎么说。",["工作室 · 陶艺课后"],1.14);
  read("kept","I kept what she made.",["I kept what she made."],0.85);
  say("meaning","我留下了她做的东西。留下了什么？后面三个词合起来，就像一个物品的名字，整体作宾语。",["I kept *what she made*."],1.5);
  say("form","把它展开，可以说她做的那样东西。最前面的这个词已经把东西的意思带进来了，前面不用另放一个名词。",["what she made","*the thing* she made"],1.55);
  say("inside","往里面看，她做了什么？这个小词还给做这个动作当宾语。所以要分里外两层看。",["I kept what she made."],1.52);
  ask("check1","判断整体","meaning","工作台上有几件作品。这句话说的是实际拿走的东西，还是一个等着回答的问题？",{
    "sentence":"Ben took what I painted.","pieces":["一个问题","拿走的作品","他自己画的画"],"answer":"拿走的作品","hint":"是谁在画？拿走这个动作后面要接拿走的东西。","gloss":"take 拿走 · paint 画"
  });
  read("taken","Ben took what I painted.",["Ben took what I painted."],0.85);
  say("read","本拿走了我画的东西。拿走的是一件作品，画画的人是我。",["Ben took *what I painted*."],1.54);

  part("同样几个词也能带出疑问");
  say("contrast","这次我没收到礼物，也没看见作品，正想问朋友她做了什么。",["工作室 · 还没看到作品"],1.14);
  read("wonder","I wonder what she made.",["I wonder what she made."],0.85);
  say("ask","我想知道她做了什么。跟在想知道后面，表达的是一个还要回答的问题。",["I wonder *what she made*."],1.56);
  say("pair","后面几个词完全一样。留下什么东西，和想知道什么问题，要看前面的动作和说话场景。",["I *kept* what she made.","I *wonder* what she made."],1.6);
  ask("check2","听出问题","ask","同学收到了一个盒子。哪一句表示他还不知道盒子里有什么？",{
    "sentence":"A  He wonders what is inside.\nB  He keeps what is inside.","pieces":["A","B"],"answer":"A","hint":"留着盒子里的东西，和好奇里面是什么，哪一个明确表示在发问？","gloss":"inside 在里面 · wonder 想知道 · keep 留着"
  });
  read("box","He wonders what is inside.",["He wonders what is inside."],0.85);
  say("boxZh","他想知道里面是什么。现在里面这一小句，什么东西在里面，开头的疑问词自己就当主语。",["He wonders *what* is inside.::疑问词本身作主语"],1.56);

  part("里外各有一个位置");
  say("other","前两句都是把整段放在动作后面。它也能走到大句子的开头。",["陶艺教室 · 作品上架"],1.14);
  read("beautiful","What she made was beautiful.",["What she made was beautiful."],0.85);
  say("beauty","她做的东西很漂亮。外面问什么很漂亮，回答是她做的东西，整段作主语。",["*What she made* was beautiful.::主句的主语"],1.53);
  say("inside2","里面问她做了什么，开头这个词又是做的宾语。先读完整句，再切到里面看，就不会把两个位置混在一起。",["*What* she made was beautiful.::从句里的宾语"],1.56);
}
