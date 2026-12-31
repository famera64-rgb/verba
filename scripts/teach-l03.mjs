export function teachL03({part,say,read,ask}){
  part("禁止与没有必要");
  say("intro","到展馆门口了，背包里有水，还有一个小本子。听两句规定，看看哪一样得先拿出来。",["入场前 · 水和笔记本"],1.04);
  read("water","You mustn’t bring drinks inside.",["You mustn’t bring drinks inside."],0.85);
  say("waterZh","饮料不准带进去。把缩写拆开看，表示必须的词和否定词在这里合起来表示禁止。",["mustn’t → *must not*","You *mustn’t bring* drinks inside."],1.5);
  read("book","You don’t have to bring a notebook.",["You don’t have to bring a notebook."],0.85);
  say("bookZh","你不用带笔记本。原来是有必要带，现在否定的是这份必要性。带也可以，不带也可以。",["You *don’t have to* bring a notebook."],1.58);
  say("comparison","所以入场前先把水放在外面。笔记本愿意带就带。两个说法里都有否定，给你的选择却不同。",["mustn’t bring::禁止带入","don’t have to bring::不要求带"],1.45);
  ask("check1","检查是否违规","book","另一个展馆写了这条。小林带了自己的耳机，单看这条算违规吗？",{
    "sentence":"You don’t have to bring your own headphones.","pieces":["不算，这条没禁止","算，必须留在外面"],"answer":"不算，这条没禁止","hint":"规定是在取消带耳机的义务，还是在下禁令？","gloss":"own 自己的 · headphones 耳机"
  });
  say("optional","不算。这条通知只说不必自带耳机。它没有说不许带。",["You *don’t have to* bring your own headphones."],1.46);

  part("换成第三人称");
  say("one","同伴要替米娅买票。工作人员提醒了一句。",["儿童免票时段"],0.93);
  read("free","She doesn’t have to buy a ticket.",["She doesn’t have to buy a ticket."],0.85);
  say("freeZh","她不必买票。换成她，用第三人称单数的否定形式，后面表示需要的动词要回到原形。",["She has to buy a ticket.","She *doesn’t have to* buy a ticket."],1.55);
  ask("check2","通知家长","free","本和米娅两人都免票。一起告诉他们不必付款，怎么说？",{
    "sentence":"Ben and Mia ___ pay.","pieces":["mustn’t","don’t have to","doesn’t have to"],"answer":"don’t have to","hint":"把不必和禁止分开。再留意现在说的是几个人。","gloss":"pay 付款"
  });
  read("paid","Ben and Mia don’t have to pay.",["Ben and Mia don’t have to pay."],0.85);
  say("payZh","本和米娅都不必付款。这次说的是两个人，否定助动词也跟着变。",["Ben and Mia *don’t have to* pay."],1.46);

  part("从证据推出不可能");
  say("guess","再来听一个门口的小插曲。有人指着远处说那是本，可本就在我身边。",["本就在我旁边"],1.16);
  read("impossible","That can’t be Ben.",["That can’t be Ben."],0.85);
  say("why","那不可能是本。这次没有人发指令，而是在根据眼前的证据，排除一种可能。",["That *can’t be* Ben.::推断不可能"],1.45);
  read("ban","You can’t park here.",["You can’t park here."],0.85);
  say("banZh","这里不能停车。把同一个词放进停车管理的语境，又可以用来告诉别人不允许做什么。",["You *can’t park* here.::不允许"],1.42);
  ask("check3","从情境判断","impossible","今天周三，展馆只在周末开放。同伴看着紧闭的大门这样说。他的意思是？",{
    "sentence":"It can’t be open today.","pieces":["今天一定禁止开门","有人不必来","推测今天不可能开门"],"answer":"推测今天不可能开门","hint":"同伴有没有在给场馆下命令？他知道什么情况？","gloss":"open 开放 · today 今天"
  });
  say("close","他根据开放时间判断今天不可能开门。看到否定时，先分清说的是规定，还是在作推断。",["It *can’t be open* today."],1.51);
}
