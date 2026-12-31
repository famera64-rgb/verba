export function teachI10({part,say,read,ask}){
  part("是否和如果");
  say("start","我在车站等了好一会儿，给同事发了两条消息。听听看，哪一条是在问情况？哪一条说的是我接下来的打算？",["站台 · 等班车"],1.14);
  read("wonder","I wonder if the bus is late.",["I wonder if the bus is late."],0.85);
  say("wonderZh","我想知道车是不是晚点了。想知道的，是一个能用是或不是来回答的问题。这里读成是否。",["I wonder *if the bus is late*.::是否晚点"],1.53);
  read("call","I'll call you if the bus is late.",["I'll call you if the bus is late."],0.85);
  say("callZh","如果车晚点，我就打电话给你。打电话的打算已经有了，后面说在什么条件下会做。",["I'll call you *if the bus is late*.::如果晚点"],1.53);
  say("test","把后面盖住试试。想知道，等着填一个问题。会给你打电话，后面加的是条件。",["I wonder …","I'll call you …"],1.6);
  ask("check1","决定怎么做","test","朋友发来这句话。她是请你查询情况，还是约定在某种情况下见面？",{
    "sentence":"I'll meet you outside if the gate is locked.","pieces":["约定见面的条件","询问门锁没锁","确认门已经锁了"],"answer":"约定见面的条件","hint":"先看前面有没有说好一个行动。后面是这个行动发生的前提吗？","gloss":"gate 大门 · locked 锁着的"
  });
  read("meet","I'll meet you outside if the gate is locked.",["I'll meet you outside if the gate is locked."],0.85);
  say("meetZh","如果门锁了，我就在外面跟你碰头。她给出见面的条件，并没有说门已经锁了。",["I'll meet you outside *if the gate is locked*."],1.42);

  part("两种问法都能表示是否");
  say("come","现在换成确认同事来不来。跟在想知道后面，表示是否，有两种常见说法。",["车站 · 确认同行的人"],1.14);
  read("ifLine","I wonder if Ben is coming.",["I wonder if Ben is coming."],0.85);
  read("whether","I wonder whether Ben is coming.",["I wonder if Ben is coming.","I wonder *whether* Ben is coming."],0.85);
  say("both","两句都在问，本会不会来。里面都按本在前，动词在后的顺序读。",["I wonder if Ben is coming.","I wonder whether Ben is coming."],1.6);
  read("not","I wonder whether or not Ben is coming.",["I wonder whether or not Ben is coming."],0.85);
  say("notZh","我想知道本到底来不来。要把或不紧贴在连接词后面，用下面这一组。",["I wonder *whether or not* Ben is coming."],1.5);
  say("tail","也可以把或不放到小句末尾。这时，前面两种选法又都可以了。",["I wonder if Ben is coming *or not*.","I wonder whether Ben is coming *or not*."],1.55);

  part("是否做某事和介词后的选择");
  say("go","已经等了半小时。我要做的决定是，现在走，还是再等一等。看下面这组词。",["to leave::离开、出发"],1.14);
  read("inf","We haven't decided whether to leave.",["We haven't decided whether to leave."],0.85);
  say("infZh","我们还没决定要不要走。表示是否去做某事，直接接这种带有不定式标记的动词短语时，用这一组。",["We haven't decided *whether to leave*.::是否离开"],1.58);
  ask("check2","决定去留","infZh","把这句话里的后半段展开。哪一句说的还是同一个意思？",{
    "sentence":"She hasn't decided whether to stay.","pieces":["She has decided to stay.","She hasn't decided if she will stay.","She will stay if we do."],"answer":"She hasn't decided if she will stay.","hint":"保留还没决定的意思，再把是否留下写成有主语的小句。","gloss":"stay 留下 · decide 决定"
  });
  read("stay","She hasn't decided if she will stay.",["She hasn't decided if she will stay."],0.85);
  say("stayZh","她还没决定是否留下。把她和将来的打算说全，就可以换用前面学过的另一种问法了。",["She hasn't decided *whether to stay*.","She hasn't decided *if she will stay*."],1.32);
  read("prep","It depends on whether the bus is late.",["It depends on whether the bus is late."],0.85);
  say("prepZh","这要看车是不是晚点。这个表示取决于的短语，最后是个介词。在介词后引出是否，也选这种说法。",["It depends on *whether* the bus is late.::on 是介词"],1.58);
}
