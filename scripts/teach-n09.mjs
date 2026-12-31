export function teachN09({part,say,read,ask}){
  part("从例子回到类别");
  say("opening","社区中心在办儿童活动，向大家募集物品。你有一盒蜡笔，先听第一条通知。",["社区活动 · 募集物品"],1.14);
  read("listen","We need art supplies such as pencils and brushes.",["We need art supplies such as pencils and brushes."],0.85);
  say("zh","我们需要绘画用品，比如铅笔和画笔。先找到这一组，绘画用品，它给了一个大范围。",["We need *art supplies* such as pencils and brushes."],1.48);
  say("examples","接着，这两个词带出例子。铅笔和画笔都能放进刚才那一类。",["We need art supplies *such as* pencils and brushes."],1.4);
  say("ask","那盒蜡笔呢？它也属于绘画用品。通知没有直接提到它，可也没有说只收这两样。",["We need art supplies such as *pencils and brushes*.::列出例子，范围可能更大"],1.45);
  say("action","如果要专程跑一趟，最好先问问工作人员收不收。",["Can I bring crayons?"],1.14);
  read("question","Can I bring crayons?",["Can I bring crayons?"],0.85);
  say("answer","我能带蜡笔来吗？分清哪些是明说的，哪些需要确认，这就是读懂通知。",["Can I bring *crayons*?"],1.44);

  part("有两组例子的清单");
  say("more","新版通知里，又多了一类需要的东西。这次，给每组例子找对位置。",["新版通知 · 两类物品"],1.14);
  read("pair","We need books such as comics and games such as chess.",["We need books such as comics and games such as chess."],0.85);
  say("pairZh","我们需要书，比如漫画书。还需要游戏，比如国际象棋。先找两次引出例子的地方。",["We need books *such as* comics and games *such as* chess."],1.44);
  say("scope","先看上面，漫画书是书的一种。再读下面，国际象棋是游戏的一种。两行分别带着自己的例子。",["books such as *comics*","games such as *chess*"],1.55);
  ask("check1","找到整组类别","scope","场地安排换了一组例子。圈出羽毛球在这条通知里归入的完整类别，不带举例词。",{
    "sentence":"Try board games such as chess and indoor sports such as badminton.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@7-8","hint":"先从羽毛球往前找到引出它的那组词。再看哪一种运动是这里的类别。","gloss":"board game 桌游 · indoor 室内的 · badminton 羽毛球"
  });
  read("sport","Try board games such as chess and indoor sports such as badminton.",["Try board games such as chess and indoor sports such as badminton."],0.85);
  say("sportZh","试试国际象棋这样的桌游，还有羽毛球这样的室内运动。这里要保留室内这个范围。",["board games such as chess","*indoor sports* such as badminton"],1.58);
  say("other","现在看一条只有一组例子的通知。",["活动结束 · 补充物品"],1.14);
  read("snack","Please bring snacks and drinks such as tea or juice.",["Please bring snacks and drinks such as tea or juice."],0.85);
  say("snackZh","请带些零食和饮品，比如茶或果汁。茶和果汁都是饮品。别把整张清单上的每个词都当成同一类。",["Please bring snacks and *drinks* such as tea or juice."],1.53);
}
