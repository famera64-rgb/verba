export function teachL06({part,say,read,ask}){
  part("过去的事实与另一种可能");
  say("lead","昨晚我们去赶火车。这是日记里写下的经过。",["昨晚 · 去车站"],1.14);
  read("diary","We left at nine. We missed the train.",["We left at nine. We missed the train."],0.93);
  say("diaryZh","我们九点出门，没赶上火车。先留着这条记录。再听听朋友是怎么说的。",["We left at nine. We missed the train."],1.25);
  read("train","If we had left earlier, we would have caught the train.",["We left at nine. We missed the train.","If we had left earlier, we would have caught the train."],1.14);
  say("trainZh","要是当时早点出门，我们就赶上那趟火车了。",["We left at nine. We missed the train.","If we had left earlier, we would have caught the train."],1.34);
  say("distinguish","怎么又赶上了？朋友是在脑子里重来一次。日记里的经过没变。",["We left at nine. We missed the train.","If we had left earlier, we would have caught the train."],1.56);

  part("条件与结果的动词形式");
  say("return","我们把刚才那句话拆开读。朋友想改掉过去的哪一步？",["If we had left earlier, we would have caught the train."],1.16);
  say("condition","他把九点出门，换成了早点出门。说这个没实现的条件，用过去完成时。",["If we *had left* earlier, we would have caught the train."],1.42);
  say("how","也就是在过去分词前，加上这个表示过去完成的助动词。",["If we *had* left earlier, we would have caught the train."],1.45);
  say("result","那样会怎样呢？朋友认为，我们当时就赶上车了。",["If we had left earlier, we *would have caught* the train."],1.16);
  say("perfect","这里用两个助动词，再接过去分词。这样说，就把设想中的结果也放回了过去。",["we *would have caught* the train::would + have + 过去分词"],1.65);
  ask("check1","读出另一种结果","result","换一条没接到电话的留言。圈出完整的假想结果，连主语一起圈。",{
    "sentence":"I would have answered if I had heard the phone.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-3","hint":"先找「要是当时听见了」。另一部分才是那样会怎样。","gloss":"answer 接电话 · hear 听见"
  });
  read("phone","I would have answered if I had heard the phone.",["I would have answered if I had heard the phone."],0.85);
  say("phoneZh","要是我当时听见电话响，我就接了。这里先说结果，后补条件。判断时，别只看前后顺序。",["*I would have answered* if I had heard the phone."],1.62);

  part("结果的把握程度");
  say("bridge","朋友又想了一下。就算早走，路上也可能堵车。这次听他怎么改。",["如果早走 · 路况仍不确定"],1.14);
  read("maybe","If we had left earlier, we might have caught the train.",["If we had left earlier, we might have caught the train."],0.85);
  say("maybeZh","要是早点出门，我们也许赶得上。只换一个词，他就把原先的把握，改成了一种可能。",["If we had left earlier, we *might* have caught the train."],1.6);
  ask("check2","校对转述","maybeZh","同事在复盘丢失的文件。哪一句保留了他说话时的把握程度？",{
    "sentence":"If we had made a copy, we might have saved the file.","pieces":["有备份就一定保得住","有备份也许能保住","已经靠备份保住了"],"answer":"有备份也许能保住","hint":"先分清这是不是实际经过，再读结果前的语气。","gloss":"make a copy 备份 · save the file 保住文件"
  });
  read("file","If we had made a copy, we might have saved the file.",["If we had made a copy, we might have saved the file."],0.85);
  say("fileZh","要是当时做了备份，文件也许就保住了。复盘可以帮我们想办法，但不能把想象写进记录。",["we *might have saved* the file"],1.54);
}
