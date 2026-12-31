export const practiceB02={0:{},3:{}};

export const aidsB02={
  0:{gloss:"wash 洗 · cup 杯子",wordHints:{"@1":"表示洗的动词还没带上。","@2":"左边还有哪个词帮助表示正在洗？","@1-4":"杯子是洗的东西，把它留在动词组外面。"}},
  1:{wordHints:{"cook dinner":"晚饭是做的东西。","cook dinner at home":"除了动词，还选进了做的东西和地点。"}},
  2:{gloss:"build 搭建 · tower 塔",wordHints:{"are 与 building":"前半选对了，后半还得把帮忙的词一起带上。","building 与 are building":"后半选对了。换到过去，表示搭的这个词要变吗？"}},
  3:{aside:"who drives the bus",gloss:"drive 驾驶 · talk 说话",wordHints:{"@3":"开车是帮你认人的动作。主句里他正在做什么？","@7":"要表达「正在说话」，左边还有一个词在帮忙。"}},
  4:{aside:"that Mia tells",gloss:"tell 讲述",wordHints:{"tells":"这个词说的是米娅做什么。再回到孩子们。","love the stories":"故事是喜欢的对象，只选表示喜欢的动词。"}}
};

export const lessonB02={
  steps:5,title:"主句的谓语动词组",cover:["The verb group","窗边的男孩，","正在做什么？"],
  goal:"在简单肯定句中找全谓语动词组，借助标好的从句辨认主句的动词。",
  topics:[["找全一起表达动作的动词",1,"extend"],["区分动词和对象",2,"one"],
    ["分清限定动词和动词组",1,"finite"],["认出主句的动作",3,"identify"],["从句在句末时找主句动词",3,"song"]],
  summary:[
    {heading:"谓语部分说了什么",term:"Predicate",rule:"在本课的肯定陈述句里，读完完整主语，后面是对主语的陈述。这一整段可以包括动作、动作的对象等。",
      examples:[["The boy by the window *is reading a book*.","窗边的男孩正在读一本书。后半句介绍这个男孩在做什么。"]]},
    {heading:"谓语动词组圈到哪里",term:"Verb group",rule:"只圈一起表达动作或状态的动词。一个动词能独立承担时态、表达动作时，圈它就够了。用 be 加 -ing 形式说正在做某事时，两个都要圈。动词后面的宾语留在外面。",
      examples:[["Mia *reads* a story every night.","米娅每晚读一个故事。reads 一个词就够了。"],["Mia *is reading* a story now.","米娅现在正在读一个故事。只问限定动词时选 is，找完整动词组时选 is reading。"]]},
    {heading:"句中有两处动词时",rule:"先看哪一小句在说明某个人或事物，再读主句。说明名词的从句也有自己的动词，不能只按哪个动词在前或在后来选。",
      examples:[["The boy who plays football *is carrying* a box.","踢足球的男孩正在搬箱子。plays 帮我们认出男孩。"],["Mia *likes* the song that Ben sings.","米娅喜欢本唱的那首歌。sings 在说明是哪首歌。"]]}
  ]
} as const;
