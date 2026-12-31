export function teachJ08({part,say,read,ask}){
  part("有了条件，承诺就生效");
  say("open","场馆有两种通知。先约好，这一课只看写明的承诺，不补上自己熟悉的规定。",["场馆 · 只按通知判断"],1.14);
  read("promise","We'll let you in if you have a ticket.",["We'll let you in if you have a ticket."],0.85);
  say("permit","如果你有票，我们就让你进。这条通知承诺，有票就能入场。从有票出发，可以走到允许入场。",["We'll let you in *if* you have a ticket."],1.6);
  say("enough","有票已经足够，所以叫充分条件。没有票呢？单凭这句话还不能说一定进不去，也许还有嘉宾通道。",["We'll let you in if you have a ticket."],1.53);
  ask("check1","读出承诺","enough","一名学生没提前报名。只根据这句话，知道她一定领不到午餐吗？",{
    "sentence":"You'll get lunch if you sign up early.","pieces":["一定领不到","还不能确定","一定能领到"],"answer":"还不能确定","hint":"把承诺读一遍。它只说了提前报名的人，还是也写了其他人？","gloss":"sign up 报名 · early 提前"
  });
  read("lunch","You'll get lunch if you sign up early.",["You'll get lunch if you sign up early."],0.85);
  say("lunchZh","提前报名就能领午餐。没有提前报名的人怎么安排，得再问一句。",["You'll get lunch *if* you sign up early."],1.42);

  part("少了条件，就不能成立");
  say("next","换回入口。在刚才那句话里，工作人员只多写了一个词。",["We'll let you in if you have a ticket."],1.31);
  read("limit","We'll let you in only if you have a ticket.",["We'll let you in only if you have a ticket."],0.85);
  say("limitZh","只有你有票，我们才让你进。这里给入场设了一道门槛。想判断它和刚才有什么不同，先替一位观众想一想。",["We'll let you in *only if* you have a ticket."],1.52);
  ask("check2","能否保证","limitZh","小安拿着票。只按这条新规定，能保证她一定进得去吗？",{
    "sentence":"We'll let you in only if you have a ticket.","pieces":["能保证","有票反而不能进","还不能保证"],"answer":"还不能保证","hint":"满足一项要求就等于满足了所有要求吗？试着想一个有票却还要等的场景。","gloss":"let someone in 让某人进来 · ticket 票"
  });
  say("full","她确实有票。可要是场馆已经满员，她可能还得等一等。只说有票才放行，没说有票就保证放行。",["We'll let you in *only if* you have a ticket."],1.56);
  say("reverse","这次能确定的方向反过来了。要是已经按这条规定放行，就能推出这个人有票。票不能少，叫必要条件。",["We'll let you in only if you have a ticket."],1.6);

  part("从缺少条件的一侧核对");
  say("list","再看一个需要提前预约的活动。",["工作坊 · 入场须知"],1.14);
  read("book","You can join only if you book in advance.",["You can join only if you book in advance."],0.85);
  say("bookZh","只有事先预约才能参加。想检查自己读对没有，就问，没预约能参加吗？按规定不能。",["You can join *only if* you book in advance."],1.56);
  ask("check3","核实记录","bookZh","下面是两条馆内记录。按规定，哪条一定有问题？",{
    "sentence":"You can borrow a laptop only if you show ID.\nA  Showed ID. Didn't borrow a laptop.\nB  Borrowed a laptop. Didn't show ID.","pieces":["A","B"],"answer":"B","hint":"先找实际借到电脑的人，再查这个人是否满足必要条件。","gloss":"borrow 借 · laptop 笔记本电脑 · ID 身份证件"
  });
  read("loan","You can borrow a laptop only if you show ID.",["You can borrow a laptop only if you show ID."],0.85);
  say("loanZh","只有出示证件才能借电脑。第二个人没出示证件却借到了，跟规定冲突。第一位出示了证件，完全可以不借。",["Borrowed a laptop. *Didn't show ID.*"],1.6);
}
