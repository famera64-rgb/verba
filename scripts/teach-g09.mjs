export function teachG09({part,say,read,ask}){
  part("计划里谁修，谁被修");
  say("intro","车队发来一张维修单。你要从里面分出维修人员和要修的东西。先读负责人的要求。",["维修单 · 自行车"],1.14);
  read("repair","I want Ben to repair the bike.",["I want Ben to repair the bike."],0.85);
  say("actor","我希望本来修车。本在修理这个动作里是执行者，车是他要修的东西。",["I want Ben *to repair* the bike."],1.5);
  read("new","I want the bike to be repaired.",["I want the bike to be repaired."],0.85);
  say("receiver","我希望自行车得到修理。车到了前面，仍然是被修的东西。看修理这个词前后多了什么。",["I want the bike *to be repaired*."],1.52);
  say("build","在不定式标记后面加上表示被动的助动词原形，再接修理的过去分词，就把被动关系说清了。这里的过去分词并不表示已经修好。",["to repair","to *be repaired*::被修理"],1.56);
  ask("check1","审阅对象","receiver","编辑转来一条要求。请点原文里的名词，表示等待检查的东西。",{
    "sentence":"Jo wants the report to be checked today.","selection":{},"answer":"@3","hint":"别选提出要求的人。后面是被检查，什么东西要接受检查？","gloss":"report 报告 · check 检查"
  });
  read("report","Jo wants the report to be checked today.",["Jo wants the report to be checked today."],0.85);
  say("reportZh","乔希望报告今天接受检查。知道要检查什么，谁检查却没写，不能顺手填上乔。",["Jo wants *the report* to be checked today."],1.58);

  part("动名词也能表达被动");
  say("change","把维修单翻过去，看看顾客反馈。有人喜欢拍别人，有人却不喜欢被拍。",["活动反馈 · 拍照"],1.14);
  read("take","Ben enjoys photographing people.",["Ben enjoys photographing people."],0.85);
  say("takeZh","本喜欢给人拍照。享受这项活动的人，也在做拍照的动作。",["Ben enjoys *photographing people*."],1.48);
  read("taken","Ben dislikes being photographed.",["Ben dislikes being photographed."],0.85);
  say("takenZh","本不喜欢被拍照。在不喜欢后面要说一项活动。现在本是被拍的人，就用动名词的被动形式。",["Ben dislikes *being photographed*."],1.54);
  say("structure","前面那个词变成动名词形式，后面仍然跟过去分词。两个词合起来，表示被拍。",["*being* photographed::被拍照"],1.49);
  ask("check2","说出感受","takenZh","志愿者想表达「我不喜欢被打断」。怎样补全才能保留这个意思？",{
    "sentence":"I dislike ___.","pieces":["interrupting people","being interrupted","to interrupt"],"answer":"being interrupted","hint":"是别人打断我。需要一项活动，还要表示我承受动作。","gloss":"interrupt 打断 · interrupted 过去分词"
  });
  read("interrupt","I dislike being interrupted.",["I dislike being interrupted."],0.85);
  say("interruptZh","我不喜欢被人打断。要是说打断别人，动作的方向就反过来了。",["I dislike *being interrupted*."],1.53);

  part("说了谁做才填谁");
  say("last","被动关系里也可以明说让谁来做。重新打开那份报告的审阅要求。",["审阅要求 · 增补一条"],1.14);
  read("by","Jo wants the report to be checked by Mia.",["Jo wants the report to be checked by Mia."],0.85);
  say("byZh","乔希望报告由米娅检查。这回最后写出了检查人。乔提出要求，米娅负责检查，报告接受检查。",["Jo wants the report to be checked *by Mia*."],1.56);
}
