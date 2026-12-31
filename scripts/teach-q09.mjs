export function teachQ09({part,say,read,ask}){
  part("可选项和答语");
  say("start","小组出行前，同伴负责订票。每个人只能选一班车，他要把你的选择写进表格。",["订票　·　车次待填"],1.12);
  read("bus","Do you want the early bus or the late bus?");
  say("busZh","你要早班车还是晚班车？听到中间那个表示或者的词，看看它连起了哪两项。",["Do you want the early bus *or* the late bus?"],1.28);
  say("or","这是选择疑问句。对方让你从几个选项里挑。光说想坐，还不知道要订哪一班。",["the early bus　·　the late bus"],1.24);
  read("late","The late bus, please.");
  say("lateZh","麻烦订晚班车。把选中的那一项说出来，就能填表了。",["The *late bus*, please."],1.28);
  ask("seat","补上座位信息","or","订票员还要记座位。你想靠窗，怎么直接回答？",{
    sentence:"An aisle seat or a window seat?",pieces:["Yes, please.","The late bus.","A window seat, please."],
    answer:"A window seat, please.",hint:"这次表格里缺的是座位偏好。把你想要的座位告诉他。",gloss:"aisle seat 过道座位 · window seat 靠窗座位",wordHints:{"Yes, please.":"态度很客气，订票员还不知道要留哪个位置。","The late bus.":"车次已经选好了，现在轮到座位。"}
  });
  read("answer","A window seat, please.");
  say("answerZh","请给我靠窗的座位。口语里，提问的人也可以省去前面的话，只留下两个选项。",["An aisle seat or a *window seat*?","A window seat, please."],1.3);

  part("选择和确认的区别");
  say("start","再听一句。活动改到了周末。先想象组织者正在排班，要你定下一天。",["安排值班　·　定下一天"],1.12);
  read("free","Are you free on Saturday or Sunday?");
  say("freeZh","周六还是周日有空？他等着写下具体哪天。",["Are you free on *Saturday or Sunday*?"],1.06);
  read("sat","Saturday works for me.");
  say("satZh","我周六可以。这样就能把你排在周六。",["*Saturday* works for me."]);
  say("shift","换个情况。还没开始排班，只统计周末至少有一天能来的人数。听听同一句话。",["统计人数　·　至少有一天"],1.21);
  read("again","Are you free on Saturday or Sunday?");
  say("either","周六、周日，有哪一天有空吗？这回，只需要确认有没有时间。",["Are you free on Saturday or Sunday?"],1.13);
  read("yes","Yes, I am.");
  say("yesZh","有空。这次光说有空，就能把你算进去。要看对方还缺什么信息，不能只看中间那个词。",["Yes, I am."],1.25);
  ask("choose","判断能否记下接人时间","shift","你是司机。这是你和乘客的对话。现在能把接人的时间填上吗？",{
    sentence:"Should I pick you up at eight or nine?\nYes, please.",pieces:["能，填八点","还得问清几点","能，填九点"],
    answer:"还得问清几点",hint:"乘客同意你来接。你能确定他选了哪一个时间吗？",gloss:"pick you up 来接你 · should 应该",
    wordHints:{"能，填八点":"八点是司机先提出的时间。乘客明确选它了吗？","能，填九点":"最后一个时间也在问句里。看看乘客说了什么。"}
  });
  say("clarify","乘客说好啊，麻烦你了。可你还不知道他要选几点。再听听他补的这一句。",["Should I pick you up at eight or nine?","Yes, please."],.74);
  read("nine","At nine, please.");
  say("nineZh","麻烦九点来。给出钟点，接你的时间就定下来了。",["At *nine*, please."]);

  part("用 either 和 neither 回应选择");
  say("start","如果这两个时间都赶不上呢？可以直接说明，再提一个新时间。",["两个时间都不行"]);
  read("time","Eight or nine?");
  read("neither","Neither. How about ten?",["Eight or nine?","Neither. How about ten?"]);
  say("neitherZh","八点还是九点？都不行。十点怎么样？开头这个词就把两个选项都排除了。",["Eight or nine?","*Neither*. How about ten?"],1.21);
  read("either","Either is fine.");
  say("eitherZh","要是两个都方便，就说哪一个都行。这样对方就能替你选。",["*Either* is fine."],1.14);
  ask("other","说明两个时间都不合适","neitherZh","朋友约你见面。偏偏这两天你都赶不上，怎么回答？",{
    sentence:"Wednesday or Thursday?",pieces:["Either is fine.","Neither."],
    answer:"Neither.",hint:"要让朋友知道，你能从两天里任选一天，还是得另外挑一天？",gloss:"Wednesday 周三 · Thursday 周四",
    wordHints:{"Either is fine.":"这样说，对方就可以从中选一天了。那天你去得了吗？"}
  });
  say("offer","两个时间都不行。要是周五有空，还可以这样提议。",["Wednesday or Thursday?","Neither."],.6);
  read("change","Neither. How about Friday?");
  say("result","两天都不行。周五怎么样？你的回答也可以带出一个新问题。",["*Neither.* How about Friday?"],1.16);

  part("用对方的目的检查回答");
  say("start","回到订票。表格还缺车次，你想坐晚班。听完先自己回答。",["车次　·　晚班"]);
  read("ask","Do you want the early bus or the late bus?",undefined,2.46);
  read("tell","The late bus, please.");
  say("sum","请订晚班车。对方要你选择，就说出哪一个。只想确认有没有可能，回答能不能也够用。",["The late bus, please."],1.34);
}
