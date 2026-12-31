export function teachQ10({part,say,read,ask}){
  part("附加问句里的肯定和否定");
  say("start","你觉得快到车站了，想跟同伴确认一下。听听一句话后面怎么接。",["路上　·　确认位置"],1.14);
  read("near","The station is close, isn’t it?");
  say("nearZh","车站很近了，对吧？前面已经说了一个判断，后面又加了一个短问题。",["The station is close, *isn’t it*?::附加问句"]);
  say("polarity","先学最常见的一种。前面是肯定，后面常换成否定。把这里的动词和否定词缩在一起。",["The station *is* close, isn’t it?"],1.18);
  say("pronoun","再看主语。前面提过车站，短问句就用这个代词指回它。",["The station is close, isn’t *it*?"],1.25);
  read("far","The station isn’t far, is it?");
  say("farZh","车站不远，对吧？这次前面已经是否定，后面就用肯定。",["The station *isn’t* far, *is* it?"],1.33);
  ask("people","替乘客确认","farZh","乘客们还没有准备好，对吧？补上常见的反意问法。",{
    sentence:"The passengers aren’t ready, ___?",pieces:["aren’t they","is it","are they"],
    answer:"are they",hint:"前面是否定，后面改用肯定。乘客不止一个。",gloss:"passengers 乘客们 · ready 准备好的",wordHints:{"aren’t they":"乘客的代词对了。前面已有否定，检查后面的肯否。","is it":"注意是很多乘客。先换成表示他们的代词。"}
  });
  read("answer","The passengers aren’t ready, are they?");
  say("match","乘客们还没准备好，对吧？动词和后面的代词都跟复数的乘客搭配。",["The passengers aren’t ready, *are they*?"],1.16);

  part("找回助动词和代词");
  say("start","坐上车后，大家在确认谁会看地图，谁认识路。",["车上　·　确认分工"]);
  read("map","Mia can read a map, can’t she?");
  say("mapZh","米娅会看地图，对吧？前面有表示能力的词，后面就用它的否定缩略形式，再接她。",["Mia *can* read a map, *can’t* she?"],1.27);
  read("road","Ben knows the way, doesn’t he?");
  say("roadZh","本认识路，对吧？前面只有普通动词，想想把它变成一般疑问句时，要借哪个词。",["Ben *knows* the way, …?"],1.4);
  say("rebuild","主语是第三人称单数。用这个助动词的否定缩略形式，再接表示他的代词。",["Does Ben know the way?","Ben knows the way, *doesn’t he*?"],1.33);
  read("all","They know the way, don’t they?");
  say("allZh","他们认识路，对吧？主语换成他们，后面的助动词和代词一起换。",["They know the way, *don’t they*?"],1.19);
  ask("capable","确认一位同事的能力","mapZh","安会开车。用常见的反意问法，请朋友确认。",{
    sentence:"Ann can drive, ___?",pieces:["can’t she","doesn’t she","can’t he"],
    answer:"can’t she",hint:"先从前面找表示能力的词，再看安的代词。",gloss:"Ann 安（女）· drive 开车",wordHints:{"doesn’t she":"代词选对了。前面已经有表示能力的词，不必另外借助动词。","can’t he":"助动词已经选对了。再确认一下安的代词。"}
  });
  read("ann","Ann can drive, can’t she?");
  say("annZh","安会开车，对吧？表示会的词，就能帮我们接上这个小问题。",["Ann can drive, *can’t she*?"],1.12);

  part("过去的事和否定线索");
  say("start","再确认一件昨天的事。时间变了，短问句也得跟着变。",["昨天　·　车票"]);
  read("book","You booked the tickets, didn’t you?");
  say("past","你订了票，对吧？订票发生在过去。普通动词要借过去式的助动词，再变成否定。",["You *booked* the tickets, *didn’t* you?"],1.3);
  read("miss","You didn’t cancel them, did you?");
  say("missZh","你没取消吧？前面已经有了否定的过去式，后面用肯定的过去式。",["You *didn’t* cancel them, *did* you?"],1.17);
  read("never","You never drive, do you?");
  say("neverZh","你从不开车，对吧？从不这个词，本身就有否定意思。所以短问句用肯定。",["You *never* drive, do you?::从不"],1.34);
  ask("leave","还原过去的事","past","两位朋友昨天离开了。用常见的反意问法，确认这个消息。",{
    sentence:"They left yesterday, ___?",pieces:["don’t they","didn’t they","did they"],
    answer:"didn’t they",hint:"离开已经用了过去式，前面是肯定的陈述。",gloss:"left 离开了 · yesterday 昨天",wordHints:{"don’t they":"留意昨天。短问句也需要过去式。","did they":"过去式对了。这次前面说他们已经走了，是肯定的。"}
  });
  read("left","They left yesterday, didn’t they?");
  say("leftZh","他们昨天离开的，对吧？前后时间要一致，肯否是相反的。",["They left yesterday, *didn’t they*?"],1.23);

  part("从判断接出一句确认");
  say("start","回到车站。先说车站不远，再接一句小问题，请同伴确认。",["The station isn’t far, ___?"],2.28);
  read("back","The station isn’t far, is it?");
  say("sum","车站不远，对吧？听到前面是否定，后面换肯定。沿用前面的动词，再用代词指回车站。",["The station isn’t far, is it?"],1.36);
}
