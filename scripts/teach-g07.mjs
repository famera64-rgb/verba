export function teachG07({part,say,read,ask}){
  part("先把行动当成讨论对象");
  say("station","晚高峰，有人提议让所有人等下一班车。调度员不同意。我们先听他把哪件事摆到句首。",["车站 · 调度员的顾虑"],1.14);
  read("wait","To wait another hour would be unfair.",["To wait another hour would be unfair."],0.85);
  say("waitZh","再等一个小时，对大家不公平。前面的不定式短语，把要讨论的行动摆了出来。什么不公平？再等一个小时。",["*To wait another hour* would be unfair."],1.6);
  say("verb","把整件事换成这个做法，后面仍能读出评价。所以这整段作主语，真正的谓语在后面。",["To wait another hour *would be* unfair."],1.53);
  read("principle","To teach is to learn.",["To teach is to learn."],0.85);
  say("principleZh","教学相长。字面上说，教也是学。第一个不定式作主语，第二个放在系动词后面，说明教这件事意味着什么。",["*To teach* is to learn."],1.58);
  ask("check1","读出主语","waitZh","旅行提示里，谁或者什么可能是危险的？请圈出整个主语。",{
    "sentence":"To drive in this fog would be dangerous.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-4","hint":"是雾本身，还是在这种雾里开车这件事？把开车的环境也带上。","gloss":"fog 雾 · dangerous 危险的"
  });
  read("fog","To drive in this fog would be dangerous.",["To drive in this fog would be dangerous."],0.85);
  say("fogZh","在这种大雾里开车会很危险。前面连同在雾里这个细节，共同组成了被评价的行动。",["*To drive in this fog* would be dangerous."],1.43);

  part("日常表达中把长主语放后面");
  say("alt","同一条安全提醒，跟朋友说话时，通常会先给出评价，再说具体做什么。",["To drive in this fog would be dangerous."],1.14);
  read("easy","It would be dangerous to drive in this fog.",["It would be dangerous to drive in this fog."],0.85);
  say("easyZh","在这种雾里开车会很危险。开头的形式主语先占位置，原来的行动整体放在后面，危险的程度和判断都没变。",["To drive in this fog would be dangerous."],1.57);
  ask("check2","保留原意","easyZh","车站要求大家保管好票。哪句既保留原意，又把具体行动放到了后面？",{
    "sentence":"To keep your ticket is important.","pieces":["Your ticket is cheap.","It is important to keep your ticket.","It is easy to keep your ticket."],"answer":"It is important to keep your ticket.","hint":"保留原来的评价“重要”，也要留下保管票这个动作。","gloss":"keep 保留 · ticket 票 · important 重要的"
  });
  read("ticket","It is important to keep your ticket.",["It is important to keep your ticket."],0.85);
  say("ticketZh","保管好票很重要。现在评价放到前面。像教也是学这种把两件事直接联系起来的表达，就不必照这个办法硬改了。",["It is *important* to keep your ticket."],1.58);
}
