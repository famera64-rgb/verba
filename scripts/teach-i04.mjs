export function teachI04({part,say,read,ask}){
  part("先说评价，再说事情");
  say("intro","上一节的主语很长。把一件事先全部说完，听的人要等一会儿才听到评价。",["活动排期 · 两种表达"],1.14);
  read("first","That we need more time is clear.",["That we need more time is clear."],0.85);
  say("before","我们需要更多时间，这一点很清楚。主语在前面，评价在最后。",["*That we need more time* is clear."],1.45);
  read("after","It is clear that we need more time.",["It is clear that we need more time."],0.85);
  say("moved","很明显，我们需要更多时间。现在先听到很明显，再听到究竟什么事很明显。",["That we need more time is clear."],1.56);
  say("start","句首这个小词先占住主语的位置，叫形式主语。它在这里没有专门指哪一件物品，内容在后面等着我们。",["*It* is clear that we need more time.::形式主语"],1.57);
  ask("check1","还原内容","moved","会议上有人这样评价。哪一项把真正的主语放回了句首，意思也没变？",{
    "sentence":"It is strange that both rooms are empty.","pieces":["Both rooms are strange.","That both rooms are empty is strange.","One room is empty."],"answer":"That both rooms are empty is strange.","hint":"觉得奇怪的，是房间本身，还是两间屋子都空着这件事？","gloss":"strange 奇怪的 · empty 空的"
  });
  read("room","It is strange that both rooms are empty.",["It is strange that both rooms are empty."],0.85);
  say("rooms","两个房间都是空的，这很奇怪。把空房间的情况整体移回句首，这次评价的对象就看清了。",["It is strange that both rooms are empty."],1.58);

  part("指代具体的事物");
  say("change","这回，同事递给你一张地图。仔细对照，两次开头的三个词完全一样。",["接待台 · 同事递来一张地图"],1.14);
  read("map","Look at this map. It is clear.",["Look at this map. It is clear."],0.85);
  say("point","看这张地图。它画得很清楚。这里能直接指出来，它就是这张地图。",["Look at this map. *It* is clear."],1.5);
  say("comparison","而刚才的很明显，后面跟着需要更多时间这一整件事。眼前不必有任何物品。",["It is clear *that we need more time*.","Look at this map. *It* is clear."],1.68);
  ask("check2","联系上文","point","两次都用这个代词开头。哪一次能直接用具体的东西替换它？",{
    "sentence":"A  Try this chair. It is comfortable.\nB  It is lucky that we found a seat.","pieces":["A","B"],"answer":"A","hint":"哪一句里有样东西能直接坐上去？另一句里幸运的是一件什么事？","gloss":"comfortable 舒服的 · lucky 幸运的 · seat 座位"
  });
  read("chair","Try this chair. It is comfortable.",["Try this chair. It is comfortable."],0.85);
  say("chairZh","试试这把椅子。它坐起来很舒服。能直接换成这把椅子，说明这里是普通的指代。",["It is comfortable.","*This chair* is comfortable."],1.5);

  part("用还原法核对");
  say("last","找到后面那一段，再问自己，它能不能作为整件事，放回开头？",["会议纪要 · 还原验证"],1.14);
  read("true","It is true that the library is moving.",["It is true that the library is moving."],0.85);
  say("move","图书馆确实要搬了。把图书馆要搬这件事放回开头，仍然说得通。",["It is true that the library is moving."],1.57);
  say("boundary","这种还原是用来帮你理解的。实际说话时，先说评价往往更顺口。天气、时间这些说法里也会出现这个小词，不必硬找从句。",["It is true *that the library is moving*.","*It* is raining.::天气表达另看"],1.56);
}
