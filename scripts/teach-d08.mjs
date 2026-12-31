export function teachD08({part,say,read,ask}){
  part("从检查惯例到本次结果");
  say("room","去录音室之前想用话筒。值班表说每天检查一次，这能证明今天这支已经检查过吗？",["录音前 · 查看检查表"],1.1);
  read("routine","The microphone is checked every day.",["The microphone is checked every day."],0.85);
  say("regular","话筒每天都会检查。这是平时的流程。话筒始终是被检查的东西。",["The microphone *is checked* every day."],1.43);
  read("today","The microphone has been checked.",["The microphone has been checked."],0.85);
  say("result","话筒已经检查过了。现在记录写的是一项已经做过的检查。至于有没有通过，得看检查结果。",["The microphone *has been checked*."],1.5);
  say("shape","为什么中间多了一个词？前面要表示完成，要求后面用过去分词。表示被动的这个动词，过去分词就是它。",["be → was / were → *been*","has *been* checked"],1.54);
  say("last","最后那个过去分词仍然表示检查。连起来，从开头到结尾，才同时读出了已经和被检查。",["The microphone *has been checked*."],1.47);
  ask("check1","写清进展","today","换到维修单。哪条能让你把电脑从「待修」移到「已维修」？",{
    "sentence":"The computer is checked every day.\nThe computer has been repaired.","pieces":["两条都可以","第一条","第二条"],"answer":"第二条","hint":"一条说检查的惯例，另一条在说一项维修的进度。","gloss":"repair 维修 · check 检查"
  });
  read("repair","The computer has been repaired.",["The computer has been repaired."],0.85);
  say("repairZh","电脑已经修好了。这一次记录里明确交代了维修已经完成。",["The computer *has been repaired*."],1.38);

  part("情态动词和被动");
  say("before","再听安全员怎么说。话筒和检查动作都没换。",["开场前 · 安全要求"],1.0);
  read("need","The microphone must be checked.",["The microphone must be checked."],0.85);
  say("needZh","话筒必须经过检查。这里说的是要求。情态动词后面接原形，所以中间这次换成原形。",["The microphone must *be* checked."],1.5);
  say("side","现在上下对照。上面告诉你做过了，下面告诉你必须做。最后表示检查的词始终不变。",["The microphone ~has been~ checked.","The microphone *must be* checked."],1.58);
  ask("check2","完整的要求","need","给出发前的通知划重点。圈出规定里包含要求和动作的完整动词组。",{
    "sentence":"All bags must be sealed at the gate.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@2-4","hint":"从要求开始，带上表示被动的部分，地点留在外面。","gloss":"bag 包 · seal 封好 · gate 门口"
  });
  read("bags","All bags must be sealed at the gate.",["All bags must be sealed at the gate."],0.85);
  say("bagsZh","所有包都必须在门口封好。三个词一起看，不能漏掉最前面的要求。",["All bags *must be sealed* at the gate."],1.46);

  part("同一个被动动作，换主语");
  say("plural","话筒有两支。现在我们更新的是检查记录。",["两支话筒 · 更新记录"],1.0);
  ask("check3","复数的检查记录","plural","要写明两支话筒都已检查过，哪一组能补全记录？",{
    "sentence":"Both microphones ___ checked.","pieces":["have been","has been","must be"],"answer":"have been","hint":"分清要求和记录，再看这次有几支话筒。","gloss":"both 两个都 · microphone 话筒"
  });
  read("done","Both microphones have been checked.",["Both microphones have been checked."],0.85);
  say("pl","两支话筒都已经检查过了。表示完成的助动词跟着复数变，后面两个过去分词都保留。",["Both microphones *have* been checked."],1.5);
}
