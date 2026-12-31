export function teachB08({part,say,read,ask}){
  const wait="Mia waits by the door.",put="Mia puts her bag by the door.",doors=[wait,put];
  const cup="In the kitchen, Mia puts a cup on the shelf.",card="Mia places a card on the table.";
  const box="In the classroom, Ben places a box by the window.";
  const gate="I'm waiting by the gate.",park="The children play in the park.";
  const roles=["补充玩的地点","交代动作本身要求的去处"];

  part("必需成分与附加语");
  say("start","米娅每天都在门边等校车。她的书包也在那儿。听听这两句里，门边这个地方，分别跟什么动作有关。",["同一扇门边"],.64);
  read("wait",wait);
  say("waitZh","米娅在门边等。先看这个动作，等。",[wait],.9);
  say("alone","只说米娅在等，我们就知道她在做什么了。",[wait],1.05);
  say("extra","加上门边，就知道她在哪儿等了。像这样补充说明地点的一组词，叫作附加语。",[wait],1.23);
  say("bag","再看看她的书包。",[wait],.61);
  read("put",put,doors);
  say("putZh","米娅把书包放在门边。",doors,.78);
  say("action","这次，动作换成了放。米娅放下的是什么呢？她的书包。",doors,.86);
  say("where","放到哪儿？门边。",doors,1.08);
  say("need","在这里，要把放这个动作说完整，通常得交代东西放到哪儿。表示去处的这组词，就是这个用法里的必需成分。",doors,1.25);
  say("two","地点一模一样。上面补充在哪儿等，下面交代书包放到了哪儿。",doors,1.56);

  part("放置动作的去处");
  say("kitchen","换个场景。这一次，句子里有两处地点。",["两处地点"],.64);
  read("cup",cup);
  say("cupZh","在厨房里，米娅把杯子放到架子上。",[cup],.88);
  say("scene","厨房告诉我们，这件事发生在哪儿。",[cup],.9);
  say("shelf","那杯子最后放到哪儿了？架子上。说清杯子的去处，这个动作才讲完整了。",[cup],1.4);
  say("another","英语里，还有一个动词也能表示放置。",["另一种说法"],.62);
  read("card",card);
  say("cardZh","米娅把一张卡片放在桌子上。这个动词在这里也表示放。",[card],1.05);
  say("follow","先找到被放的东西，卡片。再跟着它找去处，桌子上。",[card],1.3);
  say("turn","试试下面这句。",["换到教室里"],.56);
  read("box",box);
  ask("pick","圈出箱子的去处","follow","哪一部分交代了箱子的去处？请圈出完整的一组词。",{
    kind:"span",sentence:box,selection:{wrapBefore:3},answer:"@7-9",rangeFeedback:"bounds",
    gloss:"classroom 教室 · place 放置 · box 箱子 · window 窗户",hint:"跟着箱子找，它最后靠近什么？",
    wordHints:{"@0-2":"这是事情发生的房间。箱子最后放在房间的哪里？","@9":"窗户找到了。还有哪个词表示箱子和窗户的位置关系？","@8-9":"就在这扇窗的什么位置？把表示位置关系的词也带上。","@5-6":"这是被放的东西。顺着往下找，放到哪儿了？"}});
  say("boxZh","在教室里，本把一个箱子放在窗边。窗边交代了箱子的去处。",[box],1.03);
  say("outside","再回头看开头的教室，那是整个场景。",[box],1.46);

  part("句子完整与信息够用");
  say("meet","朋友来接你，问你在哪儿等。要是你只说，我在等，他能找到你吗？",["你在哪儿等？"],2.24);
  say("answer","听听你可以怎么回答。",["你在哪儿等？"],.57);
  read("gate",gate);
  say("gateZh","我在大门边等。",[gate],.78);
  say("alone","单说我在等，句子已经完整了。",[gate],1.06);
  say("detail","可朋友正想知道地点。你得告诉他，在大门边，他才知道去哪儿接你。",[gate],1.18);
  say("enough","所以，附加语在交流里，也可能是最重要的那条线索。",[gate],1.26);
  say("kids","现在，你想知道孩子们在哪儿玩。",["孩子们在哪儿玩？"],.64);
  read("park",park);
  ask("decide","判断地点的作用","alone","对玩耍这个动作来说，句子里的地点起什么作用？",{
    sentence:park,pieces:roles,answer:roles[0],gloss:"play 玩 · park 公园",hint:"想一想，玩这个动作需要把什么东西放到某处吗？",
    wordHints:{[roles[1]]:"你想知道地点，和「玩」这个动作本身需要地点，是两回事。只说孩子们在玩，动作说清了吗？"}});
  say("parkZh","孩子们在公园里玩。公园正是你想知道的地点。可玩这个动作，本身不要求交代去处。在公园里，还是附加语。",[park],1.62);

  part("从动词的用法判断");
  say("recall","回到门边。等和放，哪一个动作需要说清东西的去处？先在心里想一想。",doors,2.67);
  say("wait","米娅在等。等这个动作已经说清了，门边补充的是地点。",doors,1.05);
  say("put","米娅放书包。书包放到哪儿了？这回，门边就是我们要找的去处。",doors,1.18);
  say("rule","碰到新句，先看动词在这里是什么意思。把两个问题分开想，动作本身需要交代什么？这次说话，对方又想知道什么？",doors,1.95);

  return {
    [put]:{filter:"atempo=0.90"},
    [cup]:{spoken:"In the kitchen, Mia puts a cup on the shelf"},
    [card]:{filter:"atempo=0.86"},
    [park]:{filter:"atempo=0.87"},
    "Sam puts the keys in a bowl every evening.":{spoken:"Sam puts the keys in a bowl every evening"},
    "We wait outside the library.":{filter:"atempo=0.90"}
  };
}
