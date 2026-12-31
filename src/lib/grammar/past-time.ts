import type {PairStep} from "./practice";

export const pairsT03:Record<number,PairStep>={
  3:{choices:["moveed","moved","move"],correct:"moved",label:"补上搬家的过去式",nextLabel:"再说搬了两个箱子",
    hint:"move 的末尾已经有 e。先想想 arrive 是怎么变的。"}
};
export const aidsT03={
  0:{gloss:"early 早 · yesterday 昨天",wordHints:{was:"说的是你。you 就算只指一个人，也和 we 一样搭配。",are:"这个搭配适合现在。昨天已经过去了。"}},
  1:{gloss:"only 只有 · office 办公室 · last night 昨晚"},
  2:{gloss:"wait 等候 · for ten minutes 持续十分钟",wordHints:{waitted:"wait 里的 ai 一起读，不能只看最后的 t 就双写。"}},
  3:{gloss:"move 搬家 · carry 搬运 · box 箱子",wordHints:{"moved / carryed":"carry 的 y 前是辅音字母 r，回想一下 try。"}},
  4:{gloss:"stop 停下",wordHints:{stoped:"stop 和 plan 结尾的条件相同，别漏掉双写。"}},
  5:{gloss:"train 火车 · leave 离开、发车",wordHints:{leaved:"表达离开，leave 的过去式不按加 -ed 这条规则变。"}}
};
export const lessonT03={
  title:"一般过去时",steps:5,cover:["Past simple","昨晚，","怎么回家的？"],
  goal:"用 was、were 和动词过去式讲一次经历，能自己写出常见的规则变化。",
  topics:[["you 和过去式的搭配",1,"were"],["说明当时在哪儿",1,"singular"],["直接加 -ed",2,"train"],
    ["末尾是 e 或 y",2,"arrive"],["单音节词的双写",2,"stop"],["查不规则过去式",3,"travel"]],
  summary:[
    {heading:"说过去的状态和发生的事",rule:"时间可以在前文交代。be 的过去式随主语变。I、he、she、it 和单数名词用 was，you、we、they 和复数名词用 were。普通动词的过去式不因主语变化。",
      examples:[["I *was* at the station.","我当时在车站。"],["You *were* there too.","你当时也在那儿。"],["We *missed* the train.","我们没赶上火车。"]]},
    {heading:"规则变化先看词尾",rule:"多数动词加 -ed。末尾已有 e，通常只加 -d。末尾是辅音字母加 y，通常把 y 改成 i 再加 -ed。元音字母加 y，保留 y。",
      examples:[["miss → miss*ed*","错过。直接加 -ed。"],["arrive → arrive*d*","到达。末尾已有 e。"],["try → tr*ied*","尝试。y 前是 r。"],["play → play*ed*","玩。y 前是 a。"]]},
    {heading:"双写与不规则变化",rule:"像 stop、plan 这样的单音节规则动词，末尾一个元音字母读短音，后面只有一个辅音字母，通常双写最后的辅音字母再加 -ed。w、x、y 不按这条双写。不规则动词查过去式一栏。",
      examples:[["plan → plan*ned*","计划。双写 n 再加 -ed。"],["We *took* a bus.","我们坐了公交车。take 的过去式是 took，过去分词是 taken。"],["We *went* home.","我们回家了。go 的过去式是 went。"]]}
  ]
} as const;

export const pairsT04:Record<number,PairStep>={
  1:{choices:["Was","Does","Did"],correct:"Did",label:"先选提问的词",nextLabel:"再选离开的形式",
    hint:"要问过去发生过的动作。leave 是普通动词，需要借助动词来提问。"}
};
export const aidsT04={
  0:{gloss:"at home 在家 · last night 昨晚",wordHints:{Was:"you 对应哪一个过去式？",Did:"后面只有地点。原句里就有能直接提问的 be。"}},
  1:{gloss:"leave 离开 · early 提前",wordHints:{"Did / left":"句首已经有 Did。不要在后面再表示一次过去。"}},
  2:{gloss:"call 打电话",wordHints:{"didn’t called":"didn’t 已经交代了过去。原来加上的词尾还需要吗？"}},
  3:{gloss:"shop 商店 · open 开着的 · last Friday 上周五"},
  4:{gloss:"watch the game 看比赛"},
  5:{gloss:"busy 忙的"}
};
export const lessonT04={
  title:"过去时的否定与疑问",steps:4,cover:["Past questions","她迟到了吗？","先问清楚。"],
  goal:"判断该移动 was、were 还是借 did，能把过去的陈述改成问句和否定句。",
  topics:[["用 be 提问",0,"front"],["Did 与动词原形",1,"help"],["普通动词的否定",2,"didNot"],
    ["be 的否定",2,"wasNot"],["听问句给简答",3,"museum"],["换主语再提问",0,"plural"]],
  summary:[
    {heading:"先看肯定句里有没有 was 或 were",rule:"这类句子直接把 was 或 were 提到主语前，句尾加问号。否定时位置不变，后面加 not。was not 和 were not 常缩写为 wasn’t 和 weren’t。",
      examples:[["*Was* she late?","她迟到了吗？原句是 She was late."],["She *wasn’t* late.","她没迟到。"],["*Were* they late?","他们迟到了吗？主语换成 they，仍要选 were。"]]},
    {heading:"普通动词用 did 承担过去",rule:"一般疑问句用 Did + 主语 + 动词原形。否定用主语 + did not（didn’t）+ 动词原形。规则、不规则变化都要还原。",
      examples:[["She *took* the bus.","她坐了公交车。"],["*Did* she *take* the bus?","她坐公交车了吗？took 还原为 take。"],["She *didn’t miss* the train.","她没错过火车。missed 还原为 miss。"]]},
    {heading:"简答要跟着问句和说话人",rule:"用 be 提问就用 be 回答，按回答者的主语选 was 或 were。用 did 提问就用 did 或 didn’t 回答。",
      examples:[["Was she late? — No, she *wasn’t*.","她迟到了吗？没有。"],["Did you go? — Yes, *I did*.","你去了吗？我去了。"]]}
  ]
} as const;

export const pairsD01:Record<number,PairStep>={
  4:{choices:["stops","stopped","stop"],correct:"stopped",label:"先核对上学期的路线",nextLabel:"再写现行停靠点",
    hint:"上学期已经结束了。即使当时每天都停在这里，时间也还在过去。"}
};
export const aidsD01={
  0:{gloss:"café 咖啡馆 · open 开门",wordHints:{opened:"你选了过去式。指南要告诉新同学现在几点能去。",open:"一般现在时的方向对了。注意主语是单数。"}},
  1:{gloss:"last year 去年 · every day 每天"},
  2:{gloss:"arrive 到达 · late 迟到、晚点"},
  3:{gloss:"pool 泳池 · close 关门 · last summer 去年夏天"},
  4:{gloss:"last term 上学期 · stop 停靠 · library 图书馆"}
};
export const lessonD01={
  title:"一般现在与一般过去",steps:4,cover:["Present or past","图书馆开门，","九点还是十点？"],
  goal:"读懂现在的常规、过去的习惯与过去的一次事件，知道该到哪一句找时间。",
  topics:[["现行规定",0,"first"],["过去也会重复",0,"repeat"],["从上句找时间",2,"ask"],
    ["判断记录能证明什么",1,"compare"],["从旧记录回到现状",3,"article"]],
  summary:[
    {heading:"每一天，先问是哪段时间里的每一天",rule:"一般现在时可以介绍目前的常规。已经过去的一段时间里，习惯和单次事件都可以用一般过去时。every day 表示频率，单凭它无法选择时态。",
      examples:[["The library *opens* at nine.","图书馆九点开门。这是现行安排。"],["It *opened* at ten every day last winter.","去年冬天每天十点开门。只说那段时间，今天变没变还不清楚。"]]},
    {heading:"时间可以从上文接过来",rule:"问题里的日期能给回答提供背景。出现新的时间背景时，重新判断动词要用哪种形式。",
      examples:[["What happened *on Friday*? — The doors *opened* late.","周五发生了什么？那天开门晚了。"],["We *open* at nine now.","我们现在九点开门。话题回到了现行规定。"]]}
  ]
} as const;
