export function teachH02({part,say,read,ask}){
  part("过去分词与主句谓语");
  say("start","编辑部接到一个电话，想知道报告改好了没有。先听一句直接的回答。",["编辑部 · 报告的进度"],1.14);
  read("edit","The report was revised yesterday.",["The report was revised yesterday."],0.85);
  say("editZh","报告昨天修改过了。把这两个词连起来读，昨天被修改，是整句要告诉我们的事。",["The report *was revised* yesterday."],1.42);
  say("change","接下来，同事想知道今天公布的是哪一版。听听昨天修改这件事，放在新句子里起什么作用。",["报告昨天改过 · 今天呢"],1.14);
  read("send","The report revised yesterday came out today.",["The report revised yesterday came out today."],0.85);
  say("sendZh","昨天修改的那份报告今天公布了。这次说的是公布。昨天修改这几个字，紧跟在报告后面，限定是哪一份。",["The report ~revised yesterday~ *came out today*."],1.54);
  say("tie","报告是被人修改的。放在名词后面的过去分词短语，在这里作后置定语。也可以这样把被修改的关系展开。",["The report *revised yesterday* came out today."],1.56);
  ask("check1","分清时间","sendZh","快递记录有两个日期。点出今天实际发生的动作。",{
    "sentence":"The files sent on Monday arrived today.","selection":{},"answer":"@5","hint":"把周一和它前面的动作先放到一边。哪些文件怎么样了？","gloss":"file 文件 · sent 寄出 · arrived 到达"
  });
  read("files","The files sent on Monday arrived today.",["The files sent on Monday arrived today."],0.85);
  say("filesZh","周一寄出的文件今天到了。寄出说明是哪批文件，今天发生的是到达。",["The files ~sent on Monday~ *arrived today*."],1.44);

  part("被动关系与结果状态");
  say("new","读通知的时候，有时我们更关心东西现在处在什么状态。",["前台 · 如何领包裹"],1.14);
  read("mark","Parcels marked with a star are ready for pickup.",["Parcels marked with a star are ready for pickup."],0.85);
  say("markZh","标有星号的包裹可以领取了。有人给包裹做了标记，留下的结果是包裹上有星号。过去分词让我们凭这个状态认出它们。",["Parcels *marked with a star* are ready for pickup."],1.66);
  say("note","这里没有交代什么时候做的标记。过去分词这个名称，不能替整句话定时。",["Parcels marked with a star *are* ready for pickup."],1.42);
  ask("check2","认出这一批","markZh","货架上有两批箱子。一批已封好，一批还开着。请圈出告诉你该搬哪一批的完整修饰语。",{
    "sentence":"Move the boxes sealed with red tape.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@3-6","hint":"从表示封好的词开始，把用什么封的也包括进去。","gloss":"seal 封好 · tape 胶带 · move 搬"
  });
  read("boxes","Move the boxes sealed with red tape.",["Move the boxes sealed with red tape."],0.85);
  say("boxesZh","搬走用红胶带封好的箱子。箱子是被封的，红胶带还告诉我们怎么认出这批箱子。",["Move the boxes *sealed with red tape*."],1.49);

  part("少数过去分词只表示完成");
  say("odd","不过，别一见到过去分词，就把它读成被动。想想秒表上显示的时间。",["跑步计时 · 秒表"],1.14);
  read("rain","The screen shows the time that has elapsed since the start.",["The screen shows the time that has elapsed since the start."],0.85);
  say("rainZh","屏幕显示从起跑到现在过去了多久。时间自己流逝。现在把表示时间已经过去的从句，说得简短一点。",["The screen shows the time *that has elapsed since the start*."],1.51);
  read("short","The screen shows the time elapsed since the start.",["The screen shows the time elapsed since the start."],0.85);
  say("shortZh","屏幕上还是那段已经过去的时间。这里的过去分词表示时间已经流逝，没说时间被谁做了什么。",["The screen shows the time *elapsed since the start*."],1.66);
}
