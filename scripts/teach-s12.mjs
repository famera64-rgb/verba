export function teachS12({part,say,read,ask}){
  part("感官系动词和表语");
  say("start","离上台还有一分钟。朋友只听见米娅的声音。她能从声音里听出什么呢？",["舞台侧面　·　候场"]);
  read("voice","Mia sounds nervous.");
  say("voiceZh","米娅听起来很紧张。紧张说的是米娅的状态。我们是从声音里判断的。",["Mia sounds *nervous*.::紧张的"]);
  say("link","中间的系动词，把米娅和她的状态连起来。表示状态的形容词，在这里作表语。",["Mia *sounds* nervous.::听起来"],1.21);
  read("look","Mia looks nervous.",["Mia sounds nervous.","Mia looks nervous."]);
  say("lookZh","米娅看起来很紧张。这次是从神态看出来的。判断的依据变了，描述的还是米娅。",["Mia sounds nervous.","Mia *looks* nervous."]);
  read("feel","Mia feels nervous.");
  say("feelZh","米娅自己感到紧张。三个系动词，后面都可以接同一个形容词。",["Mia feels *nervous*."],1.23);
  ask("guitar","从声音判断特点","voice","闭上眼，听吉他的声音，觉得它很柔和。哪个词能说清判断的依据？",{
    sentence:"The guitar ___ soft.",pieces:["feels","sounds","looks"],
    answer:"sounds",hint:"是看见了、摸到了，还是听到了？",gloss:"guitar 吉他 · soft 柔和的"
  });
  read("soft","The guitar sounds soft.");
  say("softZh","吉他听起来很柔和。柔和说的是吉他的音色。",["The guitar sounds *soft*."]);

  part("描述人和描述动作");
  say("start","再看米娅。她现在做了一个动作。",["Mia looks nervous."]);
  read("audience","Mia looks at the audience.");
  say("atZh","米娅看向观众。这儿真有一个看的动作，观众是她看的对象。",["Mia *looks at* the audience."]);
  say("how","如果想说她怎么看向观众，就给动作补上方式。把形容词变成副词。",["nervous　→　nervously"]);
  read("manner","Mia looks nervously at the audience.");
  say("mannerZh","米娅紧张地看向观众。这个副词说明她怎么看。",["Mia looks *nervously* at the audience.::动作的方式"]);
  say("two","两句都有同一个动词。第一句说人怎么样。第二句说她做这个动作时是什么样子。",["Mia looks nervous.","Mia looks nervously at the audience."],1.2);
  ask("smile","按意思选词","atZh","灯亮了，米娅朝我们笑了笑。要说她紧张地笑，怎么补？",{
    sentence:"Mia smiled ___ at us.",pieces:["nervous","nervously"],
    answer:"nervously",hint:"这里的笑是动作。你要说明的是笑的方式。",gloss:"smile 微笑 · at us 朝我们"
  });
  read("smiled","Mia smiled nervously at us.");
  say("smiledZh","米娅紧张地朝我们笑了笑。这里的副词跟着动作走。",["Mia smiled *nervously* at us."]);

  part("状态和进入新状态");
  say("start","再听听观众席。看这两句里的安静，是在说当时的状态，还是在说变化？",["舞台灯亮起"]);
  read("was","The room was quiet.");
  say("wasZh","房间里很安静。我们只知道当时的状态，之前吵不吵，这句话没说。",["The room *was* quiet."]);
  read("got","The room got quiet.");
  say("gotZh","房间里安静了下来。这里的系动词，让你听出了前后的变化。",["The room *got* quiet.::变得"]);
  read("became","The room became quiet.");
  say("becameZh","也可以这样说，房间里安静了下来。说变化，后面仍然可以用形容词表示新的状态。",["The room *became* quiet."]);
  ask("cold","把变化说出来","was","灯坏了，大厅暗了下来。哪个词能把变化本身说出来？",{
    sentence:"The hall ___ dark.",pieces:["was","looked","got"],
    answer:"got",hint:"要说从亮到暗。只说当时的样子还不够。",gloss:"hall 大厅 · dark 暗的",wordHints:{"was":"这句能说明当时很暗。还需要说明从亮变暗。","looked":"看起来暗，未必真的发生了变化。"}
  });
  read("dark","The hall got dark.");
  say("darkZh","大厅暗了下来。原来的状态到新的状态，中间发生了变化。",["The hall *got* dark."]);

  part("从状态回到动作");
  say("hold","演出结束了。你想说她看起来自信，还是想说她唱得自信？先在心里补好这两句。",["Mia looked ___.","Mia sang ___.","confident　·　confidently"],2.3);
  read("sure","Mia looked confident.",["Mia looked confident.","Mia sang ___."]);
  read("sing","Mia sang confidently.",["Mia looked confident.","Mia sang confidently."]);
  say("sum","她看起来很自信。她唱得很自信。讲人的状态，用形容词。讲唱歌的方式，这里用副词。",["Mia looked confident.","Mia sang confidently."],1.43);
}
