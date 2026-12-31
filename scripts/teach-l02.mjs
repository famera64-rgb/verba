export function teachL02({part,say,read,ask}){
  part("规定中的 must");
  say("start","展厅入口有一块牌子。先看看它要你做什么。",["入口 · 参观须知"],1.0);
  read("outside","Visitors must leave bags outside.",["Visitors must leave bags outside."],0.85);
  say("required","参观者必须把包放在外面。这句话写给准备进门的人，告诉他们该怎么做。",["Visitors *must leave* bags outside.::要求"],1.43);
  say("who","这时可以试着问，谁应该照办？答案就是进门的参观者。",["*Visitors* must leave bags outside."],1.22);

  part("根据证据推测");
  say("scene","晚上，我们站在展厅外，看见窗户里还亮着灯，又听到了脚步声。朋友说了一句。",["晚上 · 灯光和脚步声"],1.24);
  read("light","Someone must be inside.",["Someone must be inside."],0.85);
  say("guess","里面一定有人。朋友没有命令谁待在里面，他在根据灯光和脚步声作判断。",["Someone *must be* inside.::很有把握的推测"],1.45);
  say("evidence","同一个词，用来推测时把握很大。可推测还是可能有误，比如脚步声也许来自隔壁。",["有依据的判断","还没有亲眼确认"],1.26);
  ask("check1","辨别同伴的意思","light","走廊里听到热烈的掌声。同伴说这句，他在做什么？",{
    "sentence":"The audience must love the show.","pieces":["要求大家鼓掌","提醒演出规定","根据掌声作判断"],"answer":"根据掌声作判断","hint":"同伴知道什么？他能规定观众一定得喜欢吗？","gloss":"audience 观众 · show 演出"
  });
  read("applause","The audience must love the show.",["The audience must love the show."],0.85);
  say("people","观众一定很喜欢演出。掌声是依据，喜欢是他推出来的结论。",["The audience *must love* the show."],1.42);

  part("同一句话的两种读法");
  say("change","最能帮我们判断的往往是前面的情况。比如，这次是负责人在安排集合。",["同一句话，换个场合"],1.0);
  read("here","Ben must be here by nine.",["Ben must be here by nine."],0.85);
  say("arrive","现场负责人安排集合，本九点前必须到。这时是要求。",["Ben *must be here* by nine.::集合要求"],1.35);
  ask("check2","同形不同意思","here","工作人员出发前收到一份值班守则。这一句在守则里起什么作用？",{
    "sentence":"The staff must be inside.","pieces":["对工作人员提出要求","从声音推测有人","报告刚才的见闻"],"answer":"对工作人员提出要求","hint":"通知的对象读了以后，需要照着做吗？","gloss":"staff 工作人员 · inside 在室内"
  });
  say("counter","换成你在门外听到里面有人讨论，又知道只有工作人员有钥匙。现在再听。",["门外 · 听见讨论声"],1.14);
  read("staff","The staff must be inside.",["The staff must be inside."],0.85);
  say("counterZh","工作人员一定在里面。词没换，前面提供的信息换了。读到这里，问问自己，谁需要照做？如果没有，看看前面给了什么推测的依据。",["The staff *must be inside*.::推测"],1.52);
}
