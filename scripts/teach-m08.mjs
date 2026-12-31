export function teachM08({part,say,read,ask}){
  part("把已知的问题放在前面");
  say("intro","你和朋友要录一段访谈。朋友送来一支新话筒，你却一直摇头。听听你们的对话。",["准备录制访谈"],1.14);
  read("ask","What do we need?",["What do we need?"],0.85);
  say("askZh","我们需要什么？这是朋友的问题。你想让他先听清楚，自己缺的究竟是什么。",["What *do we need*?"],1.35);
  read("reply","What we need is a quiet room.",["What we need is a quiet room."],0.85);
  say("replyZh","我们需要的是一间安静的屋子。先别急着看答案。开头这部分，合起来表示我们需要的东西。",["*What we need* is a quiet room."],1.43);
  say("order","它在这里整体作主语，内部用陈述语序。和刚才的直接提问对照一下。",["*What we need* is a quiet room.","What *do we need*?"],1.56);
  say("answer","系动词把问题和答案接起来。听到后面的安静屋子，朋友才知道，新话筒解决不了问题。",["What we need is *a quiet room*."],1.51);
  ask("check1","找出新信息","answer","朋友又问，录音里最烦人的是什么？圈出回答中点明干扰来源的完整名词组。",{
    "sentence":"What bothers me most is the noise outside.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@5-7","hint":"前半段是已经知道的问题。保留说明噪声来自哪里的词。","gloss":"bother 困扰 · noise 噪声 · outside 外面"
  });
  read("noise","What bothers me most is the noise outside.",["What bothers me most is the noise outside."],0.85);
  say("noiseZh","最烦人的是外面的噪声。这里，外面两个字把干扰的来源也交代清楚了。",["What bothers me most is *the noise outside*."],1.49);

  part("焦点也可以是一项行动");
  say("change","有人提议，一直等到街上安静。你们没等，后来是怎么解决的呢？",["街上很吵 · 后来的做法"],1.14);
  read("act","What we did was move upstairs.",["What we did was move upstairs."],0.85);
  say("actZh","我们做的，是搬到楼上去。开头先说我们做的事，后面揭晓具体做法。",["*What we did* was move upstairs."],1.34);
  say("explain","前面已经用做这个动词占了位置，后面可以直接用动词原形说出行动。你也会见到带不定式标记的说法。",["What we did was *move upstairs*.::也可说 was to move upstairs"],1.59);
  read("plain","We moved upstairs.",["We moved upstairs."],0.85);
  say("end","我们搬到了楼上。普通陈述说清了事情，原来的分裂句把这件事分成两块，专门回答我们做了什么。",["We *moved upstairs*.","What we did was *move upstairs*."],1.54);
}
