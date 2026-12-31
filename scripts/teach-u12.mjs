export function teachU12({part,say,read,ask}){
  part("没有写出的主语");
  say("message","乐队明天出发。我把箱子打开，发现有个问题还没弄清楚。",["行李箱 · 还没收拾好"],1.14);
  read("pack","I don't know what to bring.",["I don't know what to bring."],0.85);
  say("packZh","我不知道该带什么。后面没有再写我，可要带东西的是我。把里面的意思展开听听。",["I don't know *what to bring*."],1.5);
  read("full","I don't know what I should bring.",["I don't know what I should bring."],0.85);
  say("fullZh","我不知道自己应该带什么。开头的疑问词，指的就是要带的东西。短一点的说法保留了这个问题。",["what to bring","what *I should* bring"],1.52);
  read("other","The guide told us where to meet.",["The guide told us where to meet."],0.85);
  say("otherZh","向导告诉我们在哪里集合。这里得到集合指示的是我们。谁要做后面的事，跟前面谁给谁指示有关。",["The guide told *us* where to meet."],1.53);
  ask("check1","还原人物","otherZh","教练给米娅讲操作方法。按这个场景，谁要使用相机？",{
    "sentence":"The coach showed Mia how to use the camera.","selection":{},"answer":"@3","hint":"教练在示范。谁得到了操作指导，准备自己用？","gloss":"show 演示 · use 使用 · camera 相机"
  });
  read("use","The coach showed Mia how to use the camera.",["The coach showed Mia how to use the camera."],0.85);
  say("useZh","教练给米娅示范怎么用相机。把意思说全，就是米娅应该怎样操作。",["The coach showed *Mia* how to use the camera."],1.55);

  part("要解决的究竟是哪类问题");
  say("location","到车站后，大家都知道该带什么了，可还有一条消息没等到。",["车站 · 等集合通知"],1.14);
  read("where","We haven't decided where to meet.",["We haven't decided where to meet."],0.85);
  say("whereZh","我们还没决定在哪里集合。疑问词换了，现在要补的是地点。",["We haven't decided *where* to meet."],1.48);
  read("when","We don't know when to leave.",["We don't know when to leave."],0.85);
  say("whenZh","我们不知道该什么时候走。后面仍然是不定式，可开头问的是时间。先看疑问词，再看要做的动作。",["We don't know *when* to leave."],1.5);
  ask("check2","找缺失信息","whereZh","你准备登车，朋友发来这条消息。哪条回复最有帮助？",{
    "sentence":"I don't know how to open the door.","pieces":["At six.","Press the green button.","At the station."],"answer":"Press the green button.","hint":"要补的是地点、时间，还是操作方法？","gloss":"open 打开 · press 按 · button 按钮"
  });
  read("open","Press the green button.",["Press the green button."],0.85);
  say("close","按绿色按钮。对方问怎么开门，回复给出做法。并非所有问题都能缩短，普通的事实询问先保留完整小句。",["how to open the door::怎么开门","Press the green button."],1.5);
}
