export function teachG08({part,say,read,ask}){
  part("把过街看作一个完整事件");
  say("street","你站在路口，朋友乔正要从你身旁出发。你一直看着她走到了对面。",["路口 · 从迈出第一步到走到对面"],1.14);
  read("all","I saw Jo cross the street.",["I saw Jo cross the street."],0.85);
  say("allZh","我看见乔穿过了马路。顺着绿色的线，从这头看到对面。说话人把过街当作一个完整事件来讲。",["I saw Jo *cross* the street."],1.58);
  say("shape","看见谁？乔。她做了什么？穿过马路。这个搭配里，人物后面直接用动词原形，前面不用加不定式标记。",["I saw *Jo cross* the street."],1.61);

  part("只描述看到的片段");
  say("turn","现在把镜头换到车上的乘客。车开过路口时，他正好看到乔走在马路中间。",["公交车经过路口"],1.14);
  read("some","I saw Jo crossing the street.",["I saw Jo crossing the street."],0.85);
  say("part","我看见乔正在过马路。这次只把正在进行的一段放进画面里。看到的是她在过街，没交代是否看到了终点。",["I saw Jo *crossing* the street."],1.59);
  say("limit","句子没讲到终点，不等于乔一定没走到对面。两种形式改变的是讲述的角度。",["I saw Jo cross the street.","I saw Jo *crossing* the street."],1.56);
  ask("check1","证据范围","part","录像只拍到中途几秒。哪句最贴合镜头里正在发生的事？",{
    "sentence":"I saw Ben ___ across the field.","pieces":["run","running","to run"],"answer":"running","hint":"只看到了途中的片段。哪个形式把焦点放在进行中？","gloss":"run across 跑过 · field 场地"
  });
  read("run","I saw Ben running across the field.",["I saw Ben running across the field."],0.85);
  say("runZh","我看见本正跑过场地。这里只呈现片段。跑这个词在变形时，最后的辅音字母要再写一次。",["I saw Ben *running* across the field."],1.52);

  part("从看见换到听见");
  say("music","换到排练室。耳朵也可以像眼睛一样，把一个动作当成整体，或者只抓住其中一段。",["排练室 · 门外传来的歌声"],1.14);
  read("whole","I heard Mia sing the song.",["I heard Mia sing the song."],0.85);
  say("wholeZh","我听到米娅唱了那首歌。这里把唱这首歌当作一个事件来讲。",["I heard Mia *sing* the song."],1.47);
  ask("check2","听到哪段","wholeZh","你经过排练室时，只听到了几句。要突出当时她正在唱，哪一句更贴切？",{
    "sentence":"A  I heard Mia singing the song.\nB  I heard Mia sing the song.","pieces":["A","B"],"answer":"A","hint":"把刚才车上看到的一小段换成经过门口时听到的一小段。","gloss":"hear 听见 · sing 唱"
  });
  read("heard","I heard Mia singing the song.",["I heard Mia singing the song."],0.85);
  say("heardZh","我听见米娅正在唱那首歌。强调听见时正在唱，至于她有没有唱完，这一句不作保证。",["I heard Mia *singing* the song."],1.58);
}
