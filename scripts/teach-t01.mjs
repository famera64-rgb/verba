export function teachT01({part,say,read,ask}){
  const bus="The bus is coming.",ben="Ben is waiting.",mia="Mia is waiting.",both="Mia and Ben are waiting.",me="I am waiting.";
  const book="Ben is reading a novel.",pair="Two buses are coming.";
  part("正在发生的动作");
  say("call","你在站台等车。朋友打来电话，问你，车来了吗？",["车来了吗？"],.83);
  say("near","你往左一看，车正朝这边开呢。用英语可以这样说。",["车正朝这边开。"],.53);
  read("bus",bus);
  say("now","公交车正开过来。看看下面这条线，中间这一点，就是你接电话的这一刻。",[bus],.84);
  say("across","车刚才就在往这边开。接电话的时候，车还在路上。我们看到的，是这个动作进行中的一小段。",[bus],1.08);
  say("form","再听一遍，留意说到车以后，后面连着读了哪两个词。",[bus],.4);
  read("hear",bus);
  say("join","先看后面，表示来。再往前看，还有个帮忙的词。两部分合起来，表示车正开过来。这就是现在进行时。",[bus],1.54);
  say("listen","站台上还有个男孩。听听他在做什么。",["Ben"],.46);
  const outside="Ben is waiting outside.";
  read("ben",outside);
  ask("pick","圈出正在等的部分","hear","本正在外面等。请圈出表示正在等的部分。",{
    sentence:outside,kind:"span",selection:{},answer:"@1-2",rangeFeedback:"bounds",gloss:"outside 在外面",
    hint:"找出表示等待的动作，再想想，靠它自己能说出正在等吗？",
    wordHints:{"@2":"动作找对了。前面还有一个帮忙的词。","@0-2":"本是等车的人。把人名留在外面。","@1-3":"最后的词告诉我们在哪儿等。只要正在等的部分。"}
  });
  say("joined","对照着读。前面帮忙的词没变，后面的动作从开过来，换成了等待。最后这个词，只交代在哪儿等。",[bus,outside],1.4);

  part("主语与 am、is、are");
  say("person","换个说话的人试试。米娅也在等车，先说她一个人。",[mia],.45);
  read("mia",mia);
  say("one","米娅在等。一个人名后面，用的是中间这个词。现在，把本也算上。",[mia,both],.66);
  read("both",both);
  say("several","米娅和本都在等。说两个人，就跟说他们一样。看，变的是中间这个词，表示等的部分没动。",[mia,both],1.1);
  say("self","轮到你接电话了。说，我在等。",[mia,both,me],.44);
  read("me","I’m waiting.");
  say("expand","刚才听到的第一个词，其实是两个词缩在了一起。把它展开，就能看出，我，跟哪个词搭配。",["I’m waiting.",me],1.1);
  say("map","说我在等，单独记住最下面这一组。要是说她在等，就看第一行，和米娅一样。说我们、他们，和说两个人时一样。",[mia,both,me],1.64);
  ask("you","为 you 选词","map","原来朋友也在等车。你对她说，你也在等呀。空格里该填哪个词呢？",{
    sentence:"You ___ waiting too.",pieces:["am","are","is"],answer:"are",hint:"先把 waiting 遮住，想想熟悉的 You ___ ready. 里会用哪个词。",
    wordHints:{is:"这里虽然只对一个人说话，you 也要跟 we、they 用同一个形式。",am:"am 跟说话人自己搭配。现在主语是 you。"}
  });
  read("answer","You are waiting too.");
  say("youZh","你也在等。记住，就算只对一个人说话，这里的搭配也不变。",["You are waiting too."],1.24);

  part("动词的 -ing 拼写");
  say("stem","刚才一直在换前面的词。现在把目光移到后面，看看动作词怎么变。",[ben],.99);
  say("add","像等这个词，直接在后面加上这三个字母。变好以后，这个形式也叫现在分词。把它放回句子里。",["wait","waiting",ben],1.05);
  say("look","再看看开头那辆车。表示来的这个词，原来结尾还有一个字母。",["come",bus],.87);
  say("drop","最后这个字母不发音。像这样的词，通常先去掉它，再接上新的词尾。",["come","coming",bus],1.04);
  say("run","有人跑过来赶车了。听听这个表示跑的词。",["run"],.3);
  read("sound","Run.",["run"],.68);
  say("short","这个词只有一个音节。末尾是一个元音字母，读短音，后面只跟了一个辅音字母。",["run"],.92);
  say("twice","碰到这样的词，通常要把最后的辅音字母再写一次，然后才接词尾。放回句子里听听。",["run","running","Ben is running."],.59);
  read("running","Ben is running.");
  say("seat","本在跑。等他上车，找了个位子坐下。轮到你来拼了。",["sit","Ben is ___ by the window."],.7);
  ask("spell","自己拼写动词","run","用表示坐的这个词，补全他正坐在窗边这句话。只填空格里的单词。",{
    sentence:"Ben is ___ by the window.",pieces:["sitting","siting","sit"],answer:"sitting",hint:"sit 只读一拍，和 run 一样是短元音。先想最后一个字母要不要再写一次。",
    wordHints:{siting:"sit 里的 i 读短音，后面只有一个 t。先把 t 再写一次。",sit:"动作词还少了词尾。想想刚才的 running。"}
  });
  read("sitting","Ben is sitting by the window.");
  say("double","他正坐在窗边。跟刚才表示跑的词一样，先双写，再接词尾。",["sit","sitting","Ben is sitting by the window."],1.28);

  part("这段时间在做的事");
  say("novel","车上，本翻开一本小说。读到一半，他合上书，下了车。",["一本还没读完的小说"],.93);
  say("week","晚上聊起最近在读什么，哪怕书还放在书包里，你也能这样介绍他。",["最近在读什么？"],.4);
  read("book",book);
  say("window","本最近在读一本小说。把时间线拉远一点看看。昨天读了一段，今天又读了一段。",[book],.92);
  say("break","聊天的这一刻，他没在翻书。可读这本书这件事，这段时间还在进行。现在进行时，也能这样用。",[book],1.32);
  say("lesson","再听一句。",["Mia is learning French."],.34);
  read("french","Mia is learning French.");
  ask("moment","判断时间范围","book","米娅最近在学法语。只听这句话，能确定她此刻就在上课吗？",{
    sentence:"Mia is learning French.",pieces:["一定在上课","不能确定"],answer:"不能确定",hint:"一个人最近在学法语，吃饭、睡觉时，这件事还算在进行吗？"
  });
  say("range","我们知道她这段时间在学法语。至于她现在坐在教室里，还是在回家的路上，这句话没有告诉我们。",["Mia is learning French."],1.2);

  part("看情境说完整句");
  say("recall","回到站台，这次你看见两辆车正开过来。用下面的词，自己说一句。",["two buses","come"],4.2);
  read("pair",pair);
  say("why","两辆公交车正开过来。先看主语，选好前面的词。再把表示来的词，变成后面这个形式。",[pair],1.2);
  say("switch","上车以后，有人问你在做什么。说，我正在看书。",["I","read"],3.85);
  read("reading","I’m reading.");
  say("sum","我正在看书。说眼前，或者这段时间正在做的事，记得把两部分说全。前面跟着主语选，后面用刚才拼过的这种形式，也就是现在分词。",[pair,"I am reading."],2.1);
}
