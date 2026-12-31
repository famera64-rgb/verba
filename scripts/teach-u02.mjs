export function teachU02({part,say,read,ask}){
  part("建议与必须满足的条件");
  say("open","参观摄影展要提前报名。朋友给了你一条建议，展馆也发来一条通知。先听朋友的。",["周末摄影展 · 报名"],1.1);
  read("shoes","You should wear comfortable shoes.",["You should wear comfortable shoes."],0.85);
  say("advice","你最好穿双舒服的鞋。朋友觉得这样走起来轻松一些，用这个词提出建议。",["You *should* wear comfortable shoes.::建议"],1.33);
  read("id","You must show your ID at the entrance.",["You must show your ID at the entrance."],0.85);
  say("rule","入场时必须出示身份证件。通知说得很明确，这是要遵守的要求。",["You *must* show your ID at the entrance.::要求"],1.46);
  say("compare","这两个词后面都接原形。区别在于，一件是最好做，另一件是必须做。",["should wear::最好穿","must show::必须出示"],1.35);
  ask("check1","给参观者提醒","id","换到另一场活动。哪一项没办好会违反报名要求？",{
    "sentence":"You must book a place.\nYou should bring water.","pieces":["没带水","没有预约","两项都是"],"answer":"没有预约","hint":"看看组织者把哪一项写成了必须做到的事。","gloss":"book a place 预约名额 · bring water 带水"
  });
  read("book","You must book a place.",["You must book a place."],0.85);
  say("bookZh","你必须预约名额。带水是建议，没带水不能只凭这条通知就说你违规。",["You *must* book a place.","You *should* bring water."],1.45);

  part("have to 的变化");
  say("need","听听同伴怎么解释，为什么我们得早出发。",["早上的车只有一班"],1.04);
  read("leave","We have to leave at seven.",["We have to leave at seven."],0.85);
  say("leaveZh","我们得七点出发。这里的两个词合起来，也表示有必要做某事。后面接出发的原形。",["We *have to* leave at seven."],1.32);
  read("one","Mia has to leave at seven.",["Mia has to leave at seven."],0.85);
  say("oneZh","米娅得七点出发。跟前面的情态动词不同，这一组要看主语。米娅一个人，前面的动词用第三人称单数。",["We ~have to~ leave at seven.","Mia *has to* leave at seven."],1.5);
  read("yesterday","Yesterday, we had to leave at six.",["Yesterday, we had to leave at six."],0.85);
  say("past","昨天，我们不得不六点出发。说过去有这个需要，就换成过去式。",["Yesterday, we *had to* leave at six."],1.31);
  ask("check2","判断人称和时间","one","回到现在的日程。米娅每天都得换车，空里放哪一组？",{
    "sentence":"Mia ___ change buses every day.","pieces":["had to","have to","has to"],"answer":"has to","hint":"先看是平时还是过去，再看谁要换车。","gloss":"change buses 换车"
  });
  read("waiting","Mia has to change buses every day.",["Mia has to change buses every day."],0.85);
  say("waitingZh","米娅每天都得换车。这里已经回到现在的日程，说的是她一个人，用第三人称单数。",["Mia *has to* change buses every day."],1.35);

  part("同一规定的两种说法");
  say("voice","我们回到入口。听听工作人员和朋友怎么说同一条规定。",["入口处 · 同一件事"],0.96);
  read("notice","You must show your ticket.",["You must show your ticket."],0.85);
  read("report","We have to show our tickets.",["You must show your ticket.","We have to show our tickets."],0.85);
  say("both","请务必出示票。我们得出示票。前一句直接提出要求，后一句在说明需要怎么做。两句都可以来自同一条规定。",["You *must* show your ticket.","We *have to* show our tickets."],1.56);
  say("end","所以先听力度，是建议还是需要做到。至于要求是谁定的，要看具体情境。",["建议 · should","必要 · must 或 have to"],1.32);
}
