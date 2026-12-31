export function teachJ05({part,say,read,ask}){
  part("说出做事的目的");
  say("mic","礼堂后排听不太清。主持人拿起了话筒。先听他为什么这么做。",["礼堂 · 后排听不清"],1.14);
  read("use","I used a microphone so that everyone could hear me.",["I used a microphone so that everyone could hear me."],0.85);
  say("useZh","我用了话筒，为了让大家都能听清我说话。先有这个目标，我才选择用话筒。",["I used a microphone *so that everyone could hear me*."],1.55);
  say("goal","这里两个词挨在一起，引出目的。主持人希望大家能听清。最后一排到底听清了没有？还得往下听。",["I used a microphone *so that* everyone could hear me."],1.5);
  read("more","But two people at the back still couldn't hear me.",["But two people at the back still couldn't hear me."],0.85);
  say("moreZh","可是后排仍有两个人没听见。这句话可以接在刚才的目的后面，打算和实际结果可以不一样。",["But two people at the back *still couldn't hear me*."],1.5);
  ask("check1","核实进度","goal","你收到一封邮件。哪一件事已经可以打勾？",{
    "sentence":"I sent Jo a copy so that she could check the dates.","pieces":["乔已确认日期","副本已发给乔","日期已经改好"],"answer":"副本已发给乔","hint":"谁采取了行动？检查日期是发副本的目的，还是已经收到的检查结果？","gloss":"send 发送 · copy 副本 · check 核对"
  });
  read("date","I sent Jo a copy so that she could check the dates.",["I sent Jo a copy so that she could check the dates."],0.85);
  say("dateZh","我把副本发给乔，好让她核对日期。发送这一步做完了，日期有没有核对，还要等她回复。",["I *sent Jo a copy* so that she could check the dates."],1.52);

  part("程度带来的结果");
  say("new","回到礼堂，这次主持人把音量调高了。留心刚才挨在一起的两个词中间多了什么。",["礼堂 · 音量调高"],1.14);
  read("loud","I spoke so loudly that everyone heard me.",["I spoke so loudly that everyone heard me."],0.85);
  say("loudZh","我说得那么响，结果大家都听见了。前面说声音响到什么程度，后面接实际产生的结果。",["I spoke *so loudly that* everyone heard me."],1.48);
  say("fact","中间放的是说话的音量。再看后面的动作，主持人明确说大家听见了。",["I spoke so loudly that *everyone heard me*."],1.56);
  ask("check2","改写结果","fact","哪封回复明确说乔发现了错误，能写进完成记录？",{
    "sentence":"A  Jo checked it slowly so that she could spot mistakes.\nB  Jo checked it so carefully that she found a mistake.","pieces":["A","B"],"answer":"B","hint":"一条讲想找到什么，一条说已经找到了什么。注意后面动作的区别。","gloss":"carefully 仔细地 · spot 发现 · mistake 错误"
  });
  read("find","Jo checked it so carefully that she found a mistake.",["Jo checked it so carefully that she found a mistake."],0.85);
  say("findZh","乔检查得很仔细，结果发现了一处错误。现在有了核实结果，能写进记录了。",["Jo checked it so carefully that *she found a mistake*."],1.57);

  part("用后文确认关系");
  say("short","还有一种情况，两词挨着也可能在说结果。看这段回忆。",["礼堂 · 停电"],1.14);
  read("cut","The power went out, so that we had to stop.",["The power went out, so that we had to stop."],0.85);
  say("cutZh","停电了，结果我们只好停下来。停电不是谁为了停下而故意安排的。结合场景和后面说的实际结果，才读得准。",["The power went out, *so that we had to stop*."],1.6);
}
