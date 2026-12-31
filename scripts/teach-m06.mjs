export function teachM06({part,say,read,ask}){
  part("过去的条件与真正的提问");
  say("start","回到一次没接上的电话。你在访谈里听到下面这句。先听完，别抢着回答。",["未接来电 · 一段访谈"],1.14);
  read("past","Had I known you were waiting, I would have called.",["Had I known you were waiting, I would have called."],0.85);
  say("pastZh","我要是早知道你在等，我就打电话了。后面说的是过去没发生的结果，开头这一段就在给它设条件。",["*Had I known you were waiting*, I would have called."],1.48);
  say("restore","把开头的助动词放回我后面，再补上如果。熟悉的过去假设就回来了。",["Had I known you were waiting, …"],1.53);
  read("ifPast","If I had known you were waiting, I would have called.",["If I had known you were waiting, I would have called."],0.85);
  say("ifZh","意思没变。省去表示如果的词，把助动词提前，是一种比较正式的写法。",["*If I had* known you were waiting, I would have called."],1.43);
  read("question","Had you called before I left?",["Had you called before I left?"],0.85);
  say("questionZh","我离开前，你打过电话吗？这句才在等回答。开头相似，要看整句话能不能读成一个条件和一个结果。",["Had you called before I left*?*"],1.58);
  ask("check1","找出条件边界","ifZh","下面这一句，圈出表示「要是他们早点出发」的整个条件。",{
    "sentence":"Had they left sooner, they would have caught the ferry.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-3","hint":"留意谁早些出发。把后面赶船的结果留在圈外。","gloss":"sooner 早点 · ferry 渡船"
  });
  read("ship","Had they left sooner, they would have caught the ferry.",["Had they left sooner, they would have caught the ferry."],0.85);
  say("shipZh","他们要是早点出发，就赶上渡船了。把助动词放回他们后面，就能用熟悉的方式再说一遍。",["*Had they left sooner*, they would have caught the ferry."],1.51);

  part("现在或将来的假设");
  say("place","再看编辑给朋友的一句建议。这次没有回到过去。",["替朋友设想 · 此刻"],1.14);
  read("were","Were I in your place, I would wait.",["Were I in your place, I would wait."],0.85);
  say("wereZh","换作是我，我会等一等。把系动词放回主语后面，就能认出这个设想。",["Were I in your place, I would wait."],1.47);
  read("later","Were the date to change, we would let you know.",["Were the date to change, we would let you know."],0.85);
  say("laterZh","如果日期有变，我们会通知你。假设将来发生变化，还能用这个系动词配不定式。还原时，后面的不定式要留着。",["*Were the date to change*, we would let you know."],1.66);

  part("正式通知中的万一");
  say("mail","最后看邮件里常见的一种开头。",["邮件末尾 · 联系方式"],1.14);
  read("should","Should you need help, please call us.",["Should you need help, please call us."],0.85);
  say("shouldZh","如果需要帮助，请给我们打电话。这里的开头让语气更客气，可以理解成万一有需要。它给出条件，并没有催你现在就打。",["*Should you need help*, please call us."],1.51);
  say("keep","把表示如果的词补回来，原来的助动词放回主语后，后面还是动词原形。",["Should you need help, …"],1.45);
  ask("check2","还原通知","keep","换一封邮件。要保留原来的助动词和语气，怎样补回条件？",{
    "sentence":"Should a seat become available, we'll contact you.\nIf a seat ___ available, we'll contact you.","pieces":["had become","should become","would become"],"answer":"should become","hint":"座位还没空出来，原句里的助动词跟着主语走就好。","gloss":"seat 座位 · available 空出的 · contact 联系"
  });
  read("seat","If a seat should become available, we'll contact you.",["If a seat should become available, we'll contact you."],0.85);
  say("seatZh","要是有空位，我们会联系你。收到这封邮件，不等于已经订到了座位。",["If a seat *should become* available, we'll contact you."],1.52);
}
