export function teachL04({part,say,read,ask}){
  part("回头推测已经发生的事");
  say("start","昨晚米娅的车还在公司，外套却不见了。同事看到一张刚用过的地铁票，说了这么一句。",["昨晚 · 车还在，地铁票用过了"],1.15);
  read("metro","She must have taken the subway.",["She must have taken the subway."],0.85);
  say("inference","她一定是坐地铁走了。这是对先前行程的推测。说话人很有把握，但没亲眼看到。",["She *must have taken* the subway."],1.4);
  say("how","情态动词后先接原形，再接过去分词。坐车这个动词的过去分词跟过去式长得不一样。",["must + have + 过去分词","take → took → *taken*"],1.52);
  read("maybe","She might have taken the subway.",["She might have taken the subway."],0.85);
  say("softer","她可能是坐地铁走的。还是在猜她之前怎么走的。这次把握小了一些。",["She ~must~ have taken the subway.","She *might* have taken the subway."],1.5);

  part("预期和事后评价");
  say("timetable","今天你去车站接她。现在九点十分，按时刻表，车九点到。还没看见她，朋友这样说。",["时刻表 · 九点到站","现在 · 九点十分"],1.25);
  read("arrival","The train should have arrived by now.",["The train should have arrived by now."],0.85);
  say("expect","按说火车现在应该已经到了。这是根据时刻表作出的预期。我们还没查到列车的实时位置。",["The train *should have arrived* by now."],1.48);
  say("regret","后来才知道，列车临时改了站台，我们扑了个空。",["错过了接站"],1.0);
  read("checked","We should have checked the platform.",["We should have checked the platform."],0.85);
  say("regretZh","我们本该先查一下站台的。这次是在事后反省，说原本怎样做更好。结合扑空的情形，听起来是当时没查。",["We *should have checked* the platform."],1.48);
  ask("check1","判断能否确认","arrival","另一趟车只有时刻表信息。管理员收到这句，能直接填「已确认到站」吗？",{
    "sentence":"The last train should have arrived by now.","pieces":["能，已经确认","不能，还要查实","不能，肯定没到"],"answer":"不能，还要查实","hint":"想想记录里是有实际到站信息，还是只有预计时间。","gloss":"last train 末班车 · arrive 到达"
  });
  say("reply","还得查。这句话说的是按理已经到了。它既没证实到站，也没说肯定没到。",["The last train *should have arrived* by now."],1.5);

  part("看前后的证据");
  say("choice","再听一句。先听当事人做完什么，再决定他这句话是在表达什么。",["返程时 · 一段自述"],0.92);
  read("forgot","I missed the bus. I should have left earlier.",["I missed the bus. I should have left earlier."],0.85);
  ask("check2","辨别语气","choice","他说没赶上公交车，后一句想表达什么？",{
    "sentence":"I missed the bus. I should have left earlier.","pieces":["觉得自己本该早点出发","说自己其实已提前出发","说明下一次的出发计划"],"answer":"觉得自己本该早点出发","hint":"他在回顾错过车的那一次。是在说实际发生的事，还是当时怎样做更好？","gloss":"miss 错过 · leave earlier 早点出发"
  });
  say("regretTwo","我没赶上公交车。我本该早点出发的。这里在评价自己的做法，依据就在前一句。",["I ~missed~ the bus. I *should have left* earlier."],1.46);
}
