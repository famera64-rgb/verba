export function teachT12({part,say,read,ask}){
  part("将来的界点与时长");
  say("entry","今年六月，老师刚拿到一张九年服务证书。她指着明年的日历说了这句话。",["今年六月 · 任教九年"],1.14);
  read("ten","By next June, I’ll have been teaching here for ten years.",["By next June, I’ll have been teaching here for ten years."],0.85);
  say("tenZh","到明年六月，我在这儿就连续教了十年书了。把目光放到明年六月，九年再加一年，正好十年。",["*By next June*, I’ll have been teaching here for ten years."],1.46);
  say("read","这一长串，前面把我们带到将来，后面说的是到那时一直在做的事。先读出时间关系，再认形式。",["I *will* have been teaching …","持续到将来的某一刻"],1.45);
  say("span","最后这组说的是时长。六月只是算到那里，老师未必六月就退休。",["I’ll have been teaching here *for ten years*."],1.35);
  ask("check1","核对日程","ten","现在是早上八点。到十点就连续开车三小时，哪份日程吻合？",{
    "sentence":"By ten, we’ll have been driving for three hours.","pieces":["七点出发","八点出发","十点出发"],"answer":"七点出发","hint":"先找到计算终点，再把三个小时倒回去。","gloss":"drive 开车 · by ten 到十点"
  });
  read("drive","By ten, we’ll have been driving for three hours.",["By ten, we’ll have been driving for three hours."],0.85);
  say("driveZh","到十点，我们就连续开了三小时车。十点往前数三小时，是七点出发。现在八点只开了一小时。",["到十点 · 连续开车三小时"],1.52);

  part("持续多久和完成多少");
  say("report","同一段旅程也能从另一个角度汇报。",["上午十点 · 行程报告"],0.9);
  read("distance","By ten, we’ll have covered two hundred kilometers.",["By ten, we’ll have covered two hundred kilometers."],0.85);
  say("howFar","到十点，我们预计已经走了两百公里。这次用将来完成时，说的是预计走完的里程。",["We’ll have covered *two hundred kilometers*."],1.32);
  say("returning","要问开了多久，才需要把持续的过程带出来。遇到这种长结构，先找时间界点，再看后面说的是数量还是时长。",["We’ll have ~covered~ two hundred kilometers.","We’ll have *been driving* for three hours."],1.55);
}
