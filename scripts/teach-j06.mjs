export function teachJ06({part,say,read,ask}){
  part("一段时间里的动作");
  say("start","同事在回忆昨天演讲前发生的事。我们先听一段有具体时间的录音。",["昨天三点 · 演讲厅"],1.14);
  read("ring","My phone rang while I was speaking.",["My phone rang while I was speaking."],0.85);
  say("during","我发言时，手机响了。正在发言是一段背景，手机响正好落在里面。这里要回答的是，什么时候响的。",["My phone rang *while* I was speaking."],1.5);

  part("两边不同，也可能同时");
  say("switch","结束后，大家在讨论怎么准备演讲。现在说的是两个人平时的偏好。",["各自的准备习惯"],1.14);
  read("like","I like to plan every word, while Jo prefers to improvise.",["I like to plan every word, while Jo prefers to improvise."],0.85);
  say("contrast","我喜欢把每个字都想好，乔却喜欢即兴发挥。这次把两种偏好并列起来，重点是不同，不要求两人同时做事。",["I like to plan every word, *while* Jo prefers to improvise."],1.55);
  ask("check1","保留两层","contrast","只看到这句话。有人说两人在同时做事，也有人说分工不同。怎样读最稳妥？",{
    "sentence":"Mia cooked while Ben washed the dishes.","pieces":["只能说时间","只能说不同","可能同时，也能突出分工"],"answer":"可能同时，也能突出分工","hint":"能不能想象两人同在厨房忙，又在做不同的事？","gloss":"cook 做饭 · wash the dishes 洗碗"
  });
  read("cook","Mia cooked while Ben washed the dishes.",["Mia cooked while Ben washed the dishes."],0.85);
  say("cookZh","米娅做饭，本洗碗。要是上句问当时在忙什么，时间很自然。要是问各自负责什么，分工就更突出。",["Mia cooked *while* Ben washed the dishes."],1.53);

  part("先承认一点再提出主张");
  say("shift","听听一位评委的意见。他先肯定了选手，再说明自己的决定。",["评选意见"],1.14);
  read("judge","While I like her idea, I can't support the plan.",["While I like her idea, I can't support the plan."],0.85);
  say("judgeZh","我虽然喜欢她的想法，却不能支持这项计划。两边围绕同一个人的态度，前面先承认一点，后面才给结论。",["While I like her idea, *I can't support the plan*."],1.56);
  ask("check2","判断立场","judgeZh","有人问下一步要不要再改稿。看这句话，编辑的决定是什么？",{
    "sentence":"While the title is good, we still need a new ending.","pieces":["保留结尾","修改结尾","重新拟标题"],"answer":"修改结尾","hint":"先把对标题的肯定放到一边，看看仍然需要什么。","gloss":"title 标题 · ending 结尾"
  });
  read("edit","While the title is good, we still need a new ending.",["While the title is good, we still need a new ending."],0.85);
  say("editZh","标题虽然好，我们仍然需要一个新结尾。两件事有反差，这里说成虽然，能把重点落到修改要求上。",["While the title is good, *we still need a new ending*."],1.44);
}
