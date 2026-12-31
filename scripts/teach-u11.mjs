export function teachU11({part,say,read,ask}){
  part("将来的时间从句");
  say("open","明天礼堂有场演出，负责人发了条工作安排。两个动作都还没发生。",["明天 · 开门和进场"],1.14);
  read("openLine","We'll go in when the doors open.",["We'll go in when the doors open."],0.85);
  say("go","门开了，我们就进去。先看主句。我们会进去，明确说的是将来的安排。",["*We'll go in* when the doors open."],1.53);
  say("time","开门也在明天，可它回答的是我们什么时候进去。表示将来时间的从句里，常用一般现在时。",["We'll go in *when the doors open*."],1.55);
  read("single","We'll go in when the gate opens.",["We'll go in when the gate opens."],0.85);
  say("singleZh","换成一扇大门，开门的动词就带上单数变化。虽然说的是将来，形式仍然遵守一般现在时的规则。",["We'll go in when the gate open*s*."],1.46);
  ask("check1","值班提醒","time","明天老师一到，我们就开始。补好这条工作提醒。",{
    "sentence":"We'll start when the teacher ___.","pieces":["will arrive","arrives","arrive"],"answer":"arrives","hint":"先判断老师到来是开始的时间，还是一个待回答的问题。老师是一个人。","gloss":"arrive 到 · start 开始"
  });
  read("teacher","We'll start when the teacher arrives.",["We'll start when the teacher arrives."],0.85);
  say("teacherZh","老师一到我们就开始。老师是单数，表示到达的动词也就带上相应变化。",["We'll start when the teacher arrive*s*."],1.52);

  part("将来安排中的条件");
  read("rain","We'll move inside if it rains tomorrow.",["We'll move inside if it rains tomorrow."],0.85);
  say("rainZh","明天如果下雨，我们就移到室内。下雨是做出调整的条件，时间也在明天。这里同样用一般现在时。",["We'll move inside *if it rains tomorrow*."],1.57);
  read("later","If it rains tomorrow, we'll move inside.",["If it rains tomorrow, we'll move inside."],0.85);
  say("laterZh","把条件放到开头，动词形式照旧。这里说的是可能发生的情况和已有的安排。",["*If it rains tomorrow*, we'll move inside."],1.49);

  part("间接疑问可以直接问将来");
  say("switch","现在不发通知了。你在看天气预报，可还不知道明天会不会下雨。",["天气预报 · 结果未知"],1.14);
  read("ask","I wonder if it will rain tomorrow.",["I wonder if it will rain tomorrow."],0.85);
  say("askZh","我想知道明天会不会下雨。后面表示是否，要问将来的情况，当然可以把将来的意思直接说出来。",["I wonder if it *will rain* tomorrow."],1.56);
  say("pair","看清它在做什么。一句给出改场地的条件，一句把会不会下雨这个问题放在想知道后面。",["We'll move inside if it *rains* tomorrow.","I wonder if it *will rain* tomorrow."],1.64);
  ask("check2","选择问法","askZh","同事说还不知道演出什么时候结束。选出保留将来含义且语序正确的写法。",{
    "sentence":"We don't know ___.","pieces":["when will the show end","when the show will end","when did the show end"],"answer":"when the show will end","hint":"这次要填进一个问题。外面已经有动词，里面主语要放在助动词前。","gloss":"show 演出 · end 结束"
  });
  read("when","We don't know when the show will end.",["We don't know when the show will end."],0.85);
  say("whenZh","我们不知道演出什么时候结束。这里问将来的结束时间，用陈述语序。别只看连接词，就把表示将来的词删掉。",["We don't know *when the show will end*."],1.54);
}
