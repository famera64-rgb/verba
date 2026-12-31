export function teachB03({chapters,part,say,read,ask}){
  const door="The door opens.",bag="Mia carries a bag.",bell="The bell rings.";
  const short="The baby sleeps.",long="The baby sleeps soundly at home every afternoon.";
  const children="The children laugh loudly.";
  const girl="The girl in blue is dancing on stage.",boys="The boys in green are running in the park.";

  part("主语和动词说清一件事");
  say("lift","电梯到了。看着这扇门，咱们来给画面配一句英文解说。",[door],.75);
  read("opens",door);
  say("meaning","门开了。短短三个词，就把这件事说清楚了。",[door],1);
  say("subject","咱们先看，说的是什么？是这扇门。前面这两个词，合起来是主语。",[door],1);
  say("event","门怎么了？开了。最后这个动词，告诉我们发生了什么。",[door],1.1);
  say("complete","再听一次。听到门开了，你还需要问，开了什么东西吗？",[door],.7);
  read("repeat",door,[door],2.1);

  part("主谓结构与直接宾语");
  const pair=[door,bag];
  say("compare","门开了，意思已经完整了。换一句，听听米娅手里提着什么。",[door],.65);
  read("bag",bag,pair);
  say("bagZh","米娅提着一个包。提着什么？一个包。",pair,.95);
  say("object","表示提这个动作的动词，直接带出了它的对象。这里的一个包，就叫直接宾语。",pair,1.2);
  say("doorAgain","再看上面。门是主语，开了是门发生的变化。这句话里，动词没有带直接宾语。",pair,1.1);
  say("name","像这样，主语加上动词，就能把事情说完整，叫主谓结构。",[door],1.4);
  const rings=[bell,"Ben rings the bell."];
  say("hear","再听两句。两句都提到了铃，留意一下，铃在句子里起什么作用。",["同一只铃"],.62);
  read("bell",bell);
  read("ben",rings[1],rings,1.16);
  ask("pick","辨认主语","hear","哪一句用铃作主语？",{
    sentence:rings.join("\n"),pieces:["第一句","第二句"],answer:"第一句",gloss:"bell 铃 · ring 响、按响",
    hint:"分别想一想，每句话先说的是谁，或者什么？",wordHints:{"第二句":"第二句里，按铃的是谁？被按响的又是什么？"}});
  say("why","第一句，铃响了。铃是主语，后面的动词说明它怎么了。",rings,1.12);
  say("press","第二句，本按响了铃。按铃的是本，铃成了动作的对象，作直接宾语。",rings,1.55);

  part("时间、地点和方式");
  say("more","那主谓结构的句子，都这么短吗？咱们来听一个长一点的。",["同一件事，能说多长？"],.6);
  read("short",short);
  say("sleep","宝宝睡觉。睡得怎么样，在哪儿睡，什么时候睡？把这些细节也加进来。",[short],.85);
  read("long",long);
  say("translate","宝宝每天下午都在家里睡得很香。",[long],1.05);
  say("how","顺着英文读。睡得怎么样？很香。这里补充的是方式。",[long],.95);
  say("where","在哪儿睡？在家。这是地点。",[long],.8);
  say("when","什么时候睡？每天下午。这是时间。",[long],1.1);
  say("soft","咱们先把这些细节读轻一点。看，主干还是宝宝睡觉。",[long],1.05);
  say("back","把细节放回来，句子长了，可动词后面仍然没有直接宾语。",[long],.6);
  read("reread",long);
  say("another","听下一句，留意最后一个词。",["留意最后一个词"],.45);
  read("laugh",children);
  ask("manner","辨认补充信息","laugh","最后这个词，补充的是时间、地点，还是方式？",{
    sentence:children,pieces:["时间","地点","方式"],answer:"方式",gloss:"laugh 笑 · loudly 大声地",
    hint:"试着用「大声地」回答一个问题。什么时候笑，在哪里笑，还是怎么笑？"});
  say("laughWhy","孩子们大声地笑。怎么笑？大声地笑。说的是笑的方式。",[children],1.25);

  part("保留完整主语和动词组");
  say("stage","舞台上有好几个女孩。看看这句话说的是哪一位。",["台上有好几个女孩"],.6);
  read("girl",girl);
  say("dance","穿蓝衣服的女孩正在台上跳舞。",[girl],1);
  say("blue","哪位女孩？穿蓝衣服的那位。所以，读主语要一直读到表示蓝色的这个词。",[girl],1.2);
  say("dancing","那她在做什么？正在跳舞。还记得吗？要说正在跳舞，这两个动词得一起留着。",[girl],1);
  say("place","在台上，告诉我们在哪儿跳。先放轻这部分，读读剩下的主干。",[girl],.6);
  read("skeleton","The girl in blue is dancing.",[girl]);
  say("restore","一个短语帮咱们认人，另一个说地点。得看它在句子里起什么作用。",[girl],1);
  say("yourTurn","换个场景。这次请你把主干找出来。",["换你来找主干"],.5);
  read("boys",boys);
  ask("range","圈出句子的主干","boys","从句首开始，圈出完整主语和谓语动词组。",{
    kind:"span",rangeFeedback:"bounds",sentence:boys,selection:{wrapBefore:4},answer:"@0-5",gloss:"in green 穿绿衣服的 · park 公园",
    hint:"先说清是哪几个男孩，再把「正在跑」说完整。",wordHints:{
      "@0-1":"哪几个男孩？还要接着读出他们穿的颜色和正在做的事。",
      "@0-3":"主语找全了。这几个男孩正在做什么？","@0-4":"还没说出他们正在做什么，再往右读一个词。",
      "@0-8":"公园是跑步的地点。圈到说完动作就可以停了。","@4-5":"动词组找对了。还要带上前面说的是谁。"}});
  say("boysWhy","穿绿衣服的男孩们正在公园里跑步。说清是哪几个男孩，再读到正在跑，主干就完整了。",[boys],1.4);

  part("判断主谓结构");
  say("recall","回到电梯门这句。先在心里找一找，说的是什么，发生了什么？",[door],2.4);
  say("answer","门开了。主语和动词就把事情说完了。",[door],1.1);
  say("try","再看这位女孩。要认出是哪位女孩，又要说全她在做什么，你会留下哪些词？",[girl],2.8);
  say("check","穿蓝衣服的女孩，正在跳舞。在台上，只是这句话补充的地点。",[girl],1.25);
  say("method","遇到长一点的句子，先读出完整主语和动词组。再看动词有没有直接带对象，别光看句子有多长。",[girl],1.8);
  // Leave room for the two weak syllables in "in blue is" and "in green are".
  for(const row of chapters[3].rows){
    if(row.id==="girl"){
      row.spoken="The girl in blue is dancing on stage";
      row.filter="atempo=0.92";
    }
    if(row.id==="boys")row.filter="atempo=0.88";
  }
  return {[rings[1]]:{spoken:"Ben rings the BELL.",filter:"atempo=0.90"}};
}
