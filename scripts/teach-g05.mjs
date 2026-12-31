export function teachG05({part,say,read,ask}){
  part("答应做和请别人做");
  say("open","乐队要派人去车站接乔。你在安排车辆，先听两种说法。注意该给谁留车。",["车站接人 · 乔等在车站"],1.14);
  read("promise","I promised to pick Jo up.",["I promised to pick Jo up."],0.85);
  say("promiseZh","我答应去接乔。谁作了承诺？我。去接乔也是我答应要做的事。",["*I* promised to pick Jo up."],1.52);
  read("ask","I asked Ben to pick Jo up.",["I asked Ben to pick Jo up."],0.85);
  say("askZh","我请本去接乔。开口请求的人还是我。谁被请去做这件事？这次是本。",["I asked *Ben* to pick Jo up."],1.52);
  say("name","在接人这个动作里，本就相当于它的主语。语法书把这样的角色叫作不定式的逻辑主语。先看谁请了谁，再把动作接上去。",["I asked Ben *to pick Jo up*."],1.56);
  ask("check1","接站分工","askZh","如果大家都照安排做，谁要开车把客人送回家？请点人名。",{
    "sentence":"Jo asked Mia to drive Ben home.","selection":{},"answer":"@2","hint":"乔提出了请求。先找她把这项任务交给了谁，别选被送回家的人。","gloss":"drive someone home 开车送某人回家"
  });
  read("task","Jo asked Mia to drive Ben home.",["Jo asked Mia to drive Ben home."],0.85);
  say("taskZh","乔请米娅开车送本回家。乔提出要求，米娅负责开车，本坐车。",["Jo asked *Mia* to drive Ben home."],1.49);

  part("位置相同，动作方向会变");
  say("start","负责人又提了两个要求。这次，两句里紧跟在希望后面的都是本。",["接送表 · 负责人提出要求"],1.14);
  read("active","I want Ben to meet Jo at the station.",["I want Ben to meet Jo at the station."],0.85);
  say("activeZh","我希望本去车站接乔。后面是主动的接人动作。本是这个小动作的主语，也是去接人的人。",["I want Ben *to meet* Jo at the station."],1.46);
  read("passive","I want Ben to be met at the station.",["I want Ben to be met at the station."],0.85);
  say("passiveZh","我希望有人到车站接本。注意多出来的被动结构。这次本仍是后面这个动作的逻辑主语，可他是被接的。",["I want Ben *to be met* at the station."],1.55);
  say("unknown","负责人只提出要有人接本，没说派谁。现在给车队填表，接人的那一栏就要先留空。",["I want Ben to be met at the station."],1.52);
  ask("check2","动作方向","passiveZh","同事要求有人到机场去接一位歌手。哪条留言把米娅安排成被接的人？",{
    "sentence":"A  I want Mia to meet Jo at the airport.\nB  I want Mia to be met at the airport.","pieces":["A","B"],"answer":"B","hint":"两处人名位置完全一样。找不定式里面表示被动的两个词。","gloss":"airport 机场 · meet 迎接 · met 是 meet 的过去分词"
  });
  read("airport","I want Mia to be met at the airport.",["I want Mia to be met at the airport."],0.85);
  say("airportZh","我希望有人去机场接米娅。米娅等着被接。第一句才是让她去接乔。",["I want Mia *to be met* at the airport."],1.52);

  part("把分工写回行动表");
  say("check","最后核对一张送站安排单。先看是谁提出了希望，再看谁和车上的动作有关。",["排练后 · 晚间送站"],1.14);
  say("list","如果强调谁被送回家，就给乘客留一栏。没有写出司机的名字，先别猜。",["司机　　乘客"],1.42);
  ask("check3","填行动表","check","谁开车，谁坐车？只填原话能确定的安排。",{
    "sentence":"Ben wants Jo to be driven home.","pieces":["本开车，乔坐车","乔开车，本坐车","司机没说，乔坐车"],"answer":"司机没说，乔坐车","hint":"本说的是自己的愿望。乔和送回家之间是主动还是被动？","gloss":"drive 开车送 · driven 是 drive 的过去分词"
  });
  read("home","Ben wants Jo to be driven home.",["Ben wants Jo to be driven home."],0.85);
  say("homeZh","本希望有人开车送乔回家。本是提出愿望的人，乔是乘客。不能因为句子里还有本，就自动把驾驶任务给他。",["Ben wants *Jo* to be driven home."],1.5);
}
