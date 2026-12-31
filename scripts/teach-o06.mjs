export function teachO06({part,say,read,ask}){
  part("观察与推论");
  say("lead","早上你路过面包店，想进去买早餐。听听同伴是凭什么判断的。",["清晨 · 面包店门口"],1.14);
  read("lights","The lights are on.",["The lights are on.","I can smell fresh bread.","The bakery must be open."],0.95);
  read("bread","I can smell fresh bread.",["The lights are on.","I can smell fresh bread.","The bakery must be open."],0.94);
  read("conclusion","The bakery must be open.",["The lights are on.","I can smell fresh bread.","The bakery must be open."],1.2);
  say("obs","灯亮着，还能闻到新鲜面包的香味。这两件事，你站在门外就能看见、闻到。",["*The lights are on.*","*I can smell fresh bread.*","The bakery must be open."],1.23);
  say("guess","同伴说，面包店肯定开门了。这是他根据线索，往前推了一步。",["The lights are on.","I can smell fresh bread.","*The bakery must be open.*"],1.28);
  say("test","如果师傅还在做开门前的准备呢？香味和灯光都是真的，咱们却可能还买不到面包。",["The lights are on.","I can smell fresh bread.","The bakery *must* be open."],1.57);

  part("结论前后的依据");
  say("move","换到车站。这次有两条明确的时间记录，咱们可以把结论算出来。",["到站时刻 · 核对记录"],1.14);
  read("train","The train left at ten.",["The train left at ten.","We reached the station at ten past ten.","We therefore missed the train."],0.94);
  read("reach","We reached the station at ten past ten.",["The train left at ten.","We reached the station at ten past ten.","We therefore missed the train."],1.2);
  read("miss","We therefore missed the train.",["The train left at ten.","We reached the station at ten past ten.","We therefore missed the train."],1.05);
  say("there","十点发车，我们十点十分才到。所以，我们没赶上火车。读到表示「因此」的词，看看它引出了什么结论。",["The train left at ten.","We reached the station at ten past ten.","We *therefore* missed the train."],1.21);
  say("both","只有发车时间，或者只有到站时间，都还不够。把两个时间放在一起，结论才站得住。",["The train left *at ten*.","We reached the station *at ten past ten*.","We therefore *missed the train*."],1.34);
  say("opposite","有时候，作者会先说结论。跟我看看这封邮件。",["先说结论 · 再给依据"],1.14);
  read("email","Sam must be home.",["Sam must be home.","His bike is by the door."],1.06);
  read("bike","His bike is by the door.",["Sam must be home.","His bike is by the door."],1.17);
  ask("check1","分辨证据","opposite","用来支持判断的，是原文哪一句？圈出完整的一句。",{
    "sentence":"Sam must be home. His bike is by the door.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@4-9","hint":"想想站在门外能直接看到什么。","gloss":"by the door 在门边"
  });
  say("basis","萨姆的自行车在门边。这是依据。作者据此猜测，萨姆一定在家。",["Sam must be home.","*His bike is by the door.*"],1.28);
  say("result","车在，不等于人一定在。推断写在前面还是后面，都可以问，作者是怎么知道的？",["Sam *must* be home.","~His bike is by the door.~"],1.22);

  part("依据能支持的范围");
  say("numbers","最后，你来把关一则调查消息。别只看数字，还得看这些数字是从哪儿来的。",["食堂 · 一次午餐调查"],1.14);
  ask("check2","检查推论","numbers","这条记录支持哪一个结论？",{
    "sentence":"We asked ten diners about lunch. Eight liked the soup.","pieces":["所有顾客都喜欢汤","受访的十个人里，多数喜欢汤","汤让这家餐厅生意更好了"],"answer":"受访的十个人里，多数喜欢汤","hint":"有多少人受访？记录里有没有提到生意或收入？","gloss":"diner 就餐者 · soup 汤"
  });
  say("why","十位受访者中有八位喜欢汤，可以说是多数。换成所有顾客，或说汤带来了更多生意，就都超出了记录。",["We asked *ten diners* about lunch.","Eight liked the soup."],1.49);
  say("finish","读到结论，先找依据。再试着想一种别的可能。如果也说得通，就要给判断留点余地。",["依据能支持到哪一步？::观察到的事  ·  据此作出的判断"],1.33);
}
