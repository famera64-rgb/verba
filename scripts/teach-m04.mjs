export function teachM04({part,say,read,ask}){
  part("时间限制与部分倒装");
  say("lead","午饭前，有人问过米娅，账单有没有问题。她当时没看出来。听听后来发生了什么。",["一张账单 · 两次检查"],1.14);
  read("plain","Mia noticed the error only after lunch.",["Mia noticed the error only after lunch."],0.97);
  say("plainZh","米娅午饭后才发现错误。如果想让人一听就留意到，原来这么晚才发现，可以怎么说呢？",["Mia noticed the error *only after lunch*."],1.32);
  say("shift","我们把表示时间限制的这一整组词，移到句首。",["*Only after lunch* did Mia notice the error."],1.46);
  say("subject","发现错误的，还是米娅。现在要把助动词放到她前面。原句没有单独的助动词，怎么办？",["Only after lunch did *Mia* notice the error."],1.3);
  say("carry","原来的动词，靠结尾表示过去。现在，请这个助动词来表示过去。",["Only after lunch *did* Mia notice the error."],1.37);
  say("base","它落到米娅前面。后面表示发现的动词，就用原形。",["Only after lunch did Mia *notice* the error."],1.56);
  read("full","Only after lunch did Mia notice the error.",["Only after lunch did Mia notice the error."],1.01);
  say("fullZh","直到午饭后，米娅才发现错误。这里把助动词提到主语前面，叫部分倒装。整句仍然在陈述一件事。",["Only after lunch *did Mia* notice the error."],1.6);

  part("只限定主语的情况");
  say("contrast","换一条采访记录。请留意，这次记者要说的是谁。",["同一张账单 · 另一条记录"],1.14);
  read("person","Only Mia noticed the error.",["Only Mia noticed the error."],0.85);
  ask("check1","辨认强调的对象","contrast","这句话适合纠正哪种误会？",{
    "sentence":"Only Mia noticed the error.","pieces":["有人以为好几个人都发现了","有人以为她吃饭前就发现了"],"answer":"有人以为好几个人都发现了","hint":"看看表示「只有」的词紧挨着谁。","gloss":"notice 发现 · error 错误"
  });
  say("personZh","只有米娅发现了错误。这里限制的是人。整组词就是主语，按平常的顺序，后面直接接动词。",["*Only Mia* noticed the error."],1.56);
  say("compare","读到句首的「只」，先等一下。它管的是谁，还是到什么时候才发生？这一步决定语序。",["*Only Mia* noticed the error.","*Only after lunch* did Mia notice the error."],1.5);

  part("条件前置时的主句语序");
  say("limit","有时，放在开头的限制条件本身就是个小句。",["符合什么条件 · 才能进门"],1.14);
  read("door","Only if you have a pass can you enter.",["Only if you have a pass can you enter."],0.85);
  say("doorZh","只有持证才能进入。先把整个条件读完。条件里面，主语和动词的顺序保持不变。",["*Only if you have a pass* can you enter."],1.48);
  say("modal","真正调整的是后面的主句。原来就有表示许可的情态动词，把它放到主语前面就够了。",["Only if you have a pass *can you* enter."],1.53);
  ask("check2","选择报道中的语序","modal","把「她到了以后，我们才开始」写进报道。开头已经给你了，后面怎么接？",{
    "sentence":"Only when she arrived ___ the meeting.","pieces":["we started","did we started","did we start"],"answer":"did we start","hint":"先读完表示时间的那一段。主句的过去由谁来表示？","gloss":"arrive 到达 · start the meeting 开始开会"
  });
  read("meeting","Only when she arrived did we start the meeting.",["Only when she arrived did we start the meeting."],0.85);
  say("finish","她到了以后，我们才开始开会。她到达这一段照常说，开会这一段才需要倒装。",["Only when she arrived *did we start* the meeting."],1.58);
}
