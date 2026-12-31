export function teachT17({part,say,read,ask}){
  part("过去的状态和习惯");
  say("intro","同样是在回忆过去，这一次我们不用等后续结果。听一听，小学时的家在哪里？放学后又常做什么？",["一段放学路上的回忆"],1.18);
  read("home","I used to live near the river.",["I used to live near the river."],0.85);
  say("homeZh","我以前住在河边。这是一段持续的居住状态。这样说，通常也让人理解为现在已经不住那儿了。",["I *used to live* near the river."],1.38);
  read("after","I used to walk home from school.",["I used to walk home from school."],0.85);
  say("afterZh","我以前常从学校走回家。走路是一件反复做的事。前面这一组既能说以前的状态，也能说以前的习惯。",["I used to ~live~ near the river.","I used to *walk* home from school."],1.46);
  say("base","留意，过去的意思已经在前面了。后面的动作保留原形，不用再变成过去式。",["used to + 动词原形","used to *live* · used to *walk*"],1.32);
  ask("check1","描述过去的状态","home","现在操场是草地，以前这里有个水池。怎么介绍过去的样子？",{
    "sentence":"There ___ a pond here.","pieces":["used to be","used to was","used be"],"answer":"used to be","hint":"把表示以前的整组留下，再找表示存在的动词原形。","gloss":"pond 水池 · be → was 原形和过去式"
  });
  read("pond","There used to be a pond here.",["There used to be a pond here."],0.85);
  say("pondZh","这里以前有个水池。我们描述的是过去的一种状态，后面用原形。",["There used to *be* a pond here."],1.35);

  part("有背景的反复动作");
  say("set","已经说清是小时候了，接下来还可以这样往下讲。",["小时候 · 每天放学后"],1.0);
  read("memory","When I was little, I would stop at the bakery every day.",["When I was little, I would stop at the bakery every day."],0.85);
  say("memoryZh","我小时候每天都会在面包店停一停。这里有过去的背景，也有反复发生的动作，所以这个词读成过去常常。",["~When I was little~, I *would stop* at the bakery every day."],1.48);
  say("past","前面讲旧留言时，同一个词表示后来会怎么样。现在一听到小时候每天做什么，就知道是在回忆习惯。",["She said she *would call*.::当时说会打来","Every day I *would stop* …::那时常停下"],1.55);
  say("state","如果只想说过去一直住在哪儿，用前面学的说法，或者直接用一般过去时更自然。",["I *used to live* near the river.","I lived near the river."],1.42);
  ask("check2","分辨动作和状态","memory","童年回忆里，哪件事适合用刚才表示常常的说法来讲？",{
    "sentence":"We owned a boat.\nWe rowed across the river every Sunday.","pieces":["两句都只说一次","第一句的拥有","第二句的划船"],"answer":"第二句的划船","hint":"哪个说的是长期拥有，哪个动作每周重复？","gloss":"own 拥有 · row 划船 · every Sunday 每周日"
  });
  read("boat","Every Sunday, we would row across the river.",["Every Sunday, we would row across the river."],0.85);
  say("boatZh","那时每周日，我们都会划船过河。划船可以一次又一次地做，拥有一条船描述的是状态。",["We ~owned~ a boat.","Every Sunday, we *would row* across the river."],1.48);

  part("一次发生的事件");
  say("one","有一天，面包店里出了件意料之外的事。",["放学路上的意外"],1.0);
  read("lost","One Friday, I lost my keys there.",["One Friday, I lost my keys there."],0.85);
  say("lostZh","有个星期五，我在那儿丢了钥匙。这次只发生了一回，直接用一般过去时。",["~One Friday~, I *lost* my keys there."],1.3);
  ask("check3","挑出单次事件","one","给旧照片配说明。哪一句说的是某一次发生的事？",{
    "sentence":"We played there every day.\nOne morning, we found a kitten.\nWe used to feed the birds.","pieces":["第一句","第二句","第三句"],"answer":"第二句","hint":"看看哪一句把镜头放到某一天的早晨。","gloss":"kitten 小猫 · feed 喂 · birds 鸟"
  });
  read("found","One morning, we found a kitten.",["One morning, we found a kitten."],0.85);
  say("final","一天早上，我们发现一只小猫。第一句也用一般过去时，却是在说每天玩。分清一次和反复，还要看时间背景。",["We played there *every day*.","*One morning*, we found a kitten."],1.55);
}
