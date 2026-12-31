import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const fourteenthLessons={
  F05:{
    title:"whose 表所属",steps:3,cover:["The missing bag","要找的是人，","怎么先说起了包？"],
    goal:"用 whose 加名词表示所属，分清被描述的对象、属于它的东西，以及从句里真正发生变化的事物。",
    topics:[["连接所属",0,"which"],["物体的部分",1,"word"],["圈出完整主语",0,"inside"],["还原动作对象",2,"found"],["避免重复",2,"end"]],
    summary:[
      {"heading":"whose 连接所属关系","rule":"whose 后接名词，表示前面的人或事物与该名词的所属、亲属、部分等关系。还原成短句时，可按语境换成 his、her、its、their 等。","examples":[["I spoke to a boy *whose bag* was missing.","我和一个丢了包的男孩说过话。"],["We saw a house *whose roof* was damaged.","我们看见一栋屋顶破损的房子。"]]},
      {"heading":"连同名词判断句中作用","rule":"whose 加名词可以作从句主语，也可以作宾语。已有 whose，就不用在同一名词前再加 his、her 等。","examples":[["This is the boy *whose bag* we found.","我们找到的包就是这个男孩的。"]]}
    ]
  },
  F06:{
    title:"关系副词",steps:3,cover:["A place we know","同一个公园，","为什么有两种说法？"],
    goal:"把从句还原成短句，判断前面的名词表示动作对象，还是动作发生的地点、时间或原因。",
    topics:[["还原地点",0,"where"],["还原宾语",0,"visitZh"],["时间线索",1,"then"],["看原因",2,"reasonZh"],["同一个时间名词",1,"chosen"]],
    summary:[
      {"heading":"看从句中缺哪一种关系","rule":"where 常相当于在某地，when 常相当于在某时，why 常接在 reason 后说明原因。这些关系副词在从句中作状语。","examples":[["the park *where* we met","我们见面的公园"],["the day *when* we met","我们见面的那一天"]]},
      {"heading":"名词也可以直接作宾语","rule":"若能把名词直接放回动词后作宾语，考虑 that、which 等关系代词。在这里的限定用法中，宾语关系代词也可省去。","examples":[["the park *we visited*","我们参观过的公园"],["the reason *he gave*","他给出的理由"]]}
    ]
  },
  F07:{
    title:"介词与关系代词",steps:3,cover:["A formal reply","说话的对象，","前面那个小词去哪儿了？"],
    goal:"以 speak to、work with 和 sit on 为例，比较介词留在从句里和移到关系代词前的写法。",
    topics:[["保留介词",0,"short"],["介词后指人",1,"front"],["介词后指物",2,"read"],["还原搭配",1,"worked"]],
    summary:[
      {"heading":"先还原原来的搭配","rule":"在这些限定性定语从句里，介词留在后面时，作介词宾语的关系代词可省。先还原 speak to someone、work with someone 等，再判断介词。","examples":[["the librarian I spoke *to*","和我说过话的管理员"]]},
      {"heading":"介词前置时保留关系代词","rule":"正式表达中，介词紧跟的关系代词指人常用 whom，指物用 which。不能在这个位置省略关系代词或用 that。并非所有固定短语都能照搬前移。","examples":[["the colleague *with whom* I worked","和我共事的那位同事"],["the chair *on which* I sat","我坐过的椅子"]]}
    ]
  },
  F08:{
    title:"限定与补充说明",steps:3,cover:["The reading club","这条通知，","究竟发给谁？"],
    goal:"在已知的群体中，分清定语从句是在筛出一部分，还是给已确定的对象补充背景。",
    topics:[["找出条件",0,"scope"],["谁能确定人数",0,"warning"],["补充信息",1,"drop"],["补充从句的宾语",2,"rule"],["标点对应含义",1,"more"]],
    summary:[
      {"heading":"限定用法先确定指谁","rule":"从句帮助确定所指对象或范围，通常不用逗号隔开。范围可能碰巧包含全体，实际人数要看上下文。","examples":[["Members *who booked seats* will get tickets.","订了座的成员能拿到票。"]]},
      {"heading":"补充用法不再筛人","rule":"对象已经明确，从句增加背景。书面语中用逗号隔开，放在句中要有成对的逗号。常用 who、whom、which、whose 等，不用 that，也不直接省略关系代词。","examples":[["Our four members, *who booked seats*, will get tickets.","我们的四位成员都能拿到票，他们都预订了座位。"],["I returned this book, *which I borrowed on Monday*.","我还了这本书，书是我周一借的。"]]}
    ]
  },
  F09:{
    title:"which 指代前述情况",steps:3,cover:["What was unexpected?","让人吃惊的，","到底是哪件事？"],
    goal:"结合后面所说的事情判断 which 是补充某个名词，还是评论整个情况。信息不足时保留不同理解。",
    topics:[["定位物品",0,"explain"],["前面一件事",1,"whole"],["别按距离猜",1,"reason"],["证据不足",2,"amb"]],
    summary:[
      {"heading":"用后文的意思检验指向","rule":"逗号后的 which 可以补充一个名词。试着用这个名词作后面分句的主语，看地点、颜色、尺寸等描述是否说得通。","examples":[["I found my ticket, *which was in my bag*.","我找到了票，票在包里。"]]},
      {"heading":"也能评论前面一整件事","rule":"which 还可以指代前面分句表达的情况。试着换成「这件事」再理解结果或评价。两种都合理时结合语境，必要时改写。","examples":[["The train arrived late, *which surprised us*.","火车晚点了，这让我们很意外。"]]}
    ]
  },
  F10:{
    title:"分隔式定语从句",steps:2,cover:["Who sent the message?","离得最近的名词，","就是它说的吗？"],
    goal:"跨过中间的地点短语，用单复数和语义确认关系从句描述谁。线索不足时不强行选定。",
    topics:[["跨过地点",0,"agree"],["邻近名词也可能合适",1,"one"],["证据是否唯一",1,"unclear"],["写清指向",0,"fix"]],
    summary:[
      {"heading":"从句不一定紧贴它描述的名词","rule":"地点等成分可能把名词和修饰它的从句隔开。先问哪个名词能符合从句的意思，再核对形式。","examples":[["I saw *two students* near the gate who were wearing red hats.","我在门口附近看见两个戴红帽子的学生。"]]},
      {"heading":"关系词作主语时核对单复数","rule":"从句中的谓语要和它所描述的名词在数上配合。若关系词作宾语，动词则要看从句自己的主语。距离只能提供线索，写作时尽量把描述放近。","examples":[["two players beside *a coach* who was holding a flag","在拿旗的教练旁边的两名队员"]]}
    ]
  },
  U07:{
    title:"关系词选择",steps:3,cover:["An invitation","还是同一个人，","这次能把关系词省掉吗？"],
    goal:"把限定或补充、从句中的空位和关系词用法合起来判断。能有几种说法时，区分可选形式和必须保留的成分。",
    topics:[["动作由谁发出",0,"caller"],["宾语省略",0,"can"],["补充背景",1,"met"],["从句里的所属",2,"try"],["地点还是对象",2,"place"]],
    summary:[
      {"heading":"先确认从句的作用","rule":"限定用法帮助确定对象，补充用法给已知对象增加背景。补充用法中不用 that 引导定语从句，不直接省略关系代词。","examples":[["Anna, *who* we met yesterday, is here.","安娜来了，我们昨天见过她。"]]},
      {"heading":"再还原从句的空位","rule":"指人作主语常用 who，指物作主语常用 which，限定用法常可选 that。关系词自己作主语不能直接省。在限定从句里作动词宾语的关系代词常可省去。","examples":[["the writer *who called us*","给我们打过电话的作家"],["the writer *we called*","我们打过电话的作家"]]},
      {"heading":"所属、地点和时间要看关系","rule":"名词前缺表示谁的，用 whose。地点、时间在从句里作状语，可考虑 where、when。若名词直接作宾语，仍按宾语判断。","examples":[["the theater *where we met*","我们见面的剧场"],["the theater *we visited*","我们参观过的剧场"]]}
    ]
  }
} as const;

export type FourteenthUnit=keyof typeof fourteenthLessons;
export const fourteenthPractice:Record<FourteenthUnit,PracticeGuide>={
  F05:{"aids":{"0":{"gloss":"daughter 女儿"},"1":{"gloss":"enter 进入 · face south 朝南"},"2":{"gloss":"little dog 小狗 · escape 逃走"},"3":{"gloss":"artist 艺术家 · work 作品"},"4":{"gloss":"captain 队长"}},"selection":{"1":{},"2":{}}},
  F06:{"aids":{"0":{"gloss":"office 办公室"},"1":{"gloss":"bridge 桥 · photograph 拍摄"},"2":{"gloss":"summer 夏天 · by the sea 在海边"},"3":{"gloss":"early 早"},"4":{"gloss":"date 日期 · pick 选择"}},"selection":{"2":{}}},
  F07:{"aids":{"0":{"gloss":"manager 经理 · speak to 和…交谈"},"1":{"gloss":"write to 给…写信 · reply 回复"},"2":{"gloss":"work at a desk 在桌前工作"},"3":{"gloss":"work for 为…工作 · artist 艺术家"}}},
  F08:{"aids":{"0":{"gloss":"guest 访客 · badge 证件 · enter 进入"},"1":{"gloss":"nearby 附近"},"2":{"gloss":"guard 保安 · key 钥匙"},"3":{"gloss":"buy 买 · blue 蓝色的"},"4":{"gloss":"player 队员 · stay 留下"}},"selection":{"0":{}}},
  F09:{"aids":{"0":{"gloss":"blue 蓝色"},"1":{"gloss":"miss the bus 没赶上车"},"2":{"gloss":"lose 丢失 · mean 意味着"},"3":{"gloss":"painting 画 · please 使高兴"}},"selection":{"0":{},"1":{}}},
  F10:{"aids":{"0":{"gloss":"nurse 护士 · dress in white 穿白色衣服"},"1":{"gloss":"children 孩子们 · man 男士"},"2":{"gloss":"parent 家长 · smile 微笑"},"3":{"gloss":"musician 乐手 · man 男士"}},"selection":{"0":{}}},
  U07:{"aids":{"0":{"gloss":"nurse 护士 · smile 微笑"},"1":{"gloss":"win a prize 获奖 · recommend 推荐"},"2":{"gloss":"nearby 在附近"},"3":{"gloss":"car key 车钥匙 · missing 不见了"},"4":{"gloss":"house 房子 · buy 买"}},"selection":{"0":{}}}
};

export const fourteenthArt:Record<FourteenthUnit,Illustrations>={
  F05:{
    start:{"kind":"role","items":["男孩","他的包"]},
    which:{"kind":"graft","items":["his","whose","bag"]},
    inside:{"kind":"pair","items":["whose bag","was missing"]},
    womanZh:{"kind":"role","items":["女士","她的儿子"]},
    part:{"kind":"graft","items":["its","whose","roof"]},
    color:{"kind":"role","items":["house","front door"]},
    foundZh:{"kind":"restore","items":["We","found","his bag."]}
  },
  F06:{
    visitZh:{"kind":"restore","items":["We visited","the park","."]},
    meetZh:{"kind":"restore","items":["We met","in the park","."]},
    libraryZh:{"kind":"restore","items":["We studied together","in the library","."]},
    then:{"kind":"restore","items":["We met","on that day","."]},
    chosen:{"kind":"restore","items":["We chose","that day","."]},
    arriveZh:{"kind":"restore","items":["We arrived","on that day","."]},
    end:{"kind":"restore","items":["He gave","a reason","."]}
  },
  F07:{
    short:{"kind":"restore","items":["I spoke","to","the librarian."]},
    front:{"kind":"restore","items":["I spoke","to","the librarian."]},
    worked:{"kind":"restore","items":["I worked","with","the colleague."]}
  },
  F08:{
    intro:{"kind":"set","count":4,"chosen":[1,3],"label":"已预约"},
    scope:{"kind":"set","count":4,"chosen":[1,3],"label":"按预约发入场券"},
    new:{"kind":"set","count":4,"chosen":[1,2,3,4],"label":"四位都已预约"},
    drop:{"kind":"set","count":4,"chosen":[1,2,3,4],"label":"发给四人"},
    confirm:{"kind":"set","count":6,"chosen":[1,2,3,4,5,6],"label":"通知覆盖六人"}
  },
  F09:{
    explain:{"kind":"focus","items":["my ticket","which","补充票的位置"]},
    whole:{"kind":"focus","items":["I found my ticket","which","说的是找回票这件事"]},
    reason:{"kind":"focus","items":["The train arrived late","which","整件事"]}
  },
  F10:{
    agree:{"kind":"focus","items":["two students","who were","两名学生戴帽子"]},
    one:{"kind":"focus","items":["a coach","who was","一位教练拿旗"]},
    compare:{"kind":"focus","items":["two players","who were","两名队员拿旗"]}
  },
  U07:{
    caller:{"kind":"restore","items":["The writer","called","us."]},
    we:{"kind":"restore","items":["We called","the writer","."]},
    final:{"kind":"graft","items":["its","whose","lock"]}
  }
};
