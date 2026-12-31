export function teachN01({part,say,read,ask}){
  part("用两组名词说同一个人");
  say("intro","今晚有一场音乐会。你在后台帮忙，来试音的每个人都领一瓶水。听清楚了，应该拿几瓶？",["音乐会后台 · 签到"],1.14);
  read("arrive","Mia, our singer, has arrived.",["Mia, our singer, has arrived."],0.85);
  say("zh","米娅，我们的歌手，已经到了。只需要一瓶水。先听到名字，再听到身份，来的还是米娅一个人。",["Mia, *our singer*, has arrived."],1.46);
  say("name","两组名词挨在一起，指向同一个人。后面用来说明前面那一组的，就叫同位语。",["*Mia*, *our singer*, has arrived."],1.43);
  say("one","只用名字，或者只用身份，都能说清是谁到了。",["Mia has arrived.","Our singer has arrived."],1.51);
  say("two","现在换一个小词，你再听。",["同一份签到表 · 换个说法"],1.14);
  read("read","Mia and our singer have arrived.",["Mia and our singer have arrived."],0.85);
  say("twoZh","米娅和我们的歌手都到了。加上和，名字和身份就成了并列的两个人，后面的动词也跟着变了。",["Mia *and* our singer have arrived."],1.59);
  ask("check1","核对到场人数","name","有人写了签到备注。哪一条和这句话相符？",{
    "sentence":"Our drummer, Leo, is here with Ana.","pieces":["鼓手是安娜，利奥也到了","鼓手是利奥，安娜也到了","鼓手之外，另外来了利奥和安娜"],"answer":"鼓手是利奥，安娜也到了","hint":"鼓手后面紧跟着谁的名字？再看后面提到了谁。","gloss":"drummer 鼓手 · with 和……一起"
  });
  read("team","Our drummer, Leo, is here with Ana.",["Our drummer, Leo, is here with Ana."],0.85);
  say("teamZh","我们的鼓手利奥和安娜都在这儿。这次是身份在前，名字紧跟在后，合起来指一个人。",["*Our drummer, Leo*, is here with Ana."],1.6);

  part("补充说明和具体名称");
  say("next","同一个人有两种称呼。换成一座建筑，也可以这样介绍吗？",["场馆门口 · 听介绍"],1.14);
  read("hall","The concert hall, a former cinema, seats five hundred.",["The concert hall, a former cinema, seats five hundred."],0.85);
  say("hallZh","这座音乐厅以前是家电影院，能坐五百人。说到建筑，两组名词也可以指同一个地方。",["The concert hall, *a former cinema*, seats five hundred."],1.54);
  read("named","Our violinist Ben is outside.",["Our violinist Ben is outside."],0.85);
  say("namedZh","我们的小提琴手本在外面。这次先有身份，再用名字说清是哪位小提琴手，两者之间没有逗号。",["Our violinist *Ben* is outside."],1.52);
  say("end","看见两个名词挨着，先问它们能不能指同一个对象。逗号可以帮忙找范围，可不能只数逗号。",["*Our violinist* Ben is outside.::本就是这位小提琴手"],1.5);
}
