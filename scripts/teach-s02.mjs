export function teachS02({part,say,read,ask}){
  part("感受者与引起感受的一方");
  say("start","电影才放了十分钟，米娅就打了三个哈欠。她会怎么评价这部电影呢？",["在电影院"],1.02);
  read("movie","The movie is boring.");
  say("movieZh","电影很无聊。这个词形容电影让人觉得没意思。",["The movie is *boring*.::令人无聊"],1.04);
  read("mia","Mia is bored.",["The movie is boring.","Mia is bored."]);
  say("miaZh","米娅觉得无聊。换个词尾，镜头就从电影转到了看电影的人。",["The movie is boring.","Mia is *bored*.::感到无聊"],1.06);
  say("rule","这两个词在这里都是形容词。一个说感受是怎么来的，一个说谁有了感受。",["boring　→　bored"],1.32);
  ask("film","判断观众的感受","movie","听讲座听得快睡着了。描述你自己的感受，选哪一个？",{
    sentence:"I’m ___.",pieces:["boring","bored"],
    answer:"bored",hint:"你在说自己听得没兴趣，还是自己的讲话让人没兴趣？"
  });
  read("feel","I’m bored.");
  say("feelZh","我觉得无聊。换成另一个词，就是说我这个人很没趣。",["I’m *bored*.::我觉得无聊"],1.19);

  part("同一个人，两种评价");
  say("start","现在换米娅上台。她把同一个笑话讲了五遍，台下的人都困了。",["米娅讲笑话"],0.86);
  read("speaker","Mia is boring.");
  say("why","这回是米娅让大家觉得无聊。人的后面也能用这个词尾。",["Mia is *boring*.::让别人觉得无聊"],1.15);
  say("switch","再看刚才看电影的米娅。主语都一样，词尾跟着她在情境中的角色走。",["Mia is boring.","Mia is bored."],1.35);
  read("game","The game is exciting.");
  say("gameZh","比赛真刺激。它让人兴奋。如果轮到你说自己很激动呢？",["The game is *exciting*.::令人兴奋"],1.1);
  ask("crowd","把焦点换到观众","game","球队进球了。我们激动得跳了起来。请补完整。",{
    sentence:"We’re ___.",pieces:["excited","exciting"],
    answer:"excited",hint:"比赛让人兴奋。现在谁感受到了这份兴奋？",gloss:"excite 使兴奋"
  });
  read("crowdEn","We’re excited.");
  say("crowdZh","我们很激动。把这两句放在一起，你就能顺着感受找到它的来源。",["The game is exciting.","We’re *excited*."],1.38);

  part("常见词尾的变化与用法");
  say("start","还有一对常用的词。先听朋友介绍一本书。",["一本新书"]);
  read("book","This book is interesting.");
  say("bookZh","这本书很有意思。看绿色的词尾，接在原词后，表示能引起别人的兴趣。",["interest → *interesting*"],1.14);
  read("reader","I’m interested in this book.");
  say("readerZh","我对这本书感兴趣。换成表示感受的词尾，后面常跟一个介词，引出感兴趣的事物。",["I’m *interested in* this book."],1.3);
  say("spell","这组直接加词尾。前面的两组原词末尾有不发音的字母，拼的时候要留意。",["interest → interested","interest → interesting"],1.1);
  say("e","看这组。说自己无聊，末尾只加字母 D。说令人无聊，先去掉不发音的 E，再接新的词尾。",["bore → bored","bore → boring"],1.52);
  ask("type","换词写出感受","reader","给出的词是使人感兴趣。请写出我对音乐感兴趣，注意拼写。",{
    sentence:"I’m ___ in music.",pieces:["interested"],
    answer:"interested",hint:"说我有这种感受。这个原词以字母 t 结尾，后面直接接表示感受的词尾。",wordHints:{"interesting":"这样在说“我很有趣”。这里要说的是我对音乐有兴趣，换一个词尾。","interest":"原词表示使人感兴趣。现在接在 I’m 后面，写出自己的感受。"}
  });
  read("music","I’m interested in music.");
  say("musicZh","我对音乐感兴趣。这里说的是我的感受。",["I’m *interested* in music."],1.08);

  part("从情境选择词尾");
  say("hold","你觉得朋友的故事很有意思。分别想想，怎样夸故事，怎样表达自己的感受。",["The story is ___.","I’m ___ in the story."],3.1);
  read("a","The story is interesting.",["The story is interesting.","I’m ___ in the story."]);
  read("b","I’m interested in the story.",["The story is interesting.","I’m interested in the story."],1.3);
  say("sum","这类成对的形容词，先问谁有感受，再看什么引发感受。别只看主语是人还是物。",["The story is interesting.","I’m *interested* in the story."],1.6);
}
