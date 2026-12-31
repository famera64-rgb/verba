export function teachA10({part,say,read,ask}){
  part("时间词后接名词短语");
  say("plan","值班表写着，午饭前交回钥匙。先听一遍，再看看这个时间是怎样说出来的。",["钥匙交接 · 看时间"],1.14);
  read("lunch","Return the keys before lunch.",["Return the keys before lunch."],0.85);
  say("noun","午饭前交回钥匙。表示在什么之前的词，后面跟着一个名词，午饭。在这里，它作介词。",["Return the keys *before lunch*.::介词短语"],1.38);
  read("trip","Return the keys before the morning tour.",["Return the keys before the morning tour."],0.85);
  say("long","上午的参观活动开始前交回钥匙。这次后面有三个词，中心仍然是参观活动这个名词。",["Return the keys before *the morning tour*."],1.32);
  say("how","所以，不能按长短来判断。要看看后面这一组，是给一件事起了名字，还是把发生的事说了出来。",["before lunch","before *the morning tour*"],1.58);

  part("时间词引导有主谓的从句");
  read("leave","Return the keys before you leave.",["Return the keys before you leave."],0.85);
  say("who","离开前交回钥匙。现在后面有了你，还有你做的动作，离开。两者构成一组主谓。",["Return the keys before *you leave*."],1.32);
  say("when","加上前面表示时间的连接词，这一组就成了时间从句。它要依附交回钥匙这件事，告诉你什么时候交。",["Return the keys *before you leave*.::从属连词引出时间从句"],1.48);
  say("side","对照一下。上面用名词说时间，下面用一件事说时间。开头是同一个词，在这里的用法却不一样。",["before *lunch*","before *you leave*"],1.8);
  ask("check1","看后面的结构","side","取包通知有两种写法。哪一句用一组主谓来交代时间？",{
    "sentence":"A  Pick up your bag after the show.\nB  Pick up your bag after the show ends.","pieces":["A","B"],"answer":"B","hint":"两句都有演出。哪一句还告诉你演出怎么了？","gloss":"pick up 取走 · show 演出 · end 结束"
  });
  read("bag","Pick up your bag after the show ends.",["Pick up your bag after the show ends."],0.85);
  say("bags","演出结束之后取包。演出是主语，结束是它的谓语。另一句只写演出这个名词。",["after the show","after *the show ends*"],1.55);

  part("时间成分放在句首");
  say("place","时间也可以先说。我们跟着这两条日程往下读。",["傍晚 · 闭馆安排"],1.14);
  read("dinner","After dinner, we lock the gate.",["After dinner, we lock the gate."],0.85);
  say("short","晚饭后，我们锁大门。晚饭是一个名词，后面的我们锁门是另外一组，别借过来一起算。",["*After dinner*, we lock the gate."],1.35);
  read("finish","After the visitors leave, we lock the gate.",["After the visitors leave, we lock the gate."],0.85);
  say("before","访客走后，我们锁大门。离开有自己的主语，锁门也有。先把时间从句读完，再去找主要的事。",["*After the visitors leave*, we lock the gate."],1.48);
  ask("check2","读到哪儿","finish","核对新日程。请圈出完整的时间从句，带上开头的连接词。",{
    "sentence":"Before the last bus arrives, the shop closes.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-4","hint":"从时间关系开始，读完是哪辆车、它做了什么。","gloss":"last 最后一班 · bus 公交车 · arrive 到达 · close 关门"
  });
  read("bus","Before the last bus arrives, the shop closes.",["Before the last bus arrives, the shop closes."],0.85);
  say("busZh","末班车到达前，商店就关门了。车到达是一件事，店关门又是另一件事。",["*Before the last bus arrives*, the shop closes."],1.5);
}
