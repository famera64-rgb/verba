export function teachJ09({part,say,read,ask}){
  part("各种情况下都不变");
  say("open","我们要为比赛准备一张值班表。晴天、雨天、下雪天，集合地点要填三次。",["晴天　　雨天　　下雪天"],1.14);
  read("weather","No matter what the weather is like, we'll meet inside.",["No matter what the weather is like, we'll meet inside."],0.85);
  say("read","不管天气怎么样，我们都在室内碰面。先遮住前面的天气，看看后半句要做的事。",["~No matter what the weather is like,~ *we'll meet inside*."],1.45);
  say("all","把天气逐个换过去。晴天在室内，雨天也是，下雪天还在室内。变的是天气，没变的是约定。",["晴天　　雨天　　下雪天"],1.58);
  say("word","这就是无条件让步。把可能的情况都算进去，主句照样成立。",["*No matter what* the weather is like, we'll meet inside."],1.45);
  ask("check1","换人检查","all","获奖人可能是新人，也可能是老队员。哪一种情况需要合影？",{
    "sentence":"No matter who wins, we will take a group photo.","pieces":["只有新人赢","只有老队员赢","两种情况都要"],"answer":"两种情况都要","hint":"试着把两个可能的获奖人分别代进去，再听合影的约定变不变。","gloss":"win 获胜 · group photo 合影"
  });
  read("photo","No matter who wins, we will take a group photo.",["No matter who wins, we will take a group photo."],0.85);
  say("photoZh","不管谁赢，我们都合影。这里没有预测谁会赢，只是在承诺合影这件事。",["No matter who wins, *we will take a group photo*."],1.5);

  part("同样开头，整段作用不同");
  read("other","Whoever wins, we will take a group photo.",["Whoever wins, we will take a group photo."],0.85);
  say("otherZh","这里换一个词，也能说不管谁赢。把前面的从句暂时轻轻读过，后面自己就能交代我们会合影。",["~Whoever wins,~ we will take a group photo."],1.5);
  read("subject","Whoever wins gets a medal.",["Whoever wins gets a medal."],0.85);
  say("subjectZh","这次是获胜的人会拿到奖牌。后面只剩拿奖牌，还得知道谁拿。前面整段就是主语，不能直接换成不管谁。",["*Whoever wins* gets a medal."],1.58);
  ask("check2","主语在哪里","subjectZh","下一场要选谁来发言。哪一句把到得早的人直接当成主句的主语？",{
    "sentence":"A  Whoever arrives first will speak.\nB  Whoever arrives first, we'll start at nine.","pieces":["A","B"],"answer":"A","hint":"暂时遮住开头那一段，哪句还缺一个说话的人？","gloss":"arrive first 最先到 · speak 发言"
  });
  read("first","Whoever arrives first will speak.",["Whoever arrives first will speak."],0.85);
  say("firstZh","谁先到，谁就发言。这里要用最先到的人来回答谁发言。另一句里，我们九点开始，自己就是一句完整的话。",["*Whoever arrives first* will speak."],1.52);
}
