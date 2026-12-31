import type {PairStep} from "./practice";

export const pairsT06:Record<number,PairStep>={
  1:{choices:["are","is","will"],correct:"is",label:"先让开头跟 he 搭配",nextLabel:"再补出学习这个动作",
    hint:"想一想，主语从 we 换成一个男生时，going to 前面哪个词跟着变？"}
};
export const aidsT06={
  0:{gloss:"answer the phone 接电话",wordHints:{"to answer":"把 I’ll 展开看看。will 后就可以直接跟动作。"}},
  1:{gloss:"learn to drive 学开车",wordHints:{"is / learns":"前面的词已经跟 he 搭配了，后面的动作还要变化吗？"}},
  2:{gloss:"cook 做饭 · together 一起"},
  3:{gloss:"glass 玻璃杯 · wobble 摇晃 · fall 掉下"},
  4:{gloss:"team 队伍 · win 赢"},
  5:{gloss:"decide 决定 · ticket 票 · tonight 今晚",wordHints:{tonight:"这是要去买票的时间。是在哪天做的决定呢？"}}
};
export const lessonT06={
  title:"一般将来表达",steps:4,cover:["Will or going to","说一件","还没发生的事。"],
  goal:"能当场回应、说出原有打算，也能听出对方在做预测，并找到依据。",
  topics:[["当场答应帮忙",0,"root"],["换人后检查 be",1,"switch"],["说完整的计划",1,"form"],
    ["根据迹象预测",2,"sign"],["will 后用原形",2,"think"],["先有打算，再开口",0,"earlier"]],
  summary:[
    {heading:"刚作的决定，还是早有打算",rule:"听到需要，马上作出决定或主动帮忙，常用 will。把原来的打算告诉别人，常用 be going to。选择时要听前后文。",
      examples:[["I*’ll help* you.","我来帮你。I’ll 是 I will 的缩写。"],["I*’m going to pack* tonight.","我打算今晚收行李。"]]},
    {heading:"两种说法后面都接动词原形",rule:"will 不随主语变。be going to 里的 be 要看主语，I 用 am，he、she、it 或单数名词用 is，you、we、they 或复数名词用 are。",
      examples:[["Sam *will help* you.","山姆会帮你。"],["Mia *is going to call* the hotel.","米娅打算给酒店打电话。"],["We *are going to call* the hotel.","我们打算给酒店打电话。"]]},
    {heading:"两种说法也都能作预测",rule:"will 可以说自己的判断。眼前有迹象时，常用 be going to 来突出依据。同一个情景下两种说法都可能成立。",
      examples:[["I think it*’ll rain*.","我想会下雨。"],["It*’s going to rain*.","要下雨了。比如说话人看见了乌云。"]]}
  ]
} as const;

export const aidsD06={
  0:{gloss:"show 演出 · start 开始"},
  1:{gloss:"dentist 牙医 · on Friday 在周五"},
  2:{gloss:"bring 带来 · get you some water 给你拿点水"},
  3:{gloss:"have lunch 吃午饭 · tomorrow 明天"}
};
export const lessonD06={
  title:"将来表达",steps:3,cover:["Future arrangements","八点见面，","九点出发。"],
  goal:"读懂同一趟行程里的公开班次、个人约定、打算和临时回应，知道什么时候几种说法都合适。",
  topics:[["读公开日程",0,"fixed"],["确认好的个人安排",0,"date"],["听到需要再回应",1,"respond"],["打算与约定能否共存",2,"fine"]],
  summary:[
    {heading:"时间看上下文，动词看说话的用意",rule:"日期可以由消息开头交代。说未来的固定班次和公开日程，常用一般现在时。说已经安排好的个人行程，常用现在进行时。",
      examples:[["The train *leaves* at nine.","火车九点发车。这里读的是周六的时刻表。"],["We*’re meeting* at eight.","我们八点碰头。这是两个人约好的时间。"]]},
    {heading:"打算、约定和当场回应",rule:"be going to 可以告诉别人自己的打算，不能据此断定约好了或没约好。想突出安排已落实，可以用现在进行时。听到对方有需要再接下事情，常用 will。",
      examples:[["I*’m going to meet* Sam tomorrow.","我打算明天见山姆。"],["I*’m meeting* Sam tomorrow.","我明天和山姆见面。侧重已经有安排。"],["We need a map. — I*’ll bring* one.","我们需要地图。——我来带一张。"]]}
  ]
} as const;
