import type {PracticeGuide} from "./lesson-guide";

export const ninthLessons={
  S10:{
    title:"及物与不及物用法",steps:4,cover:["At rehearsal","音乐停了，","还是有人把它停了？"],
    goal:"能从当前这句话看出动词有没有直接带宾语，说出何时需要介词来连接。",
    topics:[["动词能否独立使用",0,"auto"],["直接宾语的完整范围",0,"ben"],["动词与介词",1,"wait"],["到达的两种说法",2,"arrive"],["同一个动词的两种用法",0,"more"]],
    summary:[
      {heading:"判断的是这一次用法",rule:"这组例句里，动词直接带宾语时是及物用法，不带宾语也能表达完整动作时是不及物用法。同一个动词可以有两种用法。",
        examples:[["The music *stopped*.","音乐停了。"],["Ben stopped *the music*.","本把音乐停了。"]]},
      {heading:"名词可以是介词的宾语",rule:"动词后面有名词，不一定直接带着它。先分清介词和它的宾语组成的短语。",
        examples:[["We waited *for Mia*.","我们等了米娅。"],["We called *Mia*.","我们给米娅打了电话。"]]},
      {heading:"按具体意思查接法",rule:"词典常以 vt. 或 [T] 标出及物用法，以 vi. 或 [I] 标出不及物用法。意思相近，接法也可能不同。",
        examples:[["*reach the station*","到达车站"],["*arrive at the station*","到达车站"]]}
    ]
  },
  S11:{
    title:"多词动词与宾语位置",steps:4,cover:["The sound check","说过一次麦克风，","再提它时放在哪儿？"],
    goal:"遇到学过的多词动词，能把普通人称代词放到合适的位置，也知道怎样查新的组合。",
    topics:[["短名词的两种位置",0,"middle"],["把它关掉",1,"short"],["把寻找的对象换掉",2,"find"],["读懂未见过的词典例句",3,"pick"],["同一个代词换搭配",2,"cats"]],
    summary:[
      {heading:"可分组合看宾语",rule:"turn on、turn off 和 pick up 表示打开、关掉和捡起时可以拆开。短名词短语放中间或后面都常见，普通人称代词要放中间。",
        examples:[["Turn *the light* on. / Turn on *the light*.","把灯打开。"],["Turn *it* on.","把它打开。"]]},
      {heading:"动词后面是介词",rule:"look for 表示寻找，look after 表示照看。宾语放在介词后面，换成代词也一样。",
        examples:[["Look for *the keys*.","找找钥匙。"],["Look after *them*.","照看一下他们。"]]},
      {heading:"新组合按词义查例句",rule:"先确定是哪一个意思。看到名词能放在中间，就有了可分的证据。只看到一个名词放在末尾的例句时，还不足以断定不可分。",
        examples:[["Pick *the keys* up.","把钥匙捡起来。"],["Pick *them* up.","把它们捡起来。"]]}
    ]
  },
  S12:{
    title:"感官与变化系动词",steps:4,cover:["Just before the show","她看起来紧张，","还是紧张地看了一眼？"],
    goal:"分清是在说主语怎么样，还是动作怎么做。能选对描述用词，读出状态有没有变化。",
    topics:[["形容词表语",0,"link"],["动作和状态",1,"how"],["辨认从前到后的转变",2,"got"],["同一个词换用法",0,"feel"],["状态不等于发生了变化",2,"was"]],
    summary:[
      {heading:"从感官说主语的特点",rule:"感官系动词后面的形容词说明主语的特点。look 表示看起来，sound 表示听起来，feel 可以表示感到或摸起来。smell、taste 也有类似用法。",
        examples:[["She *sounds* nervous.","她听起来很紧张。"],["The cake *tastes* good.","蛋糕尝起来很好吃。"]]},
      {heading:"同一个词可以表示动作",rule:"看后面的词描述谁。说明人的状态可以用形容词。说一个动作是怎样做的，常用副词。",
        examples:[["She looks *nervous*.","她看起来很紧张。"],["She looks *nervously* at us.","她紧张地看向我们。"]]},
      {heading:"系动词也能说变化",rule:"be 描述当时的状态，不说明此前如何。get、become 表示“变得”时，表语说明新的状态。",
        examples:[["It *was* dark.","当时很暗。"],["It *got* dark.","天暗了下来。"]]}
    ]
  },
  D09:{
    title:"主谓一致",steps:5,cover:["Before the doors open","一箱电线，","动词跟谁变？"],
    goal:"能找出主语的中心，按人称和单复数选对 be，写出一般现在时的动词形式。",
    topics:[["人称和 be",0,"person"],["主语中心与修饰",1,"pair"],["班次数量和动词变化",2,"cross"],["从修饰语中找回主语",1,"change"],["选形式，再看拼写",2,"spell"],["换到过去时",3,"past"]],
    summary:[
      {heading:"主语和动词要相配",rule:"看主语的人称和数。现在时 be 跟 I 用 am，跟 he、she、it 和单个名字等用 is，跟 you、we、they 和复数名词用 are。",
        examples:[["I *am* ready. / You *are* ready.","我准备好了。你准备好了。"],["Mia *is* ready.","米娅准备好了。"]]},
      {heading:"越过中间的说明",rule:"简单名词短语作主语，找中心名词的单复数。作修饰语的介词短语里，即使有另一个名词，谓语通常也跟主语中心词一致。表示比例等的结构要另外判断。",
        examples:[["The box of cables *is* missing.","装电线的那个箱子不见了。"],["The cables in the box *are* missing.","箱子里的电线不见了。"]]},
      {heading:"普通动词的一般现在时",rule:"肯定句里，第三人称单数一般加 -s，某些词加 -es，辅音字母加 y 结尾通常改成 -ies。I、you 和复数主语用原形。",
        examples:[["The light *works*. / The lights *work*.","这盏灯能用。这些灯能用。"],["She *tries*. / They *try*.","她试一试。他们试一试。"]]},
      {heading:"过去时的区别",rule:"一般过去时，普通动词的过去式不随主语单复数变化。be 仍要分，I、he、she、it 等用 was，you、we、they 等用 were。",
        examples:[["It *worked*. / They *worked*.","当时它能用。它们当时都能用。"],["It *was* on. / They *were* on.","当时它开着。它们当时都开着。"]]}
    ]
  },
  D10:{
    title:"数量结构的一致",steps:4,cover:["Backstage supplies","同样是一半，","动词怎么变了？"],
    goal:"先分清是在量一部分、数若干个体，还是报告一个总数，再决定谓语用单数还是复数。",
    topics:[["一半指向什么",0,"compare"],["一个整体的一部分",1,"floor"],["辨明比例所指",1,"pct"],["表达若干人",2,"some"],["报告一个数字",2,"total"]],
    summary:[
      {heading:"比例要找到整体",rule:"half of、分数或百分数加 of 表示一部分。后面是不可数名词或一个整体，通常用单数。后面是复数个体，通常用复数。",
        examples:[["Half of the *water is* gone.","水用掉了一半。"],["Half of the *bottles are* gone.","一半的瓶子被拿走了。"]]},
      {heading:"比例的读法变了，指向不变",rule:"分数先读分子。分子大于一时，分母通常用复数。75% 读 seventy-five percent。无论用哪种读法，都要先认出描述的对象。",
        examples:[["*Three quarters* of the seats are full.","四分之三的座位坐满了。"],["*Seventy-five percent* of the seats are full.","百分之七十五的座位坐满了。"]]},
      {heading:"若干个体和一个总数",rule:"a number of 加复数名词表示若干个体，接复数谓语。the number of 加复数名词说的是一个数量，接单数谓语。",
        examples:[["*A number of* volunteers are here.","有好几位志愿者到了。"],["*The number of* volunteers is twelve.","志愿者的人数是十二。"]]}
    ]
  },
  S13:{
    title:"不定代词与集合名词的一致",steps:4,cover:["All set?","台上有好几个人，","为什么用单数？"],
    goal:"区分逐个指人、复数成员和一个团体。能选对不定代词后的动词，也能读懂集合名词的不同表达。",
    topics:[["地点里的不定代词",0,"someone"],["每一位和全体",1,"have"],["不受物主词干扰",1,"their"],["整体或成员",2,"unit"],["听懂英式用法",2,"members"],["明确说成员",2,"plain"]],
    summary:[
      {heading:"不定代词也有单复数之分",rule:"everyone、someone、nothing 等作主语，动词用单数。everyone 后面可以用 their 表示各自的，这不改变主语和动词的搭配。",
        examples:[["*Everyone has* their ticket.","每个人都拿着自己的票。"],["*Nothing is* missing.","什么也没少。"]]},
      {heading:"逐个说，还是用复数名词",rule:"each of 加复数名词作主语，在规范书面语里用单数动词。all 后面如果是复数名词，动词用复数。have 的第三人称单数是 has。",
        examples:[["Each of the dancers *has* a key.","每位舞者都有一把钥匙。"],["All the dancers *have* keys.","舞者们都有钥匙。"]]},
      {heading:"表示团体的名词",rule:"band、team 等可表示一个团体。强调整体常用单数。英式英语也常用复数来突出成员。美式英语说一个团体更常用单数。想明确说成员，可直接用 members。",
        examples:[["The *band is* ten years old.","乐队成立十年了。"],["The *band members are* here.","乐队成员都到了。"]]}
    ]
  }
} as const;
export type NinthUnit=keyof typeof ninthLessons;

export const ninthPractice:Record<NinthUnit,PracticeGuide>={
  S10:{
    aids:{"0":{"gloss":"game 比赛"},
      "1":{"gloss":"guard 门卫 · side door 侧门"},
      "2":{"gloss":"photo 照片"},
      "3":{"gloss":"hotel 旅馆"},
      "4":{"gloss":"coach 教练 · change 改变 · plan 计划"}},
    pairs:{"3":{"choices":["the hotel","at the hotel"],"correct":"at the hotel","label":"用 arrive","nextLabel":"换成 reach","hint":"回想到了剧场时，哪个动词需要介词？"}}
  },
  S11:{
    aids:{"0":{"gloss":"radio 收音机"},
      "1":{"gloss":"turn off 关掉"},
      "2":{"gloss":"ticket 票"},
      "3":{"gloss":"address 地址 · write down 写下"}},
    special:{"1":"neutralOrder"},
    pairs:{"4":{"choices":["them for","for them","for it"],"correct":"for them","label":"先找它们","nextLabel":"再照看它们","hint":"要找的是两只猫。表示寻找的组合不能拆开。"}}
  },
  S12:{
    aids:{"0":{"gloss":"strange 奇怪的 · strangely 奇怪地"},
      "1":{"gloss":"sad 伤心的 · sadly 伤心地"},
      "2":{"gloss":"louder 更响的"},
      "3":{"gloss":"blanket 毯子 · soft 柔软的"},
      "4":{"gloss":"warm 暖和的"}},
    pairs:{"1":{"choices":["sadly","sad"],"correct":"sadly","label":"看照片的样子","nextLabel":"她的状态","hint":"先问她是怎样看照片的。"}}
  },
  D09:{
    aids:{"0":{"gloss":"next 下一位"},
      "1":{"gloss":"list 名单 · actor 演员 · long 长的"},
      "2":{"gloss":"several 几个 · stop 停靠"},
      "3":{"gloss":"tree 树 · near 在附近 · shop 商店"},
      "4":{"gloss":"brother 兄弟 · study 学习 · language 语言"},
      "5":{"gloss":"machine 机器"}},
    pairs:{"2":{"choices":["stop","stops"],"correct":"stops","label":"工作日","nextLabel":"周末","hint":"主语是一班车。这个动词的第三人称单数直接加一个字母。"}}
  },
  D10:{
    aids:{"0":{"gloss":"rice 米饭 · egg 鸡蛋"},
      "1":{"gloss":"map 地图"},
      "2":{"gloss":"thirty percent 百分之三十 · guest 客人 · student 学生"},
      "3":{"gloss":"driver 司机"},
      "4":{"gloss":"chair 椅子 · forty 四十"}},
    pairs:{"0":{"choices":["are","is"],"correct":"is","label":"米饭","nextLabel":"鸡蛋","hint":"米饭表示食物的量，跟水一样。"}}
  },
  S13:{
    aids:{"0":{"gloss":"gate 大门"},
      "1":{"gloss":"guest 来宾 · map 地图"},
      "2":{"gloss":"own 自己的 · seat 座位"},
      "3":{"gloss":"team 队伍 · fifteen 十五"},
      "4":{"gloss":"family 家庭 · pack 收拾 · bag 包"},
      "5":{"gloss":"member 成员"}},
    special:{"5":"neutralOrder"},
    pairs:{"1":{"choices":["has","have"],"correct":"has","label":"逐个说","nextLabel":"说全体","hint":"表示每一个的词，要求动词用第三人称单数。"}}
  }
};
