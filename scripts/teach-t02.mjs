export function teachT02({part,say,read,ask}){
  const habit="Mia takes the bus to school.",trip="Mia is taking the bus to school.";
  const ride="I ride my bike to school.",week="I’m taking the bus every day this week.";
  const bike="Mia has a bike.",lunch="Mia is having lunch.";
  const walks=["Sam walks to school.","Sam is walking to school."];
  part("日常习惯与眼前的动作");
  say("question","还是这个车站。新同学想知道，米娅平常怎么上学？",["平常怎么上学？"],.94);
  read("habit",habit);
  say("dots","米娅坐公交车上学。看下面，每个点，代表一次坐车。放在一起看，就能看出她平常的习惯。",[habit],1.05);
  say("simple","介绍习惯，用一般现在时。主语是米娅，所以，动词还带着个小尾巴。",[habit],1.05);
  say("zoom","换个问题。今天你在车上碰见她，有人问，米娅这会儿在干什么？把今天这一次放大看看。",[habit,"这会儿在干什么？"],.67);
  read("trip",trip,[habit,trip]);
  say("detail","她正坐公交车去学校。现在看的是这一次，车还在路上，所以用了现在进行时。",[habit,trip],1.05);
  say("compare","两句话可以同时成立。上面说她通常怎么上学，下面说她这会儿正在做什么。",[habit,trip],1.32);
  ask("walk","根据问题选回答","habit","山姆也在这所学校读书。新同学想知道，他平常怎么去上学。你选哪一句？",{
    sentence:walks.join("\n"),pieces:walks,answer:walks[0],hint:"想想刚才的时间线。朋友关心好多天里一贯的做法，还是眼前这一次？"
  });
  read("walkLine",walks[0]);
  say("walkZh","山姆走路上学。句子里没有写平常，可新同学问的就是习惯。听清了问题，就知道为什么这样回答了。",[walks[0]],1.38);

  part("临时安排与日常习惯");
  say("change","现在说说你自己。你平常骑车上学，可这周，自行车送去修了。",["平常骑车","这周修车"],.84);
  read("ride",ride);
  say("usual","我骑车上学。这是平常的做法。要是想补一句，这周我每天都坐公交车呢？",[ride],.8);
  read("week",week,[ride,week]);
  say("limit","这周，我每天都坐公交车。先看每天，这件事确实重复了。可再往后看，重复的这几次，都在这一周里。",[ride,week],1.08);
  say("temporary","等车修好，就又骑车了。这里用现在进行时，是想让你听出，坐公交车只是暂时的。",[ride,week],1.12);
  ask("stay","听出临时安排","week","图书馆这周关门维修。你暂时在家学习。哪句更能让朋友听出这是临时的？",{
    sentence:"I study at home.\nI’m studying at home.",pieces:["I study at home.","I’m studying at home."],answer:"I’m studying at home.",
    hint:"两句都通。想突出这几天和往常不同，哪一句把这段变化说出来了？"
  });
  read("home","I’m studying at home.");
  say("scope","我这阵子在家学习。就算这几天每天都在家学，也可以用进行时。关键是，你想强调这段临时的变化。",["I’m studying at home."],1.22);

  part("动词表示状态还是动作");
  say("back","那说现在的事，就一定用进行时吗？听听下面两句，都在说米娅。",["同一个动词，两种意思"],.68);
  read("bike",bike);
  say("owns","米娅有一辆自行车。这里的有，说的是拥有。哪怕车在修理店，这辆车依然是她的。",[bike],1);
  say("state","这里说的是一种状态。像这样表示拥有，通常用一般现在时。",[bike],1.14);
  read("lunch",lunch,[bike,lunch]);
  say("eating","米娅正在吃午饭。这儿还是刚才那个动词。跟午饭搭在一起，意思变成了吃。",[bike,lunch],.98);
  say("action","吃饭是个动作。想说她这会儿正吃着，就可以用现在进行时。",[bike,lunch],1.17);
  say("knowing","还有一种常见的状态。题目想通了，你说，我现在明白了。",["我现在明白了。"],.52);
  read("get","I understand now.");
  say("now","明白，说的是现在的理解状态。哪怕后面明明写着现在，动词通常也用一般现在时。知道答案，也是这个道理。",["I understand now."],1.24);
  ask("meaning","根据动词的意思选形式","bike","看看这句话。朋友说，他有一只小狗。用哪个形式，能说清这种拥有关系？",{
    sentence:"He ___ a dog.",pieces:["is having","has","have"],answer:"has",hint:"他是小狗的主人。表示拥有，通常怎么说？还要留意主语是 he。",
    wordHints:{have:"表示拥有，方向对了。再看看，跟 he 搭配的形式是什么？","is having":"这里在说谁拥有这只狗。想想米娅和自行车的关系。"}
  });
  read("dog","He has a dog.");
  say("dogZh","他有一只小狗。先看这个词在句子里是什么意思，再决定怎么变。",["He has a dog."],1.15);

  part("换个问题，换种说法");
  say("phone","最后，接两通电话。电话那头看不到你。听完问题，先自己回答，再听听示范。",["walk to school"],.85);
  say("one","同学问，你平常怎么上学？告诉他，你走路去。",["你平常怎么上学？","walk to school"],4.2);
  read("first","I walk to school.");
  say("firstZh","我走路上学。刚才说的是习惯。",[ "I walk to school."],.89);
  say("two","又一通电话。你正走在去学校的路上。朋友问你在做什么。这次，怎么说？",["你现在在做什么？","walk to school"],4.15);
  read("second","I’m walking to school.");
  say("secondZh","我正在走路去学校。这次你说的是眼前这个动作。",["I’m walking to school."],1.06);
  say("method","下次开口前，先想清楚，想介绍平常的习惯，还是想让人看到眼前、或者最近在做的事？如果说的是拥有、知道这样的状态，通常用一般现在时。",["I walk to school.","I’m walking to school.","I understand now."],2.24);
}
