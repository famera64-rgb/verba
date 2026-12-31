export function teachL09({part,say,read,ask}){
  part("眼下不同就好了");
  say("opening","放学了，雨下个不停。我站在门口，两手空空。这时我会怎么说呢？",["今天 · 校门口"],1.14);
  read("umbrella","I wish I had an umbrella.",["I wish I had an umbrella."],0.85);
  say("umbrellaZh","要是我有把伞就好了。明明说的是现在，后面却用过去式。它把愿望和眼前的实际情况分开了。",["I wish I *had* an umbrella."],1.5);
  read("strong","If only I had an umbrella!",["If only I had an umbrella!"],0.85);
  say("strongZh","我要是有把伞该多好啊！换这个开头，愿望更强烈。话到这里就可以停，不用再等一个结果。",["*If only* I had an umbrella!"],1.52);

  part("对过去的决定感到遗憾");
  say("past","昨天也是这样的天气。我出门嫌麻烦，把伞留在了家里。回想昨天，试着多听一个词。",["昨天 · 出门没带伞"],1.14);
  read("miss","I wish I had taken my umbrella.",["I wish I had taken my umbrella."],0.85);
  say("missZh","我要是带了伞就好了。这里用过去完成时，说我后悔当时没有做那件事。",["I wish I *had taken* my umbrella."],1.54);
  say("contrast","前一句，后面直接跟一把伞，说的是现在没有。后一句，还多了一个过去分词，说的是当时没有带。",["I wish I *had an umbrella*.","I wish I *had taken* my umbrella."],1.65);
  ask("check1","区分两次遗憾","contrast","同伴的鞋湿了。哪句是在后悔出门时选错了鞋？",{
    "sentence":"A  If only I had worn boots!\nB  If only I had dry shoes!","pieces":["A","B"],"answer":"A","hint":"看哪句把穿鞋这件事，放到了已经过去的时间里。","gloss":"worn 穿的过去分词 · boots 靴子 · dry 干的"
  });
  read("boots","If only I had worn boots!",["If only I had worn boots!"],0.85);
  say("bootsZh","早知道我就穿靴子了。这是在后悔过去的选择。后一句只是希望眼下有双干鞋。",["If only I *had worn* boots!","If only I *had dry shoes*!"],1.54);

  part("希望情况有所改变");
  say("wind","你已经等了很久，雨还是没停。现在，你盼的是什么变化？",["还在下雨 · 等了很久"],1.14);
  read("stop","I wish it would stop raining.",["I wish it would stop raining."],0.85);
  say("stopZh","这雨要是能停就好了。希望某种行为或情况有所改变，常用这个助动词加动词原形，语气里有时带一点不耐烦。",["I wish it *would stop* raining.::would + 动词原形"],1.56);
  read("hope","I hope it's sunny tomorrow.",["I hope it's sunny tomorrow."],0.85);
  say("hopeZh","希望明天是晴天。只是对明天抱有希望，还不知道天气会怎样，用这个开头就很自然。",["I *hope* it's sunny tomorrow."],1.57);
  ask("check2","让抱怨落在改变上","stopZh","楼上一直在放很响的音乐。你盼着他们把声音调小，想突出这个改变，怎么说？",{
    "sentence":"I wish they ___ the music down.","pieces":["had turned","would turn"],"answer":"would turn","hint":"你在后悔过去的事，还是等着他们接下来做点什么？","gloss":"turn the music down 把音乐调小"
  });
  read("turn","I wish they would turn the music down.",["I wish they would turn the music down."],0.85);
  say("finish","真希望他们能把音乐调小一点。先想清楚你在遗憾哪一刻，或者，你究竟在等什么改变。",["I wish they *would turn* the music down."],1.52);
}
