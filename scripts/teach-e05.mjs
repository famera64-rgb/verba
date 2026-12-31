export function teachE05({part,say,read,ask}){
  part("两端都包括");
  say("doors","今天轮到我们给访客指路。两个入口，究竟能用几个？",["开馆前 · 两个入口"],1.14);
  read("both","Both the front door and the side door are open.",["Both the front door and the side door are open."],0.85);
  say("open","前门和侧门都开着。前面有个表示两者都的词，读到它，往后读，找找它的搭档。",["*Both* the front door and the side door are open."],1.37);
  say("second","看这两个小词，一前一后，各自带出一个入口。两项合起来，都符合开着这个条件。",["*Both* the front door *and* the side door are open."],1.6);
  read("jobs","Mia both prints tickets and checks bags.",["Mia both prints tickets and checks bags."],0.85);
  say("work","米娅既打印票，也检查包。成对的连接词还可以带出两个动作，这次要从打印一直读到票。",["Mia both *prints tickets* and checks bags."],1.48);
  ask("check1","两份职责","work","同事还要做什么？圈出第二项完整工作，从动作开始。",{
    "sentence":"She both answers calls and helps new visitors.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@5-7","hint":"接电话是第一项。找到另一项的动作，带上帮助的对象。","gloss":"answer calls 接电话 · visitor 访客"
  });
  read("help","She both answers calls and helps new visitors.",["She both answers calls and helps new visitors."],0.85);
  say("helpline","她既接电话也帮助新来的访客。两端都从动作开始，后面各自带着对象。",["She both answers calls and *helps new visitors*."],1.5);

  part("给出两种选择");
  say("choice","换到闭馆时间。听一听，工作人员是叫你跑两个地方吗？",["闭馆 · 交回钥匙"],1.14);
  read("either","Leave the key either at the desk or in the box.",["Leave the key either at the desk or in the box."],0.85);
  say("options","把钥匙放在服务台，或者放到盒子里。现在换成一对表示选择的词，两种交还办法选一种。",["Leave the key *either* at the desk *or* in the box."],1.53);
  read("verb","You can either call us or send a message.",["You can either call us or send a message."],0.85);
  say("phone","你可以给我们打电话，或者发消息。这里共用前面的可以，两个选项分别从动作开始。",["You can either *call us* or *send a message*."],1.42);
  ask("check2","确认接待方式","phone","新通知里，哪两种办法可以任选一种？",{
    "sentence":"Please either book online or pay at the door.","pieces":["上网预约和打电话","上网预约和到门口付款","必须先预约再到门口付款"],"answer":"上网预约和到门口付款","hint":"先读到第一个动作的方式，再找第二个动作发生的地点。","gloss":"book 预约 · online 在网上 · pay 付款"
  });
  read("sign","Please either book online or pay at the door.",["Please either book online or pay at the door."],0.85);
  say("signzh","请在线预约或到门口付款。两种途径摆在一起供选择，没要求你按顺序做两遍。",["Please either book online or pay at the door."],1.44);

  part("两端都排除");
  read("neither","Neither the shop nor the café is open.",["Neither the shop nor the café is open."],0.85);
  say("none","商店和咖啡馆都没开。这两个词合起来，把两个地点都排除了。",["*Neither* the shop *nor* the café is open."],1.5);
  say("recall","成对的词，先把搭档找齐，再看告诉你的是两项都有、给出选择，还是两项都没有。",["both … and …::两者都","either … or …::两种选择","neither … nor …::两者都不"],1.7);
}
