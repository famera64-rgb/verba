export function teachE08({part,say,read,ask}){
  part("前后对应的两个分句");
  say("supplies","野餐准备好了。两个人带不同的东西，先听一条把分工说全的消息。",["野餐 · 物品清单"],1.14);
  read("whole","Mia brought bread, and Ben brought fruit.",["Mia brought bread, and Ben brought fruit."],0.85);
  say("paired","米娅带了面包，本带了水果。左边有人和东西，右边也有。中间的动作正好一样。",["Mia *brought* bread,","and Ben *brought* fruit."],1.58);
  read("less","Mia brought bread, and Ben fruit.",["Mia brought bread, and Ben fruit."],0.85);
  say("heard","第二遍，意思没变，可本和水果之间，少了刚才那个动作。并列分句里，能推回来的重复部分有时会省去。",["Mia brought bread, and Ben fruit."],1.42);
  say("restore","先把两个人对上，再把两样食物对上。给本补回带来，分工就清楚了。",["Mia brought bread, and Ben fruit."],1.6);
  ask("check1","还原节目偏好","restore","社团统计大家喜欢的节目。后面省去的动作是什么？",{
    "sentence":"Some students like music, and others comedy.","pieces":["perform","like","watch"],"answer":"like","hint":"对照两群人和两种节目，中间是哪一个共同的动作？","gloss":"some 一些人 · others 另一些人 · comedy 喜剧 · perform 表演"
  });
  read("fan","Some students like music, and others comedy.",["Some students like music, and others comedy."],0.85);
  say("unpack","有些学生喜欢音乐，另一些喜欢喜剧。不能因为是节目，就自己添上观看或表演。",["Some students like music, and others comedy."],1.57);

  part("补回谓语还能调整形式");
  say("timing","如果两边的人数不一样，补回来的动词还得跟谁配合呢？",["值班地点 · 每周安排"],1.14);
  read("work","I work downstairs, and Jo upstairs.",["I work downstairs, and Jo upstairs."],0.85);
  say("up","我在楼下工作，乔在楼上。把工作补回去时，乔是一个人，说平时的事，词尾也要跟着变。",["I work downstairs, and Jo upstairs."],1.56);
  ask("check2","补出完整说法","up","再看一组。把后半句单独说出来，怎样补全？",{
    "sentence":"We live in York, and Mia in Leeds.","pieces":["Mia live in Leeds.","Mia lives in York.","Mia lives in Leeds."],"answer":"Mia lives in Leeds.","hint":"城市要跟原来的那个人配对。再看单独说米娅时，动词用什么形式。","gloss":"York 约克 · Leeds 利兹 · live 居住"
  });
  read("town","Mia lives in Leeds.",["Mia lives in Leeds."],0.85);
  say("townzh","米娅住在利兹。地点保留原来的，住这个动作来自前半句，形式要配合新的主语。",["We live in York, and Mia in Leeds."],1.56);

  part("区别并列宾语");
  say("return","最后，看看同样是面包和水果，少写一个人会怎么样。",["野餐 · 再核一遍"],1.14);
  read("alone","Mia brought bread and fruit.",["Mia brought bread and fruit."],0.85);
  say("difference","这一次，是米娅带来面包和水果。后面只有第二样食物，整体就是一个动作带两个宾语。",["Mia brought *bread and fruit*."],1.42);
  say("end","不要看见连词就补一遍动词。先找后面有没有另一组人和东西，再看是否需要借用前面的动作。",["Mia brought bread and fruit.","Mia brought bread, and *Ben* fruit."],1.66);
}
