export function teachK07({part,say,read,ask}){
  part("先找到否定落在哪个动作上");
  say("open","志愿者这边有两份会议记录。有人说没答应留下，有人说答应了不留下。这两句话算一回事吗？",["散会后 · 核对承诺"],1.16);
  read("first","Mia didn’t agree to stay.",["Mia didn’t agree to stay."],0.85);
  say("firstZh","米娅没有同意留下来。前半段就否定了同意这件事。我们还不能说她作出了什么承诺。",["Mia *didn’t agree* to stay."],1.5);
  say("unfold","把缩写打开，否定词跟在过去的助动词后面。后面的同意用原形。",["didn’t → did *not*","Mia did *not agree* to stay."],1.41);
  read("second","Mia agreed not to stay.",["Mia agreed not to stay."],0.85);
  say("secondZh","米娅同意不留下来。这句先确认她同意了，再说同意做什么。否定词放到了后面，和不留下连在一起。",["Mia agreed *not to stay*."],1.46);
  say("contrast","把两份记录上下对齐。上面没有同意，下面已经同意。光看最后有没有留下，还分不清原话。",["Mia *didn’t agree* to stay.","Mia *agreed* not to stay."],1.56);
  ask("check1","核对承诺","second","值班员要登记「承诺今晚不打电话」的人。哪一条符合？",{
    "sentence":"Ben promised not to call tonight.\nMia didn’t promise to call tonight.","pieces":["米娅","两个人","本"],"answer":"本","hint":"先看谁真的作出了承诺，再看承诺的内容。","gloss":"promise 承诺 · call 打电话 · tonight 今晚"
  });
  read("ben","Ben promised not to call tonight.",["Ben promised not to call tonight."],0.85);
  say("benZh","本答应今晚不打电话。米娅只是没有答应要打，不等于她承诺不打。",["Ben promised *not to call* tonight.","Mia ~didn’t promise~ to call tonight."],1.55);

  part("只否定一个成分");
  say("when","再看一份班表。有同事把日期抄错了，我这样提醒他。",["更正班表"],0.96);
  read("day","I work on Friday, not on Thursday.",["I work on Friday, not on Thursday."],0.85);
  say("dayZh","我星期五上班，星期四不上。这一次，否定的只是其中一个时间。前面说的周五上班，仍然成立。",["I work on Friday, *not on Thursday*."],1.4);
  read("item","We need a driver, not a guide.",["We need a driver, not a guide."],0.85);
  say("itemZh","我们要一位司机，不要导游。这里把同类的两样东西摆在一起，排除的是后者。",["We need a driver, *not a guide*."],1.44);
  ask("check2","排除的部分","day","同事在更正集合安排。圈出否定词和它排除的完整地点。",{
    "sentence":"Meet me at the gate, not in the hall.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@5-8","hint":"从否定词开始，把地点前的小词和后面的整个地点一起圈进来。","gloss":"gate 大门 · hall 大厅"
  });
  read("gate","Meet me at the gate, not in the hall.",["Meet me at the gate, not in the hall."],0.85);
  say("gateZh","到门口见我，别在大厅。集合这件事照旧，变的是地点。",["Meet me at the gate, *not in the hall*."],1.44);

  part("否定整件事时的证据");
  say("late","如果没有摆出来对照的部分，还要小心别替别人补细节。",["昨天的值班记录"],1.0);
  read("report","Ben didn’t work yesterday.",["Ben didn’t work yesterday."],0.85);
  say("no","本昨天没有上班。至于是生病、休假，还是调班，句子都没说。",["Ben *didn’t work* yesterday."],1.34);
  say("wrap","先找否定词，再读完它管的那一段。最后看一眼，剩下哪些事仍然成立，哪些事我们其实不知道。",["否定了哪一段？","还能确定什么？"],1.46);
}
