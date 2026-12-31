export function teachJ03({part,say,read,ask}){
  part("先找安排，再找触发条件");
  say("open","周末有一场比赛。天气预报说可能下雨，大家最关心的就是到哪里集合。",["周末比赛 · 场地安排"],1.14);
  read("rain","If it rains, we'll play indoors.",["If it rains, we'll play indoors."],0.85);
  say("rainZh","如果下雨，我们就去室内打。通知给出一项安排，去室内打。它对应的条件是下雨。",["If it rains, *we'll play indoors*."],1.5);
  say("cond","从下雨往后读，就能找出相应的安排。这句话本身没有预报一定会下雨。",["*If it rains*, we'll play indoors."],1.58);
  read("later","We'll play indoors if it rains.",["We'll play indoors if it rains."],0.85);
  say("laterZh","还是下雨就去室内。条件挪到后面，判断的方向没有变。读通知，先把符合条件的那一行找出来。",["We'll play indoors *if it rains*."],1.47);
  ask("check1","读通知","cond","你们和对手的队服都是蓝色。根据通知，哪一项准确？",{
    "sentence":"Wear a white shirt if both teams wear blue.","pieces":["改到室内比赛","换白上衣","今天必须取消比赛"],"answer":"换白上衣","hint":"两队原来的颜色都是蓝色。请找出条件成立时的具体要求。","gloss":"both 两个都 · wear 穿 · shirt 衬衫"
  });
  read("shirt","Wear a white shirt if both teams wear blue.",["Wear a white shirt if both teams wear blue."],0.85);
  say("shirtZh","如果两队都穿蓝色，就换上白色上衣。比赛地点没提到，颜色的条件也只说了两队穿蓝色。",["*Wear a white shirt* if both teams wear blue."],1.53);

  part("除非引出的例外");
  say("normally","再来听场地管理员的另一条通知。先听通常怎么安排，再听例外。",["室外球场 · 默认安排"],1.14);
  read("outside","We'll play outside unless it rains.",["We'll play outside unless it rains."],0.85);
  say("outZh","除非下雨，我们就在室外打。只要没下雨，就按原来的安排在室外打。",["We'll play outside *unless it rains*."],1.55);
  read("negative","We'll play outside if it doesn't rain.",["We'll play outside if it doesn't rain."],0.85);
  say("negZh","如果不下雨，我们就在室外打。比较两句。前面说除非下雨，后面说如果不下雨，适用的天气一样。",["We'll play outside *unless it rains*.","We'll play outside *if it doesn't rain*."],1.6);
  say("edge","单看这条通知，真下雨时怎么办？这就需要再查安排了。例外发生时，原来的话没有给出新方案。",["We'll play outside unless it rains."],1.48);
  ask("check2","安排是否有效","edge","周六场馆发来通知。今天没有停电，几点开始？",{
    "sentence":"The game starts at ten unless there is a power cut.","pieces":["推迟到十一点","不能判断","十点"],"answer":"十点","hint":"停电才是例外。今天发生这件事了吗？","gloss":"power cut 停电 · game 比赛"
  });
  read("ten","The game starts at ten unless there is a power cut.",["The game starts at ten unless there is a power cut."],0.85);
  say("tenZh","除非停电，比赛十点开始。今天没有停电，就按十点的安排执行。",["The game starts *at ten* unless there is a power cut."],1.46);

  part("主句里的否定要保留");
  read("rule","The referee won't start the game unless both teams are ready.",["The referee won't start the game unless both teams are ready."],0.85);
  say("ruleZh","两队没有都准备好，裁判就不会开始比赛。先保留裁判不会开始这个意思，再看什么情况下不开始。",["The referee *won't start the game* unless both teams are ready."],1.53);
  say("notBoth","哪怕有一队还没准备好，就属于没都准备好。换说法时，只改条件里的意思，别顺手把主句也翻过来。",["One team isn't ready.::还有一队没准备好"],1.6);
}
