export function teachV04({part,say,read,ask}){
  part("问句也可能是在请人做事");
  say("start","上次我们把问题转给同事。今天，乔抱着一叠书站在门口，朝我说了这样一句话。",["乔抱着书 · 我就在门边"],1.14);
  read("door","Could you open the door, please?",["“Could you open the door, please?”::乔对我说"],0.85);
  say("doorZh","能帮我开一下门吗？乔想请我替她开门。把她的用意转给别人听，可以这样说。",["“Could you open the door, please?”::乔对我说"],1.14);
  read("ask","Jo asked me to open the door.",["“Could you open the door, please?”","Jo asked me to open the door."],0.85);
  say("askZh","乔请我开门。表示请求的动词后面，先放接到请求的人，再接不定式交代要他做的事。",["Jo asked *me to open the door*."],1.62);
  say("contrast","如果是在评估身体恢复得怎么样，医生问能不能自己开门，重点可能就是能力。这时才适合这样转述。",["换个场景 · 询问能力"],1.14);
  read("able","The doctor asked if I could open the door by myself.",["The doctor asked if I could open the door by myself."],0.85);
  say("ableZh","医生问我能不能自己开门。一个是请我去做，一个是问我做不做得到。要结合现场来选。",["The doctor asked *if I could open the door by myself*."],1.56);
  ask("check1","先辨来意","askZh","本手里拿满了箱子，指着空椅子请我挪开。哪句保留了这个请求？",{
    "sentence":"“Could you move that chair, please?”","pieces":["Ben said I had moved the chair.","Ben asked me to move the chair.","Ben asked if I was able to lift heavy chairs."],"answer":"Ben asked me to move the chair.","hint":"他说话的目的是让我采取行动。也别把这件事写成我已经做完了。","gloss":"move 挪动 · chair 椅子"
  });
  read("chair","Ben asked me to move the chair.",["Ben asked me to move the chair."],0.85);
  say("chairZh","本请我挪椅子。请求已经提出，椅子有没有挪动，还要看后面的行动。",["Ben asked *me to move the chair*."],1.58);

  part("指令、提醒与动作的执行人");
  say("direct","再看场馆的工作安排。负责人在给工作人员下指令，听听谁需要行动。",["场馆负责人 → 工作人员"],1.14);
  read("close","Close the side door.",["“Close the side door.”::负责人给工作人员的指令"],0.85);
  read("told","The manager told us to close the side door.",["The manager told us to close the side door."],0.85);
  say("toldZh","负责人叫我们关上侧门。转达指令，常用这个动词。我们接到指令，也由我们去关门。",["The manager *told us to close* the side door."],1.56);
  read("remind","Remember to take your passes.",["“Remember to take your passes.”::出发前又叮嘱了一句"],0.85);
  read("notice","She reminded us to take our passes.",["She reminded us to take our passes."],0.85);
  say("noticeZh","她提醒我们带上通行证。转述叮嘱，记得用提醒这个动词。原话中的通行证是我们要带的，所以说我们的通行证。",["She *reminded* us to take our passes."],1.53);
  ask("check2","核对分工","toldZh","前台要记下谁去联系司机。点出负责联系的人。",{
    "sentence":"The manager told Mia to call the driver.","selection":{},"answer":"@3","hint":"一位下指令，一位执行，还有一位接电话。动词和不定式中间是哪一位？","gloss":"manager 负责人 · driver 司机 · call 打电话"
  });
  read("driver","The manager told Mia to call the driver.",["The manager told Mia to call the driver."],0.85);
  say("driverZh","负责人让米娅给司机打电话。我们要把这件事记在米娅名下。",["The manager told *Mia* to call the driver."],1.54);

  part("禁止做和没有提出要求");
  say("stop","最后，负责人拦住我们，指了指通道。",["通道 · 安全指示"],1.14);
  read("no","Don't block the exit.",["“Don't block the exit.”::负责人对我们说"],0.85);
  read("negative","She told us not to block the exit.",["“Don't block the exit.”","She told us not to block the exit."],0.85);
  say("negativeZh","她叫我们不要堵住出口。她确实下了指令。禁止的是堵住出口这件事，否定词跟着后面的动作走。",["She told us *not to block* the exit."],1.58);
  read("diff","She didn't tell us to block the exit.",["She didn't tell us to block the exit."],0.85);
  say("diffZh","她没叫我们堵住出口。这次否定的是她有没有这样要求。没叫我们去做，和明确叫我们不要做，意思不同。",["She *didn't tell* us to block the exit."],1.61);
  ask("check3","保留禁令","negativeZh","标牌写着不要开闪光灯。向导也明确禁止了。哪条记录能把禁令传给同伴？",{
    "sentence":"“Don't use flash.”","pieces":["The guide didn't tell us to use flash.","The guide told us to use flash.","The guide told us not to use flash."],"answer":"The guide told us not to use flash.","hint":"指令已经给出。应该否定的是使用闪光灯这个动作。","gloss":"flash 闪光灯 · guide 向导"
  });
  read("flash","The guide told us not to use flash.",["The guide told us not to use flash."],0.85);
  say("flashZh","向导叫我们不要用闪光灯。这条指令已经传达，大家是否照做，还要另外确认。转达时，记得把没办完的事留在待办里。",["The guide told us *not to use flash*."],1.62);
}
