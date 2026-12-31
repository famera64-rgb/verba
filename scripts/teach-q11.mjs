export function teachQ11({part,say,read,ask}){
  part("听话人和动词原形");
  say("start","你带着票走到入口。工作人员看着你，指了指旁边的一条线。",["入口　·　工作人员对你说"],1.18);
  read("wait","Wait here.");
  say("listener","在这儿等。整句话没说你，可要等的人就是听话的人。",["Wait here."]);
  say("define","这种用来请人做事、提醒或发出指令的句子，叫祈使句。主语通常不说出来。",["Wait here.::祈使句"],1.2);
  say("form","看句首的等。用动词原形。对一个人说，或对一群人说，这个形式都不变。",["*Wait* here.::原形"],1.23);
  say("enter","轮到你进场了。门口没人在说话，只有一块指示牌。",["入口"],.72);
  read("sign","Enter here.");
  say("signZh","从这里进。看到牌子的你，就是听指令的人。开头这个动词告诉你，要做的动作是进入。",["*Enter* here."],1.15);

  part("提醒和请求的语气");
  say("start","走上台阶，同伴没注意脚下。要他小心一点，听听句首的动词。",["台阶　·　提醒同伴"]);
  read("care","Be careful!");
  say("careZh","小心！这里说的是要保持怎样的状态。用表示状态的动词原形，后面接形容词。",["*Be* careful!::原形"],1.3);
  read("quiet","Be quiet.");
  say("quietZh","安静。这样说很直接。要请大家安静一点，可以在开头加上请。",["Be quiet."]);
  read("please","Please be quiet.");
  say("polite","请安静。请也能放在句末。用不用这种直接的说法，还要看场合和语气。",["Please be quiet.","Be quiet, please."],1.27);
  ask("help","给同伴一个请求","polite","你手里拿着东西。请同伴帮你开门，用祈使句，选动词的合适形式。",{
    sentence:"Please ___ the door.",pieces:["opening","open","opens"],
    answer:"open",hint:"开头的请让口气缓和了，动词仍然要用原形。",gloss:"door 门 · open 打开"
  });
  read("door","Please open the door.");
  say("doorZh","请帮我开一下门。哪怕加上了请，后面的动作还是原形。",["Please *open* the door."]);

  part("否定祈使句");
  say("start","走廊里铺了新地板。工作人员想提醒大家别跑。",["走廊　·　提醒大家"]);
  read("run","Don’t run.");
  say("runZh","别跑。把表示不要的这两个词放在原形前面。说话时，常把它们缩成一个词。",["Do not run.","Don’t run."],1.28);
  read("late","Don’t be late.");
  say("lateZh","别迟到。这次说的是状态，表示不要的词后面，也要保留动词原形。",["Don’t *be* late."],1.29);
  ask("wet","把提醒变成禁止","runZh","旁边的墙刚刷好漆。请提醒同伴别碰墙，把表示不要的词放在合适的位置。",{
    sentence:"Touch the wall.",pieces:["开头","动词后"],
    answer:"开头",hint:"听见不要做什么，先说不要，再说动作。",gloss:"touch 触碰 · wall 墙"
  });
  read("paint","Don’t touch the wall.");
  say("paintZh","别碰墙。把动作原形留在后面，提醒的意思就很清楚了。",["*Don’t* touch the wall."],1.25);

  part("用同一个动作改变提醒");
  say("hold","同伴问你能不能在入口等。试着给两种不同的答复。先请他在这儿等，再说别在这儿等。",["在这里等　·　别在这里等"],2.36);
  read("yes","Please wait here.");
  read("no","Don’t wait here.",["Please wait here.","Don’t wait here."]);
  say("sum","请在这儿等。别在这儿等。一个是请求，一个是否定提醒，动作都用原形。",["Please wait here.","Don’t wait here."],1.52);
}
