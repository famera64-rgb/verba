export function teachP01({part,say,read,ask}){
  part("主句的动作与中间的说明");
  say("lead","包裹到了。寄件人问你，能从这句话里看出包裹是哪天寄的吗？先听一遍。",["一件包裹 · 两个时间？"],1.14);
  read("parcel","The parcel that arrived this morning was sent from Rome.",["The parcel that arrived this morning was sent from Rome."],1.36);
  ask("check1","判断时间","parcel","今天早上发生了哪件事？",{
    "sentence":"The parcel that arrived this morning was sent from Rome.","pieces":["包裹寄出","包裹送达","两件事都在今早"],"answer":"包裹送达","hint":"两个动作之间夹着时间，试着从前往后读到时间这里停一下。","gloss":"parcel 包裹 · arrive 到达 · send 寄"
  });
  say("name","今早送到的那个包裹，是从罗马寄出的。先看开头，说的是一个包裹。",["*The parcel* that arrived this morning was sent from Rome."],1.18);
  say("which","哪个包裹呢？今早到的那个。这几个词连起来，帮我们认出是哪一个。",["The parcel *that arrived this morning* was sent from Rome."],1.27);
  say("raise","先把这段说明托起来，看看两边合在一起，说了什么。",["The parcel was sent from Rome.::暂放 · that arrived this morning"],1.35);
  read("bare","The parcel was sent from Rome.",["The parcel was sent from Rome.::暂放 · that arrived this morning"],1.15);
  say("sent","包裹是从罗马寄出的。注意，表示「被寄出」要把这两个词连起来看。它们一起作主句的谓语动词组。",["The parcel *was sent* from Rome.::暂放 · that arrived this morning"],1.47);
  say("back","再把说明放回去。现在，完整的主语，要从包裹一直读到今天早上。",["The parcel that arrived this morning was sent from Rome."],1.48);
  say("whole","说的是「今早到的那个包裹」。这里面已经有一个动作了。",["*The parcel that arrived this morning* was sent from Rome."],1.3);
  say("time","早上说的是到达。至于哪天寄的，原文没交代。",["The parcel that *arrived this morning* was sent from Rome."],1.34);

  part("完整主语和主句谓语");
  say("guide","你也试一试。先只找主句里的动作，别把中间的说明算进去。",["快递进度 · 另一件货"],1.14);
  read("books","The books that we paid for last week were shipped yesterday.",["The books that we paid for last week were shipped yesterday."],0.85);
  ask("check2","圈全动词组","books","哪一组词一起说书被寄出了？请圈出来。",{
    "sentence":"The books that we paid for last week were shipped yesterday.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@8-9","hint":"表示「被寄出」，要把表示过去的助动词也带上。","gloss":"pay for 付款购买 · ship 发货"
  });
  say("paid","上周我们付了书款。书是昨天发出的。先看到的动作说的是我们付款。",["The books that we *paid for* last week were shipped yesterday."],1.25);
  say("shipped","回到前面的书，你就能读出，书被寄出了。这才是主句在说的动作。",["~The books~ that we paid for last week *were shipped* yesterday."],1.28);
  say("new","最后这一单，主语和主句里的动词，交给你自己找。先找哪一组都行。",["物流通知 · 核对两处信息"],1.14);
  read("bike","The bikes that we ordered in June were delivered today.",["The bikes that we ordered in June were delivered today."],1.2);
  ask("check3","独立拆句","bike","在通知里圈出完整主语和主句的谓语动词组。",{
    "sentence":"The bikes that we ordered in June were delivered today.","kind":"structure","parts":[{"label":"完整主语","start":0,"end":6,"hint":"把「我们六月订的」接在自行车后面，再一起圈起来。","why":"这整组词说的是哪批车。","near":{"@0-1":"找到了中心词。哪一批车呢？把后面的说明也带上。","@2-6":"这是给车加的说明，还要接回它说的是哪样东西。"}},{"label":"主句谓语","start":7,"end":8,"hint":"表示「被送到」要连同助动词，时间词留在外面。","why":"这两个词一起告诉我们车被送到了。","near":{"@8":"少了一个词。把前面帮助表示「被送到」的词也圈上。","@7-9":"今天是送达的时间，把时间留在圈外。","@4":"订购是我们做的，主句说的是车怎么样了。"}}],"hint":"先看今天送到了什么，再把能说明是哪一批的词接回去。","gloss":"order 订购 · deliver 送达"
  });
  say("final","六月份订的那批自行车，今天送到了。六月说的是订车，今天说的是送到。",["The bikes that we ordered *in June*","were delivered *today*."],1.4);
  say("wrap","句子里有好几个动作，先看整句在说什么。读通了主干，再把中间的说明接回原处。",["*The bikes that we ordered in June*::说的是哪一批车","*were delivered* today.::主句告诉我们，车送到了"],1.36);
}
