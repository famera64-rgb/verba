export function teachF06({part,say,read,ask}){
  part("地点和动作对象");
  say("hello","朋友带你走到一个公园门口。两句话说的都是这座公园，可它在后面做的工作不一样。",["老朋友 · 公园门口"],1.14);
  read("visit","This is the park we visited.",["This is the park we visited."],0.85);
  say("visitZh","这是我们参观过的公园。我们参观了什么？公园直接接在参观这个动作后面，作宾语。",["This is the park *we visited*."],1.51);
  say("word","按前面综合课的方法，可以补一个作宾语的关系代词，也可以把它省去。",["the park *that* we visited","the park we visited"],1.52);
  read("meet","This is the park where we met.",["This is the park where we met."],0.85);
  say("meetZh","这是我们见面的公园。现在没有人去见公园。我们在公园里见面，公园提供的是地点。",["This is the park *where* we met."],1.5);
  say("where","所以，看见地点名词，先把它放回去。缺在哪里的时候，可以用这个表示地点的关系副词。",["We visited *the park*.","We met *in the park*."],1.58);
  ask("check1","选择关系","where","两位同学讨论图书馆。哪一句要把「在图书馆里」放回去才符合原意？",{
    "sentence":"A  the library we designed\nB  the library where we studied together","pieces":["A","B"],"answer":"B","hint":"先问设计的是哪座建筑，再问学习发生在哪里。","gloss":"library 图书馆 · design 设计 · study 学习"
  });
  read("library","This is the library where we studied together.",["This is the library where we studied together."],0.85);
  say("libraryZh","这是我们一起学习过的图书馆。在图书馆里学习，地点能放回来。而设计图书馆，图书馆本身就是对象。",["This is the library *where* we studied together."],1.55);

  part("时间和动作对象");
  say("time","换成日期也一样。先把某一天放回后面，看看它做什么。",["纪念日 · 两种说法"],1.14);
  read("day","I remember the day when we met.",["I remember the day when we met."],0.85);
  say("then","我记得我们见面的那一天。我们在那天见面，缺的是时间关系，可以用表示时间的关系副词。",["I remember the day *when* we met."],1.45);
  read("choose","I remember the day we chose.",["I remember the day we chose."],0.85);
  say("chosen","我记得我们选的那一天。选了什么？选的是那个日子。现在它是选择的对象。",["I remember the day *we chose*."],1.6);
  ask("check2","订活动日","chosen","同样说一个日子，哪一处横线要表达「在那一天」？",{
    "sentence":"A  the day … we arrived\nB  the day … we chose for the show","pieces":["A","B"],"answer":"A","hint":"到达是在哪天？为演出选的又是哪天？分别把日期放回去读。","gloss":"chose 选择了 · arrive 到达 · show 演出"
  });
  read("arrived","The day when we arrived.",["The day when we arrived."],0.85);
  say("arriveZh","我们到的那天。到达发生在那一天，而另一组里，日子本身就是选定的对象。",["the day *when* we arrived"],1.5);

  part("原因和理由");
  say("why","地点、时间以外，还有一种常见关系。听听朋友解释为什么迟到。",["约见 · 迟到的原因"],1.14);
  read("reason","Do you know the reason why he was late?",["Do you know the reason why he was late?"],0.85);
  say("reasonZh","你知道他迟到的原因吗？后面说他迟到，缺的是为什么。这个关系副词常跟在表示原因的名词后面。",["Do you know the reason *why* he was late?"],1.46);
  read("cite","I heard the reason he gave.",["I heard the reason he gave."],0.85);
  say("end","我听到了他给出的理由。给出了什么？理由是给出的对象。判断前先还原，别只看前面是地点、时间还是原因。",["I heard the reason *he gave*."],1.6);
}
