export function teachP06({part,say,read,ask}){
  part("让步保留的事实");
  say("setup","月票打折了。校报想用「全校同学都省了钱」做标题。先听调查里怎么说。",["交通调查 · 拟标题"],1.14);
  read("tickets","Although the pass cost less, not every student saved money.",["Although the pass cost less,","not every student saved money."],1.28);
  say("low","虽然月票便宜了，但并非每个学生都省了钱。前半句承认的是，月票确实降价了。",["*Although the pass cost less,*","not every student saved money."],1.41);
  say("claim","通常，票价低了，大家会期待人人都省钱。后半句把这个期待打断了。",["Although the pass cost less,","*not every student saved money.*"],1.38);
  say("reason","比如，有人以前走路上学，原本一分钱也不用花。这只是一种可能，调查里可没说原因。",["~Although the pass cost less,~","not every student saved money.::可能的解释 ≠ 调查给出的事实"],1.53);
  say("next","换一个标题。现在说的是食堂延长营业时间。先检查，什么事实没有被推翻？",["食堂 · 核对报道"],1.14);
  ask("check1","保留事实","low","作者明确承认了哪件事？",{
    "sentence":"Although the cafe stayed open later, not everyone could eat there.","pieces":["有人要求延长营业","餐厅比原先关门晚","所有人都吃到了饭"],"answer":"餐厅比原先关门晚","hint":"前半句交代实际发生的事。后半句只限制它带来的效果。","gloss":"stay open later 比原来更晚打烊"
  });
  read("read","Although the cafe stayed open later, not everyone could eat there.",["Although the cafe stayed open later,","not everyone could eat there."],1.02);
  say("why","虽然餐厅关门晚了，还是有人没法在那儿吃饭。两件事完全可以同时成立。",["*Although the cafe stayed open later,*","not everyone could eat there."],1.37);

  part("部分否定与全部否定");
  say("back","回到月票。只要找出一个没省钱的学生，人人都省了钱这个标题，就站不住了。",["Every student saved money.::待核实的标题"],1.35);
  read("every","Not every student saved money.",["*Not every* student saved money."],1.14);
  say("test","不是每个人都省了钱。咱们能确定，有人没省。没省钱的有几个，单靠这句话还数不出来。",["*Not every* student saved money.::至少有一人没省钱"],1.38);
  read("none","No student saved money.",["Not every student saved money.","*No student* saved money."],1.2);
  say("distinguish","第二句就说得很绝对了。没有一个学生省钱。要这样说，光找到一个没省钱的可不够。",["Not every student saved money.::不能说人人都省了","*No student* saved money.::一个省钱的都没有"],1.5);
  say("all","把每个人换成所有人，道理一样。注意后半句开头，否定管到哪里。",["球队大巴 · 出发时间"],1.14);
  read("take","The bus left early, although not all the players were on board.",["The bus left early,","although not all the players were on board."],1.18);
  ask("check2","判断能推出什么","distinguish","大巴出发时，能确定什么？",{
    "sentence":"The bus left early, although not all the players were on board.","pieces":["球员全没上车","只有一人没上车","至少有一名球员没上车"],"answer":"至少有一名球员没上车","hint":"如果队员都上了车，还能这样说吗？别猜具体数量。","gloss":"leave early 提前出发 · on board 在车上"
  });
  say("seat","车提前开走了，尽管球员还没到齐。只知道有人没上车，不知道缺了几个人。让步这次放在后面。",["The bus left early,","although *not all* the players were on board."],1.48);
  say("transfer","朋友想约你周六去看新展。读读这条公告，看看需不需要先打个电话。",["展馆 · 周末安排"],1.14);
  ask("check3","转达两项信息","all","周六能进所有展厅吗？请把整句意思告诉同伴。",{
    "sentence":"Although the museum now opens on Saturdays, not every gallery is open.","kind":"retell","listen":true,"translation":"博物馆现在周六也开门了，但并非所有展厅都开放。","points":[{"label":"让步","source":"Although","target":"但","why":"中文可以省去「虽然」，用「但」照样能读出转折。"},{"label":"时间","source":"on Saturdays","target":"周六","why":"说的是周六的安排，不能扩大成整个周末。"},{"label":"范围","source":"not every gallery","target":"并非所有展厅","why":"至少有展厅没开。不能说所有展厅都关着。"}],"hint":"先说博物馆开放时间的变化，再说哪些地方未必能进。","gloss":"gallery 展厅"
  });
  say("close","博物馆周六开门了，可还有展厅没开放。把好消息留下，也把限制说清楚，对方才好安排行程。",["Although the museum now opens on Saturdays,","*not every gallery* is open."],1.54);
}
