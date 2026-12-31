export function teachH03({part,say,read,ask}){
  part("名词是动作的发出者");
  say("open","明天有一批新同学来参观。筹备会上，大家说还缺一个人。听听这个人要做什么。",["校园开放日 · 招募帮手"],1.14);
  read("guide","We need a guide to show us around.",["We need a guide to show us around."],0.85);
  say("guideZh","我们需要一位带我们参观的向导。哪种向导？能带我们参观的人。这里，不定式跟在向导后面，帮我们说清需要谁。",["We need a guide *to show us around*."],1.51);
  say("readBack","把向导放在动作前面，试着说成一个短句。向导带我们参观，意思通了。向导就是动作的发出者。",["a guide to show us around"],1.55);
  ask("check1","找到办事的人","guideZh","换一项工作。谁会在入口接待客人？点出句子里的那个人。",{
    "sentence":"We need someone to welcome guests at the entrance.","selection":{},"answer":"@2","hint":"有一群人需要帮忙，有一群人是客人，还有一个人要负责接待。","gloss":"welcome 欢迎 · guest 客人 · entrance 入口"
  });
  read("desk","We need someone to welcome guests at the entrance.",["We need someone to welcome guests at the entrance."],0.85);
  say("deskZh","我们需要一个人在入口接待客人。那个还没找到的人，将来负责接待。",["We need *someone* to welcome guests at the entrance."],1.54);

  part("名词是动作的对象");
  say("next","忙完招募，我桌上还有一件事。听完想一想，前面的名词还能放在动作前面吗？",["我的待办"],1.14);
  read("letter","I have a letter to write.",["I have a letter to write."],0.85);
  say("letterZh","我有封信要写。信可不会写字。把它放到写的后面，谁写什么，就清楚了。",["I have a letter *to write*."],1.57);
  say("rule","两次都是不定式作后置定语。前面，向导是带路的人。后面，信是要写的东西。试着把名词放回动作里，位置就能告诉你它们的关系。",["a guide ~to show us around~","a letter *to write*"],1.62);
  ask("check2","还原动作的对象","letterZh","开放日快结束了，主持人提到三位来宾。哪句说清了谁要感谢谁？",{
    "sentence":"I have three guests to thank.","pieces":["Three guests need to thank me.","I need to thank three guests.","I've already thanked three guests."],"answer":"I need to thank three guests.","hint":"试着问，感谢谁？这句话说已经谢过了吗？","gloss":"guest 来宾 · thank 感谢 · already 已经"
  });
  read("thanks","I have three guests to thank.",["I have three guests to thank."],0.85);
  say("thanksZh","我还有三位来宾要感谢。这次，名词虽然指人，却是被感谢的一方。把三位来宾放到感谢后面，关系就清楚了。",["I have three guests to thank."],1.68);

  part("不定式交代名词的内容");
  say("decision","还有一类名词，像计划、决定。不定式可以直接告诉我们，计划的内容是什么。",["筹备组的决定"],1.14);
  read("choice","Their decision to leave surprised me.",["Their decision to leave surprised me."],0.85);
  say("choiceZh","他们离开的决定让我吃惊。他们决定做什么？离开。决定本身不会走，也没有人离开这个决定。后面的动作给出了决定的内容。",["Their decision *to leave* surprised me."],1.57);
  ask("check3","读出内容","choiceZh","邮件里说大家支持一个计划。把说明计划内容的部分完整圈出来。",{
    "sentence":"We support the plan to plant more trees.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@4-7","hint":"前面是态度，后面说计划里具体要做什么。记得包括要种的东西。","gloss":"support 支持 · plant 栽种"
  });
  read("tree","We support the plan to plant more trees.",["We support the plan to plant more trees."],0.85);
  say("treeZh","我们支持多种树的计划。种树是计划本身的内容。读到名词后的不定式，先弄清这层联系，再决定怎么翻译。",["We support the plan *to plant more trees*."],1.55);
}
