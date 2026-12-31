export function teachK05({part,say,read,ask}){
  part("两个量一起变化");
  say("opening","电影开场时间固定，我们还在排队。看着表上的时间一点点过去，你会怎样提醒朋友？",["离开场还有十分钟"],1.14);
  read("wait","The longer we wait, the less time we have.",["The longer we wait, the less time we have."],0.85);
  say("lost","我们等得越久，剩下的时间就越少。第一边，把等待的时间往长了看。",["*The longer* we wait, the less time we have."],1.37);
  say("left","另一边，能用的时间却在变少。我们把这两个方向放在一起看。",["The longer we wait, *the less time* we have."],1.68);
  say("form","这里两边各有一个比较级，前面都带着同一个小词。两个开头合起来读，就是越怎样，就越怎样。",["*The longer* we wait, *the less time* we have."],1.56);
  ask("check1","判断变化","left","换成练琴，先看两边的变化方向。哪种读法符合这句话？",{
    "sentence":"The more I practice, the better I play.","pieces":["练习增多，表现变差","练习增多，表现变好","练习减少，表现变好"],"answer":"练习增多，表现变好","hint":"一边说练习多少，另一边说表现好坏。分别读完两个比较级。","gloss":"practice 练习 · better 更好"
  });
  read("piano","The more I practice, the better I play.",["The more I practice, the better I play."],0.85);
  say("good","我练得越多，弹得越好。练习量在增加，表现也在变好。两边可以朝同一个方向变。",["The more I practice, the better I play."],1.54);

  part("比较级后带着什么");
  say("number","有时候，比较级后面还要带上名词，才知道哪个量在变。",["订票 · 核对费用"],1.14);
  read("people","The more tickets we buy, the more money we spend.",["The more tickets we buy, the more money we spend."],0.85);
  say("spent","我们买的票越多，花的钱越多。两边都是更多，左边说的是票的张数，右边说的是钱。",["The more *tickets* we buy, the more *money* we spend."],1.6);
  read("new","The fewer bags we carry, the faster we walk.",["The fewer bags we carry, the faster we walk."],0.85);
  say("fast","我们带的包越少，走得越快。包能一个个数，用表示个数更少的词。后面是走路的速度。",["*The fewer bags* we carry, the faster we walk."],1.55);
  say("end","读这种句子，把两边各自变的是什么、往哪儿变，分别说清。两条线表示方向，不用拿它们算具体数值。",["比较的量 "," 变化的方向"],1.36);
}
