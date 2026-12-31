export function teachN10({part,say,read,ask}){
  part("先确认原文说了什么");
  say("open","游泳队明天有训练。你要把今天的新闻转给队友，先听广播里这句话。",["训练群 · 泳池临时关闭"],1.14);
  read("news","According to a local reporter, the pool was shut down this morning.",["According to a local reporter, the pool was shut down this morning."],0.85);
  say("newsZh","据当地一位记者报道，泳池今天上午关闭了。什么时候关的，我们知道了。是谁关的呢？",["According to a local reporter, *the pool was shut down this morning*."],1.43);
  say("source","记者提供消息，未必参与了关门。原句把泳池放在前面，用被动语态说它被关闭，没有交代谁关的。",["*According to a local reporter*, the pool was shut down this morning."],1.48);
  say("name","我们把发出动作的一方叫施事。原文没写明，转述时可以先把这件事说清楚。",["The pool was shut down this morning.::执行者尚不清楚"],1.44);
  ask("check1","核对第一条消息","source","队友又发来一张截屏。单看这句话，关于谁作决定，能确认到哪一步？",{
    "sentence":"The coach reported the cancellation of practice.","pieces":["教练决定取消训练","训练由泳池方面取消","只知道教练告知了消息"],"answer":"只知道教练告知了消息","hint":"「通知」和「取消」是两件事。哪一件明确写了是谁做的？","gloss":"coach 教练 · report 告知 · practice 训练"
  });
  read("coach","The coach reported the cancellation of practice.",["The coach reported the cancellation of practice."],0.85);
  say("coachZh","教练通知大家训练取消了。教练是通知的人，后面的取消却是个名词，没有带出是谁作了决定。",["The coach *reported* the cancellation of practice."],1.55);

  part("用后文补上确切的角色");
  say("update","过了一会儿，广播补上了第二句话。这次，你能把消息写得更具体吗？",["广播更新 · 同一座泳池"],1.14);
  read("manager","The pool manager made the decision after a safety check.",["The pool manager made the decision after a safety check."],0.85);
  say("managerZh","泳池经理在安全检查后作出了这个决定。这里说的决定，接的就是上文关闭泳池的事。",["The pool was shut down this morning.","The pool manager made *the decision* after a safety check."],1.53);
  say("limit","现在可以说经理决定闭馆。至于是谁亲手锁了门，报道仍然没有说。",["The pool manager *made the decision*.::决定闭馆 ≠ 亲手锁门"],1.5);
  say("agent","也有把执行者直接写进被动句的。听听后来谁检查了泳池。",["下午 · 再次检查"],1.14);
  read("engineers","The pool was inspected by two engineers.",["The pool was inspected by two engineers."],0.85);
  say("engineersZh","泳池由两位工程师检查过了。这里，动词后面明确说出了做检查的人。",["The pool was inspected *by two engineers*."],1.52);
  ask("check2","换一则通告","limit","这次广播提到的是球赛。是谁作出了推迟比赛的决定？",{
    "sentence":"A reporter broke the news. Both teams decided to delay the game.","pieces":["那位记者","两支球队","广播电台"],"answer":"两支球队","hint":"分别找出发布消息和决定推迟的主语。","gloss":"break the news 告知消息 · decide 决定 · delay 推迟"
  });
  read("delay","Both teams decided to delay the game.",["Both teams decided to delay the game."],0.85);
  say("delayZh","两队决定推迟比赛。找到每个动作各自的主语，消息来自谁，决定又出自谁，就分清了。",["*Both teams* decided to delay the game."],1.6);
}
