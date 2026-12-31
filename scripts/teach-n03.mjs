export function teachN03({part,say,read,ask}){
  part("成对破折号和主句接续");
  say("intro","剧场正在彩排。读这段记录的时候，别让中间的数字打断了你。",["彩排记录 · 晚上七点"],1.14);
  read("out","The lights — all six of them — went out.",["The lights — all six of them — went out."],0.85);
  say("zh","灯，六盏灯全都灭了。两道破折号中间补了一笔，告诉你这排灯一盏也没剩。",["The lights — all six of them — went out."],1.43);
  say("lift","先让数量往上挪一挪。往后读，灯怎么了？",["The lights — all six of them — went out.","The lights went out."],1.5);
  read("plain","The lights went out.",["The lights went out."],0.92);
  say("back","灯灭了。放回数量，第二道破折号就是接回原句的路标。",["The lights — all six of them — went out."],1.53);
  say("resume","从这个词继续，才读到灯出了什么事。",["The lights — all six of them — *went* out."],1.46);
  ask("check1","找到接续处","resume","工作人员记录了下一件事。从哪个词开始，句子接着说观众做了什么？点第一个词。",{
    "sentence":"The audience — mostly students — waited in silence.","selection":{},"answer":"@6","hint":"先把观众的身份说明搁一下，再看观众有什么反应。","gloss":"audience 观众 · mostly 大多 · in silence 安静地"
  });
  read("wait","The audience — mostly students — waited in silence.",["The audience — mostly students — waited in silence."],0.85);
  say("waitZh","观众大多是学生，他们静静地等着。从等这个动作开始，句子就接回去了。",["The audience — mostly students — *waited* in silence."],1.51);

  part("括号的范围和单个破折号");
  say("report","一会儿，检修报告来了。这次，补充的信息放进了括号。",["检修报告"],1.14);
  read("backup","The backup lights (installed last week) came on.",["The backup lights (installed last week) came on."],0.85);
  say("backupZh","备用灯亮了。括号里说的是这些灯上周才装好。安装说得很像一个动作，可它在这里补充的是灯的情况。",["The backup lights (*installed last week*) came on."],1.57);
  say("main","主句接着说的，是亮了。看清括号在哪儿结束，再找主句的动作。",["The backup lights ~(installed last week)~ *came on*."],1.53);
  say("more","要是破折号前已经有动作了呢？看看维修员带来了什么。",["维修员到了"],1.14);
  read("bring","They brought — just in case — a spare lamp.",["They brought — just in case — a spare lamp."],0.85);
  say("bringZh","他们带来了一盏备用灯，以防万一。带来这个动作已经有了，后面接回来的是带来的东西。",["They brought — just in case — *a spare lamp*."],1.62);
  say("single","最后还有一行。",["报告末尾"],1.14);
  read("last","We found the problem — a broken switch.",["We found the problem — a broken switch."],0.85);
  say("lastZh","我们找到了问题，是一个坏掉的开关。这里只有一道破折号，前面已经说完整了，后面把问题具体说出来。",["We found the problem — *a broken switch*."],1.58);
  say("end","所以先看前面的话有没有说完，再决定是回去接着读，还是听后面补了什么。",["The lights — all six of them — *went out*.","We found the problem — *a broken switch*."],1.65);
}
