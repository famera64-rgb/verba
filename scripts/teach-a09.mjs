export function teachA09({part,say,read,ask}){
  part("连词连接相同位置的成分");
  say("opening","上次看展览公告，我们先找谁要做什么。今天来排班，看看同一个小词，能把什么连起来。",["展厅开放日 · 早班"],1.14);
  read("people","Mia and Leo greet visitors.",["Mia and Leo greet visitors."],0.85);
  say("talk","米娅和利奥接待访客。谁来接待？两个人的名字合起来当主语，中间那个表示并列的小词，叫作连词。",["Mia *and* Leo greet visitors."],1.28);
  say("link","找它连接的范围，可以先试试左右两边能不能回答同一个问题。这里，两边都回答谁来接待。",["Mia and Leo greet visitors."],1.48);
  read("objects","They hand out maps and name tags.",["They hand out maps and name tags."],0.85);
  say("items","他们发地图和姓名牌。发什么？第二样东西用了两个词，得把它当成一组。",["They hand out maps and *name tags*."],1.3);
  say("compare","连词两边的成分要在句子里做同样的工作，长度可以不一样。",["They hand out maps and name tags."],1.55);
  ask("check1","核对早班","link","值班表上有哪两位？圈出连词右边那一位的完整称呼。",{
    "sentence":"The guide and her young assistant open the hall.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@3-5","hint":"谁来开门？从表示是谁的那个词开始，读到这个人的身份。","gloss":"guide 向导 · assistant 助手 · hall 大厅"
  });
  read("answer","The guide and her young assistant open the hall.",["The guide and her young assistant open the hall."],0.85);
  say("assistant","向导和她的年轻助手一起打开大厅的门。一个是向导，一个是她的年轻助手，开门是他们共同做的事。",["The guide and *her young assistant* open the hall."],1.58);

  part("动作和完整分句");
  read("action","Mia opens the door and checks the lights.",["Mia opens the door and checks the lights."],0.85);
  say("act","米娅开门，又检查灯光。名字只有一个，左右两组都在回答她做什么。",["Mia opens the door and checks the lights."],1.6);
  read("change","Mia opens the door and Leo checks the lights.",["Mia opens the door and Leo checks the lights."],0.85);
  say("inside","现在，米娅开门，利奥检查灯光。后面多了一个名字，第二件事有了自己的主语。",["Mia opens the door and *Leo* checks the lights."],1.35);
  say("clause","像这样，各自有谁、做什么，两边就是两个分句。找范围时，别把第二个人落在外面。",["Mia opens the door and Leo checks the lights."],1.56);
  ask("check2","换班记录","clause","换成夜班记录。圈出连词左边能独立交代一件事的全部文字。",{
    "sentence":"Two guards arrive and the guide leaves.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-2","hint":"把谁来了和做了什么一起读。不必带上连接两件事的那个词。","gloss":"guard 保安 · arrive 到达 · leave 离开"
  });
  read("arrival","Two guards arrive and the guide leaves.",["Two guards arrive and the guide leaves."],0.85);
  say("arr","两名保安到了，向导离开。人数和身份都属于第一件事。",["*Two guards arrive* and the guide leaves."],1.58);

  part("并列、选择和转折");
  say("relation","确定两端以后，再读读两边是什么关系。接待台上有这样一句。",["接待台 · 两条参观路线"],1.14);
  read("routes","Choose the garden or the tower.",["Choose the garden or the tower."],0.85);
  say("pick","选花园或者塔。这里告诉你有两条路线可选。",["Choose the garden *or* the tower."],1.4);
  read("close","The garden is open, but the tower is closed.",["The garden is open, but the tower is closed."],0.85);
  say("contrast","花园开着，塔却关闭了。这个连词带出转折，两边依然各讲一件事。",["The garden is open, *but* the tower is closed."],1.5);
  say("final","以后遇到连词，先问两边在回答什么，再看有没有各自的主语和动作。",["对应的内容 "," 两边的关系"],1.45);
}
