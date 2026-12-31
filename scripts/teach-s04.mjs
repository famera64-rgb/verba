export function teachS04({part,say,read,ask}){
  part("从特点到动作方式");
  say("start","宝宝睡了。你轻轻关上门，怕把她吵醒。想想，轻轻说的是门，还是关门的动作？",["别吵醒宝宝"],1.17);
  read("close","I closed the door quietly.");
  say("zh","我轻轻地关上了门。表示方式的副词，告诉我们动作是怎么做的。",["I closed the door *quietly*.::怎样关"],1.2);
  say("unit","先把关和门一起读出来，再补上方式。通常别把方式副词塞进动词和宾语中间。",["I *closed the door* quietly.::动词和宾语"],1.4);
  read("front","I quietly closed the door.",["I closed the door quietly.","I quietly closed the door."]);
  say("two","也可以把它放到动作前面。两种顺序都保留了关门这个整体。",["I closed the door quietly.","I *quietly* closed the door."],1.22);
  ask("fix","改正词序","unit","朋友写的是小心地搬箱子。哪一个词插在动词和宾语之间，需要挪开？",{
    sentence:"I carried carefully the box.",
    answer:"carefully",hint:"先找搬了什么。表示方式的词可以放到整个组合后面。",gloss:"carried 搬了 · box 箱子",kind:"word"
  });
  read("fixed","I carried the box carefully.");
  say("fixedZh","我小心地搬了这个箱子。先说搬了箱子，再交代怎么搬。",["I carried the box *carefully*."],1.38);

  part("常见构词与例外");
  say("start","还记得安静和安静地吗？这个形容词直接加上副词词尾。",["quiet → quietly"]);
  say("change","再看容易。这个双音节词以辅音字母加 Y 结尾。把 Y 换成 I，再加词尾。",["easy → easily"],1.27);
  ask("type","试着写方式副词","change","孩子们开心地玩耍。照刚才的方法，把开心变成表示方式的词。",{
    sentence:"The kids played ___.",pieces:["happily"],
    answer:"happily",hint:"先看最后一个字母前面是不是辅音字母。把 y 换成 i，再接 ly。"
  });
  read("play","The kids played happily.");
  say("playZh","孩子们玩得很开心。可有些词要单独记。比如夸一个人唱得好。",["The kids played *happily*."],1.04);
  read("well","She sings well.");
  say("odd","她唱得好。形容嗓音好，用左边这个词。修饰唱的动作，这里要换成右边这个。",["a good voice → sings well"],1.3);
  say("fast","还有的词形式不变。比如，说一辆快车，或者开得快，用的就是同一个词。",["a fast car","drive fast"],1.29);

  part("方式、地点和时间");
  read("start","The kids played outside yesterday.");
  say("where","孩子们昨天在外面玩。动作后面接了两条信息，一条说在哪儿，一条说什么时候。",["The kids played outside yesterday."],1.29);
  read("how","The kids played happily outside yesterday.");
  say("ex","孩子们昨天在外面玩得很开心。方式、地点、时间都放在后面时，这个顺序很常见。",["The kids played happily outside yesterday."],1.5);
  say("time","再听一句。说到训练，留意说话人把昨天放在了哪儿。",["训练场"],.55);
  read("practice","They practiced indoors yesterday.");
  say("shift","他们昨天在室内练习。要是先交代时间，也可以把昨天挪到句首。",["They practiced indoors yesterday."],1.2);
  read("y","Yesterday, they practiced indoors.");
  say("yZh","昨天，他们在室内练习。时间提前了，说明的事情没有变。",["*Yesterday*, they practiced indoors."],1.3);

  part("看清副词的修饰范围");
  say("hold","最后读这一句。非常，是直接说走路这个动作，还是说走得有多慢？",["He walked very slowly."],2.75);
  read("read","He walked very slowly.");
  say("sum","他走得非常慢。慢说的是走路的方式，非常又给慢加了一层程度。",["He walked very slowly."],1.27);
  say("last","碰到几个副词，先找每个词在说明什么，再看它放在哪里。",["He walked very *slowly*."],1.65);
}
