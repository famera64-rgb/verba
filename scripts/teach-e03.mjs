export function teachE03({part,say,read,ask}){
  part("两个动作共用主语");
  say("door","值班员拿到一把钥匙。听听交接记录，看看开门和开灯是不是同一个人。",["早上七点 · 值班记录"],1.14);
  read("one","Leo unlocked the door and turned on the lights.",["Leo unlocked the door and turned on the lights."],0.85);
  say("translation","利奥开了门锁，又打开灯。先找第一个动作，谁开了锁？利奥。",["Leo *unlocked the door* and turned on the lights."],1.3);
  say("find","再到连词后面看，直接就是打开灯这个动作。没有另一个主语，顺着它往前找，还是利奥。",["Leo unlocked the door and *turned on the lights*."],1.5);
  say("share","这就叫共用主语的并列谓语。只出现一次的人名，管着两个动作。",["Leo unlocked the door and turned on the lights."],1.6);
  ask("check1","跟着人走","find","活动结束了。谁去整理桌子？",{
    "sentence":"Nina thanked Leo and cleared the tables.","pieces":["Nina","Leo","两个人一起"],"answer":"Nina","hint":"紧挨着连词的名字，是感谢别人的人，还是被感谢的人？","gloss":"thank 感谢 · clear 收拾 · table 桌子"
  });
  read("nina","Nina thanked Leo and cleared the tables.",["Nina thanked Leo and cleared the tables."],0.85);
  say("trick","妮娜谢过利奥，收拾了桌子。利奥是被感谢的人。两个动作都要连回句首的妮娜。",["*Nina* thanked ~Leo~ and cleared the tables."],1.54);

  part("第二个动作另有主语");
  say("swap","只改一小处，再看一次开门的记录。",["Leo unlocked the door and turned on the lights."],1.14);
  read("two","Leo unlocked the door, and Mia turned on the lights.",["Leo unlocked the door, and Mia turned on the lights."],0.85);
  say("different","这回利奥开门，米娅开灯。连词后面多了米娅这个主语，开灯的任务就交给了她。",["Leo unlocked the door, and *Mia* turned on the lights."],1.5);
  say("compare","这两个句子里都有两个动作。要判断是一个人还是两个人做，关键看第二个动作前有没有自己的主语。",["Leo unlocked the door and *turned on* the lights.","Leo unlocked the door, and *Mia turned on* the lights."],1.75);
  ask("check2","读行程记录","different","接机记录里，谁提了行李？点一下这个人的名字。",{
    "sentence":"Sam met Ella, and Ben carried the bags.","selection":{},"answer":"@4","hint":"见面涉及两个人，提行李却另有主语。","gloss":"meet 见面 · carry 提 · bags 行李"
  });
  read("bags","Sam met Ella, and Ben carried the bags.",["Sam met Ella, and Ben carried the bags."],0.85);
  say("names","萨姆去接了艾拉，本提着行李。前面有两个人名，后面有新的主语，不能把提行李也算到萨姆身上。",["Sam met Ella, and *Ben* carried the bags."],1.55);

  part("连词和动作之间的修饰语");
  say("between","有时候，连词后面会先插进来一个小词。它不一定是个新主语。",["夜班记录"],1.14);
  read("quiet","The guard checked the door and quietly left.",["The guard checked the door and quietly left."],0.85);
  say("word","保安检查了门，悄悄离开了。悄悄地，只说怎么走，没有换人。",["The guard checked the door and *quietly* left."],1.4);
  say("back","看第二个动作前面，有没有能做这件事的主语。只有修饰动作的词，就把两个动作都连回去。",["The guard checked the door and quietly left."],1.55);
}
