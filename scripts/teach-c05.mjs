export function teachC05({part,say,read,ask}){
  const some="We have a few cups left.",few="We have few cups left.";
  const time="We have a little time left.",rush="We have little time left.";
  part("同样的余量，不同的语气");
  say("last","饮料分完了，桌上还剩三个杯子。朋友问，还有没有？你瞧，正好还剩几个。",["还剩三个杯子"],.65);
  read("some",some);
  say("yes","我们还剩几个杯子。说这句话的人，想让朋友知道，还有一些。",[some],1.13);
  say("crowd","这时，一大群同学过来了。你再看桌子，还是那三个杯子。可你想提醒大家，杯子所剩无几了。",[some],.8);
  read("few",few,[some,few]);
  say("notice","我们没剩几个杯子了。这种说法稍微正式一些。两句话只差一个小词。桌上的杯子一个也没动，为什么说法变了？",[some,few],1.72);
  say("point","带上它，强调还有几个。拿掉它，强调剩得很少。这里的少，是跟心里的期待比。英语里的这两种说法，都没规定到底是几个。",[some,few],1.41);
  ask("pencils","看说话人想强调什么","point","朋友找不到笔，你想安慰他，说我们还有几支铅笔。选哪一组？",{
    sentence:"We have ___ pencils left.",pieces:["few","a few"],answer:"a few",gloss:"pencil 铅笔 · left 剩下的",
    hint:"两种说法都能表示数量小。你是想让朋友放心，还有一些，还是在提醒他太少了？"
  });
  read("answer","We have a few pencils left.");
  say("comfort","我们还剩几支铅笔。朋友听到的是，还有得用。至于够不够全班用，这句话可没说。",["We have a few pencils left."],1.35);

  part("不可数名词前的少量");
  say("clock","换成时间看看。离出发还有五分钟。朋友想拍张合照，你觉得可以。",["还有五分钟"],.57);
  read("time",time);
  say("photo","我们还有一点时间。表示一点儿的时候，把刚才说几个的词换掉。前面的小词还在，强调还剩一点。",[time],1.14);
  say("hurry","还是这五分钟。要是大家连包都还没收好，你会怎么催一催？",[time],1.62);
  read("rush",rush,[time,rush]);
  say("late","我们没剩多少时间了。前面少了一个小词，语气就变了。这里的时间按不可数来用，跟数杯子用的那一组不同。",[time,rush],1.4);
  ask("water","换一种不可数的东西","rush","水快用完了，你想强调所剩无几，提醒大家省着点。怎么说？",{
    sentence:"We have ___ water left.",pieces:["little","a few","a little"],answer:"little",gloss:"water 水",
    hint:"水不能直接数。再看你想强调，水还有一点，还是已经很少了？",
    wordHints:{"a few":"水没有按瓶数，先选和时间搭配的那一组。","a little":"这会让人注意到还有一点水。现在你想强调剩得很少。"}
  });
  read("waterLine","We have little water left.");
  say("care","我们没剩多少水了。这样的说法有点正式，聊天时，也常用上一课学过的那句话。",["We have little water left."],.56);
  read("casual","We don’t have much water.",["We have little water left.","We don’t have much water."]);
  say("same","我们没有多少水。换了一种说法，要提醒大家的事没变。",["We have little water left.","We don’t have much water."],1.2);

  part("少量能不能说明够用");
  say("look","回到那三个杯子。这次听完两句话，再看看你能确定什么。",["还剩三个杯子"],.43);
  read("pair",some);
  read("need","We need ten.",[some,"We need ten."]);
  say("pairZh","我们还剩几个杯子。我们需要十个。你听到的第一句，还能成立吗？",[some,"We need ten."],.67);
  ask("enough","区分还有和够用","pair","明明不够，第一句这样说有问题吗？",{
    sentence:some+"\nWe need ten.",pieces:["有问题，第一句保证够用","没问题，第一句只说还有几个"],answer:"没问题，第一句只说还有几个",
    hint:"先只读第一句。它有没有把剩下的个数和需要的个数作比较？"
  });
  say("bound","没问题。还有几个，说的是有。够不够用，要看需要多少。反过来，说没剩几个，也不能直接理解成一个都没有。",[some,few],1.42);
  say("prompt","现在是你来提醒朋友。先说，杯子没剩几个了。再安慰他，我们还有一点时间。",["cups · 所剩无几","time · 还有一点"],6.2);
  read("warn",few);
  read("hope",time,[few,time]);
  say("sum","杯子没剩几个了。我们还有一点时间。先看名词能不能直接数，再看说话的用意。强调还有一点，前面带上这个小词。强调少，就拿掉它。",[few,time],2.13);
}
