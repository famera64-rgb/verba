export function teachV01({part,say,read,ask}){
  part("说原话还是转达意思");
  say("start","周一下午，我们在图书馆。米娅给我留了一句话。先记住她和我各是谁。",["周一 · 图书馆","米娅 → 我"],1.14);
  read("line","I'll meet you here tomorrow.",["“I'll meet you here tomorrow.”::周一 · 图书馆 · 米娅对我说"],0.85);
  say("translate","我明天在这儿和你见面。引号里是米娅的原话。这一句里的我，指米娅。你，指听这句话的我。",["“I'll meet you here tomorrow.”::周一 · 米娅对我说"],1.57);
  read("quote","Mia said, “I'll meet you here tomorrow.”",["Mia said, “I'll meet you here tomorrow.”"],0.85);
  say("quoteZh","米娅说，我明天在这里和你见面。逐字引用时，引号里的话保留她当时的视角。",["Mia said, *“I'll meet you here tomorrow.”*"],1.58);
  say("relay","如果我现在就把意思告诉旁边的同事，听听指人的词怎么换。",["“I'll meet you here tomorrow.”::周一 · 图书馆 · 米娅对我说"],1.14);
  read("same","Mia says she'll meet me here tomorrow.",["“I'll meet you here tomorrow.”","Mia says she'll meet me here tomorrow.::周一 · 图书馆 · 我对同事说"],0.85);
  say("sameZh","米娅说明天会在这里和我见面。转述时，我用她来指米娅。她当时面对的你，也得换成我。",["“I'll meet you here tomorrow.”","Mia says she'll meet me here tomorrow."],1.6);
  ask("check1","校对人物","sameZh","这回本给我留言。我现在就转告一位朋友，两个空里分别填谁？",{
    "sentence":"Ben → me   “I'll call you.”\nBen says ___ will call ___.","pieces":["I · him","he · you","he · me"],"answer":"he · me","hint":"打电话的是本。接电话的是转述这件事的人。","gloss":"call 打电话 · Ben → me 本对我说"
  });
  read("call","Ben says he will call me.",["Ben says he will call me."],0.85);
  say("callZh","本说他会给我打电话。人物关系没变，只是现在由我来讲。",["Ben says *he will call me*."],1.57);

  part("留在原地和换个地点");
  say("where","回到图书馆。还是周一，米娅也没变。刚才我说这里，听的人就知道是图书馆。",["“I'll meet you here tomorrow.”","Mia says she'll meet me *here* tomorrow.::周一 · 我仍在图书馆"],1.14);
  say("go","现在我回到家，和家人说这件事。我还能让他们把这里理解成图书馆吗？听听我怎么改。",["“I'll meet you here tomorrow.”::米娅 · 周一在图书馆","我现在回到了家"],1.14);
  read("away","Mia says she'll meet me at the library tomorrow.",["“I'll meet you here tomorrow.”","Mia says she'll meet me at the library tomorrow.::我 · 周一在家"],0.85);
  say("awayZh","米娅说明天会在图书馆和我见面。地点换成明确的名字。还是同一天，明天说的仍是周二，所以先不用动。",["“I'll meet you ~here~ tomorrow.”","Mia says she'll meet me *at the library* tomorrow."],1.6);
  ask("check2","检查地点","awayZh","乔在办公室说她会在这里等。我当天回家告诉室友，哪句能说清原来的地点？",{
    "sentence":"Jo at the office   “I'll wait here.”","pieces":["Jo says she'll wait at the office.","Jo says she'll wait at my house.","Jo says she'll wait here at home."],"answer":"Jo says she'll wait at the office.","hint":"她当时在哪里说这句话？别把你现在的地点当成她等人的地方。","gloss":"office 办公室 · wait 等候"
  });
  read("office","Jo says she'll wait at the office.",["Jo says she'll wait at the office."],0.85);
  say("officeZh","乔说她会在办公室等。地点容易混淆时，直接说出地名就好。",["Jo says she'll wait *at the office*."],1.46);

  part("原话的明天和今天");
  say("day","已经是周二早上了。约定仍然有效。我在家说这件事，先按日历对一对。",["“I'll meet you here tomorrow.”::原话 · 周一在图书馆"],1.54);
  read("today","Mia says she'll meet me at the library today.",["“I'll meet you here tomorrow.”","Mia says she'll meet me at the library today.::转述 · 周二早上在家"],0.85);
  say("todayZh","米娅说今天会在图书馆和我见面。她周一说的明天，是我周二说的今天。用哪个词，要保住原来的日期。",["“I'll meet you here ~tomorrow~.”","Mia says she'll meet me at the library *today*."],1.61);
  ask("check3","对齐日期","todayZh","本周四留了言。今天是周五。要把他到达的日期写清楚，填星期几？",{
    "sentence":"Thursday   “I arrived yesterday.”\nFriday   Ben says he arrived on ___.","pieces":["Thursday","Wednesday","Friday"],"answer":"Wednesday","hint":"昨天是相对哪一天说的？从原留言的日期倒推一天。","gloss":"Wednesday 周三 · Thursday 周四 · Friday 周五 · arrive 到达"
  });
  read("fri","Ben says he arrived on Wednesday.",["Ben says he arrived on Wednesday."],0.85);
  say("friZh","本说他周三就到了。周四说的昨天是周三。等到周五再说昨天，就错了一天。",["Ben says he arrived on *Wednesday*."],1.58);
}
