export function teachV02({part,say,read,ask}){
  part("把观察点放回当时");
  say("start","去年，米娅和我聊起她住的地方。当时她这样说。",["去年 · 米娅的原话"],1.14);
  read("home","I live near the station.",["“I live near the station.”::去年 · 米娅"],0.85);
  say("homeZh","我住在车站附近。去年说话的时候，住在车站附近是她当时的情况。",["“I live near the station.”"],1.47);
  read("said","Mia said she lived near the station.",["“I live near the station.”","Mia said she lived near the station.::今天 · 我转述"],0.85);
  say("saidZh","米娅说她住在车站附近。我用过去式来转述，后面的动词常常也跟着往过去挪一步。这叫时态回移。",["“I ~live~ near the station.”","Mia said she *lived* near the station."],1.57);
  say("meaning","这个过去式把观察点放在她说话的时候。她现在住哪儿呢？光听这一句，还不能下结论。",["Mia said she *lived* near the station."],1.58);
  ask("check1","核实近况","meaning","本上个月说他在银行工作。只看这条转述，今天的工作情况能确定到哪一步？",{
    "sentence":"Ben said he worked at a bank.","pieces":["肯定已经离职","肯定仍在银行","现在的情况还不确定"],"answer":"现在的情况还不确定","hint":"看看这句话报告的是哪个时点的信息，有没有补充今天的情况？","gloss":"work at 在…工作 · bank 银行"
  });
  read("job","Ben said he worked at a bank.",["Ben said he worked at a bank."],0.85);
  say("jobZh","本说他在银行工作。过去式可能只是配合前面过去时的转述动词，不能据此断定他已经离职。",["Ben said he *worked* at a bank."],1.54);

  part("仍然成立时可以怎样说");
  say("add","这次我再告诉你一条可靠的消息。米娅现在仍住在车站旁边。听听两种都自然的说法。",["去年说过 · 现在仍住在车站附近"],1.14);
  read("then","Mia said she lived near the station.",["Mia said she lived near the station."],0.85);
  read("now","Mia said she lives near the station.",["Mia said she lived near the station.","Mia said she lives near the station."],0.85);
  say("nowZh","两句都可以。第一句从过去的说话时间来看。第二句用现在时，突出我把这件事当作今天仍然成立的事实。",["Mia said she *lived* near the station.","Mia said she *lives* near the station."],1.64);
  ask("check2","按表达重心选择","nowZh","我刚核实这家店现在也九点开门。想突出今天仍然如此，哪个动词更直接？",{
    "sentence":"Jo said the shop ___ at nine.","pieces":["opens","opened"],"answer":"opens","hint":"两种转述都可能成立。哪一个明确把视角放在现在？","gloss":"shop 店铺 · at nine 在九点"
  });
  read("shop","Jo said the shop opens at nine.",["Jo said the shop opens at nine."],0.85);
  say("shopZh","乔说这家店九点开门。这里现在时突出了仍在执行的安排。按常规回移说成过去时，也不能推断营业时间变了。",["Jo said the shop *opens* at nine."],1.53);

  part("按原话的先后关系回移");
  say("next","再读两种常见变化。先听原话里还没发生的事。",["过去的承诺"],1.14);
  read("will","I'll call later.",["“I'll call later.”::本 · 当时"],0.85);
  read("would","Ben said he would call later.",["“I'll call later.”","Ben said he would call later."],0.85);
  say("wouldZh","本说他晚些时候会打电话。站回他说话的时点，电话在那之后。所以这里用过去将来时。后来打没打，还是没有交代。",["Ben said he *would call* later."],1.57);
  say("before","再来看，说话前就做完的事。",["稍早的行动"],1.14);
  read("sent","I sent the email.",["“I sent the email.”::乔 · 原话"],0.85);
  read("had","Jo said she had sent the email.",["“I sent the email.”","Jo said she had sent the email."],0.85);
  say("hadZh","乔说她发过邮件了。原话的一般过去时可以回移到过去完成时，让发邮件在说话之前这层关系更清楚。时间已经清楚时，也常保留一般过去时。",["Jo said she *had sent* the email."],1.63);
  ask("check3","比较两个时间","hadZh","晚会上，米娅说自己已经吃过饭了。要突出吃饭在开口前已经完成，选哪组？",{
    "sentence":"Mia said she ___ dinner.","pieces":["would have","had already eaten","will eat"],"answer":"had already eaten","hint":"先吃完，再说起这件事。找能表达过去之前已完成的形式。","gloss":"already 已经 · dinner 晚餐"
  });
  read("eat","Mia said she had already eaten dinner.",["Mia said she had already eaten dinner."],0.85);
  say("eatZh","米娅说她已经吃过晚饭了。先把两件事的先后弄明白，比机械地把每个动词都改一次更可靠。",["Mia said she *had already eaten* dinner."],1.57);
}
