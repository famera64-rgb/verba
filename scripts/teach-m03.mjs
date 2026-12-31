export function teachM03({part,say,read,ask}){
  part("否定状语前置");
  say("open","一位摄影师回忆自己看过的星空。先听他用平常的语序说一遍。",["摄影师的采访 · 星空"],1.14);
  read("common","I have never seen so many stars.",["I have never seen so many stars."],0.85);
  say("commonZh","我从来没见过这么多星星。表示从来没有的词，原来在助动词和过去分词中间。",["I have *never* seen so many stars."],1.45);
  say("push","如果他一开口，就把从来没有放到最前面，接下来会有什么变化？",["*Never* …"],1.14);
  read("first","Never have I seen so many stars.",["Never have I seen so many stars."],0.85);
  say("firstZh","我从未见过这么多星星！先把否定状语提到句首，再把原有的助动词放到主语前。",["Never *have I* seen so many stars."],1.55);
  say("meaning","这种调动叫部分倒装。尽管像个问句，摄影师仍在陈述，只是特别强调从没见过。",["Never *have I* seen so many stars."],1.54);
  ask("check1","还原主语","meaning","换一段采访。请圈出做决定的完整主语，看看是谁很少改变决定。",{
    "sentence":"Rarely has the coach changed her mind.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@2-3","hint":"句首表示很少。越过助动词，谁在改变主意？","gloss":"rarely 很少 · coach 教练 · change one's mind 改变主意"
  });
  read("coach","Rarely has the coach changed her mind.",["Rarely has the coach changed her mind."],0.85);
  say("coachZh","教练很少改变主意。很少，也带有接近否定的意思。把它放回中间，主语就重新排到助动词前面了。",["Rarely has *the coach* changed her mind.","*The coach* has rarely changed her mind."],1.64);

  part("找不到现成的助动词");
  read("plain","Mia never mentioned the cost.",["Mia never mentioned the cost."],0.85);
  say("plainZh","米娅从没提过费用。普通的过去式没有单独的助动词。把从没放到最前面，还缺什么呢？",["Mia never *mentioned* the cost."],1.4);
  read("new","Never did Mia mention the cost.",["Never did Mia mention the cost."],0.85);
  say("newZh","米娅从未提过费用。加一个表示过去的助动词，放在主语前，后面的动词回到原形。",["Never *did Mia mention* the cost."],1.54);
  read("now","Rarely do we eat out.",["Rarely do we eat out."],0.85);
  say("nowZh","我们很少下馆子。一般现在时也一样，要按主语选助动词。主语换成一个人时，看下面一句。",["Rarely *do we* eat out."],1.46);
  read("single","Rarely does Mia eat out.",["Rarely does Mia eat out."],0.85);
  say("oneZh","米娅很少在外面吃饭。这里的第三人称单数变化，也由助动词承担。",["Rarely *does Mia eat* out."],1.53);

  part("否定主语保留原语序");
  say("contrast","不过，句首带否定意思，就一定要倒装吗？听一句会议记录。",["会议记录 · 发言"],1.14);
  read("nobody","Nobody mentioned the cost.",["Nobody mentioned the cost."],0.85);
  say("nobodyZh","没人提到费用。谁没提？这里的没人本身就是主语，动词照常跟在后面。",["*Nobody* mentioned the cost."],1.4);
  ask("check2","判断要不要换位置","nobodyZh","哪一句把否定状语移到了句首？请找出需要倒装的那句。",{
    "sentence":"A  Not one guest complained about the noise.\nB  Never did a guest complain about the noise.","pieces":["A","B"],"answer":"B","hint":"试着分别问谁投诉。第一句开头的三个词，是在说谁，还是在说频率？","gloss":"guest 客人 · complain 投诉 · noise 噪声"
  });
  read("guest","Never did a guest complain about the noise.",["Never did a guest complain about the noise."],0.85);
  say("end","从来没有客人抱怨过噪声。第二句把从来没有提到了前面。回看第一句，开头整组说的是谁，后面直接跟动词。",["*Not one guest* complained about the noise.","*Never did* a guest complain about the noise."],1.56);
}
