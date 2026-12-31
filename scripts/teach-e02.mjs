export function teachE02({part,say,read,ask}){
  part("两组主谓平行相接");
  say("open","刚才，铃声告诉我们离开的时间。现在，老师发来两条分工消息，两条都要记进值班表。",["活动室 · 今晚的分工"],1.14);
  read("one","Leo sets up the chairs.",["Leo sets up the chairs."],0.85);
  say("leo","利奥摆椅子。这是第一条，谁做什么已经说全了。",["Leo sets up the chairs."],1.28);
  read("two","Mia tests the screen.",["Leo sets up the chairs.","Mia tests the screen."],0.85);
  say("mia","米娅测试屏幕。第二条也有自己的主语和动作。",["Leo sets up the chairs.","*Mia tests the screen*."],1.32);
  read("both","Leo sets up the chairs, and Mia tests the screen.",["Leo sets up the chairs, and Mia tests the screen."],0.85);
  say("together","利奥摆椅子，米娅测试屏幕。连起来，仍然是两条能分别成立的消息。这叫并列分句。",["Leo sets up the chairs, *and* Mia tests the screen."],1.56);
  ask("check1","第二份任务","together","看另一张分工表。谁来发节目单？",{
    "sentence":"Our team prepares the stage, and two students hand out programs.","pieces":["我们全队","两名学生","没有说明"],"answer":"两名学生","hint":"顺着发放这个动作向前找。连接词后面有没有新的主语？","gloss":"prepare 准备 · stage 舞台 · hand out 分发 · program 节目单"
  });
  read("stage","Our team prepares the stage, and two students hand out programs.",["Our team prepares the stage, and two students hand out programs."],0.85);
  say("new","我们队准备舞台，两名学生发节目单。中间的连词把两件事接起来，第二件事自带主语。",["Our team prepares the stage, and *two students* hand out programs."],1.53);

  part("平级和主从的区别");
  say("compare","两边都有主语和谓语，就一定是并列吗？听听这两句。",["演出前 · 灯光和音乐"],1.14);
  read("light","The lights went out, and the music started.",["The lights went out, and the music started."],0.85);
  say("parallel","灯灭了，音乐响了。这里平行报告两件事，哪一件都没被放进另一个分句里。",["The lights went out, *and* the music started."],1.42);
  read("clock","When the lights went out, the music started.",["When the lights went out, the music started."],0.85);
  say("time","灯灭的时候，音乐响了。这次，灯灭被用来回答什么时候。前面成了时间从句，后面才是主句。",["*When the lights went out*, the music started."],1.52);
  say("hold","两句描写的画面很接近。差别在于，一句把两件事并排说，另一句拿一件事给另一件事标时间。",["The lights went out, *and* the music started.","*When* the lights went out, the music started."],1.7);
  ask("check2","读出层次","hold","看这条换场记录。两件事在句子里是什么关系？",{
    "sentence":"The band waited because the hall was full.","pieces":["两件事平级","等待说明原因","人满了说明原因"],"answer":"人满了说明原因","hint":"先看哪一段回答为什么。两部分都有主语，这还不够判断。","gloss":"band 乐队 · hall 大厅 · full 满的"
  });
  read("band","The band waited because the hall was full.",["The band waited because the hall was full."],0.85);
  say("cause","乐队等了一会儿，因为大厅里坐满了人。人满是等待的理由，属于从句。",["The band waited *because the hall was full*."],1.5);

  part("并列分句的转折");
  say("last","并排说两件事，也能带出反差。",["演出结束 · 最后一班车"],1.14);
  read("late","The show ended late, but we caught the bus.",["The show ended late, but we caught the bus."],0.85);
  say("got","演出结束得很晚，可我们赶上了车。后面转了个方向，两个分句仍各自完整。",["The show ended late, *but* we caught the bus."],1.55);
  say("next","有时连词后面会直接出现动作。下一步，我们看看少了第二个主语时，该把动作交给谁。",["一个动作属于谁？"],1.25);
}
