export function teachU10({part,say,read,ask}){
  part("根据声音和外表形成印象");
  say("intro","你赶到排练室，门还关着。里面传来一阵琴声，我隔着门听了一会儿。",["门外 · 听见琴声"],1.14);
  read("piano","It sounds as if someone is playing the piano.",["It sounds as if someone is playing the piano."],0.85);
  say("pianoZh","听起来像是有人在弹钢琴。声音是我听到的，有人在弹琴是我对声音的解释。",["It sounds *as if someone is playing the piano*."],1.57);
  say("speaker","门打开，里面只有一个正在放音乐的音箱。原来我们可以听见琴声，却未必有人正在弹。",["房间里只有音箱。"],1.49);
  read("look","It looks as though the stage is empty.",["It looks as though the stage is empty."],0.85);
  say("lookZh","看起来舞台好像是空的。换成这一组词，也能表示好像。可能真的空着，也可能有人站在幕布后面。",["It looks *as though* the stage is empty."],1.53);
  ask("check1","核实事实","pianoZh","你只听见门外有声音。要给老师发消息，下面哪一条最准确？",{
    "sentence":"It sounds as though Jo is singing outside.","pieces":["我亲眼看见乔在唱歌","听起来像是乔在外面唱歌","肯定不是乔在唱歌"],"answer":"听起来像是乔在外面唱歌","hint":"只听到了声音，没有看清唱歌的人。哪项保留了原来的把握程度？","gloss":"sing 唱歌 · outside 外面"
  });
  read("jo","It sounds as though Jo is singing outside.",["It sounds as though Jo is singing outside."],0.85);
  say("joZh","听起来像是乔在外面唱歌。保留听起来这层意思，既没有替她确认，也没有断言不是她。",["*It sounds as though* Jo is singing outside."],1.52);

  part("用一个画面形容做法");
  say("stage","再看台上的小演员。我们知道他是第一次上台，走路却特别自信。",["第一次登台"],1.14);
  read("walk","He walked on stage as if he owned the place.",["He walked on stage as if he owned the place."],0.85);
  say("walkZh","他走上舞台，那架势就像这里是他的地盘。这里在描写他怎么走，没有说舞台真的属于他。",["He walked on stage *as if he owned the place*."],1.58);
  say("link","读到好像，先看是在说给人的印象，还是拿一个画面来形容做法。要判断真假，还得另找证据。",["眼前的动作　　用来打比方的画面"],1.47);
}
