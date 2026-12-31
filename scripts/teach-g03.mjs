export function teachG03({part,say,read,ask}){
  part("动词后的活动作宾语");
  say("open","演出结束，记者问你喜欢什么。可以先说一样东西，再换成你喜欢做的一件事。",["采访 · 音乐爱好"],1.14);
  read("thing","I enjoy music.",["I enjoy music."],0.85);
  say("meaning","我喜欢音乐。问喜欢什么，音乐这个名词就能回答，放在这里作宾语。",["I enjoy *music*."],1.45);
  read("action","I enjoy making music.",["I enjoy making music."],0.85);
  say("actionZh","我喜欢创作音乐。现在喜欢的，是创作音乐这项活动。把创作变成动名词，再把创作的对象一起带上。",["I enjoy *making music*."],1.5);
  say("spell","这个动词结尾有一个不发音的字母。把它去掉，再加上新的结尾。",["I enjoy *making* music."],1.55);
  say("obj","外面，整项活动作喜欢的宾语。里面，音乐还是创作的对象。动名词既能表示一件事，也保留了动词的用法。",["I enjoy *making music*."],1.6);
  ask("check1","还原活动","obj","记者问摄影师喜欢什么。圈出表示整项活动的宾语，保留拍摄对象。",{
    "sentence":"I enjoy taking photos of birds.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@2-5","hint":"喜欢的是做一件事。把动作、照片和照片里拍的对象一起读进去。","gloss":"take photos of 拍摄 · bird 鸟"
  });
  read("birds","I enjoy taking photos of birds.",["I enjoy taking photos of birds."],0.85);
  say("birdsZh","我喜欢拍鸟的照片。只选鸟，会漏掉拍照这件事。只选拍摄，又没说清拍的是什么。",["I enjoy *taking photos of birds*."],1.52);

  part("介词后的活动");
  read("after","After taking photos, I go home.",["After taking photos, I go home."],0.85);
  say("afterZh","拍完照，我就回家。这里开头表示在某件事之后，是个介词。后面也可以放拍照这项活动。",["After *taking photos*, I go home."],1.48);
  read("prep","Jo is good at telling stories.",["Jo is good at telling stories."],0.85);
  say("prepZh","乔擅长讲故事。擅长这个搭配末尾也有介词。后面接讲故事这项活动，讲这个词直接加上结尾。",["Jo is good *at telling stories*."],1.58);
  ask("check2","补全介绍","prepZh","给队友写一句介绍，说他擅长做蛋糕。这里要用哪一种形式？",{
    "sentence":"He's good at ___ cakes.","pieces":["make","making","to make"],"answer":"making","hint":"先找到表示擅长的搭配，再把做蛋糕放在介词后。回忆创作音乐时词尾怎样变化。","gloss":"cake 蛋糕 · make 制作"
  });
  read("make","He's good at making cakes.",["He's good at making cakes."],0.85);
  say("makeZh","他擅长做蛋糕。介词后面放动名词。拼写这一步，处理好词尾就行。",["He's good at *making cakes*."],1.45);

  part("不同动词各有搭配");
  say("care","排练室里怕吵到别人，我们还会说尽量避免做某事。",["排练室 · 夜间规定"],1.14);
  read("avoid","We avoid playing loud music at night.",["We avoid playing loud music at night."],0.85);
  say("avoidZh","我们避免在晚上播放很响的音乐。表示避免时，后面的活动和喜欢一样，常用动名词。",["We *avoid playing* loud music at night."],1.52);
  read("want","We plan to play outside.",["We plan to play outside."],0.85);
  say("wantZh","我们计划去户外演奏。这里换成计划，就接不定式。不能把一个动词的习惯套在所有动词上。",["We *plan to play* outside."],1.6);
}
