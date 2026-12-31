export function teachR09({part,say,read,ask}){

  part("each 和 every 后的名词形式");
  say("desk","工作坊要开始了。三位同学来签到。你负责发入场卡，先听老师怎么交代。",["谁领到了卡？"],.7);
  read("each","Each student gets a card.");
  say("one","每位同学领一张卡。先给米娅，再给本，还有里奥。一个一个看，每个人手里都有一张。",["Each student gets a card."],1.3);
  read("every","Every student gets a card.");
  say("cover","每位同学都有一张卡。换了开头的词，拿到卡的人没变。前一句把目光放到每个人身上，后一句更关心有没有漏掉谁。",["Each student gets a card.","Every student gets a card."],1.28);
  say("single","这里两种说法都可以。虽然三个人都领到了卡，说每一位时，后面的名词用单数，动词也跟着用单数。",["Each student gets a card.","Every student gets a card."],1.22);
  ask("noun","选择名词形式","single","换成每个孩子领一张票。选出合适的名词。",{
    sentence:"Every ___ gets a ticket.",pieces:["children","child"],answer:"child",gloss:"child 孩子 · children 孩子们 · ticket 票",hint:"想想按一位一位说的时候，后面的名词用什么形式。"
  });
  read("ticket","Every child gets a ticket.");
  say("ticketZh","每个孩子领一张票。孩子有好几个，紧跟在这个词后面的名词却是单数。",["Every child gets a ticket."],1.19);

  part("指定一群人中的每一位");
  say("group","再看领到卡的三位同学。我们可以把他们当成一组，来说这组里的每一位。",["the students","them"],.72);
  read("of","Each of them gets a card.");
  say("inside","他们每人领一张卡。后面说的是他们，指出是哪一组人。前面这个词，再从这组里一个一个看。",["Each of them gets a card."],1.31);
  read("everyOne","Every one of them gets a card.");
  say("oneWord","他们每个人都领一张卡。用第二种说法时，中间要加上表示一个的词。不能直接接上后面这一段。",["Each of them","Every one of them"],1.43);
  ask("ofThem","接上指定的一组","everyOne","说我们当中的每一个人。空格只能放一个词。",{
    sentence:"___ of us has a ticket.",pieces:["Every","Each"],answer:"Each",gloss:"us 我们 · ticket 票",hint:"如果选另一种说法，还得多补一个词才能接上后半段。"
  });
  read("us","Each of us has a ticket.");
  say("usZh","我们每人都有一张票。开头用这个词，可以直接接上表示我们当中的这一段。",["Each of us has a ticket."],1.13);

  part("all 和 both 的范围");
  say("look","现在老师只想确认一件事。大家的卡都发齐了吗？这回把三个人放在一起看。",["三个人一起看"],.7);
  read("all","All three students have a card.");
  say("allZh","三位同学都有卡。开头这个词把三个人全部包括进来。说到三位同学，名词用复数，动词也跟着变。",["All three students have a card."],1.36);
  ask("send","照通知找领取人","all","轮到你发地图了。按通知点选领取人，再确认。",{
    sentence:"All three students need a map.",pieces:["选了一位","选了两位","三位都选"],answer:"三位都选",gloss:"need 需要 · map 地图",hint:"看看通知开头说的是这组里的几个人。",wordHints:{"选了一位":"先保留这一位。还有人也包括在内吗？","选了两位":"你留下了一位。通知里把谁排除在外了吗？"}
  });
  read("map","All three students need a map.");
  say("mapZh","三位同学都需要地图。一个也不能漏。现在里奥先走了，桌边只剩两个人。",["All three students need a map."],1.06);
  read("both","Both students have a map.");
  say("bothZh","两位同学都有地图。说两个人都，用这个词，就把范围限定在这两位身上了。",["Both students have a map."],1.32);

  part("按个体或整体选形式");
  say("sum","说每一位，常用上面两个词，直接跟单数可数名词。指定一组人，留意中间要不要多加一个词。合起来说多人都怎样，下面接复数名词。说两个人都怎样，还有专门的说法。",["each · every","all · both"],2.2);
}
