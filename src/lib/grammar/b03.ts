export const practiceB03={0:{},2:{},4:{wrapBefore:4}};

export const aidsB03={
  0:{gloss:"train 火车 · arrive 到达",wordHints:{"@1":"这是到站的事物。哪个词告诉你它怎么了？"}},
  1:{gloss:"sing 唱歌 · morning 早晨",wordHints:{"动作的对象":"这几个词说的是哪首歌吗？","方式":"它们告诉你唱得怎么样，还是在什么时候唱？"}},
  2:{gloss:"outside 在外面",wordHints:{"@0-1":"说的是狗。它怎么了？","@0-3":"最后一个词说明在哪儿跑。看看动作在哪里说完。","@2":"找到了动作。把谁在跑也带上。"}},
  3:{gloss:"drop 使掉落 · smile 微笑"},
  4:{gloss:"in black 穿黑衣服的 · sofa 沙发",wordHints:{"@0-1":"继续读。要认出是哪位男子，还需要哪些词？","@0-3":"主语找全了，再看他正在做什么。","@0-4":"表示睡觉的那个词还没带上。","@0-8":"沙发上说的是地点。去掉这一组，看看还剩下什么。"}}
};

export const lessonB03={
  steps:5,title:"主谓结构",cover:["Subject + verb","门开了，","这就说完了吗？"],
  goal:"找出完整主语和动词组，分清动作本身与补充的时间、地点和方式。",
  topics:[["找出发生的事",0,"event"],["辨认时间信息",2,"when"],["分清地点和主干",2,"where"],
    ["判断有没有直接宾语",1,"bag"],["保留完整主语和动词组",3,"girl"]],
  summary:[
    {heading:"主语和动词就能说清一件事",term:"SV",rule:"先看句子说的是谁或什么，再看发生了什么。主谓结构中，动词在这句话里不带直接宾语，主语和动词组就能把事情说完整。",
      examples:[["The door *opens*.","门开了。门是主语，opens 说明发生了什么。"],["The bell *rings*.","铃响了。这里没有动作直接带出的对象。"]]},
    {heading:"有些细节只是在补充信息",rule:"试着问「什么时候」「在哪里」「怎么做」。本课这些句子里，时间、地点或方式可以暂时读轻，帮助看清主干。有些动词需要交代地点，不能见到地点就去掉。",
      examples:[["*The baby sleeps* soundly at home every afternoon.","宝宝每天下午都在家睡得很香。主干是宝宝睡觉。"]]},
    {heading:"读主干时别漏掉必要的词",rule:"帮助认清是哪一个人或事物的词要留在完整主语里。几个动词合起来表示一个动作时，也要一起保留。",
      examples:[["*The girl in blue is dancing* on stage.","穿蓝衣服的女孩正在台上跳舞。in blue 帮助认人，is dancing 一起表达动作。"]]}
  ]
} as const;
