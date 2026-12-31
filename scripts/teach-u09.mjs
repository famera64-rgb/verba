export function teachU09({part,say,read,ask}){
  part("直接给动作一个地点");
  say("opening","第一次去山边的营地，朋友给你发了条路线留言。听听集合地点是怎么说的。",["步行路线 · 集合点"],1.14);
  read("wait","Wait where the path ends.",["Wait where the path ends."],0.85);
  say("where","在小路尽头等。在哪里等？后面一整段直接给等待这个动作指定地点，这叫地点状语从句。",["Wait *where the path ends*."],1.52);
  say("replace","如果朋友指着地图，换成在那儿等，也说得通。",["Wait where the path ends."],1.48);
  ask("check1","选集合点","where","你刚过第二座桥。接下来的路线指令让你在哪儿停？",{
    "sentence":"Stop where the two paths meet.","pieces":["到交会处再停","就在第二座桥停","走到任意一条路的终点"],"answer":"到交会处再停","hint":"找小路发生的事，别把已经过桥的信息当成停下的指令。","gloss":"path 小路 · meet 相交 · stop 停下"
  });
  read("paths","Stop where the two paths meet.",["Stop where the two paths meet."],0.85);
  say("pathsZh","在两条小路交会处停下。这里直接说明在哪里停，没有说停在桥边。",["Stop *where the two paths meet*."],1.42);

  part("跟在名词后，说明哪一个");
  read("shop","I remember the shop where we bought water.",["I remember the shop where we bought water."],0.85);
  say("shopZh","我记得我们买水的那家店。店这个名词已经出现了。后面说的是哪家店，给名词作定语。",["I remember *the shop* where we bought water."],1.5);
  say("compare","把后面一段暂时拿开，我记得那家店仍然说得通，只少了认店的线索。",["I remember the shop ~where we bought water~."],1.5);
  ask("check2","还原地点","compare","两句话里都有 where。哪一句用从句说明是哪家店？",{
    "sentence":"A  Meet me where we bought lunch.\nB  Please find the shop where we bought lunch.","pieces":["A","B"],"answer":"B","hint":"找写出来的地点名词，再试着问后面在说明店还是见面地点。","gloss":"find 找到 · shop 店 · meet 见面"
  });
  read("find","Please find the shop where we bought lunch.",["Please find the shop where we bought lunch."],0.85);
  say("findZh","找到我们买午饭的那家店。另一句要在买午饭的地方见面，直接给见面这个动作指定地点。",["Please find *the shop* where we bought lunch.","Meet me *where we bought lunch*."],1.55);
}
