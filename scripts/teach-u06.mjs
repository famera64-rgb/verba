export function teachU06({part,say,read,ask}){
  part("从句需要主要陈述");
  say("open","前面几节，我们一直在拆句子。现在给校门口的通知做一次校对。先看第一行。",["学校通知 · 待校对"],1.14);
  read("fragment","Because the road is closed.",["Because the road is closed."],0.85);
  say("why","因为道路封闭。你知道原因了，可这条通知究竟要说什么？只写原因从句，正式通知里意思还悬着。",["*Because* the road is closed.::缺少主要陈述"],1.46);
  read("fix","Because the road is closed, the bus will stop here.",["Because the road is closed, the bus will stop here."],0.85);
  say("full","因为道路封闭，公交车会停在这里。补上主要的事，前面提供原因，通知才写完整。",["Because the road is closed, *the bus will stop here*."],1.55);
  read("alternative","The road is closed.",["The road is closed."],0.85);
  say("alone","如果只想报告路封了，也能直接去掉表示原因的连接词。这样就独立说完了一件事。",["The road is closed."],1.43);
  ask("check1","补全通知","full","正式通知想同时说清时间和安排。哪一条说完整了？",{
    "sentence":"A  When the shop opens.\nB  Because we open early.\nC  When the shop opens, we will call you.","pieces":["A","B","C"],"answer":"C","hint":"从时间或原因读起，后面还交代了我们会做什么吗？","gloss":"shop 商店 · call 打电话 · early 早"
  });
  read("message","When the shop opens, we will call you.",["When the shop opens, we will call you."],0.85);
  say("good","店一开门，我们就给你打电话。开门是时间，打电话才是要告诉对方的安排。",["When the shop opens, *we will call you*."],1.53);

  part("两个独立分句的连接");
  say("join","另一份原稿，问题正好相反。这里的两件事都能独立成句，却只用逗号接到一起。",["The gate is locked, use the side door.::正式通知待修订"],1.14);
  read("order","Use the side door.",["Use the side door."],0.85);
  say("imp","请走侧门。这是祈使句，即使没有写出来听话的人，也是一条完整指令。",["The gate is locked, *use the side door*."],1.51);
  read("period","The gate is locked. Use the side door.",["The gate is locked. Use the side door."],0.85);
  say("breaks","大门锁着。请走侧门。最直接的办法是分成两句。两个紧密相关的独立句，也能用分号接起来。",["The gate is locked*.* Use the side door.","The gate is locked*;* use the side door."],1.7);
  read("so","The gate is locked, so use the side door.",["The gate is locked, so use the side door."],0.85);
  say("result","大门锁着，所以请走侧门。想把结果点明，就保留逗号，再添一个合适的连接词。",["The gate is locked*, so* use the side door."],1.55);
  ask("check2","修好两句","result","这份电梯通知里，哪一种修改保留两条完整信息，也修好了句界？",{
    "sentence":"The lift is broken, please use the stairs.","pieces":["只去掉逗号","保留原句","把逗号改成分号"],"answer":"把逗号改成分号","hint":"后半段虽然没写主语，却是完整的指令。两条消息都得保留。","gloss":"lift 电梯 · broken 坏了 · stairs 楼梯"
  });
  read("lift","The lift is broken; please use the stairs.",["The lift is broken; please use the stairs."],0.85);
  say("end","电梯坏了，请走楼梯。前面是情况，后面是相关指令。分号能把两个独立句连起来，也可以改成两句。",["The lift is broken*;* please use the stairs."],1.52);
}
