export const practiceQ08={0:{},1:{},2:{}};

export const lessonQ08={
  steps:4,title:"表语与宾语补足语入门",cover:["Subject & object complements","同一个 quiet，","在说谁？"],
  goal:"看懂形容词在描述谁，再从原句分清表语和宾语补足语。",
  topics:[["区分主语里的描述和表语",0,"door"],["找补充说明宾语的词",1,"object"],
    ["有两个人时确定描述对象",2,"first"],["认出请求中的宾补",1,"noticeRead"],["对比两句中形容词的作用",3,"soup"]],
  summary:[
    {heading:"表语",term:"Subject complement",rule:"形容词跟在 be 等系动词后面，说明主语的状态或特点时，作表语。",
      examples:[["The room is *quiet*.","房间里很安静。安静说的是主语 the room。"],["The blue door is *open*.","蓝色的门开着。blue 帮助辨认门，open 才是表语。"]]},
    {heading:"宾语补足语",term:"Object complement",rule:"在 keep 或 make 后，先找到宾语，再看后面的形容词。它说明宾语保持或变成什么状态时，作宾语补足语，简称宾补。",
      examples:[["Please keep the room *quiet*.","请保持室内安静。the room 是 keep 的宾语，quiet 说明房间的状态。"],["Mia makes Ben *happy*.","米娅让本很开心。开心的是本，Ben 作宾语，happy 作宾补。"]]},
    {heading:"判断时回到原句",rule:"先问「谁或什么东西怎么样」，再看被描述的对象在原句里作主语还是宾语。可以用「Ben is happy.」核对意思。判断 happy 的作用时，再回到原句看 Ben 的位置。"}
  ]
} as const;
