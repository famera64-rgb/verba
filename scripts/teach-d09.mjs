export function teachD09({part,say,read,ask}){
  part("主语的人称、数和 be");
  say("start","演出前，我们在对讲机里轮流报到。听三次准备好了，谁在报到？",["舞台　·　准备情况"]);
  read("i","I am ready.");
  say("own","我准备好了。说我，用这一种形式。",["I *am* ready."]);
  read("team","We are ready.",["I am ready.","We are ready."]);
  say("plural","我们准备好了。换成我们，动词也跟着换。",["I am ready.","We *are* ready."]);
  read("she","She is ready.",["I am ready.","We are ready.","She is ready."]);
  say("person","她准备好了。主语的人称和单复数会影响动词的形式，这就是主谓一致。",["I am ready.","We are ready.","She *is* ready."]);
  say("key","说你和你们，用的是同一种形式。说一个人或一件东西，再看第三人称单数这一组。",["I　·　am","you, we, they　·　are","he, she, it　·　is"],1.25);
  ask("name","替同伴报到","team","这次替米娅一个人报到。选出缺的动词。",{
    sentence:"Mia ___ ready.",pieces:["are","am","is"],
    answer:"is",hint:"把米娅换成表示她的代词。",gloss:"ready 准备好的"
  });
  read("mia","Mia is ready.");
  say("done","米娅准备好了。换成一个人的名字，跟说她一样。",["*Mia is* ready."]);

  part("隔着修饰语找主语中心");
  say("start","现在清点设备。先数一数，少了几箱？",["器材清单"]);
  read("box","The box of cables is missing.");
  say("one","装电线的那个箱子不见了。整组是主语，中心是一个箱子。",["The *box* of cables is missing."]);
  say("pair","电线再多，也只是告诉我们箱子里装的是什么。单数的箱子，配单数形式。",["The box of cables *is* missing."]);
  say("double","再少一箱。电线这个词没动，箱子变成了复数。留意后面哪个词也变了。",["The boxes of cables are missing."]);
  read("boxes","The boxes of cables are missing.");
  say("pair2","那几箱电线不见了。看准主语中心，别让离动词最近的名词替你做决定。",["The boxes of cables *are* missing."],1.22);
  ask("front","换一种位置关系","one","换个情况，这回少的是箱子里的电线。该用哪一个词？",{
    sentence:"The cables in the box ___ missing.",pieces:["are","is"],
    answer:"are",hint:"箱子只说明是哪几根电线。少的究竟是什么？",gloss:"cable 电线 · missing 不见的"
  });
  read("change","The cables in the box are missing.");
  say("why","箱子里的电线不见了。开头说的是多根电线，所以动词用复数形式。",["The *cables* in the box are missing."]);

  part("一般现在时的动词变化");
  say("start","现在来试灯。先说一盏灯，再说好几盏。留意动词结尾的变化。",["灯光测试"]);
  read("light","The light works.");
  say("lightZh","这盏灯能用。主语是第三人称单数。一般现在时肯定句里，动词就要用这个带词尾的形式。",["The light *works*."]);
  read("lights","The lights work.");
  say("cross","这些灯都能用。灯这个名词加上了复数词尾，动词反而回到了原形。",["The light works.","The lights work."],1.23);
  say("rest","我和你作主语，普通动词也用原形。第三人称单数才用刚才的变化形式。",["I work.　·　You work.","She works."]);
  read("try","Mia checks the lights.");
  say("tryZh","米娅检查这些灯。如果只剩一盏要检查呢？",["Mia checks the lights."],1.2);
  read("single","Mia checks one light.");
  say("singleZh","米娅检查一盏灯。灯少了，检查的人还是米娅，动词没变。",["Mia *checks* one light."],1.1);
  say("duty","这盏灯，以后每天由两位同学一起检查。",["Two students ___ one light every day."],.82);
  ask("write","换人检查同一盏灯","try","灯没换，检查的人换了。这里的动词，你会怎么写？",{
    sentence:"Two students ___ one light every day.",pieces:["check"],
    answer:"check",hint:"先找做检查的人。是一个人，还是两个人？",
    wordHints:{"checks":"一盏灯是被检查的。谁在检查？再看句子开头的两位同学。","checked":"这里说的是每天的安排。先确定时态，再看是谁在检查。","checking":"这里缺一个能独立作谓语的动词。先看谁在做检查。"}
  });
  read("result","Two students check one light every day.");
  say("resultZh","两位同学每天检查一盏灯。动词跟着做检查的人变。主语是两位同学，所以用原形。",["Two students *check* one light every day."],1.3);
  say("watch","还记得动词的拼写吗？大多数直接加一个字母。像观看这个词，结尾要多写一个字母。",["check　→　checks","watch　→　watches"],1.2);
  say("spell","还有试一试。词尾是辅音字母加这个字母时，先换掉它，再加上这两个字母。",["try　→　tries"],1.4);

  part("换时间再找会变化的部分");
  read("past","The light worked yesterday.");
  say("pastZh","昨天这盏灯还好好的。换成一般过去时，普通动词就没有刚才那组单复数变化了。",["The light *worked* yesterday."]);
  read("many","The lights worked yesterday.",["The light worked yesterday.","The lights worked yesterday."]);
  say("same","这些灯昨天都能用。两句的动词形式一样。要是说当时亮着呢？",["The light worked yesterday.","The lights *worked* yesterday."]);
  read("was","The light was on.");
  read("were","The lights were on.",["The light was on.","The lights were on."]);
  say("be","一盏灯亮着。几盏灯亮着。这里也是过去时，描述状态的动词还要分单复数。",["The light *was* on.","The lights *were* on."],1.42);

  part("把主语和动作配起来");
  say("hold","回到设备清单。这里说的是平时的情况。先找主语中心，在心里把动词补好。",["The lights above the stage ___ well.","work　·　works"],2.42);
  read("end","The lights above the stage work well.");
  say("sum","舞台上方的灯运转正常。位置放在一边，主语中心是复数。一般现在时，这里用原形。",["The lights above the stage *work* well."],1.6);
}
