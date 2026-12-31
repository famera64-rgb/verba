export function teachT16({part,say,read,ask}){
  part("在旧访谈里找两处时间");
  say("intro","这是一段十年前的采访。那时陈老师教书二十年了，再过十年才计划退休。",["采访时 · 已教二十年","计划十年后退休"],1.35);
  read("retire","She said she would have been teaching for thirty years by the time she retired.",["She said she would have been teaching","for thirty years by the time she retired."],0.85);
  say("meaning","她说，等到退休时，她就连续教书三十年了。先找到她当时往后看的那一天。",["She said she would have been teaching","for thirty years *by the time she retired*."],1.55);
  say("years","再从预计退休那天往前算，原来的二十年，再加后来预计的十年。三十年指的是整段教龄。",["She said she would have been teaching","*for thirty years* by the time she retired."],1.58);
  say("read","前面看到这个词，回到她当时的想法。后面这一串合在一起，说到那一天预计会持续多久。",["*would* have been teaching","would *have been teaching*"],1.56);

  part("换一份采访记录");
  say("start","换到乐团。现在整理的是几年前团长说的话。",["乐团 · 旧采访"],1.0);
  ask("check1","时长归属","start","这十五年应该填在哪一栏？",{
    "sentence":"He said he would have been playing in the band for fifteen years by July.","pieces":["采访当天的年数","七月之后再演奏的年数","预计到七月的总年数"],"answer":"预计到七月的总年数","hint":"先找到七月，再看这十五年是从那里向前算，还是以后再加的。","gloss":"play in the band 在乐团演奏 · by July 到七月"
  });
  read("july","He said he would have been playing in the band for fifteen years by July.",["He said he would have been playing in the band","for fifteen years by July."],0.85);
  say("result","他说，到七月自己就在乐团连续演奏十五年了。采访当天还没到七月，十五年也包含了后面预计的那一段。",["for fifteen years *by July*"],1.55);
}
