export function teachD06({part,say,read,ask}){
  const train="The train leaves at nine.",meet="We’re meeting at eight.";
  const plan="I’m going to visit the museum.",offer="I’ll bring one.",exchange="We need a map. — "+offer;
  const one="I’m going to meet Sam tomorrow.",two="I’m meeting Sam tomorrow.";
  part("班次表与个人约定");
  say("note","周六要去旅行，朋友发来两条消息。一个时间是八点，另一个是九点。去晚了，可就麻烦了。",["周六 · 出发"],.92);
  say("ticket","先听车站公布的时间。",["周六 · 列车时刻表"],.4);
  read("train",train);
  say("fixed","火车九点发车。看动词，用的是一般现在时。因为你在读一张定好的时刻表，哪怕说的是还没到的周六，也能这样写。",[train],1.29);
  say("chat","你和朋友订好了碰头的时间。再听这一条。",[train],.46);
  read("meet",meet,[train,meet]);
  say("date","我们八点见面。还是说周六。这里用了现在进行时，把已经约好的见面安排说出来。",[train,meet],1.16);
  ask("when","核对发车时间","chat","假如只收到这一条，能确定火车几点发车吗？",{
    sentence:meet,pieces:["能确定","还不能确定"],answer:"还不能确定",
    hint:"这条消息里，八点要做什么？",wordHints:{"能确定":"八点是你们见面的时间。只凭这件事，能知道火车什么时候开吗？"}
  });
  say("proof","这条只约了见面的时间。想知道几点发车，还得看车站那条消息。",[meet],.87);
  say("compare","八点碰头，九点发车。上面说公开的班次，下面说个人的约定。看动词的同时，也要读出这两条消息共同的日期。",[train,meet],1.36);

  part("已有打算和当场回应");
  say("town","到了那座城市，想先去哪里？你早就想去博物馆，不过还没订票。",["周六 · 到站以后"],.48);
  read("plan",plan);
  say("intend","我打算去博物馆。这句话让人知道你的打算。至于订没订票，单靠这句话还听不出来。",[plan],1.12);
  say("map","这时，朋友想起一件事。",["旅行前的对话"],.43);
  read("need","We need a map.");
  say("turn","我们得带张地图。你这才想起家里有一张，马上答应，自己来带。试着接一句。",["We need a map.","bring · 带来"],4.17);
  read("offer",offer,["We need a map.",offer]);
  say("respond","我来带一张。最后这个词，指的就是一张地图。前面的缩写，帮你当场把事情揽下来。",["We need a map.",offer],1.1);
  say("past","带地图，是听到朋友的话才决定的。去博物馆，却是出门前就有的打算。",[plan,exchange],1.24);

  part("同一行程的不同说法");
  say("sam","再看一件事。你明天要见山姆。先听两种说法。",["明天见山姆"],.47);
  read("one",one);
  say("zh","我打算明天见山姆。",[one],.51);
  read("two",two,[one,two]);
  say("emphasis","我和山姆明天见面。第二句通常让人感觉，这件事已经安排好了。第一句更侧重说自己的打算。",[one,two],1.18);
  ask("can","判断能否推断已约好","emphasis","如果你们已经约好了，第一句就一定说错了吗？",{
    sentence:one+"\n"+two,pieces:["一定说错了","第一句也可以"],answer:"第一句也可以",hint:"有了具体安排，还能不能告诉别人你打算做什么？"
  });
  say("fine","第一句也可以。已经约好的人，也能讲自己的打算。你想突出约好的时间和地点，才会更愿意用第二种说法。",[one,two],1.26);
  say("sum","读一条将来的消息，先把时间找准，再看它在交代什么。班次，约定，打算，还是刚刚作的决定。知道对方为什么这样说，比只盯着明天这个词更有用。",[train,meet,plan,exchange],2.35);
}
