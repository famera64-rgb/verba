export function teachF09({part,say,read,ask}){
  part("补充一个东西的特点");
  say("begin","上一课，逗号可以带出补充说明。现在试着听一句，想一想，下面说的是物品，还是发生的事情。",["旅行前 · 临时换票"],1.14);
  read("ticket","I found my ticket, which was in my bag.",["I found my ticket, which was in my bag."],0.85);
  say("explain","我找到了票，票就在我的包里。能放在包里的是什么？是票。把票放回去，看这句能不能说通。",["I found my ticket, which was in my bag."],1.6);
  read("put","My ticket was in my bag.",["My ticket was in my bag."],0.85);
  say("yes","我的票在包里。这一句里，关系词就是用来代替前面的票。",["*My ticket* was in my bag."],1.48);

  part("补充前面发生的事");
  read("second","I found my ticket, which meant I could travel.",["I found my ticket, which meant I could travel."],0.85);
  say("whole","我找到了票，这意味着我可以出发了。能出发，是因为终于找到了票。这里要把前面整件事读回来。",["I found my ticket, which meant I could travel."],1.55);
  say("test","两句都有逗号，前面最后一个名词也都一样。判断时，得拿后面说的位置或者结果，回去试。",["which was in my bag::票在包里","which meant I could travel::找回票意味着能出发"],1.62);
  ask("check1","找出意外","whole","通知说火车平常很准时。请圈出这次让大家吃惊的完整情况。",{
    "sentence":"The train arrived late, which surprised us.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-3","hint":"让大家意外的是车本身，还是它今天发生的事？把表示晚点的词也算进去。","gloss":"arrive 到达 · late 迟 · surprise 使惊讶"
  });
  read("train","The train arrived late, which surprised us.",["The train arrived late, which surprised us."],0.85);
  say("reason","火车晚点了，这让我们很意外。根据平时很准时这个背景，这次让人意外的是晚到这件事。",["The train arrived late, which surprised us."],1.55);

  part("可能有不止一种理解");
  say("unsure","再换一个例子。这次我先不告诉你，朋友到底喜欢什么。",["朋友的反应"],1.14);
  read("cake","I baked a cake, which delighted Jo.",["I baked a cake, which delighted Jo."],0.85);
  say("amb","我烤了个蛋糕，乔很高兴。可能是蛋糕让她高兴，也可能是我特意烤了蛋糕这件事。",["I baked a cake, which delighted Jo."],1.56);
  say("give","如果确认她是因为你亲手烤蛋糕而高兴，可以把原因说在明处。",["Jo was happy because …"],1.15);
  read("kindness","Jo was happy because I baked her a cake.",["Jo was happy because I baked her a cake."],0.85);
  say("last","乔很高兴，因为我给她烤了个蛋糕。把原因写出来，读者就不用猜了。",["Jo was happy *because I baked her a cake*."],1.48);
}
