export function teachP02({part,say,read,ask}){
  part("分词短语和定语从句的修饰对象");
  say("scene","景区入口，一群人围在一起。看看照片下面的说明，谁帮了谁？",["照片说明 · 两拨人"],1.14);
  read("guides","The guides carrying flags helped visitors who were lost.",["The guides carrying flags","helped visitors who were lost."],1.21);
  say("frame","先找帮忙这个动作。左边是导游，右边是游客。导游帮了游客。",["The guides ~carrying flags~","*helped* visitors ~who were lost~."],1.32);
  say("flag","哪几位导游呢？举着旗子的。这里的分词短语接在导游后面，交代他们手里拿着什么。",["The guides *carrying flags*","helped visitors who were lost."],1.28);
  say("lost","再看游客。后面的定语从句把范围缩小了，说的是迷路的那些人。",["The guides carrying flags","helped visitors *who were lost*."],1.34);
  say("recap","合起来，举着旗子的导游，帮助了迷路的游客。两段说明，各管一边。",["The guides carrying flags::举旗的导游","helped visitors who were lost.::帮助了迷路的游客"],1.26);
  say("new","换到车站出口。来接人的和刚下车的挤在一起，怎么认人呢？",["车站出口 · 接人"],1.14);
  read("cars","Drivers holding signs met passengers who needed a ride.",["Drivers holding signs met passengers who needed a ride."],0.85);
  ask("check1","区分两拨人","new","有人举着牌子。请点出表示这群人身份的名词。",{
    "sentence":"Drivers holding signs met passengers who needed a ride.","selection":{},"answer":"@0","hint":"试着把举着牌子和它前面的身份连起来读。","gloss":"hold a sign 举牌 · need a ride 需要搭车"
  });
  say("read","司机们举着牌子，接到了需要搭车的乘客。举牌的是司机，需要搭车的才是乘客。",["*Drivers* holding signs","met *passengers* who needed a ride."],1.27);

  part("语序改变后的修饰范围");
  say("shop","这回去逛画展。先前放在后半句的定语从句，能不能出现在前半句呢？",["画展 · 作品介绍"],1.14);
  read("art","The artists who live here sell prints made by hand.",["The artists who live here","sell prints made by hand."],1.25);
  say("first","住在这儿的艺术家，卖手工制作的版画。这次，从句紧跟着艺术家。",["The artists *who live here*","sell prints made by hand."],1.3);
  say("passive","版画是被制作出来的。这里换成过去分词，连同后面的制作方式，一起说明是哪种版画。",["The artists who live here","sell prints *made by hand*."],1.27);
  say("question","所以，别凭先后顺序来分配。问一句，谁做了这件事，或者什么东西是这样做出来的？",["The artists ~who live here~","*sell* prints ~made by hand~."],1.35);
  say("cafe","来看这家小店。顾客问，谁在卖面包？面包又是哪儿做的？",["店门口 · 今日供应"],1.14);
  ask("check2","分配两段说明","cafe","分别圈出描述学生和面包的两段话，不用圈名词本身。",{
    "sentence":"Students who work here sell bread baked nearby.","kind":"structure","parts":[{"label":"描述学生","start":1,"end":3,"hint":"学生在哪儿工作？从引出从句的词开始圈。","why":"这段限定了哪些学生在卖面包。","near":{"@0-3":"学生是被描述的对象，只圈后面的说明。","@2-3":"往前多带一个词，把从句的开头也圈上。"}},{"label":"描述面包","start":6,"end":7,"hint":"找出怎么做、在哪儿做的两个词。","why":"这段说面包是在附近烤的。","near":{"@5-7":"从面包后面开始，只要说明制作情况的词。","@6":"把烤面包的地点也圈进来。"}}],"hint":"先看卖这个动作的两边。","gloss":"work 工作 · bake 烘焙 · nearby 在附近"
  });
  read("bread","Students who work here sell bread baked nearby.",["Students who work here sell bread baked nearby."],1.02);
  say("finish","在这儿打工的学生，卖的是附近烤的面包。别把打工的地方和烤面包的地方混在一起。",["Students *who work here*","sell bread *baked nearby*."],1.56);
}
