import type {PairStep} from "./practice";

export const busSelection={0:{}};
export const busPairs:Record<number,PairStep>={
  2:{choices:["am","are","is"],correct:"are",label:"先看主语，补第一个空",nextLabel:"再把画画的动作补完整",
    hint:"children 指几个孩子。把它换成 they，再想想跟谁搭配。"}
};
export const viewpointPairs:Record<number,PairStep>={
  3:{choices:["have","is having","has"],correct:"has",label:"先说亲属关系",nextLabel:"再描述此刻的动作",
    hint:"第一句里的「有」说关系。Mia 可以换成 she。"}
};
export const busAids={
  0:{gloss:"cook 做饭 · dinner 晚饭",wordHints:{"@3":"表示做饭的词找对了。还要往前带上帮忙的词。","@2-4":"晚饭是做的东西，留在动词组外。"}},
  1:{wordHints:{are:"这一句说的是自己，想想 I 单独和哪个词搭配。",is:"介绍自己时，你会用 I 和哪个词开头？"}},
  2:{gloss:"children 孩子们 · draw 画画 · by 在……旁边"},
  3:{gloss:"write 写 · letter 信",wordHints:{writeing:"write 和 come 一样，词尾的 e 不发音。",writting:"不要多添一个 t。原词末尾还有一个不发音的 e。"}},
  4:{gloss:"dog 狗 · run 跑"},
  5:{gloss:"learn 学习 · Spanish 西班牙语"}
};
export const viewpointAids={
  0:{gloss:"walk home 走路回家"},
  1:{gloss:"toward 朝着 · goal 球门",wordHints:{"is running":"你看出了正在发生的动作。再想想，children 表示一个人吗？"}},
  2:{gloss:"stay with 与……同住 · grandparents 祖父母"},
  3:{gloss:"little brother 弟弟 · breakfast 早饭"},
  4:{gloss:"answer 答案",wordHints:{knows:"一般现在时选对了。主语是 I，想想词尾还加不加 s。"}}
};

export const busLesson={
  title:"现在进行时",steps:5,cover:["Present continuous","看看站台，","车来了吗？"],
  goal:"用 am、is、are 和动词的 -ing 形式，说清眼前或最近在做的事。",
  topics:[["找全动词组合",0,"hear"],["用 I 说自己",1,"self"],["按主语组合动词",1,"one"],
    ["去掉不发音的 e",2,"look"],["用进行时组句",4,"recall"],["理解最近在做的事",3,"novel"]],
  summary:[
    {heading:"眼前这一刻，或现在这段时间",rule:"现在进行时把动作呈现为正在展开的过程。可以说眼前正在发生的事，也可以说最近在进行、说话时未必在做的活动。",
      examples:[["The bus *is coming*.","公交车正开过来。此刻车还在路上。"],["Ben *is reading* a novel.","本最近在读一本小说。说这话时，他可以已经合上了书。"]]},
    {heading:"主语 + am、is 或 are + 动词的 -ing 形式",rule:"I 用 am。he、she、it 和单数名词用 is。you、we、they 和复数名词用 are。口语里 I am 常缩写成 I’m。只说动作词会漏掉前面帮忙的 be。",
      examples:[["I *am waiting*.","我在等。口语也可以说 I’m waiting."],["Mia *is waiting*.","米娅在等。"],["Mia and Ben *are waiting*.","米娅和本都在等。"]]},
    {heading:"先看原形，再拼词尾",rule:"这里的 -ing 形式也叫现在分词。多数动词直接加 -ing。末尾是不发音的 e，通常先去掉 e。像 run、sit 这样的单音节词，末尾一个元音字母读短音，后面只跟一个辅音字母，通常双写最后的辅音字母再加 -ing。w、x、y 不按这条双写。",
      examples:[["wait → wait*ing*","直接加。"],["come → com*ing*","先去掉 e。"],["sit → sit*ting*","再写一个 t，然后加 -ing。"]]}
  ]
} as const;

export const viewpointLesson={
  title:"一般现在时与现在进行时",steps:4,cover:["Usually · Right now","坐公交车，","平常还是这一次？"],
  goal:"根据谈话目的说出习惯或当前活动，分清暂时的重复和表示状态的用法。",
  topics:[["从问话听出习惯",0,"question"],["描述这次动作",0,"zoom"],["突出临时安排",1,"change"],
    ["根据 have 的意思换形式",2,"bike"],["识别当前状态",2,"knowing"]],
  summary:[
    {heading:"说习惯，还是讲正在发生的事",rule:"介绍平常怎么做，常用一般现在时，留意第三人称单数的词尾。要描述眼前这一次，常用现在进行时，把 am、is 或 are 和动词的 -ing 形式放在一起。",
      examples:[["Mia *takes* the bus to school.","米娅坐公交车上学。介绍日常的出行方式。"],["Mia *is taking* the bus to school.","米娅正在坐公交车去学校。描述这趟行程。"]]},
    {heading:"反复做的事也可能是暂时的",rule:"这几天的临时安排，即使每天重复，也可以用进行时来突出这只是当前的情况。要读完整个语境。",
      examples:[["I *am taking* the bus every day this week.","这周我每天都坐公交车。自行车送去修了，这只是这周的安排。"]]},
    {heading:"先看动词在这里是什么意思",rule:"说拥有、知道、理解等状态，通常用一般现在时。表示动作时，再看想讲习惯还是当前的过程。",
      examples:[["Mia *has* a bike.","米娅有辆自行车。have 表示拥有。"],["Mia *is having* lunch.","米娅正在吃午饭。have lunch 是吃午饭。"],["I *understand* now.","我现在明白了。now 也可以和状态一起出现。"]]}
  ]
} as const;
