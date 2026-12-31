export function teachL07({part,say,read,ask}){
  part("过去的条件，眼前的结果");
  say("lead","去年我没学开车。今天朋友急着去车站，我才发觉去年的决定，现在还在影响我。",["去年 · 没学开车","今天 · 朋友要赶车"],1.14);
  read("car","If I had learned to drive last year, I could take you now.",["If I had learned to drive last year, I could take you now."],0.85);
  say("carZh","要是我去年学了开车，我现在就能送你了。为什么一句话里，会有两个不同的时间呢？",["If I had learned to drive *last year*, I could take you *now*."],1.38);
  say("look","先问，如果能改，想改什么时候的事？是去年。这个没实现的条件用过去完成时。",["If I *had learned* to drive last year, I could take you now."],1.46);
  say("effect","再问，什么时候能送朋友？是现在。所以结果里，用表示能够的情态动词，加上动词原形。",["If I had learned to drive last year, I *could take* you now."],1.57);
  ask("check1","给两件事定位","effect","小林没有接受那份工作。读他的留言，圈出设想中描述眼下生活的整个分句。",{
    "sentence":"I would live in Rome now if I had taken that job.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-5","hint":"分别找接受工作和住在罗马。哪一件事发生在现在这个设想中？","gloss":"Rome 罗马 · take a job 接受工作"
  });
  read("job","I would live in Rome now if I had taken that job.",["I would live in Rome now if I had taken that job."],0.85);
  say("jobZh","如果我当时接受了那份工作，现在就住在罗马了。这里结果写在前面，所以要先读到现在，再回头看过去。",["*I would live in Rome now* if I had taken that job."],1.48);

  part("长期存在的情况，过去的结果");
  say("reverse","时间也能反过来搭配。米娅一直怕高，昨天和我们一起经过一座塔，她没有上去。",["一直怕高 · 昨天没上塔"],1.14);
  read("tower","If Mia weren't afraid of heights, she would have climbed the tower yesterday.",["If Mia weren't afraid of heights, she would have climbed the tower yesterday."],0.85);
  say("towerZh","米娅要是不怕高，昨天就爬上那座塔了。怕高是一直存在的特点，假设她没有这个特点，用过去式。",["If Mia *weren't afraid of heights*,","she would have climbed the tower yesterday."],1.52);
  say("action","再看爬塔。那是昨天已经错过的事。结果用两个助动词接过去分词，落在昨天。",["If Mia weren't afraid of heights,","she *would have climbed* the tower yesterday."],1.52);
  say("end","两边可以各有各的时间。先把条件和结果分开问，再决定用什么形式。",["条件 · 一直存在的特点","结果 · 昨天的一次行动"],1.63);
}
