export const practiceB10={0:{}};
export const aidsB10={
  0:{gloss:"student 学生 · class 班级",wordHints:{"@4":"把数量和描述这个人的词带上。","@3-4":"再往左看看，别漏了冠词。","@2-7":"在哪个班是范围。只圈新介绍的人。"}},
  1:{gloss:"picture 画 · wall 墙",wordHints:{is:"只有一面墙。要介绍的东西也只有一个吗？"}},
  2:{gloss:"a bag of 一袋 · apple 苹果",wordHints:{are:"袋子里有许多苹果，句子里说了几袋？"}},
  3:{gloss:"chair 椅子 · by 在……旁边",wordHints:{"The chair is by the window.":"这句说的是那把椅子的位置。朋友一开始知道有椅子吗？"}},
  4:{gloss:"ticket 车票",wordHints:{"There is a ticket in my bag.":"这句话说包里有一张票。怎么直接说出你们正在找的那张票的位置？"}}
};
export const lessonB10={
  steps:5,title:"存在句",cover:["There is · There are","桌上有什么？","那本书在哪儿？"],
  goal:"用 there be 介绍人或物，按中心词的单复数选 is 或 are，分清介绍事物与说明位置。",
  topics:[["找全新介绍的人",3,"gate"],["根据数量选词",2,"one"],["找到整组的中心词",2,"pens"],
    ["介绍新事物",1,"another"],["说明已知事物的位置",1,"rain"]],
  summary:[
    {heading:"用 there be 介绍有什么人或物",rule:"用 there be 引出新介绍的人或物，还可以接地点。这里的 there 不单独译成「那里」。表示数量和特点的词与名词一起读。",
      examples:[["There is *a young man* by the gate.","大门边有一位年轻人。a young man 是刚介绍的人，by the gate 说明位置。"]]},
    {heading:"看被介绍的整组，以哪个名词为中心",rule:"本课的一般现在时肯定句中，介绍一个可数的人或物用 is，介绍多个用 are。位置和容器里的东西都可能干扰判断。",
      examples:[["There *are* two books on the desk.","桌上有两本书。看 books 的复数，不看 desk。"],["There *is* a box of pencils on the desk.","桌上有一盒铅笔。中心词 box 是单数，pencils 说明里面装了什么。"]]},
    {heading:"先听清对方想知道什么",rule:"介绍某地有什么，可以先用存在句。双方已经知道是哪样东西、想知道它在哪儿时，可以先说这件东西，再交代位置。",
      examples:[["*There is a book* on the desk.","桌上有一本书。回答「桌上有什么？」"],["*The book is* on the desk.","那本书在桌上。回答「那本书在哪儿？」"]]}
  ]
} as const;
