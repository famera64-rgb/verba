export function teachT04({part,say,read,ask}){
  const late="She was late.",was="Was she late?",no="No, she wasn’t.";
  const ride="She took the bus.",did="Did she take the bus?",yes="Yes, she did.";
  const missed="She missed the train.",correct="She didn’t miss the train.";
  part("be 动词的过去时提问");
  say("rumour","昨天，米娅也坐了公交车。有人说，她迟到了，没赶上火车。可这真是她坐公交车的原因吗？",["她迟到了？","她没赶上火车？"],.98);
  say("start","先核实第一件事。听听这句陈述。",[late],.51);
  read("late",late);
  say("front","她迟到了。想问，她迟到了吗？中间这个词自己就能提问。把它移到最前面。",[late,was],.75);
  read("was",was,[late,was]);
  say("short","她迟到了吗？她的朋友说，没有。回答时，沿用开头的词，加上否定，把两个词缩在一起。",[was,no],.5);
  read("no",no,[was,no]);
  say("plural","她没迟到。那她的朋友们呢？把她换成他们，记得先把搭配换好。",["They were late."],1.06);
  ask("they","换主语再提问","front","你来问，他们迟到了吗？问句开头应该放什么？",{
    sentence:"___ they late?",pieces:["Did","Was","Were"],answer:"Were",hint:"先想他们迟到了怎么说。主语是 they，应该把哪个词移到最前面？",
    wordHints:{Did:"late 说明当时的状态。原句里已经有一个词能自己提问。",Was:"提问方法对了。再看看这次是说一个人还是他们。"}
  });
  read("theyLine","Were they late?");
  say("theyZh","他们迟到了吗？开头的词虽然换了位置，还是要跟主语搭配。",["Were they late?"],1.05);

  part("实义动词的过去时提问");
  say("fact","现在，换个问题。想核实她到底有没有坐公交车。先听陈述。",[ride],.54);
  read("ride",ride);
  say("check","她坐了公交车。这里的动词自己表示乘车，是个普通动词。它不能像刚才那样直接跑到句首提问。",[ride],1.02);
  say("help","请一个助动词，放在句首。看，它已经把过去的时间带走了。后面表示乘车的词，就回到原形。",[ride,did],.93);
  read("did",did,[ride,did]);
  say("listen","她坐公交车了吗？过去只交代一次。开头有了这个帮手，后面就别再用过去式。",[ride,did],1.1);
  say("affirm","朋友说，坐了。简短回答的时候，留下刚才那个帮手就够了。",[did],.49);
  read("yes",yes,[did,yes]);
  const park="She went to the park.";
  say("another","是的，她坐了。再换一件事。要问她昨天去公园了吗，试着自己补出问句。",[park],.85);
  ask("first","选出问句开头","help","先选放在句首的帮手。",{
    sentence:park+"\n___ she ___ to the park?",keepLines:true,pieces:["Was","Did","Does"],answer:"Did",hint:"去是普通动词，时间在昨天。先确定要借哪个过去的帮手。",
    wordHints:{Was:"原句用的是 went。回想一下，问她有没有坐公交车时，请了谁来帮忙？",Does:"找对了帮手的种类。再看 went，说的是现在还是过去？"}
  },true);
  ask("second","补上表示去的动词","did","开头已经说清了时间。表示去的动词，选哪个形式？",{
    sentence:park+"\nDid she ___ to the park?",keepLines:true,pieces:["went","gone","go"],answer:"go",hint:"跟在 Did 后面，找 go 这一行的原形。",
    wordHints:{went:"过去说了两次。前面留着，后面还原。",gone:"这是过去分词。这里需要原形。"}
  });
  const question="Did she go to the park?";
  read("park",question,[park,question]);
  say("parkZh","她去公园了吗？把这两个地方一起看，开头表示过去，后面用原形。",[park,question],1.17);

  part("过去时的两种否定");
  say("truth","现在来核实第二条消息。先问她有没有错过火车。听朋友怎么答。",["她没赶上火车？"],.6);
  read("miss","Did she miss the train?");
  read("reply","No, she didn’t.",["Did she miss the train?","No, she didn’t."]);
  say("noMiss","她错过火车了吗？没有。原来她一开始就打算坐公交车。那两条消息，都得改一改。",[late,missed],1.22);
  say("wasNot","第一句，她没迟到。在原来的词后面加上否定，再缩起来。",[late,"She wasn’t late."],.49);
  read("onTime","She wasn’t late.");
  say("didNot","第二句，她没有错过火车。普通动词前面，放进刚才简答里那一组。后面的动作，还是回到原形。",[missed,correct],.68);
  read("correct",correct);
  say("compare","她没错过火车。上下对照一下。上面原来的词能直接加否定，下面要借助动词。",["She wasn’t late.",correct],1.33);
  ask("leave","改正否定句","didNot","再改一条消息。他们没提前走。想清楚哪一部分已经表示过去，再选。",{
    sentence:"They ___ early.",pieces:["didn’t left","weren’t leave","didn’t leave"],answer:"didn’t leave",
    hint:"leave 是普通动词。否定要借助动词，后面还原。",wordHints:{"didn’t left":"第一步对了。left 已经是过去式，后面还要还原。"}
  });
  read("early","They didn’t leave early.");
  say("earlyZh","他们没有提前走。过去的时间，放在前面就够了。",["They didn’t leave early."],1.11);

  part("问一句，答一句");
  say("visit","朋友昨天去了市中心。你想问他去博物馆了吗？先自己问一句。",["you · go to the museum · yesterday"],5.25);
  read("museum","Did you go to the museum yesterday?");
  say("turn","你昨天去博物馆了吗？换你回答。如果你去了，怎么简短地说？",["Did you go to the museum yesterday?"],3.7);
  read("answer","Yes, I did.",["Did you go to the museum yesterday?","Yes, I did."]);
  say("sum","是的，我去了。提问或者否定，先找原句里负责说过去的词。上面这个可以自己提问。下面是普通动词，借来帮手后，记得还原。简短回答，跟着问句开头走。",[was,no,did,yes],2.12);
}
