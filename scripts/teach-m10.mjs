export function teachM10({part,say,read,ask}){
  part("形容词提前的让步");
  say("walk","登山队就快到营地了。领队已经累得快走不动了。猜猜她接下来会做什么。",["离营地还差一英里"],1.14);
  read("line","Tired as she was, she kept walking.",["Tired as she was, she kept walking."],0.85);
  say("lineZh","她虽然很累，还是继续往前走。累了，本来容易想到停下来休息。后面偏偏说她还在走。",["Tired as she was, she *kept walking*."],1.56);
  say("state","先看逗号前。她处在什么状态？把开头的形容词放回系动词后面，意思就清楚了。",["*Tired* as she was, she kept walking.","She was *tired*."],1.42);
  say("restore","前后有反差，这里就可以用虽然把两件事接起来。注意，主语和系动词的顺序一直没变。",["Although she was *tired*, she kept walking."],1.61);
  read("plain","Although she was tired, she kept walking.",["Although she was tired, she kept walking."],0.85);
  say("other","再看营地的另一条记录。",["营地日记 · 新的一页"],1.14);
  ask("check1","看前后关系","restore","登山队在记录这段路时，想让读者注意什么？",{
    "sentence":"Steep as the path was, everyone reached the top.","pieces":["路很陡，所以大家没上去","路很陡，大家却都登顶了","路不陡，大家轻松登顶"],"answer":"路很陡，大家却都登顶了","hint":"前半承认路很陡，后半交代实际结果。这个结果符合原先的预想吗？","gloss":"steep 陡峭的 · path 小路 · top 顶端"
  });
  read("steep","Steep as the path was, everyone reached the top.",["Steep as the path was, everyone reached the top."],0.85);
  say("steepZh","路虽然陡，大家却都登顶了。开头的形容词交代了困难，后半句告诉我们，困难没有挡住大家。",["*Steep* as the path was, everyone reached the top."],1.55);

  part("名词提前和语境判断");
  say("kid","回到营地，大家在地图上找不到刚才走过的小路。一位小队员倒是一下就找到了。",["营地 · 核对路线"],1.14);
  read("child","Child as he was, he found the path on the map.",["Child as he was, he found the path on the map."],0.85);
  say("childZh","他虽然还是个孩子，却在地图上找到了那条小路。这回提前的是一个表示身份的名词。",["*Child* as he was, he found the path on the map."],1.48);
  say("article","在这种比较书面的让步说法里，单数身份名词前通常不带冠词。换回普通说法，记得把冠词也放回来。",["*Child* as he was, …","Although he was *a child*, …"],1.74);
  say("cause","现在听一听，还是那位领队，换个结尾意思有什么变化。",["领队到达营地之后"],1.14);
  read("bed","As she was tired, she went straight to bed.",["As she was tired, she went straight to bed."],0.85);
  say("bedZh","她因为累了，就直接去睡了。这个结果顺理成章。读到同一个连接词，先看两件事是什么关系。",["As she was tired, she *went straight to bed*."],1.64);
}
