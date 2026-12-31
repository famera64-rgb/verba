export function teachH04({part,say,read,ask}){
  part("补足动作与交代目的");
  say("move","搬家那天，乔抱着一摞书。先听她把书放在了哪儿。",["搬家日 · 那摞书"],1.14);
  read("shelf","Jo put the books on the shelf.",["Jo put the books on the shelf."],0.85);
  say("shelfZh","乔把书放到了架子上。只说她把书放了，总觉得还差一句，放在哪儿了？这个表示放置的动词，在这里需要地点把意思补齐。",["Jo put the books *on the shelf*."],1.62);
  read("walk","Jo went upstairs to find a box.",["Jo went upstairs to find a box."],0.85);
  say("walkZh","乔上楼去找箱子。只说上楼，这个动作已经交代清楚了。再接上去找箱子，就回答了为什么上楼。",["Jo went upstairs ~to find a box~."],1.44);
  say("goal","像这样，用不定式交代一个动作想达到的目的，就是不定式作目的状语。",["Jo went upstairs *to find a box*."],1.54);
  ask("check1","分开两层意思","shelfZh","乔放了张便条提醒本。先圈出放便条这个动作需要的地点。",{
    "sentence":"Jo put a note by the door to remind Ben.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@4-6","hint":"只回答放在哪儿。后面表示她这样安排的用意。","gloss":"note 便条 · by 在…旁 · remind 提醒"
  });
  read("keys","Jo put a note by the door to remind Ben.",["Jo put a note by the door to remind Ben."],0.85);
  say("keysZh","她把便条放在门边，为的是提醒本。门边补足了放置的地点，后面的不定式才说用意。",["Jo put a note by the door *to remind Ben*."],1.6);

  part("找出谁怀着这个意图");
  say("intro","不定式有时也会放到前面。先听目的，再找是谁为了这件事采取行动。",["搬家前一晚"],1.14);
  read("early","To save time, Ben packed everything the night before.",["To save time, Ben packed everything the night before."],0.85);
  say("earlyZh","为了省时间，本在前一天晚上就打包好了一切。打包的是本，想节省时间的也是本。像这样的句子，两处动作通常共用主语。",["To save time, *Ben* packed everything the night before."],1.62);
  say("position","把目的放回后面，行动还是那一个，想达到的目标也没变。",["Ben packed everything the night before *to save time*."],1.5);
  ask("check2","找准意图","earlyZh","谁想把路看清楚一点？注意谁调整了座位。",{
    "sentence":"To see the road better, Mia raised her seat.","pieces":["Mia","the road","her seat"],"answer":"Mia","hint":"想把路看清楚的，和把座位调高的，是同一个人。","gloss":"road 道路 · raise 调高 · seat 座位"
  });
  read("driver","To see the road better, Mia raised her seat.",["To see the road better, Mia raised her seat."],0.85);
  say("driverZh","为了把路看得更清楚，米娅调高了座位。她有这个意图，也采取了行动。那她到底看清楚了吗？我们再听个例子。",["To see the road better, *Mia* raised her seat."],1.57);

  part("计划和实际结果");
  read("phone","I called Ben to ask for help, but he didn't answer.",["I called Ben to ask for help, but he didn't answer."],0.85);
  say("phoneZh","我打电话给本想请他帮忙，可他没接。电话打了，用意也有了。至于求助这件事，这次没能在电话里办成。",["I called Ben to ask for help, *but he didn't answer*."],1.58);
  ask("check3","能确定什么","phoneZh","听到这句，你能在记录上写下哪一项？",{
    "sentence":"We left early to catch the train.","pieces":["已经赶上火车","提前出发，能否赶上还未知","肯定错过了火车"],"answer":"提前出发，能否赶上还未知","hint":"句子停在了想做的事情上，有没有继续说最后发生了什么？","gloss":"leave early 提前出发 · catch 赶上"
  });
  read("train","We left early to catch the train.",["We left early to catch the train."],0.85);
  say("trainZh","我们为了赶火车提前出发了。可以确定提前走了。赶没赶上，还得等下一条消息。",["We left early *to catch the train*."],1.62);
}
