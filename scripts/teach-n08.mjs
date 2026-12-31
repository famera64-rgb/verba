export function teachN08({part,say,read,ask}){
  part("名词组和关系从句");
  say("intro","音乐会节目单上，只够放一行演奏者介绍。编辑写了两种版本。",["节目单 · 介绍乔"],1.14);
  read("noun","Jo, our pianist, lives in York.",["Jo, our pianist, lives in York."],0.85);
  say("nounZh","乔是我们的钢琴师，住在约克。逗号里的这组名词，换了个说法介绍乔。把它单独拿出来，还没有说谁做了什么。",["Jo, *our pianist*, lives in York."],1.5);
  read("clause","Jo, who plays the piano, lives in York.",["Jo, who plays the piano, lives in York."],0.85);
  say("clauseZh","乔弹钢琴，住在约克。这次中间有个自己的小句。开头的关系代词指乔，在里面作主语。",["Jo, *who* plays the piano, lives in York."],1.42);
  say("verb","接着的动词说她弹钢琴。这个从句给已经明确的乔补充信息，叫作非限定性定语从句。",["Jo, who *plays* the piano, lives in York."],1.57);
  say("compare","看这两条介绍。上面是说明身份的一组名词，下面是有主语、有谓语的从句。两句的主句说的都是乔住在哪里。",["Jo, *our pianist*, lives in York.","Jo, *who plays the piano*, lives in York."],1.6);
  ask("check1","认出小句","compare","哪条介绍在逗号里用了一整个关系从句？",{
    "sentence":"A  Max, a new member of the band, is here.\nB  Max, who joined in May, is here.","pieces":["A","B"],"answer":"B","hint":"找一找，哪一组自己就能说出谁在什么时候加入了？","gloss":"member 成员 · band 乐队 · join 加入"
  });
  read("member","Max, who joined in May, is here.",["Max, who joined in May, is here."],0.85);
  say("memberZh","五月加入的马克斯到了。中间说他五月加入，外面说他现在到了。",["Max, *who joined in May*, is here."],1.51);

  part("接回主句，检查信息有无变化");
  say("change","如果想把身份也写成一个小句，加上关系代词和系动词，就可以把原来的身份保留下来。",["Jo, *our pianist*, lives in York.","Jo, *who is our pianist*, lives in York."],1.52);
  read("rewrite","Jo, who is our pianist, lives in York.",["Jo, who is our pianist, lives in York."],0.85);
  say("rewriteZh","乔是我们的钢琴师，住在约克。注意，前面只说弹钢琴的版本，没有明说她是我们队里的钢琴师。",["who plays the piano","who is *our pianist*"],1.59);
  say("counter","最后看一个容易弄错的逗号。",["散场之后"],1.14);
  read("line","After the concert, our pianist went home.",["After the concert, our pianist went home."],0.85);
  say("last","音乐会后，我们的钢琴师回家了。逗号前面是时间，后面是回家的人。两者指的不同，钢琴师在这里就是主句的主语。",["After the concert, *our pianist* went home."],1.55);
}
