export function teachP05({part,say,read,ask}){
  part("插入语两边的主谓");
  say("topic","有人在等车。听完这句话，先别急着告诉他火车几点到。",["站台广播 · 到站时间"],1.14);
  read("train","The train, the station manager says, should arrive by six.",["The train, the station manager says, should arrive by six."],1.24);
  say("separate","句子里有两个动作。说话的是站长，到站的呢？先把逗号中间这几词读成一组。",["The train*, the station manager says,* should arrive by six."],1.18);
  say("remove","暂时搁在旁边，听听主句。",["The train should arrive by six.::暂放 · the station manager says"],1.41);
  read("main","The train should arrive by six.",["The train should arrive by six.::暂放 · the station manager says"],1.1);
  say("pair","这儿说的是预计，火车应该最迟六点到。它没保证一定能准时。",["The train *should arrive* by six.::暂放 · the station manager says"],1.27);
  say("return","再把站长请回来。站长说，火车最迟六点应该就能到。也有可能更早。",["The train, the station manager says, should arrive by six."],1.26);
  say("source","中间这句插入语，告诉我们这个估计是谁给的。拆句时可以挪开，转告别人可别漏了。",["The train*, the station manager says,* should arrive by six."],1.37);
  say("phone","朋友又来问，修路的工程要多久？请你把消息来源和主句的动词分开。",["道路施工 · 工期"],1.14);
  ask("check1","分开两个动作","remove","分别圈出插入的消息来源和主句的谓语动词组。",{
    "sentence":"The repairs, the engineer says, could take a week.","kind":"structure","parts":[{"label":"消息来源","start":2,"end":4,"hint":"从身份前面的冠词，一直圈到表示说话的动词。","why":"这整个插入语告诉我们是工程师说的。","near":{"@2-3":"人找对了，再包括说话这个动作。","@3-4":"还需要把身份前的冠词带上。"}},{"label":"主句谓语","start":5,"end":6,"hint":"找维修可能花多久。不要把一周圈进来。","why":"could 表示「可能」，要和 take 一起读，一周只是预计的时长。","near":{"@6":"还漏了表示可能的那个词。","@5-8":"已经找对了动作。把表示时长的部分留在外面。"}}],"hint":"先试着把工程跟可能持续多久连起来。","gloss":"repairs 维修工程 · engineer 工程师 · take 花费"
  });
  read("road","The repairs, the engineer says, could take a week.",["The repairs, the engineer says, could take a week."],1.12);
  say("echo","据工程师说，维修可能要花一周。工程师说了这句话，却未必能把工期定下来。",["The repairs, ~the engineer says~, *could take* a week."],1.46);

  part("来源和限制的保留");
  say("why","插进来的也可能是一小段限定。看这份时刻表，能不能靠它安排周末的出行？",["换乘 · 周末的安排"],1.14);
  read("bus","The bus, at least on weekdays, runs every hour.",["The bus, at least on weekdays, runs every hour."],1.13);
  say("limit","这趟车，至少在工作日，每小时一班。要是把中间的限制丢了，碰上周末停运，你可能就白等了。",["The bus, *at least on weekdays*, runs every hour."],1.38);
  say("rule","认插入语，也不能只数逗号。把主谓接起来，再看中间补的是谁的说法，还是这话在什么范围里成立。",["The bus, ~at least on weekdays~, *runs* every hour."],1.35);
  say("trainnote","回到车站。行李还没来，朋友发消息来问。你准备怎么回他？",["到达大厅 · 转告朋友"],1.14);
  ask("check2","转告预计时间","rule","用中文回一句。说完再核对消息来源和时间。",{
    "sentence":"The bags, the clerk says, should be here by noon.","kind":"retell","listen":true,"translation":"工作人员说，行李预计最迟中午到这儿。","points":[{"label":"谁说的","source":"the clerk says","target":"工作人员说","why":"把插入语提到中文开头，朋友就知道依据是什么。"},{"label":"预期","source":"should","target":"预计","why":"这是预计到达的时间，没说一定能到。"},{"label":"时间","source":"by noon","target":"最迟中午","why":"中午可以，更早也可以。"}],"alternative":"也可以说「听工作人员说，到中午行李应该就到了」。","hint":"想想你是在替谁传话，有没有人作过保证。","gloss":"clerk 工作人员 · noon 中午"
  });
  say("compare","给朋友报个预计时间就好。说成中午一定到，既把话说满了，又容易让人以为恰好十二点才来。",["The bags, ~the clerk says~, *should be here by noon*."],1.55);
}
