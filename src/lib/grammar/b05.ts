export const practiceB05={0:{},1:{}};

export const aidsB05={
  0:{gloss:"soup 汤 · taste 尝、尝起来 · salty 咸的",wordHints:{"@3":"这是汤的味道。哪个词把这个特点和汤连了起来？","@1":"这是主语中的名词。再找连接主语和特点的动词。"}},
  1:{gloss:"room 房间 · bright 明亮的",wordHints:{"@4":"明亮到什么程度？把说明程度的词也圈上。","@2-4":"把起连接作用的系动词留在外面。","@3":"程度找到了，后面还要说清房间有什么特点。"}},
  2:{gloss:"know 认识 · doctor 医生",wordHints:{"表语":"认识一位医生，能说明姐姐本人是医生吗？"}},
  3:{gloss:"smell 闻到、闻起来 · bad 不好的 · food 食物",wordHints:{"The dog smells the food.":"这句话告诉你狗闻到了什么。哪句说的是狗本身的气味？"}},
  4:{gloss:"neighbor 邻居 · doctor 医生",wordHints:{"直接宾语":"这句说的是邻居自己的职业，还是邻居接触的另一个人？"}}
};

export const lessonB05={
  steps:5,title:"系动词与表语",cover:["Subject + linking verb + complement","门开了，","还是门开着？"],
  goal:"认出系动词，找全说明主语特点或身份的表语，分清表语和直接宾语。",
  topics:[["找到系动词",3,"change"],["圈全表语",2,"degree"],["判断动词的对象",4,"is"],
    ["分清动作和特点",3,"smell"],["认出主语的身份",2,"music"]],
  summary:[
    {heading:"系动词把主语和表语连起来",term:"SVC",rule:"表语说明主语的状态、特点或身份。读主系表结构时，先找主语，再看系动词后面的内容怎样说明它。",
      examples:[["The door *opens*.","门开了。opens 是动词，表示发生了变化。"],["The door *is open*.","门开着。is 是系动词，形容词 open 作表语。"],["Mia *is dancing*.","米娅正在跳舞。这里 is 帮助表示动作正在进行，是助动词。"]]},
    {heading:"找表语时保留完整范围",rule:"形容词可以带表示程度的词。表示身份的名词短语也能作表语。圈表语时，系动词留在外面。",
      examples:[["The classroom is *very quiet*.","教室里非常安静。very 说明安静的程度。"],["Mia is *a music teacher*.","米娅是一位音乐老师。整组词说明她的身份。"]]},
    {heading:"表语说明主语，直接宾语是动词带出的对象",rule:"smell、taste 等动词有不同用法。要看后面的内容是在说明主语，还是说出了动词直接涉及的人或事物。光看有没有明显动作还不够。",
      examples:[["The soup smells *good*.","汤闻起来很香。smells 是系动词，good 说明汤的特点。"],["Mia smells *the soup*.","米娅闻了闻汤。the soup 是她闻的对象。"],["Mia likes *the soup*.","米娅喜欢这碗汤。喜欢也能直接带宾语。"]]}
  ]
} as const;
