export function teachR05({part,say,read,ask}){

  const run="Mia helps Ben.",back="Ben helps Mia.";
  part("主格与宾格的分工");
  say("start","舞台上要搬两把椅子。第一把有点重，米娅过来搭了把手。",["谁在帮谁？"],.6);
  read("mia",run);
  say("name","米娅帮本。先看名字。谁在帮忙？谁得到了帮助？",[run],1.67);
  say("job","米娅在这里作主语，本作宾语。试着把两个名字换成代词，听听这句话。",[run],.65);
  read("she","She helps him.",[run,"She helps him."]);
  say("case","她帮他。作主语，用主格。作宾语，换成宾格。先认出是哪个人，再看他在句子里做什么。",["She helps him."],1.38);
  say("turn","现在换第二把椅子。这次，轮到本帮米娅了。注意，他们站的位置没变，帮忙的方向变了。",[back],.72);
  read("ben",back);
  ask("reverse","换人以后选代词","she","本帮米娅。用代词再说一遍，哪句对？",{
    sentence:back,pieces:["She helps him.","He helps she.","He helps her."],answer:"He helps her.",gloss:"help 帮助",
    hint:"先看现在谁帮忙，再看帮助落到了谁身上。",wordHints:{"She helps him.":"这句里帮忙的还是米娅。现在轮到本了。","He helps she.":"开头的人对了。米娅现在作宾语，还用主格吗？"}
  });
  read("he","He helps her.",[back,"He helps her."]);
  say("link","他帮她。刚刚米娅还是主语，现在成了宾语。指的是同一个人，代词的形式却变了。",["She helps him.","He helps her."],1.52);

  part("换说话人时的 I 和 me");
  say("keep","还是本帮米娅。我们先听本怎么跟朋友说。",["Ben helps Mia."],.6);
  read("first","I help her.");
  say("firstZh","我帮她。这句话是本说的。帮忙的人就是他自己，所以句首的我，要用主格。",["Ben helps Mia.","I help her."],1.18);
  say("flip","事情没变。这回，米娅把同一件事告诉朋友。哪个词才是她说的我？",["He helps ___."],.68);
  ask("me","从米娅的角度回答","keep","米娅说，他帮我。选出最后一个词。",{
    sentence:"He helps ___.",pieces:["I","me","him"],answer:"me",hint:"现在说话的是米娅。她自己在动词后面，作宾语。",wordHints:{I:"人找对了。这个形式适合放在主语的位置。",him:"米娅在说自己得到帮助。这里要表达的是我。"}
  });
  read("second","He helps me.");
  say("compare","他帮我。两个人都能说我。一个在说自己帮忙，另一个在说自己得到帮助。看，箭头一直朝着同一个人。",["I help her.","He helps me."],1.63);

  part("介词后的宾格");
  say("home","收工了，米娅问本，要不要一起走。听听她怎么说。",["一起回去"],.53);
  read("with","Come with me.");
  say("prep","跟我来。这里表示和谁一起的词，是介词。代词作介词的宾语，也用宾格。",["Come with me."],1.31);
  read("us","Come with us.",["Come with me.","Come with us."]);
  say("many","跟我们来。一个人邀请你，换成一群人邀请你，都是介词后面的宾格。",["Come with me.","Come with us."],1.2);
  say("map","把这几组放在一起看。先读左边的主格，再往右找宾格。表示你和它的这两组，写法没有变。",["主格与宾格"],3.3);
  say("friends","现在同学们先出发了。你想说，我可以跟他们一起去吗？把表示他们的词换个位置。",["they","Can I go with ___?"],.87);
  ask("them","自己写介词后的形式","map","试着写出他们的宾格。",{
    sentence:"Can I go with ___?",pieces:["them","they","their"],answer:"them",hint:"想想表里最后一组。这里要填的是介词的宾语。",
    wordHints:{they:"你写出了主格。跟他们一起，需要换成宾格。",their:"这个词表示他们的。这里直接说跟谁一起。"}
  });
  read("go","Can I go with them?");
  say("goZh","我能跟他们一起去吗？你看，换了介词后面的人，选词的办法没有变。",["Can I go with them?"],1.13);

  part("按句中位置选代词");
  say("prompt","换个小任务。第一句说我们帮本。第二句说本帮助我们。先在心里把两个空补上。",["___ help Ben.","Ben helps ___."],4.16);
  read("we","We help Ben.",["We help Ben.","Ben helps ___."]);
  read("end","Ben helps us.",["We help Ben.","Ben helps us."]);
  say("sum","两句说的都是我们。作主语，选主格。作动词或介词的宾语，选宾格。换了说话的人，还要重新认一认，这个代词指谁。",["We help Ben.","Ben helps us."],2.03);
}
