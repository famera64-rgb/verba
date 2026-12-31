export function teachK10({part,say,read,ask}){
  part("几乎不发生和从不发生");
  say("start","朋友想知道，米娅早上会不会在食堂吃饭。先听她平常的安排。",["食堂 · 早饭时间"],1.1);
  read("seldom","I rarely eat breakfast here.",["I rarely eat breakfast here."],0.85);
  say("seldomZh","我很少在这里吃早饭。这个词本身就带着否定的意思，表示次数很少，但不一定是零。",["I *rarely* eat breakfast here."],1.44);
  read("hardly","I hardly ever eat breakfast here.",["I hardly ever eat breakfast here."],0.85);
  say("hardlyZh","我几乎从来不在这里吃早饭。两个词放在一起说，频率很低。还不能把它改成一次也没有。",["I *hardly ever* eat breakfast here."],1.32);
  read("never","I never eat breakfast here.",["I never eat breakfast here."],0.85);
  say("none","这句才明确说从来不在这里吃早饭。前面两种没有固定的次数标准，别替它们标百分比。",["rarely · 很少","hardly ever · 几乎从不","never · 从不"],1.54);
  ask("check1","理解频率","hardly","本说自己上个月也坐过一次出租车。与下面这句话矛盾吗？",{
    "sentence":"I hardly ever take a taxi.","pieces":["一定矛盾","不一定矛盾"],"answer":"不一定矛盾","hint":"偶尔一次，和一次都没有是同一个意思吗？","gloss":"take a taxi 打出租车"
  });
  say("taxi","他说自己几乎不打车。偶尔打过一次，并不能推翻这句话。",["I *hardly ever* take a taxi."],1.38);

  part("剩得少和还有一点");
  say("time","去车站前，朋友问要不要顺路买杯咖啡。听第一种答复。",["出发前 · 买咖啡吗？"],1.0);
  read("little","We have little time. Let’s go now.",["We have little time. Let’s go now."],0.85);
  say("littleZh","我们没什么时间了，现在就走吧。说话人把注意力放在时间不够上，虽然没有直接说不，语气已经偏向否定。",["We have *little time*. Let’s go now."],1.46);
  read("some","We have a little time. Let’s get coffee.",["We have a little time. Let’s get coffee."],0.85);
  say("someZh","我们还有一点时间，去买咖啡吧。只多了一个很短的词，重点就变成还有一些时间可用。",["We have *a little time*. Let’s get coffee."],1.46);
  say("look","两种说法未必对应不同的分钟数，差别是说话人怎样看这点时间。读读接下来做什么，常常能帮你确认。",["little time::没多少","a little time::还有一点"],1.5);
  ask("check2","用后续行动核对","little","同伴打算取消打车，改坐便宜的公交车。哪种说法最符合他的理由？",{
    "sentence":"We have ___ money left. Let’s take the bus.","pieces":["a little","little","many"],"answer":"little","hint":"换成更便宜的方式，是想强调手头还宽裕，还是想强调不够用？","gloss":"money left 剩余的钱 · bus 公交车"
  });
  read("send","We have little money left. Let’s take the bus.",["We have little money left. Let’s take the bus."],0.85);
  say("reply","我们没剩多少钱了，坐公交吧。换成省钱的办法，说明这里想强调手头紧。",["We have *little* money left. Let’s take the bus."],1.37);

  part("同样的词也能表示大小");
  say("change","可别把这点区别套到每一个相同的词上。来看看窗边有什么。",["窗边的声音"],1.1);
  read("cat","A little cat is sleeping by the window.",["A little cat is sleeping by the window."],0.85);
  say("size","一只小猫在窗边睡觉。猫是能一个个数的。最前面说一只，后面的小描述的是它的个头。",["A *little* cat is sleeping by the window."],1.45);
  ask("check3","看后面的名词","cat","这两句话中，哪一句在说数量还剩一点？",{
    "sentence":"There’s a little milk in the fridge.\nThere’s a little dog in the yard.","pieces":["第一句","两句都是","第二句"],"answer":"第一句","hint":"牛奶和狗，哪一个在这里说的是不可数的量？","gloss":"milk 牛奶 · fridge 冰箱 · yard 院子"
  });
  say("milk","冰箱里还有一点牛奶。第二句是院子里有一只小狗。先看它在修饰什么，再判断说的是数量、大小，还是语气。",["a little *milk*::一点牛奶","a little *dog*::一只小狗"],1.48);
}
