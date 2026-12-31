export function teachE06({part,say,read,ask}){
  part("否定一项，再给出更正");
  say("note","你写下，包裹送到大门口。同事听见后，马上纠正了你。",["送货地点 · 大门口"],1.14);
  read("correction","The delivery point is not at the gate but at the desk.",["The delivery point is not at the gate but at the desk."],0.85);
  say("wrong","交货点不在门口，在服务台。前面否定了门口这一项，后面给出应该记下的地点。",["The delivery point is ~not at the gate~ *but at the desk*."],1.45);
  say("new","这里中间的词要和前面的否定一起读。两边回答的都是交货点在哪儿。",["The delivery point is not at the gate but at the desk."],1.44);
  ask("check1","更正送货单","wrong","司机原来写了三楼。按新留言，送货单应该怎么改？",{
    "sentence":"The office is not on the third floor but on the first floor.","pieces":["保留三楼","两层都送","改成一楼"],"answer":"改成一楼","hint":"哪一层紧跟在否定后面？再读读被保留的那一层。","gloss":"third 第三 · first 第一 · floor 楼层"
  });
  read("floor","The office is not on the third floor but on the first floor.",["The office is not on the third floor but on the first floor."],0.85);
  say("record","办公室不在三楼，在一楼。原记录要划掉三楼，留下更正后的地点。",["The office is ~not on the third floor~ *but on the first floor*."],1.54);

  part("突出选择的那一项");
  say("prefer","送完货，还有两条路线。听司机说自己怎么选。",["回程 · 公交车或步行"],1.14);
  read("walk","I chose to walk rather than take the bus.",["I chose to walk rather than take the bus."],0.85);
  say("took","我选择步行，没有坐公交。这里表示取舍，前面放选中的办法，后面放用来对照的另一项。",["I chose to *walk* rather than ~take the bus~."],1.5);
  say("notban","这只说司机怎么选。公交能不能坐、有没有停运，这句话都没交代。",["walk rather than take the bus::实际选择在前面"],1.38);
  ask("check2","区分选择和规定","took","客人写下这句话。你能确认什么？",{
    "sentence":"I ordered tea rather than coffee.","pieces":["客人点了茶","咖啡卖光了","店里禁止喝咖啡"],"answer":"客人点了茶","hint":"先找点的东西。句子有没有说另一种饮料不能卖？","gloss":"order 点单 · tea 茶 · coffee 咖啡"
  });
  read("tea","I ordered tea rather than coffee.",["I ordered tea rather than coffee."],0.85);
  say("final","我点的是茶，没点咖啡。两组结构里，保留项的位置刚好相反。看懂关系，再落笔。",["not A but *B*::更正后保留 B","*A* rather than B::这里选择 A"],1.7);
}
