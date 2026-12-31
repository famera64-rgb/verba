// Keep the words plain so the same sentences can be heard, compared and selected.
export function teachQ08({part,say,read,ask}){
  const room="The room is quiet.",keep="Please keep the room quiet.",rooms=[room,keep];
  part("表语与主语的状态");
  say("start","想象一下，你走进一间自习室。先听听朋友对这里的印象。",["走进自习室"],.65);
  read("room",room);
  say("roomZh","房间里很安静。门口还有一句提醒。");
  read("keep",keep,rooms);
  say("keepZh","请保持室内安静。两句话都说到了安静。咱们先看第一句。",rooms,1);
  say("subject","这句话在说什么？说的是这间屋子。开头这两个词放在一起，就是主语。",rooms,1);
  say("link","屋子怎么样呢？很安静。中间的系动词，把主语和它的状态连了起来。",rooms,1.1);
  say("predicative","像这样，跟在系动词后面，说明主语是什么状态的词，在句子里作表语。",rooms,1.45);
  const door="The blue door is open.";
  say("doorIntro","再看看自习室的门。这次有两个形容词，留意它们各自在说什么。",["自习室的门"],.55);
  read("door",door);
  ask("doorPick","判断门的状态","doorIntro","这句话说门现在怎么样？点出说明它状态的词。",{
    sentence:door,gloss:"blue 蓝色的 · open 开着的",selection:{},answer:"@4",hint:"先找到说的是哪扇门。读完这一整组，再看门怎么样。",
    wordHints:{"@1":"blue 告诉我们是哪扇门。说完这扇门，又说它怎么样？","@2":"door 是被描述的门。找一找说明它状态的词。","@3":"is 起连接作用。它把门和什么状态连起来了？"}});
  say("blue","那扇蓝色的门开着。前面这一组是主语，蓝色帮我们认出是哪扇门。",[door],.95);
  say("open","门开着。最后这个词，才是这句话的表语。",[door],1.3);

  part("宾语补足语与宾语的状态");
  say("notice","回到门口那句提醒。听听看，它请我们让什么保持安静。",["门口的提醒"],.55);
  read("noticeRead",keep);
  say("request","请保持室内安静。这是在请你做一件事。你就是这句话里省略的主语。",[keep],1);
  say("object","要让什么保持安静呢？这间屋子。这里，表示房间的这两个词，是动词的宾语。",[keep],1.05);
  say("extra","再往后读。要让房间保持什么状态？安静。这个形容词补充说明的是宾语。",[keep],1);
  say("name","在这样的句子里，补充说明宾语状态的词，叫宾语补足语。也可以简称宾补。",[keep],1.35);
  say("compare","两句放在一起看。安静，说的都是房间。上面，房间是主语。下面，房间成了宾语。",rooms,1.15);
  say("difference","所以，同一个形容词，在第一句里作表语，在第二句里作宾语补足语。",rooms,1.35);
  const desk="I keep my desk tidy.";
  say("deskIntro","换到自己的书桌前。听听米娅怎么说。",["米娅的书桌"],.55);
  read("desk",desk);
  say("deskZh","我让自己的书桌保持整洁。",[desk],.85);
  ask("deskPick","判断整洁说的是谁","noticeRead","整洁说的是我，还是我的书桌？请选择。",{
    sentence:desk,pieces:["I","my desk"],answer:"my desk",hint:"把这句话换成「什么东西很整洁」来想。",
    wordHints:{I:"我负责整理。整理好以后，什么东西变整洁了？"}});
  say("deskCheck","是书桌很整洁。我的书桌在这里作宾语，所以整洁这个词作宾补。",[desk],1.25);

  part("从描述对象判断成分");
  const first="Mia makes Ben happy.",second="Ben makes Mia happy.";
  say("friends","要是句子里有两个人呢？接下来这个动词，可以表示让某个人变得怎么样。",["让谁开心？"],.75);
  read("first",first);
  say("firstZh","米娅让本很开心。咱们试着分两步来判断。",[first],.8);
  say("who","先问，开心的是谁？是本。我们可以单独说一句。",[first],.55);
  read("test","Ben is happy.",[first,"Ben is happy."]);
  say("testZh","本很开心。下面这句，是帮我们核对意思的。");
  say("back","再回到原句。米娅让谁开心？本。本是宾语，说明他心情的这个词，就作宾语补足语。",[first,"Ben is happy."],1.5);
  say("swap","现在，两个人换个位置。听听意思有什么变化。",[first],.6);
  read("second",second);
  ask("personPick","换人再判断","first","这一次，开心的是谁？请点一下名字。",{
    sentence:second,selection:{},answer:"@2",hint:"这里是本让谁开心？试着把那个人单独放进「很开心」这句话里。",
    wordHints:{"@0":"本让另一个人开心。再读一遍，谁感到开心？","@1":"这个词表示「让」。找出被它影响的人。","@3":"你找到了心情。再找找是谁的心情。"}});
  say("secondZh","本让米娅很开心。这回，米娅是宾语。人换了，开心这个词还是在说明宾语。",[second],1.25);

  part("表语和宾补的判断方法");
  const soup="The soup is warm.",pan="This pot keeps the soup warm.",pair=[soup,pan];
  say("food","午饭时间到了。听两句和汤有关的话。先想想，温热说的是什么。",["午饭时间"],.65);
  read("soup",soup);
  say("soupZh","汤是温的。",[soup],.7);
  read("pan",pan,pair);
  say("panZh","这口锅能让汤保持温热。",pair,.95);
  ask("rolePick","比较两句的作用","soup","两句说的都是汤的温度。哪一句里的温热作宾语补足语？请选一选。",{
    sentence:pair.join("\n"),pieces:["第一句","第二句"],answer:"第二句",hint:"在哪一句里，汤是被保温的对象，句子的主语另有其物？",
    wordHints:{"第一句":"第一句一开始就在说汤。再看看，哪句话在说锅能让汤怎么样？"}});
  say("warmObject","第二句。锅让汤保持温热。汤是宾语，温热补充说明汤的状态，作宾补。",pair,1.05);
  say("warmSubject","再看第一句。汤是主语，温热跟在系动词后面，作表语。",pair,1.1);
  say("recall","下次遇到这样的形容词，先想一想，它说的是谁，或者什么东西。",pair,.9);
  say("finish","再看这个人或东西在原句里的作用。通过系动词说明主语的状态，是表语。补充说明宾语的状态，是宾补。",pair,1.65);
}
