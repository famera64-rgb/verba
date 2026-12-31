export function teachN06({part,say,read,ask}){
  part("形容词和它指向的对象");
  say("begin","音乐会结束了。校报记者问老师有什么感受，她先给了一个很短的回答。",["演出后台 · 接受采访"],1.14);
  read("short","I'm proud.",["I'm proud."],0.85);
  say("shortZh","我很自豪。这句已经能说完。记者想多问一句，为谁自豪呢？",["I'm *proud*."],1.41);
  read("team","I'm proud of our young musicians.",["I'm proud of our young musicians."],0.85);
  say("teamZh","我为我们年轻的乐手们自豪。先找到表达感受的形容词，再从它往后，读到这份自豪指向的人。",["I'm proud *of our young musicians*."],1.45);
  say("called","像这样，跟在形容词后面，补出对象或内容的部分，可以叫作形容词的补足成分。",["I'm *proud* of our young musicians."],1.54);
  read("worry","I'm worried about the last song.",["I'm worried about the last song."],0.85);
  say("worryZh","我担心最后那首歌。表达担心，常搭配另一个介词。学的时候，把形容词和常跟它搭配的介词一起记。",["~proud of our young musicians~","worried *about* the last song"],1.55);
  ask("check1","划出担心的对象","worryZh","舞台经理说起明天的演出。圈出说明他担心什么的整个介词短语。",{
    "sentence":"I'm worried about the lights above the stage.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@2-7","hint":"担心的是哪几盏灯？把限定位置的词连同引出对象的介词一起保留。","gloss":"lights 灯 · above 在上方 · stage 舞台"
  });
  read("answer","I'm worried about the lights above the stage.",["I'm worried about the lights above the stage."],0.85);
  say("answerZh","我担心舞台上方的灯。地点在这里是帮你认清哪几盏灯的，所以也在这组词里面。",["I'm worried *about the lights above the stage*."],1.52);

  part("用一个从句补全判断");
  say("start","记者接着问，大家是不是已经准备好参加下一场演出了。老师说。",["下一场演出"],1.14);
  read("sure","I'm sure that the band is ready.",["I'm sure that the band is ready."],0.85);
  say("sureZh","我确信乐队准备好了。确信的内容包括谁，也包括他们怎么样，所以用一个从句把整件事说出来。",["I'm sure *that the band is ready*."],1.52);
  say("show","在口语里，引出这件事的连接词有时可以省去。后面的小句仍然是一个整体。",["I'm sure *that* the band is ready.","I'm sure *the band is ready*."],1.52);
  read("plain","I'm sure the band is ready.",["I'm sure the band is ready."],0.85);
  say("end","我确信乐队准备好了。读到一个表示态度的形容词，试着追问一句，对谁，或者对哪件事？",["I'm sure *the band is ready*."],1.46);
}
