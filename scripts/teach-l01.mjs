export function teachL01({part,say,read,ask}){
  part("情态动词和主要动作");
  say("scene","展览马上开始，投影仪却坏了。看见本发来的消息，你会把维修任务标成已完成吗？",["开场前 · 投影仪坏了"],1.1);
  read("first","Ben can fix the projector.",["Ben can fix the projector."],0.85);
  say("meaning","本会修投影仪。这里真正的动作是修，前面那个小词说他有这个能力。修没修好，还不知道。",["Ben can *fix* the projector."],1.4);
  say("modal","这些表示能力、可能、要求的小词，叫情态动词。读句子时，要把它和它带的动作放在一起。",["Ben *can fix* the projector.::情态动词组"],1.5);
  read("more","Ben might fix the projector.",["Ben might fix the projector."],0.85);
  say("might","本也许会修投影仪。动作没换，前面的小词一换，原来的能力变成了可能性。",["Ben ~can~ fix the projector.","Ben *might* fix the projector."],1.44);
  ask("check1","取出动词组","modal","展厅经理发来新通知。圈出把要求和动作连在一起的完整动词组。",{
    "sentence":"Visitors must show a ticket.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@1-2","hint":"只选出示就少了要求。选到票，又把出示的东西也带进来了。","gloss":"visitor 参观者 · must 必须 · show 出示"
  });
  read("show","Visitors must show a ticket.",["Visitors must show a ticket."],0.85);
  say("joined","参观者必须出示票。要求从必须开始，到出示这个动作就结束了。票是出示的东西，放在外面。",["Visitors *must show* a ticket."],1.5);

  part("情态动词后面用原形");
  say("singular","平时说本修相机，只有他一个人，动词结尾通常要变。听听这两种介绍。",["维修台的工作"],0.95);
  read("fixes","Ben fixes cameras.",["Ben fixes cameras."],0.85);
  say("every","本的工作是修相机。一般现在时，第三人称单数，修这个词要加上两个字母。",["Ben fix*es* cameras."],1.33);
  read("can","Ben can fix cameras.",["Ben can fix cameras."],0.85);
  say("plain","本会修相机。加上表示能力的词之后，后面直接用原形。这里的情态动词本身，也不用跟着主语变。",["Ben ~fixes~ cameras.","Ben can *fix* cameras."],1.48);
  ask("check2","给一个人分工","can","现在安排米娅帮忙。要说她会检查门票，空里用哪一组？",{
    "sentence":"Mia ___ tickets.","pieces":["can checks","cans check","can check"],"answer":"can check","hint":"检查这个动作前面已经有情态动词了。两个词中哪一个需要另加词尾？","gloss":"check 检查 · ticket 票"
  });
  read("checking","Mia can check tickets.",["Mia can check tickets."],0.85);
  say("checkZh","米娅会检查门票。前面不跟着她变，后面的检查也保留原形。",["Mia *can check* tickets."],1.46);

  part("带上正在发生的动作");
  say("later","后台传来了说话声。你猜本在做什么？这时后面的动作还可以再长一点。",["后台 · 听见说话声"],1.0);
  read("talk","He may be talking to a visitor.",["He may be talking to a visitor."],0.85);
  say("three","他可能正在和一位参观者说话。情态动词后面紧接的是原形，后面再把正在交谈的动作补齐。",["He may *be* talking to a visitor."],1.38);
  say("whole","所以，圈完整的动词组，不用死记圈几个词。一直读到这次的主要动作。",["He *may be talking* to a visitor."],1.38);
  ask("check3","更长的动作","talk","同事还没回消息。圈出表示「可能正在忙什么」的完整动词组。",{
    "sentence":"They might be moving the chairs.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@1-3","hint":"从推测开始，读到搬动这个动作。椅子是被搬的东西。","gloss":"move 搬动 · chair 椅子"
  });
  read("moving","They might be moving the chairs.",["They might be moving the chairs."],0.85);
  say("done","他们也许正在搬椅子。从可能，到正在搬，三个词共同交代了这件事。",["They *might be moving* the chairs."],1.53);
}
