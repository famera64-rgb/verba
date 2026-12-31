export function teachN04({part,say,read,ask}){
  part("找到名词组的中心");
  say("lead","我们常在新闻标题里，看到一长串名词。想读清楚，先拿一个短的练练手。",["从短语读到简讯"],1.14);
  read("club","A small music club.",["A small music club."],0.85);
  say("clubZh","一个小型音乐俱乐部。这一整组说的是什么？是俱乐部。小，说明规模。音乐，说明类型。",["a small music *club*"],1.42);
  say("head","俱乐部就是这组词的中心。试试给它接上地点。",["a small music *club*"],1.15);
  read("london","A small music club in London.",["A small music club in London."],0.85);
  say("londonZh","伦敦的一家小型音乐俱乐部。地点虽然排在最后，整组说的还是俱乐部。中心词不一定在末尾。",["a small music *club* in London"],1.5);
  ask("check1","简讯的主题","londonZh","现在读一条演出简讯的标题。点出中心名词，整条消息要说的是什么事？",{
    "sentence":"The sudden cancellation of the concert","selection":{},"answer":"@2","hint":"想一想，突然的是音乐会本身，还是发生在它身上的一件事？","gloss":"sudden 突然的 · cancellation 取消 · concert 音乐会"
  });
  read("news","The sudden cancellation of the concert.",["the sudden *cancellation* of the concert"],0.96);
  say("newsZh","音乐会突然取消这件事。这里的中心，是表示取消的名词。后面几个词，说明取消的是什么。",["the sudden cancellation *of the concert*"],1.38);

  part("把事件名词读回动作");
  say("scene","报道说，事情发生在昨晚。我们试着把这个标题说成一句完整的话。",["the sudden cancellation of the concert"],1.17);
  say("patient","先把音乐会放到下面，作为这句话的主语。",["the sudden cancellation of the concert","The concert"],1.35);
  say("verb","再把取消这件事，说成被取消了。这样，没写是谁做的，我们也能说清经过。",["the sudden cancellation of the concert","The concert was cancelled."],1.35);
  say("manner","别漏了「突然」。原来它形容一件事，现在换成副词，说明事情是怎么发生的。",["the sudden cancellation of the concert","The concert was suddenly cancelled."],1.51);
  read("sentence","The concert was suddenly cancelled.",["the sudden cancellation of the concert","The concert was suddenly cancelled."],1.0);
  say("sentenceZh","音乐会突然被取消了。这里，过去的时间是从报道里知道的。光看名词，读不出是哪一天。",["The concert was suddenly cancelled.::报道交代了时间 · 昨晚"],1.51);

  part("原文交代的角色");
  say("second","编辑拿到一份更详细的通报。比起刚才的标题，末尾多了一组词。",["the cancellation of the concert"],1.14);
  read("office","The cancellation of the concert by the city council.",["The cancellation of the concert by the city council."],0.85);
  ask("check2","核对新增信息","second","根据补充的通报，你能确认是谁取消了音乐会吗？",{
    "sentence":"The cancellation of the concert by the city council","pieces":["音乐会的观众","仍然没有写明","市议会"],"answer":"市议会","hint":"先辨认被取消的活动，再看末尾还补了什么。","gloss":"city council 市议会 · concert 音乐会"
  });
  say("officeZh","这次写明了，是市议会取消了音乐会。把作决定的人放在前面，就能用主动句了。",["the cancellation of the concert *by the city council*"],1.47);
  read("active","The city council cancelled the concert.",["The city council cancelled the concert."],0.85);
  say("finish","市议会取消了音乐会。以后碰到表示事件的名词，试着把动作讲出来，再核对每一个人和物，有没有原文依据。",["The city council *cancelled* the concert."],1.68);
}
