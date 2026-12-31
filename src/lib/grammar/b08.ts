export const practiceB08={2:{wrapBefore:2}};
export const aidsB08={
  0:{gloss:"put 放置 · shoe 鞋 · bed 床",wordHints:{"附加语":"把鞋放到哪里？想一想，在这里「放」需要交代几件事。"}},
  1:{gloss:"sleep 睡觉 · by 在……旁边",wordHints:{"必需成分":"睡觉本身要求一个去处吗？试着只读主语和动作。"}},
  2:{gloss:"place 放置 · under 在……下方 · chair 椅子",wordHints:{"@0-1":"这是事情发生的场景。再看书包最后放到了哪里。","@8":"椅子的哪个位置？请把位置关系一起圈进来。","@4-5":"这是放的东西，再找它的去处。"}},
  3:{gloss:"key 钥匙 · bowl 碗",wordHints:{"every evening":"这是放钥匙的时间。读完前面几组词能找到钥匙吗？","the keys":"找到了被放的东西。它最后在哪儿？"}},
  4:{gloss:"outside 在……外面 · library 图书馆",wordHints:{"回答时重要，动词也要求地点":"如果对方只问你们在做什么，回答「我们在等」完整吗？","既然是附加语，回答时可以不说":"对方问的是哪里。只说在等，能让他找到你吗？"}}
};
export const lessonB08={
  steps:4,title:"必需成分与附加语",cover:["Complements and adjuncts","同在门边，","地点的作用一样吗？"],
  goal:"看动词在句中的意思，区分放置所需的去处和补充的场景，理解附加语在交流中的作用。",
  topics:[["判断放置动作的需要",0,"bag"],["判断附加地点",0,"wait"],["分清场景和去处",1,"cup"],
    ["从地点和时间中找去处",1,"another"],["分开考虑语法和交流",2,"meet"]],
  summary:[
    {heading:"必需成分由动词当前的用法决定",rule:"在完整陈述里，put、place 表示把某物放到某处时，通常既要说放什么，也要说放到哪儿。有两处地点时，跟着物品找去处。",
      examples:[["In the kitchen, Mia puts a cup *on the shelf*.","在厨房里，米娅把杯子放到架子上。厨房是整个场景，架子是杯子的去处。"]]},
    {heading:"附加语补充动作发生的情况",rule:"等候、睡觉等动作本身不要求地点。可以用附加语补充地点、时间等信息。临时略读有助于观察，还要看动词的具体意思。",
      examples:[["Mia waits *by the door*.","米娅在门边等。by the door 补充在哪儿等。"],["Mia puts her bag *by the door*.","米娅把书包放在门边。相同的短语在这里交代放置的去处。"]]},
    {heading:"语法上可以省，回答时可能很重要",rule:"再问自己，对方这次最想知道什么？句子完整，也可能没有回答到点上。",
      examples:[["I'm waiting *by the gate*.","我在大门边等。朋友来接你时，听到 by the gate 才知道去哪儿。"]]}
  ]
} as const;
