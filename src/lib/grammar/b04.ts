export const practiceB04={0:{},4:{wrapBefore:5}};

export const aidsB04={
  0:{gloss:"close 关上 · window 窗户",wordHints:{"@3":"中心词找对了，别漏掉它前面的小词。","@1-3":"关是动作。只圈出关的东西。"}},
  1:{gloss:"talk 交谈",wordHints:{"动词的直接宾语":"动词和 our teacher 中间还有一个词，是谁带出了老师？"}},
  2:{gloss:"stop 停下、使停下 · driver 司机",wordHints:{"The bus stops.":"这里先说公交车，车是主语。再看另一句，谁让车停下？"}},
  3:{gloss:"visit 看望",wordHints:{"介词的宾语":"看望和老师之间有介词吗？看清动词后面紧接着的词。"}},
  4:{gloss:"by the door 在门边 · story 故事",wordHints:{"@9":"只找到了中心词。读了一个怎样的故事？","@8-9":"长故事找到了。左边还有一个词跟它一起读。","@7-11":"在家是说在哪儿读。只圈读的东西。","@5-9":"正在读是动作，这次只圈读的东西。"}}
};

export const lessonB04={
  steps:5,title:"主谓宾结构",cover:["Subject + verb + object","门开了，","这次是谁打开的？"],
  goal:"分清动词直接带出的对象和介词的宾语，圈出完整的直接宾语。",
  topics:[["找出动作的对象",0,"mia"],["辨认介词的宾语",3,"listenTo"],["区分主语和直接宾语",1,"lesson"],
    ["判断名词由谁带出",3,"hear"],["找全直接宾语",2,"box"]],
  summary:[
    {heading:"动词直接带出对象",term:"SVO",rule:"本课的主谓宾句先交代主语，再用动词直接带出涉及的人或事物。这个对象叫直接宾语。表示喜好等关系的动词也可以直接带宾语。",
      examples:[["The door opens.","门开了。The door 是主语。"],["Mia opens *the door*.","米娅打开门。米娅打开什么？这次 the door 作直接宾语。"],["I like *tea*.","我喜欢茶。tea 是喜欢的对象。"]]},
    {heading:"看动词在这句话里的用法",rule:"同一个动词在不同句子里，能有不同用法。直接带宾语时是及物用法。名词跟在介词后、由介词带出时，作介词的宾语。",
      examples:[["I hear *music*.","我听见音乐。hear 直接带出 music。"],["I listen *to music*.","我听音乐。music 是介词 to 的宾语。"]]},
    {heading:"圈出完整的名词短语",rule:"先问动作涉及谁或什么，再把名词和说明它的词一起圈入。只说明动作发生的时间、地点等信息要留在外面。",
      examples:[["Mia is carrying *a small box* upstairs.","米娅正抱着一个小盒子上楼。上楼说的是往哪儿去。"]]}
  ]
} as const;
