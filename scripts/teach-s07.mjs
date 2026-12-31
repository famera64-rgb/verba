export function teachS07({part,say,read,ask}){
  part("位置与观察角度");
  say("start","书还没还，朋友发来一条消息。听听这句话能不能确定她已经进了图书馆。",["在图书馆碰面"],1.05);
  read("at","I’m at the library.");
  say("atZh","我到图书馆这儿了。把图书馆当作一个地点，可能在门口，也可能已经在里面。",["I’m *at* the library."],1.35);
  read("in","I’m in the library.");
  say("inZh","我在图书馆里面。这回说得更具体，位置落在建筑的内部。",["I’m *in* the library."],1.24);
  read("on","Your book is on the table.");
  say("onZh","你的书在桌上。说物品接触着一个表面，常用这个词。墙上的画也是这样。",["Your book is *on* the table."],1.36);
  ask("find","按消息找人","at","朋友只发来这句话。能确定他已经进了车站吗？",{
    sentence:"I’m at the station.",pieces:["一定在站外","一定在站内","还不能确定"],
    answer:"还不能确定",hint:"车站在这里只是见面的地点。能读出在里面还是外面吗？",gloss:"station 车站"
  });
  say("correct","我们只知道他在车站那儿。想让他进站，还得再说一个动作。",["I’m *at* the station."],1.1);

  part("目的地和进入");
  read("to","Walk to the library.");
  say("toZh","走到图书馆。这里指明目的地，没有交代进不进去。",["Walk *to* the library."],1.24);
  read("into","Walk into the library.");
  say("intoZh","走进图书馆。留意门口那条边界，从外到内的变化也说出来了。",["Walk *into* the library."],1.18);
  read("inside","Now you’re in the library.");
  say("insideZh","你现在在图书馆里。一个说走进去，一个说人在哪里。",["walk into the library","be in the library"],1.35);
  ask("room","从门外到门里","into","请客人走进房间。哪个词能明确说出从外到内？",{
    sentence:"Please walk ___ the room.",pieces:["into","to","at"],
    answer:"into",hint:"找一个明确说出跨过门口这一步的词。",gloss:"room 房间",wordHints:{"to":"只指定目的地，没把跨过门口的过程说出来。"}
  });
  read("roomEn","Please walk into the room.");
  say("roomZh","请走进房间。这句话把进门的动作说清楚了。",["Please walk *into* the room."],1.25);

  part("横过和穿行");
  say("start","来图书馆的路上要过马路，再穿过一条隧道。留意两段路有什么不同。",["到图书馆的路"],1.1);
  read("across","Walk across the road.");
  say("acrossZh","横过马路。把路看作一个平面，从一侧走到另一侧。",["Walk *across* the road."],1.22);
  read("through","Then walk through the tunnel.");
  say("throughZh","再从隧道里穿过去。路径经过内部，一头进去，另一头出来。",["Then walk *through* the tunnel."],1.35);
  say("edge","公园两种说法都可能。可以强调从这头到那头，也可以强调沿着里面的小路穿行。",["across the park","through the park"],1.46);
  ask("route","按指令选路线","through","换个地方。哪条路线符合这句指令？",{
    sentence:"Walk through the building.",pieces:["甲","乙","丙"],
    answer:"乙",hint:"从一边进入建筑内部，再从另一边出来。哪条线经过了里面？",gloss:"building 建筑物"
  });
  say("trace","这条路穿过了大楼。只到门口，或者沿外墙绕过去，都和指令不同。",["Walk *through* the building."],1.24);

  part("在路线里辨认关系");
  say("hold","最后给新同学指路。先横过广场，再走进大厅。想想两段路该怎么说。",["Walk ___ the square.","Then go ___ the hall."],3.45);
  read("square","Walk across the square.",["Walk across the square.","Then go ___ the hall."]);
  read("hall","Then go into the hall.",["Walk across the square.","Then go into the hall."],1.22);
  say("sum","先横过广场。再从外面进入大厅。看路径经过哪里，也看终点有没有跨进里面。",["Walk across the square.","Then go into the hall."],1.58);
}
