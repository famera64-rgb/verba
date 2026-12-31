export function teachO03({part,say,read,ask}){
  part("比较中的单数替代");
  say("lead","两辆车摆在你面前，你想比一比价格。听听看，第二个价格藏在哪儿。",["二手车行 · 比价"],1.14);
  read("base","The price of this car is lower than the price of the van.",["The price of this car is lower than the price of the van."],0.85);
  say("both","这辆车的价格，比那辆厢式车的价格低。说了两次价格，比的是同一种东西。",["*The price of this car* is lower","than *the price of the van*."],1.12);
  read("short","The price of this car is lower than that of the van.",["The price of this car is lower","than *that* of the van."],1.11);
  say("how","听起来少了一个价格，意思还在。后面这个词代替的，就是前面提过的价格。",["~The price~ of this car is lower","than *that* of the van."],1.31);
  say("restore","顺着往后读，补回来就是厢式车的价格。它替掉的是重复的名词部分，两边各自的限定还得留着。",["that of the van::厢式车的价格","*the price* of the van::把替代的部分补回来"],1.22);
  say("check","比如下一张标签，问题换成了重量。",["行李架 · 比重量"],1.14);
  ask("check1","找回比较的量","restore","两款自行车在比什么？请点出被后面那个词代替的名词。",{
    "sentence":"The weight of this bike is close to that of the old model.","selection":{},"answer":"@1","hint":"用「旧款的什么」试着把句尾读完整。","gloss":"weight 重量 · close to 接近 · model 型号"
  });
  say("return","这辆车的重量和旧款的重量接近。不能把整辆自行车塞回去，那样两边就没在比同一个量了。",["The *weight* of this bike is close to ~that~ of the old model."],1.28);

  part("复数与不可数名词");
  say("room","再换到旅馆。比较的对象一变，替代词也可能跟着变。",["旅馆 · 房间与服务"],1.14);
  read("rooms","The rooms here are larger than those of the hotel next door.",["The rooms here are larger than those of the hotel next door."],0.85);
  say("roomsZh","这里的房间比隔壁酒店的房间大。房间用了复数，后面也用复数的替代词。",["The ~rooms~ here are larger than *those* of the hotel next door."],1.41);
  say("compare","留意，决定用哪个词的是省掉的那个名词。它后面挨着的酒店，虽然只有一家，也不会把房间变成单数。",["~those~ of the hotel next door","*the rooms* of the hotel next door"],1.24);
  say("ask","换成服务，一般不把它数成一份、两份。看看可以怎么比。",["同一家酒店 · 比服务"],1.14);
  ask("check2","选对替代词","roomsZh","把这句话补全，哪一个词跟前面的服务相配？",{
    "sentence":"The service here is better than ___ at the other hotels.","pieces":["those","that"],"answer":"that","hint":"后面有好几家酒店，真正比较的东西是什么？","gloss":"service 服务 · other 其他的"
  });
  read("service","The service here is better than that at the other hotels.",["The ~service~ here is better than *that* at the other hotels."],1.0);
  say("serviceZh","这里的服务比其他几家酒店好。服务在这里用作不可数名词，所以和单数名词一样处理。",["The *service* here is better than ~that~ at the other hotels."],1.35);
  say("end","以后遇到这样的比较，先补回同一类东西，再把各自属于谁、在哪里，接在后面。",["*that* of the van::the price of the van","*those* of the hotel::the rooms of the hotel"],1.6);
}
