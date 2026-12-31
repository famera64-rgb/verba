export function teachG10({part,say,read,ask}){
  part("从判断时刻往前看");
  say("live","我们在听赛后报道。有人看到本拿着奖杯，就作了一个判断。先听这个判断是现在作的，还是过去作的。",["比赛结束 · 看到奖杯"],1.14);
  read("now","Ben seems to have won the race.",["Ben seems to have won the race."],0.85);
  say("think","本好像赢了比赛。先抓主句动词，好像。说话人现在这样判断，至于赢比赛，发生在判断之前。",["Ben *seems* to have won the race."],1.57);
  say("form","看不定式标记后面，先是表示完成的助动词，再是赢的过去分词。这种完成形式，把目光带回较早的事。",["Ben seems *to have won* the race.::to have + 过去分词"],1.56);
  say("time","听到好像，还要留一点余地。这里说的是一个推测，正式结果得看成绩单。",["Ben *seems* to have won the race."],1.45);

  part("参照点也可以在过去");
  say("past","回到昨天的采访现场。记者回忆自己当时的判断。",["昨天的采访 · 今天回想"],1.14);
  read("then","Ben seemed to have won the race.",["Ben seemed to have won the race."],0.85);
  say("thenZh","本当时好像赢了比赛。作判断的时间也退到了过去。无论站在今天还是昨天，比赛都在那个判断之前。",["Ben *seemed* to have won the race."],1.54);
  say("pair","现在看这里，两句的不定式完全一样。判断的时间跟着主句走，前面发生的事也跟着它找位置。",["Ben *seems* to have won the race.","Ben *seemed* to have won the race."],1.6);
  ask("check1","排出时间","thenZh","你正在读赛后报道。哪一项排对了时间？",{
    "sentence":"Mia seemed to have left the stadium.","pieces":["先作出判断，再离场","先离场，再作出判断","两个动作一定同时"],"answer":"先离场，再作出判断","hint":"主句说当时看起来怎样。里面的完成形式要从哪个时间向前看？","gloss":"seem 似乎 · leave 离开 · stadium 体育场"
  });
  read("left","Mia seemed to have left the stadium.",["Mia seemed to have left the stadium."],0.85);
  say("leftZh","米娅当时好像已经离开体育场了。离开在前，作出判断在后。至于她是否真的离开，这句话还没说死。",["Mia seemed *to have left* the stadium."],1.5);

  part("回想较早做过的事");
  say("recall","采访中，队员特别提到一次训练。前面是记得，后面是他记得的那件事。",["队员访谈 · 训练回忆"],1.14);
  read("training","I remember having trained here before.",["I remember having trained here before."],0.85);
  say("trainedZh","我记得以前在这里训练过。跟在记得后面，前一个助动词换成动名词的形式，后面仍接过去分词。",["I remember *having trained* here before.::having + 过去分词"],1.6);
  read("usual","I remember training here.",["I remember training here."],0.85);
  say("usualZh","我记得在这儿训练过。记得本身已经有回想的意思，所以日常这么说也很自然。完成形式能把先后关系标得更明确。",["I remember *training* here.","I remember *having trained* here before."],1.58);
  ask("check2","先做了什么","trainedZh","队员承认之前犯过一个错误。请圈出他承认的整件事，带上表示完成的部分。",{
    "sentence":"He admitted having made a mistake.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@2-5","hint":"承认是后来的动作。把先前做的事从表示完成的词开始读。","gloss":"admit 承认 · make a mistake 犯错"
  });
  read("mistake","He admitted having made a mistake.",["He admitted having made a mistake."],0.85);
  say("end","他承认自己犯过一个错误。犯错在先，承认在后。看见非谓语的完成形式，先找它相对于哪件事来说更早。",["He admitted *having made a mistake*."],1.6);
}
