export function teachT08({part,say,read,ask}){
  part("一直在做的事");
  say("start","周末，米娅来帮忙粉刷工作室。我来送午饭的时候，她还站在梯子上。",["中午 · 刷子还在动"],1.1);
  read("paint","Mia has been painting the wall all morning.",["Mia has been painting the wall all morning."],0.85);
  say("paintZh","米娅一上午都在刷墙。先前就开始刷了，到我说话的这一刻还在刷。",["Mia has been painting the wall *all morning*."],1.28);
  say("watch","如果只说她现在在刷墙，像是拍了张照片。这次，我们连前面这一上午的过程也看到了。",["Mia is ~painting~ the wall.","Mia *has been painting* the wall all morning."],1.48);
  say("build","这叫现在完成进行时。前面根据主语选助动词，中间固定用这个过去分词，最后接正在做的动作。",["have / has + *been* + 动词的 -ing 形式","Mia has *been* painting."],1.52);
  read("plural","We’ve been painting since nine.",["We’ve been painting since nine."],0.85);
  say("pluralZh","我们从九点就开始刷了。换成我们，开头也跟着变，中间和后面照旧。",["We’ve → We *have*","We *have* been painting since nine."],1.3);
  ask("check1","持续的活动","build","本从早上就在修窗，手里的活还没停。用刚学的形式补全。",{
    "sentence":"Ben ___ fixing the window since this morning.","pieces":["have been","has","has been"],"answer":"has been","hint":"看本能换成哪个代词，再检查动词前面的中间一段有没有漏。","gloss":"fix the window 修窗 · fixing 正在修"
  });
  read("ben","Ben has been fixing the window since this morning.",["Ben has been fixing the window since this morning."],0.85);
  say("benZh","本从今早就一直在修窗。前面用第三人称单数对应的形式，接着是固定的这一段。",["Ben *has been* fixing the window since this morning."],1.36);

  part("活动刚停下的痕迹");
  say("later","换到午饭桌旁。米娅已经放下刷子，袖口上还沾着漆。有人问，这是怎么弄的？",["午饭时 · 袖口有漆"],1.2);
  read("stopped","I’ve been painting the wall.",["I’ve been painting the wall."],0.85);
  say("why","我刚才一直在刷墙。这次刷子已经放下了，可刚才做的事能解释现在袖子上的漆。",["I’ve *been painting* the wall."],1.36);
  say("infer","听一段新的对话。我们把它写进工作记录时，得分清哪些事确实知道。",["刷子已经洗干净了"],0.96);
  ask("check2","判断进度","stopped","同事刚洗完刷子，只说了这句。能在记录里写什么？",{
    "sentence":"I’ve been painting the door.","pieces":["门已全部刷好","刚才在刷门","门还没开始刷"],"answer":"刚才在刷门","hint":"想想只凭做过这个动作，能不能知道最后一处也刷到了？","gloss":"door 门"
  });
  read("door","I’ve been painting the door.",["I’ve been painting the door."],0.85);
  say("doorZh","刚才一直在刷门。可能只刷了一半，也可能已经刷完。这句话没有交代进度到了哪儿。",["I’ve *been painting* the door.::做了什么"],1.28);
  read("done","I’ve finished painting the door.",["I’ve finished painting the door."],0.85);
  say("doneZh","这句才说我已经把门刷完了。要确认完工，得听到这样的结果。",["I’ve been painting the door.","I’ve *finished* painting the door."],1.46);

  part("活动和持续的状态");
  say("old","再想想前面说过的身份。一直在刷墙，和一直是这个团队的成员，能用同一个说法吗？",["一直在做事","一直是成员"],1.25);
  read("team","I’ve been on the team since May.",["I’ve been on the team since May."],0.85);
  say("teamZh","我从五月起就是队员了。这里说的是一种状态，普通的现在完成时就够了。",["I’ve *been on the team* since May."],1.33);
  say("close","看到这两个词连在一起，先别急着归类。看看后面还有没有一个正在做的动作。",["I’ve been ~on the team~.","I’ve been *painting* the wall."],1.55);
}
