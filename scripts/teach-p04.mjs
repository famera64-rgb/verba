export function teachP04({part,say,read,ask}){
  part("定语从句里的并列");
  say("setup","我们在果酱店帮忙。老板检查罐子。至于贴标签，听听是我们干，还是老板干。",["果酱店 · 谁来贴标签"],1.14);
  read("line","The owner checks the jars that we fill and label.",["The owner checks the jars","that we fill and label."],1.21);
  say("inside","老板检查我们装好、贴好标签的罐子。后面这一段，整个儿说明是哪批罐子。",["The owner checks the jars","*that we fill and label.*"],1.27);
  say("fill","从句里面，我们装罐，也由我们贴标签。两个动作，共用一个主语。",["The owner checks the jars","that we *fill and label.*::我们装罐，也贴标签"],1.28);
  say("jars","再问，装满什么？给什么贴标签？两个动作的对象也一样，都是前面的罐子。",["The owner checks *the jars*","that we fill and label."],1.42);

  part("跨过从句的并列");
  say("swap","明天换个分工。注意听，贴标签这个词的词尾变了。",["果酱店 · 明天的分工"],1.14);
  read("lineB","The owner checks the jars that we fill and labels them.",["The owner checks the jars","that we fill","and labels them."],1.28);
  say("change","这次，老板检查我们装好的罐子，再给它们贴标签。看这个词尾，多了一个音。",["The owner checks the jars","that we fill","and label*s* them."],1.28);
  say("owner","一般现在时里，说我们贴标签，动词用原形。这里多了个单数词尾，对应的是老板。",["The ~owner~ checks the jars","that we fill","and *labels* them."],1.34);
  say("them","后面还多了一个代词，指回这些罐子。贴标签这件事，自己又带上了宾语。",["The owner checks the jars","that we fill","and labels *them*."],1.32);
  say("read","从句到装罐这里就收住了。回到外面，检查和贴标签，都是老板做的。",["The owner *checks* the jars","~that we fill~","and *labels* them."],1.43);
  say("listen","换到印刷店。乔和同事要给学校寄海报。听听他们是怎么分工的。",["印刷店 · 发出海报"],1.14);
  read("poster","Jo checks the posters that we print and sends them to the school.",["Jo checks the posters that we print and sends them to the school."],0.85);
  ask("check1","接回主语","owner","谁把海报寄给学校？请点句中相应的主语。",{
    "sentence":"Jo checks the posters that we print and sends them to the school.","selection":{},"answer":"@0","hint":"看寄送这个词的词尾，再看看它后面有没有自己的宾语。","gloss":"poster 海报 · print 印刷 · send 寄送"
  });
  say("result","乔检查我们印的海报，然后把它们寄到学校。我们负责印，乔负责检查和寄送。",["Jo *checks* the posters","~that we print~","and *sends* them to the school."],1.32);

  part("没有词尾提示时的判断");
  say("past","如果换成过去时，就很难靠词尾判断是谁了。咱们试试换条线索。",["昨晚 · 画室收工"],1.14);
  read("pastline","I sold the bowls that May made and painted.",["I sold the bowls that May made and painted."],0.85);
  say("object","我卖掉了小梅做的彩绘碗。碗是小梅做的，上面的图案也是她画的。两个动作都跟碗有关。",["I sold the bowls","that May *made and painted.*"],1.36);
  say("counter","还是这些碗。店主又提到给顾客包好，读一读，这件事是谁做的？",["店主的回忆 · 包装"],1.14);
  ask("check2","核对动作对象","pastline","「把它们包好」和哪个动作并列？请点那个动词。",{
    "sentence":"I sold the bowls that May made and wrapped them for the customer.","selection":{},"answer":"@1","hint":"包好后面有「它们」，这次不用两次借用从句开头的词。","gloss":"bowl 碗 · wrap 包好 · customer 顾客"
  });
  read("wrap","I sold the bowls that May made and wrapped them for the customer.",["I sold the bowls","that May made","and wrapped them for the customer."],1.08);
  say("end","我卖了小梅做的碗，还替顾客把碗包好。先看动作缺不缺对象，再把主语放回去读，意思就清楚了。",["I *sold* the bowls","~that May made~","and *wrapped* them for the customer."],1.49);
}
