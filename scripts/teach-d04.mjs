export function teachD04({part,say,read,ask}){
  part("过去完成时的参照点");
  say("in","昨晚，我在车站给朋友发了两条消息。先听第一条，你能不能看出我赶上了车？",["昨晚 · 车站"],1.0);
  read("station","I got to the station at eight.",["I got to the station at eight."],0.85);
  say("stationZh","我八点到了车站。光听这一句，还不知道车什么时候走。",["I got to the station *at eight*."],1.3);
  read("train","The train had already left.",["I got to the station at eight.","The train had already left."],0.9);
  say("leftZh","火车已经开走了。你看，车开走的时间，在我到站之前。",["I got to the station ~at eight~.","The train *had already left*."],1.35);
  say("rewind","现在站到昨晚八点，往前看。先开车，后到站。说在过去某个时刻之前就发生的事，可以用过去完成时。",["The train *had already left*.::过去完成时"],1.6);
  ask("check1","前后顺序","train","换到朋友看电影的那天。按发生顺序，先把哪件事放上时间线？",{
    "sentence":"I got to the cinema at seven.\nThe film had already started.","pieces":["朋友到影院","电影开场","同时发生"],"answer":"电影开场","hint":"把自己放到七点的影院门口。进门时电影是什么情况？","gloss":"cinema 电影院 · start 开始"
  });
  read("film","The film had already started.",["I got to the cinema at seven.","The film had already started."],0.85);
  say("movie","电影已经开始了。先说到影院，后说电影，可时间线上电影开场要放在前面。",["I got to the cinema ~at seven~.","The film *had already started*."],1.35);

  part("had 和过去分词");
  say("build","刚才的两件事，有一个共同的说法。前面放这个助动词，后面接过去分词。中间还可以插进表示已经的词。",["had + 过去分词","had ~already~ *started*"],1.4);
  say("irregular","开走这个词的过去分词不规则，跟它的过去式写法一样。",["leave → left → *left*","had already *left*"],1.25);
  say("people","换成两个人，助动词也不用变。听听他们做了什么。",["I had …","We had …"],0.86);
  read("tickets","We had bought our tickets online.",["We had bought our tickets online."],0.85);
  say("bought","我们之前已经在网上买好了票。买这个词也一样，记住右边的过去分词。",["We *had bought* our tickets online.","buy → bought → *bought*"],1.45);
  ask("check2","换主语","people","昨天我上车时，米娅已经选好了座位。怎么补全？",{
    "sentence":"Mia ___ a seat.","pieces":["had chosen","has chosen","had chose"],"answer":"had chosen","hint":"参照点在昨天。先选助动词，再看表里最后的过去分词。","gloss":"choose → chose → chosen 选择 · seat 座位"
  });
  read("mia","Mia had chosen a seat.",["Mia had chosen a seat."],0.85);
  say("miaZh","她已经选好了座位。无论是我们还是她，回到那个时刻看之前，结构是一样的。",["Mia *had chosen* a seat."],1.25);

  part("已经说清先后的叙述");
  say("clock","可是，昨天先后发生了两件事，早的那一件就必须用过去完成时吗？听这句话。",["按先后说一遍"],1.0);
  read("before","I bought a ticket before I got on the bus.",["I bought a ticket before I got on the bus."],0.85);
  say("beforeZh","我上车前买了票。这个词已经说清了前后，两个动作都用一般过去时就很自然。",["I bought a ticket *before* I got on the bus."],1.4);
  read("focus","I had bought a ticket before I got on the bus.",["I had bought a ticket before I got on the bus."],0.85);
  say("focusZh","这样说也可以。说到上车时，再强调买票这件事已经办妥。区别在你想突出什么。",["I ~bought~ a ticket before I got on the bus.","I *had bought* a ticket before I got on the bus."],1.55);
  ask("check3","读懂先后","before","同事的记录里，两处都是过去式。能读出先后吗？",{
    "sentence":"We packed our bags before we left.","pieces":["不能判断","先出发","先收拾行李"],"answer":"先收拾行李","hint":"找出把两个动作连起来的小词。它说的是哪件事之前？","gloss":"pack bags 收拾行李 · leave 出发"
  });
  say("pack","我们出发前收好了行李。顺序已经清楚，这句话不用改。读故事时，先找你站在哪一刻，再看有没有往前回想。",["We packed our bags *before* we left."],1.5);
}
