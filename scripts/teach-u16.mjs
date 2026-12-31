export function teachU16({part,say,read,ask}){
  part("三种安排，动作都用原形");
  say("intro","排练室的门关了。房间里有位老师和几个学生。听三句话，看看谁在做事，谁在作安排。",["排练现场 · 重新唱一遍"],1.14);
  read("make","The teacher made us sing again.",["The teacher made us sing again."],0.85);
  say("makeZh","老师让我们又唱了一遍。这里带有要求的意思。老师提出要求，我们唱。人放在中间，唱这个动词直接用原形。",["The teacher made *us sing* again."],1.52);
  read("let","The teacher let us sing again.",["The teacher let us sing again."],0.85);
  say("letZh","老师允许我们再唱一遍。刚才是要求，这次是给许可。不管态度怎样变，唱歌的人还是我们。",["The teacher *let* us sing again."],1.47);
  read("have","The teacher had Ben start the music.",["The teacher had Ben start the music."],0.85);
  say("haveZh","老师安排本播放音乐。这里是交代某人做事。后面仍然是人加动词原形，不能照搬请某人去做的那种结构。",["The teacher *had Ben start* the music."],1.5);
  ask("check1","读出许可","letZh","训练结束后，是队员们主动想留下加练。教练同意了，哪句最能表达允许？",{
    "sentence":"A  The coach made us stay.\nB  The coach let us stay.","pieces":["A","B"],"answer":"B","hint":"是教练要求大家不能走，还是队员得到同意？","gloss":"coach 教练 · stay 留下"
  });
  read("stay","The coach let us stay.",["The coach let us stay."],0.85);
  say("stayZh","教练允许我们留下。得到许可，不表示被迫。",["The coach *let* us stay."],1.48);

  part("被要求做时出现 to");
  say("track","接着看一条训练记录。换个说话角度，从被要求的人说起。",["训练记录 · 跑步"],1.14);
  read("run","The coach made us run.",["The coach made us run."],0.85);
  say("runZh","教练要求我们跑步。主动句里，要求之后是我们，再接跑的原形。",["The coach made *us run*."],1.52);
  say("who","把我们移到主语的位置，换成我们被要求。跑步的人没变，动词前面会多出一个小词。",["The coach made us run."],1.55);
  read("passive","We were made to run.",["We were made to run."],0.85);
  say("passiveZh","我们被要求跑步。记住这一组主动和被动。表示被允许时，日常英语常常会换一个动词。",["We were made *to run*."],1.47);
  read("allow","We were allowed to rest.",["We were allowed to rest."],0.85);
  say("allowZh","我们获准休息。讲许可，记住这个常用说法，不要把前面的变化原样套在每个动词上。",["We were *allowed to rest*."],1.53);
  ask("check2","转述要求","passiveZh","老师要求大家再试一次。从大家的角度转述，选好后半句。",{
    "sentence":"The teacher made us try again.\nWe were made ___ again.","pieces":["to try","try","trying"],"answer":"to try","hint":"我们到了句首。遇到被要求做的搭配，原形前要补回什么？","gloss":"try 尝试 · again 再一次"
  });
  read("again","We were made to try again.",["We were made to try again."],0.85);
  say("againZh","我们被要求再试一次。主语换成我们，前面用被动，后面的动作补上不定式标记。",["We were made *to try* again."],1.52);
}
