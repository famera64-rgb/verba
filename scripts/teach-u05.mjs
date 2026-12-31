export function teachU05({part,say,read,ask}){
  part("共同主语和陪同信息");
  say("intro","值班表上有两个人。同样是他们一起来，句子的重心却可以不同。",["最后一班 · 接待台"],1.14);
  read("pair","Mia and Ben are at the desk.",["Mia and Ben are at the desk."],0.85);
  say("plural","米娅和本都在服务台。两个人用和连起来，一起作主语，后面的动词就用复数形式。",["*Mia and Ben* are at the desk."],1.46);
  read("with","Mia, together with Ben, is at the desk.",["Mia, together with Ben, is at the desk."],0.85);
  say("single","米娅和本一起在服务台。现在句子主要说米娅，中间插入一段，补充谁陪着她。",["Mia, ~together with Ben~, is at the desk."],1.46);
  say("remove","试着把陪同的那部分先轻轻读过，只看米娅一个人，后面就用单数。",["*Mia*, ~together with Ben~, *is* at the desk."],1.58);
  ask("check1","抓住主语","single","换一换出场顺序。现在动词该用哪一个形式？",{
    "sentence":"Two helpers, together with the guide, ___ ready.","pieces":["are","is","be"],"answer":"are","hint":"先轻读两处逗号之间的陪同说明。剩下的主语有几位？","gloss":"guide 向导 · helper 助手 · ready 准备好的"
  });
  read("guide","Two helpers, together with the guide, are ready.",["Two helpers, together with the guide, are ready."],0.85);
  say("g","两位助手和向导一起准备好了。现在主语是两位助手。离动词近的向导只是陪同的人。",["*Two helpers*, ~together with the guide~, *are* ready."],1.6);

  part("选择关系中的一致");
  say("or","如果值班只要其中一方来呢？这时可以用表示选择的连接词。",["每次一方到岗"],1.14);
  read("either","Either Mia or Ben is on duty.",["Either Mia or Ben is on duty."],0.85);
  say("two","要么米娅，要么本值班。两个选项各是一人，动词用单数。",["Either Mia or Ben *is* on duty."],1.48);
  read("mixed","Either the guide or the drivers are on duty.",["Either the guide or the drivers are on duty."],0.85);
  say("close","要么向导值班，要么司机们值班。两边单复数不同时，常按离动词近的那一项来配。这里靠近的是司机们。",["Either the guide or *the drivers are* on duty."],1.56);
  read("reorder","Either the drivers or the guide is on duty.",["Either the drivers or the guide is on duty."],0.85);
  say("change","交换顺序，向导靠近动词，常用单数。实际写作觉得别扭时，也可以换成更顺口的说法。",["Either the drivers or *the guide is* on duty."],1.57);
  read("simple","Either the drivers or the guide will be on duty.",["Either the drivers or the guide will be on duty."],0.85);
  say("plain","将由司机们或者向导值班。说未来的安排，这样写也避开了单复数的选择。",["Either the drivers or the guide *will be* on duty."],1.51);
}
