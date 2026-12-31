export function teachH08({part,say,read,ask}){
  part("分词前面自带主语");
  say("sky","前面几句，句首动作都能找到主句里的那个人。现在，表演结束，大家走出场馆。",["演出结束 · 日落"],1.14);
  read("sun","The sun setting, we headed home.",["The sun setting, we headed home."],0.85);
  say("sunZh","太阳渐渐落山，我们往家走。谁在落下？太阳。谁往家走？我们。这里必须给两个动作分别找主语。",["*The sun* setting, we headed home."],1.57);
  say("term","分词前面自己带着一个主语，和主句的主语不同。这一小段一起交代背景，语法里叫独立主格。",["*The sun setting*, we headed home."],1.55);
  read("read","The sun was setting. We headed home.",["The sun was setting. We headed home."],0.85);
  say("readZh","把它读成两句话也行。太阳正在落山，我们动身回家。放回原句，落山仍是当时的背景。",["The sun was setting.","We headed home."],1.5);
  ask("check1","分词的主语","sunZh","队员在什么情况下能去户外训练？找出允许训练的条件，点出分词自己的主语。",{
    "sentence":"Weather permitting, the players will train outside.","selection":{},"answer":"@0","hint":"队员是参加训练的人。看一看句首，说的是哪一项条件允许。","gloss":"permit 允许 · train 训练 · outside 户外"
  });
  read("coach","Weather permitting, the players will train outside.",["Weather permitting, the players will train outside."],0.85);
  say("coachZh","天气允许的话，队员们会在户外训练。句首有自己的主语，天气。主句说的才是队员们。",["Weather permitting, *the players* will train outside."],1.54);

  part("过去分词也可以有自己的主语");
  say("box","如果是东西被收好了，也可以这样交代。看看收好的是什么，走的又是谁。",["收工 · 离开现场"],1.14);
  read("packed","Our bags packed, we left the hotel.",["Our bags packed, we left the hotel."],0.85);
  say("packedZh","行李收拾妥当，我们就离开了酒店。过去分词说的是行李已经收好。主句说的是人离开酒店。",["*Our bags packed*, we left the hotel."],1.55);
  ask("check2","展开两层","packedZh","把这条现场记录读成两句，哪组保留了原来的关系？",{
    "sentence":"The gates locked, the guards went home.","pieces":["The guards went home. Then the gates were locked.","The gates were locked. The guards went home."],"answer":"The gates were locked. The guards went home.","hint":"守卫回家的时候，门已经锁上了，还是要等他们走后才锁？","gloss":"gate 大门 · guard 守卫 · lock 锁上"
  });
  read("gate","The gates were locked. The guards went home.",["The gates were locked. The guards went home."],0.85);
  say("gateZh","大门锁好了。守卫们回家了。分开读是为了看清关系。原句没有明说谁锁的门，也不用替作者添上去。",["The gates were locked.","The guards went home."],1.57);
}
