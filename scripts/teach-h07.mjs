export function teachH07({part,say,read,ask}){
  part("过去分词描写主句的谁");
  say("invite","摄影展的开幕式上，乔先收到邀请，后来上台讲话。我们把这两件事放在一起听。",["开幕式 · 嘉宾发言"],1.14);
  read("line","Invited by the host, Jo gave a short speech.",["Invited by the host, Jo gave a short speech."],0.85);
  say("lineZh","乔应主持人的邀请，作了简短发言。主句说乔作了发言。回到前面，主持人邀请的是谁？也是乔。",["Invited by the host, *Jo* gave a short speech."],1.47);
  say("same","句首的过去分词短语作状语。它描述的是主句的主语。这里乔先接受别人的邀请，又自己上台说话。",["*Invited by the host*, Jo gave a short speech."],1.55);
  ask("check1","判断对象","lineZh","舞台上的表演刚刚结束。点出受到掌声鼓励的人。",{
    "sentence":"Encouraged by the applause, the dancers returned to the stage.","selection":{},"answer":"@5","hint":"掌声给了谁鼓励？看看主句里是谁回到了台上。","gloss":"encourage 鼓励 · applause 掌声 · stage 舞台"
  });
  read("stage","Encouraged by the applause, the dancers returned to the stage.",["Encouraged by the applause, the dancers returned to the stage."],0.85);
  say("stageZh","受到掌声的鼓励，舞者又回到了台上。舞者承受前面的影响，又发出后面的动作。这次从情境里，还能读出他们回来的原因。",["*Encouraged by the applause*, the dancers returned to the stage."],1.59);

  part("结合语境还原时间与条件");
  say("after","再听一句采访报道。记者把提问和回答放在了一起。",["演出之后 · 采访"],1.14);
  read("ask","Asked about the show, Mia smiled.",["Asked about the show, Mia smiled."],0.85);
  say("askZh","被问到这场演出时，米娅笑了。最稳妥的是说被问到时。她笑的原因可能有很多，单凭这句还说不准。",["*Asked about the show*, Mia smiled."],1.52);
  say("dry","现在换成服装上的保养说明。",["演出服 · 洗护说明"],1.14);
  read("hand","Washed by hand, this shirt will last longer.",["Washed by hand, this shirt will last longer."],0.85);
  say("handZh","这件衬衫如果用手洗，会穿得更久。说明书在讲保养的条件，并没有报告已经洗过。",["*Washed by hand*, this shirt will last longer."],1.58);
  ask("check2","还原关系","handZh","包装上写着这句话。它在教你怎么保存，哪种理解最合适？",{
    "sentence":"Stored in a cool place, the film will last longer.","pieces":["胶卷已存放了很久","如果放在阴凉处，胶卷能保存更久","胶卷让房间变凉了"],"answer":"如果放在阴凉处，胶卷能保存更久","hint":"先看什么东西需要保存。再看说明书是在讲已经发生的事，还是适当的做法。","gloss":"store 存放 · film 胶卷 · last 持续"
  });
  read("film","Stored in a cool place, the film will last longer.",["Stored in a cool place, the film will last longer."],0.85);
  say("filmZh","如果放在阴凉处，胶卷能保存得更久。这里胶卷是被存放的东西。前面的条件和后面的效果要连起来读。",["*Stored in a cool place*, the film will last longer."],1.56);

  part("主动动作与受到的影响");
  say("last","最后听两句容易混的。都是米娅走到台前，先看是谁在挥手。",["上台的两种情形"],1.14);
  read("wave","Waving to the crowd, Mia stepped forward.",["Waving to the crowd, Mia stepped forward."],0.85);
  say("waveZh","米娅向观众挥着手走上前。挥手是她自己做的，句首用现在分词。",["*Waving to the crowd*, Mia stepped forward."],1.47);
  ask("check3","表达动作方向","waveZh","现在要表达被主持人叫到台上。怎么填，才能让米娅成为被叫的人？",{
    "sentence":"___ onto the stage by the host, Mia stepped forward.","pieces":["Calling","Called"],"answer":"Called","hint":"看主持人和米娅的分工。是她在叫别人，还是别人叫她？","gloss":"call 叫 · host 主持人 · step forward 走上前"
  });
  read("called","Called onto the stage by the host, Mia stepped forward.",["Called onto the stage by the host, Mia stepped forward."],0.85);
  say("calledZh","主持人叫米娅上台，她就走上前去。对象找对了，再去看主动还是被动，最后才决定两件事怎么连。",["*Called onto the stage by the host*, Mia stepped forward."],1.61);
}
