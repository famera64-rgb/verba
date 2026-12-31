export function teachV07({part,say,read,ask}){
  part("从过去出发看截止时间");
  say("start","早上九点，编辑还在赶一份报告。站在那一刻，听她估计中午能做到哪一步。",["上午九点 · 报告还没写完"],1.14);
  read("noon","I'll have finished the report by noon.",["I'll have finished the report by noon."],0.85);
  say("noonZh","到中午我就写完报告了。她从九点往后看，预计到中午，这件事已经完成。",["I'll have finished the report *by noon*."],1.48);
  say("later","下午，同事回忆她早上的判断。注意，时间的出发点还在早上。",["下午 · 回看上午的估计"],1.14);
  read("report","At nine, she thought she would have finished the report by noon.",["At nine, she thought she would have finished the report by noon."],0.85);
  say("reportZh","九点时，她认为自己到中午就写完报告了。从过去转述当时的预期，表示将来的助动词也跟着往回退了一步。",["At nine, she thought she *would have finished* the report by noon."],1.5);
  say("unknown","这份报告到底写完没有，这句话没有回答。想知道预测准不准，还得看后来。",["*At nine, she thought* she would have finished the report by noon."],1.56);

  part("没有实现的前提");
  say("new","现在换一段经过。早上停电，编辑直到下午还没写完。同事这样替她解释。",["停电 · 下午还没写完"],1.14);
  read("outage","Without the power cut, she would have finished the report by noon.",["Without the power cut, she would have finished the report by noon."],0.85);
  say("outageZh","要不是停电，她中午前就写完了。这回把停电拿掉，才有那个结果。",["*Without the power cut*, she would have finished the report by noon."],1.48);
  say("compare","两句后半段一模一样。从她当时的想法出发，是在往后看。换成要不是停电，就是另作假设。",["*At nine, she thought* she would have finished the report by noon.","*Without the power cut*, she would have finished the report by noon."],1.51);
  ask("check1","在前文找证据","compare","轮到你来读。哪一句在回顾当时的预测，实际结果还要往后找？",{
    "sentence":"A  With more time, we would have finished by Friday.\nB  We expected we would have finished by Friday.","pieces":["A","B"],"answer":"B","hint":"一条给出了不同的条件。另一条有个动词表示当时预计。","gloss":"finish 完成 · by Friday 到周五为止"
  });
  read("expect","We expected we would have finished by Friday.",["We expected we would have finished by Friday."],0.85);
  say("expectZh","我们本来预计，到周五就能做完。这是在回顾当时的判断。有没有按期完成，单看这一句还不知道。",["We *expected* we would have finished by Friday."],1.49);

  part("用后文核实实际结果");
  say("next","先收起停电的例子，回到最初的记录。编辑预计中午前能写完。我们刚找到记录的下半段。",["上午九点 · 预计中午前写完"],1.14);
  ask("check2","核对后续证据","next","哪一段证实她如期完成了？只圈动作和它的对象，不含主语。",{
    "sentence":"At eleven, she finished the report and went home.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@3-5","hint":"回家本身不能证明写完。找出直接说明完成了什么的几个词。","gloss":"at eleven 十一点 · report 报告 · go home 回家"
  });
  read("proof","At eleven, she finished the report and went home.",["At eleven, she finished the report and went home."],0.85);
  say("end","十一点，她写完报告就回家了。这才是完成的记录。先分清预计和假设，再找实际经过，就不会把三件事混在一起。",["At eleven, she *finished* the report and went home."],1.52);
}
