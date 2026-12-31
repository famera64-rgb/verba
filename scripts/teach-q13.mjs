export function teachQ13({part,say,read,ask}){
  part("口语缩略和完整写法");
  say("start","集合时间快到了，群里有人发来语音。同一句话，先听说得完整的，再听短一点的。",["集合前　·　同一条消息"]);
  read("full","We are here.");
  read("short","We’re here.");
  say("here","我们到了。第二次把主语和后面的动词连在了一起。写下来，用撇号标出省掉的字母。",["We are here.","We’re here."],1.37);
  read("not","We aren’t late.");
  say("notZh","我们没迟到。否定的时候，也能把动词和后面的否定词缩在一起。",["We are not late.","We aren’t late."],1.3);
  read("both","We’re not late.");
  say("same","还是我们没迟到。这次是前面两个词缩在一起，否定词单独留下了。",["We aren’t late.","We’re not late."],1.22);
  ask("room","把缩略形式展开","notZh","同伴说他们还没准备好。把句子里的缩略形式展开。",{
    sentence:"They aren’t ready.",pieces:["are not","am not","is not"],
    answer:"are not",hint:"先确认说的是他们，再把表示否定的词补回去。",gloss:"ready 准备好的"
  });
  read("back","They are not ready.");
  say("readyZh","他们还没准备好。展开以后，动词还是跟他们搭配的复数形式。",["They *are not* ready."],1.12);

  part("相同缩写的不同来源");
  say("start","有时看见同一种缩写，也别急着认定它是哪一个词。往后听一点。",["两条关于米娅的消息"]);
  read("gate","She’s at the gate.");
  say("gateZh","她在大门口。后面说的是位置。把前面的两个词展开，就是她在。",["She’s at the gate.","She is at the gate."],1.25);
  read("bag","She’s left her bag here.");
  say("bagZh","她把包落在这里了。这里说的是已经发生的事，后面是留下这个动作的过去分词。",["She’s *left* her bag here.::过去分词"],1.22);
  say("expand","这里要补回和过去分词搭配的助动词。先认识这一种，完成时以后再细讲。",["She’s left her bag here.","She has left her bag here."],1.25);
  read("has","She has left her bag here.");
  say("compare","她把包落在这儿了。同样是撇号加一个字母，展开成哪个词，要看后面的内容。",["She *is* at the gate.","She *has* left her bag here."],1.42);
  ask("place","借后面的词判断","gateZh","同伴说他在车站。把开头的缩写展开。",{
    sentence:"He’s at the station.",pieces:["He has","He is","He will"],
    answer:"He is",hint:"后面只说明他在哪儿。",gloss:"at the station 在车站"
  });
  read("home","He is at the station.");
  say("homeZh","他在车站。这里后面直接跟地点，展开后跟刚才在大门口的说法一样。",["*He is* at the station."],1.25);

  part("简答里保留的动词");
  say("start","现在同伴直接问你。注意听回答里，哪些话没再重复。",["同伴问你　·　你来回答"]);
  read("ask","Are you at the gate?");
  read("long","Yes, I am at the gate.",["Are you at the gate?","Yes, I am at the gate."]);
  say("longZh","你在大门口吗？是的，我在大门口。问你，回答就要换成我。",["Are *you* at the gate?","Yes, *I* am at the gate."],1.25);
  say("omit","在哪儿，前面已经问过了。回答时，把彼此都知道的这一截省去。",["Are you at the gate?","Yes, I am at the gate."],1.18);
  read("reply","Yes, I am.");
  say("keep","是的，我在。肯定简答停在这个动词上，通常要把它说完整，不能再跟主语缩在一起。",["Yes, I *am*."],1.25);
  read("no","No, I’m not.");
  say("noZh","不，我不在。否定答话里，后面还留着否定词，前面就可以缩写。",["No, I’m *not*."],1.21);
  ask("able","换成自己来回答","longZh","朋友只问你一个人，你能看见那辆车吗？你能。怎么简短回答？",{
    sentence:"Can you see the bus?",pieces:["Yes, you can.","Yes, I do.","Yes, I can."],
    answer:"Yes, I can.",hint:"问的是你有没有这个能力。回答时用我，保留表示能的词。",gloss:"see 看见 · bus 公交车",wordHints:{"Yes, you can.":"保留能这个词是对的。对方问你，需要换成你的视角。","Yes, I do.":"回答用我没错。再听问题开头，问的是能不能。"}
  });
  read("can","Yes, I can.");
  say("canZh","是的，我看得见。保留表示能的词，就能从问题里找回后面的内容。",["Yes, I *can*."],1.26);

  part("顺着前文补回省略的内容");
  say("start","你还听见两位同伴讨论车票。试着从问题里找回答话省掉的内容。",["讨论车票"]);
  read("q","Did Mia get the tickets?");
  read("a","No, she didn’t.",["Did Mia get the tickets?","No, she didn’t."]);
  say("aZh","米娅拿到票了吗？没有。这里换成她，保留了过去的意思和否定。",["Did Mia get the tickets?","No, *she didn’t*."],1.22);
  say("restore","把前面拿到票这组词补回去，就能听出完整的意思。",["No, she didn’t get the tickets."],1.22);
  read("tickets","No, she didn’t get the tickets.");
  say("fullZh","没有，她没拿到票。否定的缩写在简答末尾也可以保留。",["No, she *didn’t* get the tickets."],1.23);
  ask("get","还原简答中的动作","q","看看这段新对话。要把第二句的意思说完整，主语后面接哪一组词？",{
    sentence:"Did Mia bring the map?\nYes, she did.",pieces:["brought the tickets","brought the map","didn’t bring the map"],
    answer:"brought the map",hint:"先看这次问的是哪样东西，再看答话人是在肯定还是否定。",
    gloss:"bring 带来 · 过去式 brought · map 地图 · tickets 票",
    wordHints:{"brought the tickets":"这是刚才讨论的东西。这次换了什么？","didn’t bring the map":"东西找对了。答话开头是 Yes，再想一想动作发生了没有。"}
  });
  say("recover","米娅带地图了吗？带了。把动作说完整，用带来这个词的过去式。",["Did Mia bring the map?","Yes, she did.","Yes, she brought the map."],.66);
  read("map","Yes, she brought the map.");
  say("mapZh","她带了地图。下次再听到简短的回答，先听是肯定还是否定，再回到问句里找动作。",["Yes, she *brought the map*."],1.28);

  part("一问一答里的两种省略");
  say("hold","现在你到了大门口。听到这句问话，自己先用肯定简答回应，再试着补上地点。",["你已到达大门口"]);
  read("listen","Are you at the gate?",undefined,2.46);
  read("answer","Yes, I am.");
  read("all","Yes, I’m at the gate.",["Yes, I am.","Yes, I’m at the gate."]);
  say("sum","是的，我到了。简答省去地点，句尾动词说完整。补回地点，前面两个词就可以缩写。",["Yes, I am.","Yes, I’m at the gate."],1.56);
}
