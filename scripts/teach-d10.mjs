export function teachD10({part,say,read,ask}){
  part("比例词和它所指的整体");
  say("start","后台只剩一半了。一半的什么呢？先看水，再看水瓶。",["后台　·　补给台"]);
  read("water","Half of the water is gone.");
  say("waterZh","水用掉了一半。开头表示一半，后面告诉我们，说的是水的一半。",["*Half of* the water is gone.::一半"]);
  say("mass","这里说水这种物质，水不可数。说其中一部分，动词用单数。",["Half of the *water* is gone."]);
  read("bottles","Half of the bottles are gone.");
  say("bottlesZh","一半瓶子被拿走了。这回数的是好几个瓶子。动词也就换成了复数。",["Half of the *bottles* are gone."]);
  say("compare","前面都是一半。要判断动词，得往后看，这一半是从什么里面取出来的。",["Half of the water is gone.","Half of the bottles are gone."],1.36);
  ask("one","同一个比例换材料","mass","现在用掉的是一半的纸。这里的纸指材料。动词该怎么选？",{
    sentence:"Half of the paper ___ gone.",pieces:["are","is"],
    answer:"is",hint:"这里说的是纸这种材料，还是几张单独的纸？",gloss:"paper 纸 · gone 没了"
  });
  read("paper","Half of the paper is gone.");
  say("paperZh","纸已经用掉了一半。跟水一样，这里说的是不可数的材料。",["Half of the paper *is* gone."]);

  part("分数和百分数的一致");
  say("start","再看观众席。四个相等的部分，坐满了其中三个。听听这个分数怎么念。",["观众席　·　四等份"]);
  read("fraction","Three quarters of the seats are full.");
  say("fracZh","四分之三的座位坐满了。先说有三份，再说每份是四分之一。这里有三份，别忘了复数。",["*Three quarters* of the seats are full."]);
  say("equal","换成百分数，就是百分之七十五。数字换一种说法，座位还是那些座位。",["¾　=　75%"]);
  read("pct","Seventy-five percent of the seats are full.");
  say("percZh","百分之七十五的座位都有人坐。两个说法都在数座位，动词都用复数。",["Seventy-five percent of the seats *are* full."]);
  read("floor","Seventy-five percent of the floor is wet.");
  say("floorZh","地板有百分之七十五是湿的。这里说一整块地板的一部分，动词用单数。",["Seventy-five percent of the floor *is* wet."],1.3);
  ask("tickets","用百分数判断主语","pct","换成百分之八十的票，照样先找这个比例对应的整体。请补全句子。",{
    sentence:"Eighty percent of the tickets ___ free.",pieces:["are","is"],
    answer:"are",hint:"这次对应的是票。看看票这个词用了什么形式。",gloss:"ticket 票 · free 免费的"
  });
  read("free","Eighty percent of the tickets are free.");
  say("freeZh","百分之八十的票是免费的。对应的是多张票，所以动词用复数。",["Eighty percent of the tickets *are* free."]);

  part("若干人和一个总数");
  say("start","剧场门口排起队了。有人想知道有谁来了，有人只想知道一共多少人。听开头。",["入口　·　志愿者签到"]);
  read("some","A number of volunteers are here.");
  say("someZh","有好几位志愿者到了。开头这一组表示若干，句子说的是这些人，动词用复数。",["*A number of* volunteers are here.::若干"]);
  read("total","The number of volunteers is twelve.");
  say("totalZh","志愿者的人数是十二。这回说的是人数，一个总数，动词用单数。",["*The number of* volunteers is twelve.::总数"]);
  say("compare","记得前面判断一箱电线的方法吗？先弄清整个短语的意思，才能知道这次数的是什么。",["A number of volunteers are here.","The number of volunteers is twelve."],1.37);
  ask("singers","报告参演人数","some","负责人在填表，只要歌手的总人数。选出能报出这个数字的句子。",{
    sentence:"singers",pieces:["A number of singers are here.","A number of singers is six.","The number of singers is six."],
    answer:"The number of singers is six.",hint:"这一次要说的是人数，要说清楚是一个确定的数。",gloss:"singer 歌手",wordHints:{"A number of singers are here.":"这句说有几位歌手到了，还不知道一共几位。"}
  });
  read("six","The number of singers is six.");
  say("sixZh","歌手一共六位。说一个总数，用单数动词。",["The *number* of singers is six."]);

  part("从数量回到句意");
  say("hold","最后，同样是箱子。先说总数，再说一半。在心里选好两个动词。",["The number of boxes ___ ten.","Half of the boxes ___ open.","is　·　are"],2.37);
  read("first","The number of boxes is ten.",["The number of boxes is ten.","Half of the boxes ___ open."]);
  read("next","Half of the boxes are open.",["The number of boxes is ten.","Half of the boxes are open."]);
  say("sum","一共十个箱子，说的是一个数。其中一半开着，说的是好几个箱子。先看意思，再定单复数。",["The number of boxes is ten.","Half of the boxes are open."],1.47);
}
