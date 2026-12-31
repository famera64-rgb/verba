export function teachO08({part,say,read,ask}){
  part("预测中的可能与肯定");
  say("lead","校报记者赶着交稿。文章太长，标题只能留几个词。咱们帮她看看，删掉什么会改变意思。",["校报 · 删短一条标题"],1.14);
  read("may","The new route may save time.",["The new route may save time.","The new route will save time."],1.15);
  say("mayZh","新路线可能会省时间。试试把中间那个词换一下。",["The new route *may* save time.","The new route will save time."],1.15);
  read("will","The new route will save time.",["The new route may save time.","The new route *will* save time."],1.17);
  say("strong","新路线会省时间。两句都在预测未来，第二句说得更肯定。两句都没有说，已经省下了时间。",["The new route ~may~ save time.","The new route *will* save time."],1.42);
  say("trial","如果试过之后，报告这样写，情况就不一样了。",["一次实际测量"],1.14);
  read("real","The new route saved us five minutes yesterday.",["The new route saved us five minutes yesterday."],0.85);
  say("when","昨天走新路线，我们省了五分钟。说的是哪一天，省了多长时间，都有具体记录。",["The new route *saved us five minutes yesterday*."],1.3);
  ask("check1","校对标题","may","这份试验报告，适合配哪一个标题？",{
    "sentence":"A new filter could cut noise in classrooms.","pieces":["教室噪声已经降低","新设备必将消除噪声","新设备有望减少教室噪声"],"answer":"新设备有望减少教室噪声","hint":"看看报告是给出了测量结果，还是提出一种可能。","gloss":"filter 过滤装置 · cut 减少 · noise 噪声"
  });
  say("suggest","新装置有望减轻教室里的噪声。标题里哪怕只保留「有望」两个字，也保住了原来的分寸。",["A new filter *could* cut noise in classrooms."],1.21);

  part("倾向和变化的幅度");
  say("next","除了拿不拿得准，还要看，这句话管多大范围。",["公交调查 · 常见情况"],1.14);
  read("often","Buses tend to be crowded on Fridays.",["Buses tend to be crowded on Fridays."],0.85);
  say("oftenZh","星期五，公交车往往比较挤。「往往」说的是一种倾向。碰上一辆空车，跟这句话冲突吗？",["Buses *tend to* be crowded on Fridays."],1.62);
  say("exception","不冲突。换成「每一辆都挤」，空车才成了反例。",["Buses *tend to* be crowded on Fridays.::往往如此，允许例外","*Every bus* is crowded on Fridays.::每一辆都如此"],1.34);
  say("size","再看运行时间。这次要留意变化到底有多大。",["运行记录 · 变化大小"],1.14);
  read("little","Travel times have fallen slightly.",["Travel times have fallen slightly."],0.85);
  say("sizeZh","行程时间确实缩短了，但只短了一点。最后这个词说的是幅度小。",["Travel times have fallen *slightly*."],1.32);
  say("compare","「稍微缩短」和「可能缩短」，能换着用吗？前者说变了多少，后者才说有没有把握。",["Travel times have fallen *slightly*.::已经缩短，幅度小","Travel times *may* fall.::是否会缩短，尚不确定"],1.3);
  say("editor","最后帮她校对另一份记录。留住那个决定变化幅度的词。",["校对一则新消息"],1.14);
  ask("check2","保留变化幅度","sizeZh","编辑写成了「大幅上升」。圈出和这个说法冲突的一组词。",{
    "sentence":"Attendance rose a little in May.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@2-3","hint":"找出表示「一点点」的一组词。","gloss":"attendance 到场人数 · rise 上升"
  });
  say("end","五月，到场人数小幅上升。写短消息时，先看会不会发生，再看适用多广，变化多大。",["Attendance rose *a little* in May.::人数上升了，幅度不大"],1.4);
}
