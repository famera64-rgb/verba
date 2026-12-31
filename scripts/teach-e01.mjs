export function teachE01({part,say,read,ask}){
  part("主句和时间从句");
  say("start","一句话里可以讲两件事。听完校门口这条消息，想想说话人最想告诉你什么。",["校门口 · 放学了"],1.14);
  read("bell","When the bell rang, we left.",["When the bell rang, we left."],0.85);
  say("watch","铃响时，我们离开了。先看前半段，铃响了。它有主语，也有谓语。",["When *the bell rang*, we left."],1.35);
  say("when","可它前面还有个表示时间的连接词。只说当铃响的时候，你会等着问，接着呢？",["*When the bell rang*, we left.::时间从句"],1.48);
  say("main","我们离开了。这一段自己就能交代清楚发生了什么，是主句。主句和从句各有一组主谓。",["When the bell rang, *we left*.::主句"],1.52);
  say("omit","阅读时可以先把时间那一组轻轻放到一边。读完主要的事，再带回来，你就知道我们什么时候走了。",["~When the bell rang,~ we left."],1.65);
  ask("check1","找主要陈述","main","操场上又有一条消息。请圈出主句，保留完整的动作和地点。",{
    "sentence":"When the rain stopped, the team ran outside.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@4-7","hint":"下雨结束给出时间。接下来，是谁去了哪里？","gloss":"rain 雨 · stop 停止 · team 队伍 · run outside 跑到外面"
  });
  read("team","When the rain stopped, the team ran outside.",["When the rain stopped, the team ran outside."],0.85);
  say("tried","雨停后，队员们跑到了外面。主句从队伍开始，跑去的地方也要留下。",["~When the rain stopped,~ *the team ran outside*."],1.55);

  part("从句换到主句后面");
  say("here","回到刚才的铃声。把表示时间的一整组移到后面，主要的事会变吗？",["When the bell rang, we left."],1.25);
  say("transfer","看，时间这一组连着开头的连接词一起走。原来隔在中间的逗号也可以收起来了。",["When the bell rang, we left."],1.55);
  read("back","We left when the bell rang.",["We left when the bell rang."],0.85);
  say("same","我们在铃响的时候离开。换了顺序，我们离开仍是主句。别光看哪一段排在前面。",["*We left* when the bell rang."],1.5);
  ask("check2","换个起点","same","校车消息没有逗号。请圈出完整的主句。",{
    "sentence":"The bus was waiting when we arrived.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-3","hint":"先找表示时间的连接词。它前面哪一整段能单独说清车的情况？","gloss":"wait 等待 · arrive 到达"
  });
  read("coach","The bus was waiting when we arrived.",["The bus was waiting when we arrived."],0.85);
  say("driver","我们到的时候，车正在等。正在等用了两个词，却一起说车当时在做什么。",["The bus *was waiting* when we arrived."],1.55);

  part("原因从句和主句");
  say("why","分句还有别的关系。比如，刚坐上车，同学就问，今天为什么这么早走？",["车上 · 解释原因"],1.14);
  read("reason","We left early because the roads were icy.",["We left early because the roads were icy."],0.85);
  say("ice","我们提早走了，因为路上结冰了。这个连接词带出的是理由。路面结冰，有自己的主语和谓语。",["We left early *because the roads were icy*.::原因从句"],1.45);
  say("end","先找连接词，再找它带的主语和谓语。剩下的主要陈述，自己读一遍，看说得通吗？",["*We left early* ~because the roads were icy~."],1.52);
}
