export function teachL10({part,say,read,ask}){
  part("介词短语里的假设");
  say("intro","你和朋友在天黑前找到了营地，多亏他带了一张地图。晚上，你对他说。",["徒步结束 · 已到营地"],1.14);
  read("map","Without your map, we would have gotten lost.",["Without your map, we would have gotten lost."],0.85);
  say("mapZh","要是没有你的地图，我们就迷路了。开头短短几个词，藏着一个假设。",["*Without your map*, we would have gotten lost."],1.36);
  read("open","If we hadn't had your map, we would have gotten lost.",["If we hadn't had your map, we would have gotten lost."],0.85);
  say("openZh","如果我们当时没有你的地图，就会迷路。把开头展开，才看清，说话人是在想象拿掉地图以后的结果。",["*Without your map*, we would have gotten lost.","*If we hadn't had your map*, we would have gotten lost."],1.62);
  read("present","Without these glasses, I couldn't read the signs.",["Without these glasses, I couldn't read the signs."],0.85);
  say("presentZh","要是没这副眼镜，我就看不清路牌。这里说的是眼前。开头的短语自己没有时态，时间要到结果和上下文里找。",["Without these glasses, I *couldn't read* the signs.::此刻正戴着眼镜看路牌"],1.55);
  ask("check1","找出隐含前提","presentZh","登山队平安过了夜。圈出表示「假如少了哪样东西」的完整短语。",{
    "sentence":"We would have been cold without the blankets.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@5-7","hint":"找出把什么从当时的情况里拿掉了，介词也要圈上。","gloss":"blanket 毯子 · cold 冷的"
  });
  read("blanket","We would have been cold without the blankets.",["We would have been cold without the blankets."],0.85);
  say("blanketZh","当时要是没有毯子，我们就要挨冻了。条件藏在后面，仍然可以还原成一个如果开头的句子。",["We would have been cold *without the blankets*."],1.55);

  part("要不是与真的没有");
  say("letter","在感谢信里，还有一种比较正式的说法。",["感谢信 · 停电那晚"],1.14);
  read("light","But for your flashlight, we would have missed the path.",["But for your flashlight, we would have missed the path."],0.85);
  say("lightZh","要不是你的手电筒，我们就找不到那条小路了。开头两个词放在一起，意思就是要不是。",["*But for* your flashlight, we would have missed the path."],1.47);
  read("fact","We walked back without a flashlight.",["We walked back without a flashlight."],0.85);
  say("factZh","我们没带手电筒就走回去了。这次说的是实际经过。看见表示没有的词，先别急着补一个如果。",["We *walked back* without a flashlight."],1.51);
  ask("check2","分开经历与设想","factZh","看两条旅行日记。哪一条明确写了那次出行确实没有向导？",{
    "sentence":"A  Without a guide, we would have turned back.\nB  We crossed the valley without a guide.","pieces":["A","B"],"answer":"B","hint":"看哪一句直接报告走了哪段路，哪一句在推想另一种结果。","gloss":"guide 向导 · turn back 折返 · valley 山谷"
  });
  read("valley","We crossed the valley without a guide.",["We crossed the valley without a guide."],0.85);
  say("end","我们没有向导，穿过了山谷。另一条是说，要是没向导，我们早就折返了。决定读法的，是整个句子。",["We *crossed* the valley without a guide.","Without a guide, we *would have turned back*."],1.61);
}
