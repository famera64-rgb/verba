export function teachK08({part,say,read,ask}){
  part("所有人和并非所有人");
  say("start","四个人报名参加试音。假设名单上亮起来的人都通过了，先从最好认的一种情况开始。",["四位报名者 · 试音结果"],1.05);
  read("everyone","All four students passed.",["All four students passed."],0.85);
  say("all","四位同学全都通过了。每个人都亮起来，我们可以确认四个都满足条件。",["*All four* students passed."],1.36);
  say("three","现在第四位没有通过。听听工作人员怎么说。",["四位报名者"],1.1);
  read("partial","Not all four students passed.",["Not all four students passed."],0.85);
  say("notAll","四位同学并非全部通过。否定落在全部这个范围上。只要有一个没过，就不能说全过了。",["*Not all* four students passed."],1.5);
  say("two","要是只有两个人通过，刚才那句话还成立。单看字面，它只排除所有人都通过这一种情况，究竟通过几个还不知道。",["*Not all* four students passed."],1.47);
  ask("check1","判定范围","three","换到一场五人赛跑。只看字面，哪份记录肯定与这一句冲突？",{
    "sentence":"Not all five runners finished.","pieces":["五人全部跑完","三人跑完","无人跑完"],"answer":"五人全部跑完","hint":"试着把每份名单读成一句话。哪一份能让「全部跑完」成立？","gloss":"runner 跑步者 · finish 完成"
  });
  say("race","五人全部跑完，才和原话直接冲突。它至少告诉你，有人没有跑完。",["*Not all* five runners finished."],1.42);
  say("zero","要注意，日常对话里，人们这么说常常暗示有些人跑完了。但只看字面，就连全没跑完也没有被排除。",["Not all five runners finished."],1.52);

  part("一个也没有");
  say("clear","那如果确切知道，四位同学一个都没通过呢？要说得更清楚，就换一个词。",["试音结果 · 无人通过"],1.0);
  read("none","None of the four students passed.",["None of the four students passed."],0.85);
  say("noneZh","四人中一个都没通过。这次范围很明确，人数就是零。",["*None of* the four students passed."],1.46);
  ask("check2","核对人数","none","收到另一条报名消息。管理员现在可以准确写下几个人到场？",{
    "sentence":"None of the six guests came.","pieces":["至少一人","零人","只知道不是六人"],"answer":"零人","hint":"和并非全部比较。这次有没有留下哪怕一个到场的人？","gloss":"guest 客人 · came 来了"
  });
  say("guests","六名客人一个都没来。这个说法比并非全部到场更明确，可以直接填零。",["*None* of the six guests came."],1.46);

  part("避免有两种读法的说法");
  say("risk","最后看一句容易让人听岔的话。",["编辑试音简报"],0.95);
  read("unclear","All the students didn’t pass.",["All the students didn’t pass."],0.85);
  say("uncertain","有人会把它听成并非人人通过，也有人会听成一个都没过。正式写通知时，最好换成意思更清楚的说法。",["All the students *didn’t* pass."],1.48);
  say("fix","想说并非全过，就把否定放到全部前面。想说没人通过，直接说一个也没有。",["*Not all* the students passed.::并非全过","*None* of the students passed.::一个也没过"],1.58);
}
