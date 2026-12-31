export function teachN05({part,say,read,ask}){
  part("给一项研究找出不同角色");
  say("open","市议会想改善学校门口的交通，请学生做了一项调查。你在整理报告，封面上只有一长行字。",["市议会委托 · 学生调查"],1.14);
  read("title","A study of traffic by local students for the city council.",["A study of traffic by local students for the city council."],0.85);
  say("zh","这是本地学生为市议会做的一项交通研究。先找中心词，看看整行说的是什么。",["A *study* ~of traffic by local students for the city council~"],1.53);
  say("topic","一项研究。关于什么？关于交通。把研究这个名词读成动作，就是有人研究交通。",["A study *of traffic* by local students for the city council"],1.44);
  say("author","谁做了这件事？本地学生。原来藏在后面的学生，现在就可以作主语了。",["A study of traffic *by local students* for the city council"],1.47);
  say("reader","最后这一组告诉我们，研究是为市议会做的。你看，几组词挨在一起，却各自回答一个问题。",["A study of traffic by local students *for the city council*"],1.49);
  read("sentence","Local students studied traffic for the city council.",["Local students studied traffic for the city council."],0.85);
  say("sentenceZh","本地学生为市议会研究了交通情况。谁研究、研究什么、为谁研究，都放回句子里了。",["Local students studied traffic for the city council."],1.57);
  ask("check1","给报告署名","author","图书馆收到了另一份报告。请圈出说明「由谁写」的整组词，带上介词。",{
    "sentence":"A report on local parks by two teachers for the school","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@5-7","hint":"写作者不是报告讨论的地方。找到作者，再带上引出作者的词。","gloss":"report 报告 · local parks 本地公园 · teacher 教师"
  });
  read("report","A report on local parks by two teachers for the school.",["A report on local parks by two teachers for the school."],0.85);
  say("reportZh","这是两位老师为学校写的报告。报告谈的是本地公园，写报告的才是两位老师。",["A report on local parks *by two teachers* for the school"],1.61);

  part("看清一层说明接在哪儿");
  say("new","下面这个标题也有两组介词短语，可它们没有直接说明同一个词。",["市政支出 · 标题"],1.14);
  read("repair","The cost of repairs to the bridge.",["The cost of repairs to the bridge."],0.85);
  say("repairZh","修桥的费用。最外面讲的是费用。什么费用呢？维修的费用。",["The *cost* of repairs to the bridge"],1.49);
  say("inner","再往里看。修什么？修桥。所以桥跟着维修，维修连同修的对象，一起说明费用。",["repairs *to the bridge*","The cost *of repairs to the bridge*"],1.66);
  say("check","一个介词也会有不同的读法。听到下面这个请求，留意最后说的是人物还是地点。",["现场勘查 · 碰面"],1.14);
  read("river","Meet me by the river.",["Meet me by the river."],0.85);
  say("riverZh","到河边来找我。刚才介绍作者的介词，这里却表示在旁边。先问整句话在说什么，再决定这组词有什么用。",["Meet me *by the river*."],1.62);
}
