export function teachT05({part,say,read,ask}){
  const now="I’m reading.",then="I was reading.",two="We were reading.";
  const ring="The phone rang.",full="I was reading when the phone rang.";
  const both="I was cooking while Leo was washing the dishes.";
  const light="The lights went out.",at="We were waiting for the bus.";
  part("过去某一刻正在做的事");
  say("ring","昨晚八点，你接到一个电话。朋友后来问，电话响的时候，你在做什么？先别急着回答，看看手上这本书。",["昨晚八点"],1.08);
  say("present","假如你现在正在看书，可以这样说。",["现在"],.48);
  read("now",now);
  say("shift","我正在看书。把时间往回拨，停在昨晚八点。看的动作没变，还是进行到一半。",["I am reading.","昨晚八点"],.97);
  say("change","现在只把前面帮忙的词，换成它的过去式。",["I am reading.",then],.57);
  read("then",then);
  say("during","我当时正在看书。从过去的某一刻，往一个正在进行的动作里看，这就是过去进行时。",[then],1.19);
  ask("we","选择过去进行时的形式","shift","如果当时你们两个人都在看书，说我们正在看书，中间换成哪个词？",{
    sentence:"We ___ reading.",pieces:["are","were","was"],answer:"were",hint:"跟 we 搭配的词，还要把时间放回昨晚。",
    wordHints:{are:"说我们，搭配找对了。再把它换成过去式。",was:"你选的是过去。再想想，两个人一起呢？"}
  });
  read("together",two);
  say("match","我们那时正在看书。前面根据主语选过去式，后面仍然用现在分词。这个名称里虽然有现在，整句说的却是过去。",[then,two],1.43);

  part("背景动作与新发生的事");
  say("sound","再回到电话响的那一刻。",["昨晚"],.48);
  read("rang",ring);
  say("point","电话响了。把响起来这件事，标成一个点。再把看书的时间放回来。",[then,ring],.98);
  say("connect","把两件事接起来。中间这个词，告诉你是在什么事情发生的时候。",[full],.67);
  read("full",full);
  say("scene","电话响的时候，我正在看书。顺着这条线看，读书是当时的背景。中间这个点，是新发生的事，用一般过去时。",[full],1.22);
  ask("unknown","判断铃响以后的事","scene","你能从这句话里确定，铃响之后我就没再看书了吗？",{
    sentence:full,pieces:["能确定","不能确定"],answer:"不能确定",hint:"句子说了铃响时的画面。有交代接下来发生了什么吗？"
  });
  say("open","说不准。可能放下了书，也可能只看了一眼来电，接着读。这个点，只告诉我们从哪一刻看。",[full],1.24);

  part("两个同时进行的动作");
  say("kitchen","再往前一个小时，厨房里有两个人在忙。先听我在干什么。",["昨晚七点 · 厨房"],.48);
  read("cook","I was cooking.");
  say("other","我在做饭。这段时间里，利奥也在忙。",["I was cooking."],.46);
  read("wash","Leo was washing the dishes.",["I was cooking.","Leo was washing the dishes."]);
  say("two","利奥在洗碗。看，两条线有一段重合。要说这两件事同时进行，可以用中间这个词把它们连起来。",[both],1.14);
  read("both",both);
  say("overlap","我在做饭，利奥同时在洗碗。这里两边都在讲当时的过程。两条线有重合，不代表我们同时开始，或者同时结束。",[both],1.43);
  say("reverse","现在，把利奥那半句放到前面读。",["While Leo was washing the dishes, I was cooking."],.62);
  read("reversed","While Leo was washing the dishes, I was cooking.");
  ask("order","分清语序和时间顺序","reverse","利奥在洗碗的时候，我在做饭。只因为先说了利奥，能确定他先开始吗？",{
    sentence:"While Leo was washing the dishes, I was cooking.",pieces:["利奥先开始","两人一定同时开始","看不出谁先开始"],answer:"看不出谁先开始",hint:"把两句话上下换个位置，重合的那一段变了吗？"
  });
  say("why","看不出谁先开始。先说谁，就把注意力先放在谁身上。两件事的时间关系并没有变。",[both],1.24);

  part("还原停电时的画面");
  say("cut","后来，车站突然停电了。先听这一句。",["昨晚 · 车站"],.54);
  read("dark",light);
  say("ask","灯灭了。你和朋友那时正在等公交车。请用我们开头，说出当时正在做的事。",["we · wait for the bus"],5.04);
  read("at",at);
  say("together","我们当时正在等公交车。现在，听这两件事怎样放在一句话里。",[at,light],.53);
  read("message","When the lights went out, we were waiting for the bus.");
  say("sum","灯灭的时候，我们正在等公交车。先找到过去的那一刻，再看当时有什么正在进行。新发生的事可以用一般过去时。正在进行的背景，用过去进行时。要是两个过程同时展开，两边都能用进行时。",["When the lights went out,","we were waiting for the bus."],2.19);
}
