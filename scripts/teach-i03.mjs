export function teachI03({part,say,read,ask}){
  part("主语可以是一件事");
  say("begin","昨天的比赛爆出冷门。先用一个名词告诉同事，什么让我们吃惊。",["体育新闻 · 爆冷"],1.14);
  read("result","The result surprised us.",["The result surprised us."],0.85);
  say("meaning","比赛结果让我们吃惊。结果是主语，后面说这个结果带来了什么感受。",["*The result* surprised us."],1.39);
  read("change","That our team won surprised us.",["That our team won surprised us."],0.85);
  say("whole","我们队获胜这件事让我们吃惊。后面让我们吃惊几个词没动，前面的结果换成了一整件事。",["The result surprised us."],1.62);
  say("subject","从句像原来的名词一样占着主语的位置，就叫主语从句。这里开头的连接词要保留，帮我们认出整个主语从哪里开始。",["*That our team won* surprised us.::主语从句"],1.5);
  ask("check1","找整件事","subject","图书馆收到迟来的好消息。请圈出让我们高兴的完整主语。",{
    "sentence":"That the books finally arrived pleased us.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-4","hint":"是书本身，还是书终于到了？从句首的连接词读到到达。","gloss":"finally 终于 · arrive 到达 · please 使高兴"
  });
  read("books","That the books finally arrived pleased us.",["That the books finally arrived pleased us."],0.85);
  say("event","书终于到了，我们为这件事高兴。开头的从句要读到到达为止，后面才说我们有什么感受。",["*That the books finally arrived* pleased us."],1.52);

  part("主句谓语在整段主语之后");
  say("again","回到比赛那一句。两个动词挨得很近，哪个才说出消息的影响？",["That our team won surprised us."],1.14);
  say("inner","第一个动作是赢。谁赢了？我们队。它跟队伍配对，在从句里面。",["That our team *won* surprised us."],1.44);
  say("outer","第二个是让人吃惊。这次问什么让人吃惊，回答是我们队赢了这件事。所以它才是主句的谓语。",["That our team won *surprised* us."],1.62);
  ask("check2","穿过两个动作","outer","报告里先后提到两件事。请点出主句中表达老师感受的那个动词。",{
    "sentence":"That Jo stayed and helped impressed the teacher.","selection":{},"answer":"@5","hint":"留下和帮忙都属于乔做的事。把它们一起当成这件事，再往后读。","gloss":"stay 留下 · help 帮忙 · impress 给…留下深刻印象"
  });
  read("teacher","That Jo stayed and helped impressed the teacher.",["That Jo stayed and helped impressed the teacher."],0.85);
  say("action","乔留下来帮忙，让老师印象深刻。里面两个动作共用乔这个主语。外面的动词评价的是整个表现。",["That Jo stayed and helped *impressed* the teacher."],1.56);

  part("从句作主语时的一致");
  say("rule","从句里面有好几个人，外面的动词是不是就得用复数？",["名单出来了"],1.14);
  read("full","That two players are missing is a problem.",["That two players are missing is a problem."],0.85);
  say("state","两名队员没到，这是个问题。里面说两个人，动词用复数。外面把缺人看作一件事，动词用单数。",["That two players *are* missing *is* a problem."],1.66);
  say("wrap","像这样，整个陈述从句当一个主语，谓语通常用单数。口语里，人们也常把这么长的主语往后放。",["*That two players are missing* is a problem."],1.5);
}
