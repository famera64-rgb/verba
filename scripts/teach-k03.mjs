export function teachK03({part,say,read,ask}){
  part("两个人做同一件事");
  say("open","先看两位读者上个月的记录。米娅借了五本，本借了三本。",["Mia · 5 books","Ben · 3 books"],1.14);
  read("more","Mia borrowed more books than Ben did.",["Mia borrowed more books than Ben did."],0.85);
  say("what","米娅比本借的书多。最后的小词替我们带回已经说过的借书这件事，还告诉我们说的是过去。",["Mia borrowed more books than Ben *did*."],1.56);
  say("back","所以，我们实际比较的是米娅借了多少书，和本借了多少书。",["Mia borrowed more books than Ben did."],1.58);
  read("simple","Mia borrowed more books than Ben.",["Mia borrowed more books than Ben."],0.85);
  say("meaning","后面的动作还可以再收短。结合借书记录，只说到本就够了，比较的仍是两个人的借书量。",["Mia borrowed more books *than Ben*."],1.46);
  ask("check1","找对应动作","what","这是上周两位队员的训练对比。怎样补全才保留跑步的意思和时间？",{
    "sentence":"Jo ran farther than Sam ___.","pieces":["does","was","did"],"answer":"did","hint":"第一位队员的动作是过去的跑步。用哪个词可以代回这个动作？","gloss":"ran 跑了 · farther 更远"
  });
  read("ran","Jo ran farther than Sam did.",["Jo ran farther than Sam did."],0.85);
  say("result","乔跑得比萨姆远。两边都在说上周跑了多远，后面借用的是同一个过去的动作。",["Jo *ran* farther than Sam *did*."],1.52);

  part("同一个人的两种选择");
  say("switch","换一张记录。现在只有米娅一个人，借了五本书、两张光盘。",["Mia · 5 books","Mia · 2 DVDs"],1.14);
  read("dvd","Mia borrowed more books than DVDs.",["Mia borrowed more books than DVDs."],0.85);
  say("objects","米娅借的书比光盘多。光盘自己不会借书。这里比较的双方，是她借的书和她借的光盘。",["Mia borrowed more *books* than *DVDs*."],1.45);
  say("supply","脑子里可以分别问，她借了几本书？她又借了几张光盘？后面要借回的是谁做、做什么。",["Mia borrowed five books."],1.5);
  ask("check2","确认两边","objects","把订单上的话说全。第二项数量属于谁买的什么？",{
    "sentence":"Leo bought more apples than pears.","pieces":["利奥买的梨","利奥卖的梨","另一个人买的苹果"],"answer":"利奥买的梨","hint":"第二项是另一位买东西的人，还是另一种商品？","gloss":"apple 苹果 · pear 梨 · bought 买了"
  });
  read("fruit","Leo bought more apples than pears.",["Leo bought more apples than pears."],0.85);
  say("fruitzh","利奥买的苹果比梨多。这里把同一个人买的两种水果放在了一起比较。",["Leo bought more apples than pears."],1.45);

  part("有歧义时把动作说全");
  say("unclear","要是比较的两边都能指人呢？看这句话。",["访谈记录 · 比较谁"],1.14);
  read("like","Mia likes Jo more than Sam.",["Mia likes Jo more than Sam."],0.85);
  say("poss","可能是米娅比萨姆更喜欢乔。也可能是米娅喜欢乔，胜过喜欢萨姆。缺少语境，就不要猜。",["Mia likes Jo more than Sam *does*.","Mia likes Jo more than *she likes* Sam."],1.85);
}
