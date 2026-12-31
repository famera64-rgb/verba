export function teachU14({part,say,read,ask}){
  part("看决定是否发生");
  say("opening","活动前一天，负责人要统计人数。有人没有给出肯定答复。先别急着把他填进不参加的名单。",["活动报名 · 确定人数"],1.14);
  read("first","I haven't decided to go.",["I haven't decided to go."],0.85);
  say("firstZh","我还没有决定要去。这里否定的是决定去这件事。光凭这句话，还不能说我已经决定不去。",["I *haven't decided* to go."],1.6);
  read("second","I have decided not to go.",["I have decided not to go."],0.85);
  say("secondZh","我已经决定不去了。决定确实作了，后面的不定式前面多了否定。决定的内容是，不去。",["I have decided *not to go*."],1.6);
  say("compare","看这个词停在哪里。留在前面的动词里，还是放到后面那个行动之前，记录就会不一样。",["I have *not* decided to go.","I have decided *not* to go."],1.58);
  ask("check1","确认状态","firstZh","报名表可以写成明确不报名吗？只按这条回复判断。",{
    "sentence":"I haven't decided to sign up.","pieces":["可以，明确拒绝","不可以，已明确报名","不可以，没有说决定不报"],"answer":"不可以，没有说决定不报","hint":"先找否定的是作出报名决定，还是报名这个动作本身。","gloss":"sign up 报名 · decide 决定"
  });
  read("answer","I haven't decided to sign up.",["I haven't decided to sign up."],0.85);
  say("answerZh","我还没有决定报名。不能替他写成决定不报名。想把不确定讲得更明确，还可以直接说没决定是否报名。",["I *haven't decided* to sign up."],1.53);
  read("unsure","I haven't decided whether to sign up.",["I haven't decided whether to sign up."],0.85);
  say("unsureZh","还没决定是否报名。我们把是否放进去，就把两个选项都留给了说话人。",["I haven't decided *whether to sign up*."],1.5);

  part("请求别人不要做");
  say("ask","现在要请一位队员先别发布名单。请求确实发出了，别做的是发布。",["名单暂缓发布"],1.14);
  read("say","I asked Jo not to post the list.",["I asked Jo not to post the list."],0.85);
  say("sayZh","我请乔不要发布名单。先读到我请乔。否定放在后面的动作前，告诉她不要做什么。",["I asked Jo *not to post the list*."],1.52);
  read("other","I didn't ask Jo to post the list.",["I didn't ask Jo to post the list."],0.85);
  say("otherZh","我没请乔发布名单。这里否定我提出过这项请求。没有请她做，和请她不要做，两者不同。",["I *didn't ask* Jo to post the list."],1.53);
  ask("check2","摆好否定","sayZh","你明确嘱咐本别开门。请选择放好否定词的留言。",{
    "sentence":"A  I didn't ask Ben to open the door.\nB  I asked Ben not to open the door.","pieces":["A","B"],"answer":"B","hint":"先留住我提出了请求这一层。你让本不要做什么？","gloss":"open the door 开门"
  });
  read("door","I asked Ben not to open the door.",["I asked Ben not to open the door."],0.85);
  say("doorZh","我请本不要开门。请求已经说出口，但本后来照做没有，还得另外确认。",["I asked Ben *not to open* the door."],1.5);

  part("把一项活动整体否定");
  say("ing","如果一件事本身没有发生，也可以把否定和动名词放在一起。比如给朋友道歉。",["迟到的回复"],1.14);
  read("sorry","I'm sorry for not calling you.",["I'm sorry for not calling you."],0.85);
  say("sorryZh","抱歉没给你打电话。我确实在道歉，原因在后面。给你打电话这件事没有做，就在动名词前面加否定。",["I'm sorry for *not calling you*."],1.54);
  say("rule","读到否定，先找它管的是哪一个动作。写的时候也一样，先确定你要保留什么，再把否定放到合适的位置。",["not to go　　not calling"],1.54);
}
