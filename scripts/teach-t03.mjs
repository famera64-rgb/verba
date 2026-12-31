export function teachT03({part,say,read,ask}){
  const me="I was at the station.",friends="My friends were there too.",miss="We missed the train.",bus="We took a bus.";
  part("过去的时间背景");
  say("call","还记得在车站接的那通电话吗？今天，朋友问起另一件事。昨晚，你们是怎么回家的？",["昨晚怎么回家？"],.83);
  say("anchor","先把时间放回昨晚。听两句，看看你当时在哪里，后来又发生了什么。",["昨晚"],.73);
  read("me",me);
  say("where","我那时在车站。先交代自己当时在哪儿。",[me],.7);
  read("miss",miss,[me,miss]);
  say("event","我们没赶上火车。这一句，说的是当时发生的事。",[me,miss],.9);
  say("past","两件事都放在昨晚说。虽然没在每一句里重复昨晚，动词却都带着过去的时间。这就是一般过去时。",[me,miss],1.42);

  part("be 的过去式");
  say("here","假如你现在就在车站，会这样说。",["I am at the station."],.42);
  read("present","I am at the station.");
  say("back","我在车站。要说昨晚我也在车站，地点没动，只换中间的词。",["I am at the station.",me],.8);
  read("was",me);
  say("singular","刚才这个词，就是第一行中间那个词的过去式。换成她，或者一个人名，过去式也一样。",[me,"She was at the station."],1.1);
  say("join","你的朋友们也在。说几个人，听听有什么变化。",[me],.46);
  read("friends",friends,[me,friends]);
  say("were","我的朋友们当时也在那儿。我们、他们，还有你，不管是一个你，还是你们，都用下面这一组。",["am / is → was","are → were"],1.35);
  ask("you","换成对面的一位朋友","were","你只对一位朋友说，你当时也在车站。选哪一个？",{
    sentence:"You ___ at the station too.",pieces:["was","are","were"],answer:"were",hint:"先想现在说「你在这里」时，you 后面用什么，再换成对应的过去式。",
    wordHints:{was:"对面只有一个人，但 you 和 we 的搭配相同。",are:"和 you 的搭配找对了。再看时间，说的是昨晚。"}
  });
  read("answer","You were at the station too.");
  say("reply","你那时也在车站。先看主语跟哪个词搭配，再换成过去式。",["You were at the station too."],1.08);

  part("规则动词的过去式");
  say("train","再回到没赶上火车这句。中间这个词，原形是错过。先看它的结尾。",[miss,"miss"],.87);
  say("ed","多数动词变过去式，直接加这两个字母。把它放回去，听听最后的声音。",["miss","missed",miss],.42);
  read("missed",miss);
  say("voice","我们没赶上火车。刚才的词尾读得很轻。换成等，听听看。",["missed","waited"],.5);
  read("wait","We waited.");
  say("sound","我们等了一会儿。这次多读了一拍。拼写加的是同一个词尾，读音却不一定相同。",["missed","waited"],1.1);
  say("arrive","有几种结尾，写的时候要多看一眼。表示到达的词，最后已经有这个字母了，所以只添一个。",["arrive","arrived"],1.15);
  read("arrival","We arrived late.");
  say("try","我们到晚了。再看表示尝试的词。最后一个字母前面，是个辅音字母。先把末尾换成这个字母，再加刚才的词尾。",["try","tried"],1.02);
  ask("play","判断词尾要不要换","try","换成玩这个词。最后一个字母前面，现在是元音字母了。你觉得要怎么写？",{
    sentence:"play",pieces:["plaied","played"],answer:"played",hint:"这次 y 前面是 a。前面是辅音字母的时候，才需要把 y 换成 i。"
  });
  say("keep","这次保留原来的结尾，直接加。把这两个词放在一起，比一比倒数第二个字母。",["try → tried","play → played"],1.36);
  say("stop","还记得拼写跑这个词时的双写吗？看这个表示停下的词。一个音节，末尾一个元音字母读短音，后面只有一个辅音字母。",["stop"],.85);
  say("double","这种情况，通常先双写最后的辅音字母，再加过去式词尾。",["stop","stopped"],1.14);
  say("hearPlan","再听一个词，意思是计划。留意它的读音和拼写。",["plan"],.48);
  read("planSound","Plan.",["plan"],1.24);
  ask("plan","独立拼写过去式","hearPlan","我们计划了一次旅行。试着自己写出计划这个词的过去式。",{
    sentence:"We ___ a trip.",pieces:["planned","planed","planning"],answer:"planned",hint:"plan 最后一个元音字母读短音，它后面只有 n。想想要不要再加一个 n。",
    wordHints:{planed:"这里说的是计划。双写最后的 n，才是 plan 的过去式。",planning:"双写对了。这次说过去，换个词尾。"}
  });
  read("planned","We planned a trip.");
  say("planZh","我们计划了一次旅行。先双写，再加词尾。",["We planned a trip."],1.07);

  part("不规则过去式与查表");
  say("instead","火车没赶上，那后来呢？我们坐了公交车。说乘车时，用到的这个动词，过去式得查一查。",["take"],.89);
  say("lookup","看同一行。左边是原形，中间才是过去式。右边的过去分词，这里先不用。",["take · took · taken"],1.03);
  say("insert","把中间这一格，放到我们后面。",[bus],.5);
  read("bus",bus);
  say("travel","我们坐了公交车。这样的词，变化不规则。再看表示去，还有离开，这两个词。",["go · went · gone","leave · left · left"],.98);
  say("same","有时后两格长得一样，有时不一样。要说过去发生的事，还是找过去式这一格。",["go · went · gone","leave · left · left"],1.32);
  ask("went","查到过去式再补句","bus","现在说，我们回家了。表示去的这个词，该从表里挑哪一个？",{
    sentence:"We ___ home.",pieces:["gone","went","go"],answer:"went",gloss:"go 去 · home 家",
    hint:"从 go 那一行找过去式。先看每一列上面的名称。",wordHints:{gone:"这是过去分词，回到表的中间一格。"}
  });
  read("home","We went home.");
  say("homeZh","我们回家了。别给这个词再添表示过去的词尾。",["We went home."],1.05);

  part("用过去式讲一段经历");
  say("prompt","现在，朋友又问你昨晚的事。看着这几个提示，先说你在车站，再说你们没赶上火车，最后坐了公交车。",["I · be at the station","we · miss the train","we · take a bus"],8.2);
  read("start",me);
  read("next",miss,[me,miss]);
  read("last",bus,[me,miss,bus]);
  say("sum","我当时在车站。我们没赶上火车，就坐了公交车。讲过去的经历，先确定时间。说当时在哪儿，根据主语选词。说发生了什么，规则动词要注意词尾的拼写。不规则动词，可以查表找到它的过去式。",[me,miss,bus],2.1);
}
