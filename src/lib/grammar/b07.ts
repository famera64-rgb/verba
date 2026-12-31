export const practiceB07={0:{},2:{},3:{}};
export const aidsB07={
  0:{gloss:"nervous 紧张的",wordHints:{"@0":"安娜引起了这种反应。谁感受到了它？","@3":"这是心情。谁有这种心情？"}},
  1:{gloss:"gate 大门 · paint 刷漆",wordHints:{"The gate is red.":"这句话里，大门作主语。描述主语的词作什么成分？"}},
  2:{gloss:"keep 保持 · lunch 午饭 · warm 温热的",wordHints:{"@2":"你找到了表示保持的动词。要保持怎样的状态？","@4":"这是被描述的东西。看看哪个词描述了它。"}},
  3:{gloss:"call 称呼 · great 优秀的",wordHints:{"@6":"把老师前面表示数量和特点的词也带上。","@3-6":"伊娃是被描述的人。从描述她的称呼开始选。","@5-6":"别漏了最前面的冠词。"}},
  4:{gloss:"team leader 组长 · sandwich 三明治",wordHints:{"We make Leo a team leader.":"组长指的是利奥本人，还是另一样东西？"}}
};
export const lessonB07={
  steps:4,title:"宾语与宾语补足语",cover:["Subject + verb + object + complement","同样是 make，","米娅怎么了？"],
  goal:"找全说明宾语的状态、结果或身份的词语，分清宾补、表语和第二个宾语。",
  topics:[["找出宾补描述的对象",0,"friends"],["辨别表语和宾补",1,"bench"],["认出保持的状态",1,"keep"],
    ["圈全称呼",2,"game"],["分清身份和另一样事物",3,"both"]],
  summary:[
    {heading:"宾语补足语说明宾语",term:"SVOC",rule:"先找动词的宾语，再读后面的部分。说明这个宾语怎么样、变成什么样或是什么身份的成分，叫宾语补足语，简称宾补。",
      examples:[["We keep the door *open*.","我们让门一直开着。open 表示门保持的状态。"],["We call Sam *a real hero*.","我们称萨姆为真正的英雄。名词短语也可以作宾补，称呼要读全。"]]},
    {heading:"描述主语用表语，补充说明宾语用宾补",rule:"同一个形容词可以担任不同成分。先确定它描述谁，再看被描述的对象在原句里的作用。",
      examples:[["The bench is *blue*.","长椅是蓝色的。the bench 作主语，blue 作表语。"],["We paint the bench *blue*.","我们把长椅刷成蓝色。the bench 作宾语，blue 表示结果，作宾补。"]]},
    {heading:"两个名词之间是什么关系？",rule:"第二个名词如果说的是前一个人的身份，可以作宾补。如果说的是为这个人做的另一件东西，就是另一个宾语。",
      examples:[["They make Mia *captain*.","他们让米娅当队长。captain 说的是米娅的身份。"],["They make Mia *a cake*.","他们给米娅做蛋糕。Mia 是间接宾语，a cake 是直接宾语。"]]}
  ]
} as const;
