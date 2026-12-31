export function teachG04({part,say,read,ask}){
  part("停止的是哪一个动作");
  say("walk","想象我们正在沿河散步。迎面遇见老朋友，于是脚步停了下来。听听看，我们接着做了什么。",["河边 · 原来正在走路"],1.14);
  read("stop","We stopped to talk.",["We stopped to talk."],0.85);
  say("stopZh","我们停下来聊了聊。停下来的是脚步，聊天是停下来的目的。看这条线，先走路，停住，再聊天。",["We stopped *to talk*."],1.65);
  say("noise","换到音乐厅。我们本来正聊着，灯光暗下来，指挥走上台。",["音乐厅 · 原来正在聊天"],1.14);
  read("talk","We stopped talking.",["We stopped talking."],0.85);
  say("talkZh","我们不说话了。刚才聊天在停下之后，这次，聊天放在停下之前。在这里，结束的活动就是聊天本身。",["We stopped *talking*."],1.62);
  say("two","所以，一个说停下来要做什么，一个说刚刚停止做什么。要先问，停之前到底在做什么。",["We stopped *to talk*.::停下来，去聊天","We stopped *talking*.::停止聊天"],1.62);
  ask("check1","路边一刻","stopZh","骑车去车站，半路口渴了。我想停下车喝点水。哪句适合写进日记？",{
    "sentence":"I stopped ___ some water.","pieces":["drinking","to drink"],"answer":"to drink","hint":"停下的是骑车还是喝水？想想在停下之后你才要做什么。","gloss":"drink 喝 · water 水"
  });
  read("drink","I stopped to drink some water.",["I stopped to drink some water."],0.85);
  say("drinkZh","我停下来喝了点水。骑行暂停，喝水是接下来想做的事。",["I stopped *to drink* some water."],1.56);

  part("记得去做和记得做过");
  say("leave","现在你要离开车站的储物区。同伴看你正要走，赶紧提醒。",["储物柜 · 临走前"],1.14);
  read("remind","Remember to lock the door.",["Remember to lock the door."],0.85);
  say("remindZh","记得去锁门。先有这声提醒，锁门还在后头。光有提醒，不能保证门已经锁好。",["Remember *to lock* the door."],1.52);
  say("recall","走出一段路，我有点不放心。你闭上眼睛，脑海里浮现出刚才转动钥匙的画面。",["离开以后 · 回想刚才"],1.14);
  read("memory","I remember locking the door.",["I remember locking the door."],0.85);
  say("memoryZh","我记得锁过门。先有锁门的经历，现在才回想起来。这次，正在做的是回忆。",["I remember *locking* the door."],1.6);
  ask("check2","核对留言","memoryZh","这位同事说起寄信的事。她是在提醒对方，还是在回想一个细节？",{
    "sentence":"I remember putting the letter in the box.","pieces":["提醒下次寄信","打算找信箱","回忆把信放进去"],"answer":"回忆把信放进去","hint":"说话人想到的是一个画面，还是请人接下来做一件事？","gloss":"put 放 · letter 信 · box 箱子"
  });
  read("letter","I remember putting the letter in the box.",["I remember putting the letter in the box."],0.85);
  say("letterZh","我记得把信放进了箱子里。放信在前，回想在后。至于对方有没有收到，句子没说。",["I remember *putting* the letter in the box."],1.6);

  part("提醒和完成报告");
  say("diff","把刚才的提醒改成一条事后回复。后面仍然是不定式，可整句话已经变了。",["Remember to lock the door.::提醒"],1.14);
  read("done","I remembered to lock the door.",["I remembered to lock the door."],0.85);
  say("doneZh","我没忘了锁门，已经锁了。这次说的是当时记得去做，并且做了。看看前面，提醒已经变成了对过去的报告。",["I *remembered* to lock the door."],1.6);
  ask("check3","完成了吗","doneZh","负责人要把订房标成已办。哪条消息明确说这件事没忘，已经办了？",{
    "sentence":"A  I remembered to book a room.\nB  Remember to book a room.","pieces":["A","B"],"answer":"A","hint":"先判断谁在汇报过去的行动，谁还在发出提醒。","gloss":"book a room 订房"
  });
  read("booked","I remembered to book a room.",["I remembered to book a room."],0.85);
  say("bookedZh","我记得去订房了。另一条只是提醒。先看前面的动词和句子在做什么，再把后面的形式放进去理解。",["I *remembered* to book a room."],1.56);
}
