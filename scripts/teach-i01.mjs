export function teachI01({part,say,read,ask}){
  part("一句话放进宾语位置");
  say("studio","你来帮校报整理采访。记者问，游泳馆今天开不开？先听馆长怎么回答。",["采访现场 · 泳池开放时间"],1.14);
  read("said","The pool is open.",["The pool is open."],0.85);
  say("fact","泳池开着。这句话可以单独说出来。写成报道时，我们还想把消息来源留在前面。",["“The pool is open.”"],1.32);
  read("report","The manager says that the pool is open.",["The manager says that the pool is open."],0.85);
  say("voice","馆长说泳池开着。先读到馆长说，谁在说，到这儿我们就知道了。",["*The manager says* that the pool is open."],1.36);
  say("thing","说了什么？把原来的整句话接到说后面。前面加上板书里的这个连接词，从这里一直读到句末，整体作宾语。",["“The pool is open.”"],1.56);
  say("object","以前，宾语可以是一个名词。现在，连同后面的一组主谓，整个从句都在回答同一个问题。",["I know *the answer*.","I know *that the pool is open*."],1.52);
  ask("check1","记录消息","thing","换一份新闻。连同连接词，圈出校长说的全部内容，别漏掉否定。",{
    "sentence":"The principal says that the library is not closing.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@3-8","hint":"先读到校长说。后面的内容里，图书馆是主语，它到底关不关？","gloss":"principal 校长 · library 图书馆 · close 关闭"
  });
  read("notice","The principal says that the library is not closing.",["The principal says that the library is not closing."],0.85);
  say("not","校长说图书馆不会关闭。句子开头交代谁说的，后面一整段才是报道的内容。漏掉否定，新闻就写反了。",["The principal says *that the library is not closing*."],1.53);

  part("引导词和从句内部的主谓");
  say("words","回到馆长说的那句话。刚才多加的小词，在后面做动作吗？",["The manager says *that* the pool is open."],1.35);
  say("inside","单看后半句，泳池是主语，开着是它的状态。句子已经能说完整。这里的连接词用来引出内容，自己不当主语或宾语。",["The manager says that *the pool is open*."],1.53);
  say("compare","回想一下上一章。说到昨天关闭的泳池，关闭这个动作需要一个主语。这时，关系词接手了泳池的位置。",["the pool *that closed yesterday*::昨天关闭的泳池"],1.5);
  ask("check2","听清谁做","inside","查一条招募消息。真正负责接待的是谁？请点出原文里的名词。",{
    "sentence":"The coach says that volunteers will welcome guests.","selection":{},"answer":"@4","hint":"谁在说这条消息？从连接词后重新出发，谁将要接待？","gloss":"coach 教练 · volunteer 志愿者 · welcome 接待"
  });
  read("guests","The coach says that volunteers will welcome guests.",["The coach says that volunteers will welcome guests."],0.85);
  say("doer","教练说志愿者会接待客人。教练是消息来源，志愿者才是从句里做事的人。",["The coach says that *volunteers* will welcome guests."],1.58);

  part("说话、想法和事实");
  say("believe","除了说，我们还能把一个想法放到相信、认为这些动词后面。",["校报 · 赛前预测"],1.14);
  read("think","I think that our team will win.",["I think that our team will win."],0.85);
  say("guess","我觉得我们队会赢。后面是我想的内容。写报道时也要保留这是我的判断，不能把它当成比赛结果。",["I think *that our team will win*."],1.54);
  say("end","碰到这样的句子，先读消息来自谁，再读完整的内容。里面还可以有另一组人、动作和时间。",["主句 · 谁说或谁认为","宾语从句 · 说了什么，怎么想"],1.53);
}
