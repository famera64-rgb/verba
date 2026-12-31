export function teachT06({part,say,read,ask}){
  const help="I’ll help you.",pack="I’m going to pack tonight.";
  const meet="I’m going to call the hotel.",we="We are going to call the hotel.";
  const feel="I think it’ll rain.",cloud="It’s going to rain.";
  part("当场决定与原有打算");
  say("station","周末要出发去旅行。朋友拎着一个大包走过来。听，她在说什么？",["出发前"],.47);
  read("case","This bag is heavy.");
  say("weight","这个包好重啊。你一听，马上伸手帮忙。用英语可以这么回应。",["This bag is heavy."],.46);
  read("help",help);
  say("offer","我来帮你。刚听到她的话，你就做了决定。把开头的缩写展开。看这个词，我们常用它来表达刚作出的决定。",[help,"I will help you."],1.2);
  say("root","看它后面。表示帮忙的动词，用原形。换一个人，前面这个词也不用变。",["I will help you.","Sam will help you."],1.32);
  ask("carry","补出当场的回应","root","朋友还拿着两件外套。你说，我来拿。空格里的动词，用哪种形式？",{
    sentence:"I’ll ___ them.",pieces:["carried","carry","carrying"],answer:"carry",hint:"展开 I’ll，刚才跟在 will 后面的动词是什么形式？",gloss:"carry　拿、提　·　them　它们"
  });
  read("carryLine","I’ll carry them.");
  say("carryZh","我来拿吧。回答的时候，刚刚作出的决定，就能这样说。",["I’ll carry them."],1.12);
  say("earlier","换个时间。早在昨天，你就想好了今晚要收行李。听听你会怎么说。",["昨天已想好","今晚收行李"],.59);
  read("pack",pack);
  say("plan","我打算今晚收行李。先有了打算，现在把它告诉朋友。看前面这一组，后面接的也是动词原形。",[pack],1.25);
  say("compare","上面是刚听完就决定帮忙。下面是把早就有的打算说出来。都是说接下来做的事，差别在说话时你想表达什么。",[help,pack],1.37);

  part("be going to 与主语");
  say("hotel","还有件事没办。你打算给酒店打个电话。",["给酒店打电话"],.43);
  read("call",meet);
  say("form","我打算给酒店打电话。先展开开头。前面帮忙的这个词要跟主语搭配，后面的打算和动作可以先放着不动。",[meet,"I am going to call the hotel."],1.18);
  ask("we","从我换成我们","form","现在，你们两人一起处理。换成我们打算给酒店打电话，补哪个词？",{
    sentence:"We ___ going to call the hotel.",pieces:["is","will","are"],answer:"are",hint:"主语是 we。想想说我们正在等车时，跟在 we 后面的词。",
    wordHints:{will:"这里已经有 going to 了。先给它配上合适的 be 动词。"}
  });
  read("ours",we);
  say("switch","我们打算给酒店打电话。对照一下，跟着人变的只有前面这部分。后面说打电话，依然用原形。",["I am going to call the hotel.","We are going to call the hotel."],1.31);
  say("she","换成一个人名，再听一句。",["Mia"],.45);
  read("mia","Mia is going to call the hotel.");
  say("miaZh","米娅打算给酒店打电话。先找到是谁，再把开头配好。",["Mia is going to call the hotel."],1.08);

  part("说出预测与依据");
  say("weather","出门要不要带伞？你想了想，说出自己的判断。",["带伞吗？"],.43);
  read("feel",feel);
  say("think","我想会下雨。这里说的是预测。把中间的缩写展开，后面表示下雨的词，也用原形。",[feel,"I think it will rain."],1.09);
  say("look","现在，抬头看一眼。大片乌云正往这边来。",["看看天"],.48);
  read("cloud",cloud);
  say("sign","要下雨了。你看到了眼前的迹象，才这么预测。这里虽然用了刚才说打算的那组词，可天气并没有在做计划。",[cloud],1.13);
  say("both","这两种说法都能预测天气。光看用了哪一组词，还不能确定说话人的依据。",[feel,cloud],1.35);
  const leave="Ben is going to leave.";
  say("change","现在听听本要走了这句话。换两个情境，英文可以完全一样。",["本要走了"],.58);
  read("leave",leave);
  const scenes=["本亲口告诉你，他准备走了","你看见本穿好外套，拎起包"];
  say("told","第一种，本亲口告诉你，他准备走了。",[leave,scenes[0]],.92);
  say("seen","第二种，他什么都没说。你看见他穿好外套，拎起包。",[leave,...scenes],1.08);
  ask("basis","分清打算和预测","change","哪一次，你是在根据眼前的迹象作预测？",{
    sentence:[leave,...scenes].join("\n"),pieces:["第一种","第二种"],answer:"第二种",
    hint:"哪一次，本没有亲口说出他的打算？",wordHints:{"第一种":"他已经直接告诉你了。哪一次需要从他的动作来推断？"}
  });
  say("reason","看到他穿外套、拎包，你推测他要走了。要是他亲口告诉你，你转述的就是他的打算。",[leave,...scenes],1.45);

  part("用将来的说法回应朋友");
  say("ask","出发前，朋友说手里的东西太多了。你临时决定帮她开门。试着接一句。",["I · open the door"],4.65);
  read("door","I’ll open the door.");
  say("arrange","我来开门。换个意思。你早就打算今晚买车票了。用刚才说打算的那组词，告诉她。",["I · buy the tickets tonight"],5.36);
  read("buy","I’m going to buy the tickets tonight.");
  say("sum","我打算今晚买票。开口时，先想是在当场回应，还是已经有了打算。再检查后面的动作，两种说法都接原形。说预测时，再听听说话人给了什么依据。",["I’ll open the door.","I’m going to buy the tickets tonight."],2.1);
}
