import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const twelfthLessons={
  L01:{
    title:"情态动词组",steps:3,cover:["Who can help?","谁会修，","谁还得等一等？"],
    goal:"在肯定句中找到情态动词和它带出的动作，读出完整动词组，知道后面的动词为什么用原形。",
    topics:[["辨认能力",0,"first"],["圈出完整的要求",0,"joined"],["第三人称单数",1,"plain"],["正在发生的活动",2,"talk"],["动词组的终点",2,"whole"]],
    summary:[
      {"heading":"情态动词改变说话的意思","rule":"can、may、might、must 等放在主要动作前，能表达能力、可能性、要求等。读完整动词组时，要带上情态动词，不把动作的对象也圈进去。","examples":[["Ben *can fix* the projector.","本会修投影仪。"]]},
      {"heading":"后面紧接动词原形","rule":"情态动词不随第三人称单数加词尾，后面直接接原形，不加 to。若说正在发生的动作，紧跟情态动词的是原形 be，再接动词的 -ing 形式。","examples":[["Mia *can check* tickets.","米娅会检查门票。"],["He *may be talking* to a visitor.","他可能正在和一位参观者说话。"]]}
    ]
  },
  U01:{
    title:"能力、许可与请求",steps:3,cover:["Can I borrow it?","同一句能不能，","是在问谁帮忙？"],
    goal:"从场景和动作执行者分辨 can 的能力、许可与请求，能用 could 和 may 得体地开口。",
    topics:[["申请许可",0,"formal"],["读懂能力",0,"able"],["礼貌的请求",1,"polite"],["明确行动者",1,"request"],["自己开口",1,"softer"]],
    summary:[
      {"heading":"先判断说话的目的","rule":"can 可以问能力，也能征求许可或提出请求。先看动作由谁做，再看情境。Can you …? 有时需要说明本领，有时对方在等你帮忙。","examples":[["*Can you* take a picture of me?","能帮我拍张照吗？"]]},
      {"heading":"选择合适的语气","rule":"Can I …? 和 May I …? 都可询问许可，后者往往更正式。Could you …? 常让请求听起来更委婉，不一定在说过去。","examples":[["*May I* use your camera?","我可以用一下你的相机吗？"],["*Could you* take a picture of me?","可以帮我拍张照吗？"]]}
    ]
  },
  U02:{
    title:"建议与必要性",steps:3,cover:["Before you sign up","报名清单上，","哪些是硬要求？"],
    goal:"区分 should 的建议、must 和 have to 的必要性，按说话目的理解规则和安排。",
    topics:[["给建议",0,"shoes"],["必要的准备",0,"rule"],["第三人称的需要",1,"one"],["过去的需要",1,"yesterday"],["核对规则来源",2,"notice"]],
    summary:[
      {"heading":"建议和要求的力度","rule":"should 加原形常用来建议，must 加原形可以明确提出要求。这里说的是给人安排事情的语境。","examples":[["You *should* wear comfortable shoes.","你最好穿双舒服的鞋。"],["You *must* show your ticket.","你必须出示票。"]]},
      {"heading":"表示需要的另一种说法","rule":"have to 也可表示必须。一般现在时第三人称单数用 has to，过去的必要性常用 had to。must 和 have to 都能谈同一项规定，不能只凭词形判断是谁定的。","examples":[["Mia *has to* leave at seven.","米娅得七点出发。"],["We *had to* leave at six.","我们当时得六点出发。"]]}
    ]
  },
  L02:{
    title:"推测与义务",steps:3,cover:["Lights in the hall","灯还亮着，","这是规定还是推测？"],
    goal:"结合证据和说话场合读懂 must，能区分要求别人做事与推测事情很可能属实。",
    topics:[["判断规定",0,"outside"],["合理推测",1,"light"],["找到依据",1,"applause"],["同一结构不同语境",2,"here"],["判断确定程度",1,"evidence"]],
    summary:[
      {"heading":"要求别人遵守","rule":"规定、指令中的 must 常表示必须。先找需要遵守要求的人和动作。","examples":[["Visitors *must leave* bags outside.","参观者必须把包放在外面。"]]},
      {"heading":"根据线索推测","rule":"must 也可以表示把握很大的肯定推测。前文常出现支持推测的证据，结论仍可能有误。不要用 must 后面是不是 be 来区分两种用法。","examples":[["Someone *must be* inside.","里面一定有人。"]]}
    ]
  },
  K07:{
    title:"否定范围",steps:3,cover:["What did she agree to?","没有同意打电话，","还是同意不打？"],
    goal:"沿着 not 找它否定的动作或成分，判断事情没发生、承诺没作出和承诺不做之间的差别。",
    topics:[["承诺是否存在",0,"first"],["还原否定位置",0,"second"],["成分的对比",1,"item"],["圈出时间对比",1,"day"],["不添加原因",2,"report"]],
    summary:[
      {"heading":"动作之间，否定放在哪里很重要","rule":"did not 加原形可以否定前面的动作。agree 或 promise 后接 not to 加原形，表示同意或承诺不做后面的动作。","examples":[["Mia *didn’t agree* to stay.","米娅没有同意留下。"],["Mia agreed *not to stay*.","米娅同意不留下。"]]},
      {"heading":"否定一个成分或整件事","rule":"not 可以只排除一个时间、地点或对象。完整否定句还要结合上下文理解，不能据此补出具体原因、其他人或另一个日期。","examples":[["We need a driver, *not a guide*.","我们要司机，不要导游。"]]}
    ]
  },
  L03:{
    title:"情态与否定",steps:3,cover:["At the exhibition","可以不带，","还是带了就违规？"],
    goal:"从规定和证据区分禁止、没有必要与推断不可能，读懂 mustn’t、don’t have to 和 can’t。",
    topics:[["理解禁止",0,"water"],["读懂不必",0,"book"],["第三人称单数",1,"free"],["证据与推断",2,"impossible"],["自己写规定",2,"ban"]],
    summary:[
      {"heading":"禁止和不必不能互换","rule":"规定中 mustn’t 或 must not 表示禁止。don’t have to 表示没有义务做，仅凭这句话不能推出禁止。第三人称单数用 doesn’t have to。","examples":[["You *mustn’t* bring drinks inside.","禁止携带饮料入内。"],["She *doesn’t have to* buy a ticket.","她不必买票。"]]},
      {"heading":"can’t 可以表示不允许，也能表示不可能","rule":"在规定中 can’t 可以禁止某种行为。根据证据作判断时，它可以表示某种情况不可能成立。先听语境再选译法。","examples":[["That *can’t be* Ben.","那不可能是本。"],["You *can’t park* here.","这里不准停车。"]]}
    ]
  },
  L04:{
    title:"情态完成式",steps:3,cover:["The missing train","火车按说该到了，","能写已到站吗？"],
    goal:"结合证据、时刻表和事后评价，读懂情态动词加 have 和过去分词的不同意思。",
    topics:[["对过去作推测",0,"metro"],["把握的大小",0,"maybe"],["据计划判断",1,"arrival"],["事后评价",1,"checked"]],
    summary:[
      {"heading":"把推测指向先前的事","rule":"情态动词加 have 和过去分词可回看更早的事。must have done 常表示把握大的推测，might have done 常表示一种可能。两者本身都不等于亲眼证实。","examples":[["She *might have taken* the subway.","她可能坐了地铁。"]]},
      {"heading":"should have done 要看语境","rule":"根据计划说按理应该已经发生，是预期。回头评价做法时可表示本应该做，常暗示没做。不能脱离上下文断定实际结果。","examples":[["The train *should have arrived* by now.","按理火车现在应该到了。"],["We *should have checked* the platform.","我们本该查一下站台的。"]]}
    ]
  },
  D07:{
    title:"被动语态",steps:4,cover:["A delivery notice","知道包裹寄出了，","知道是谁寄的吗？"],
    goal:"从主语的角色理解被动语态，能用 be 加过去分词讲述一次动作，不擅自添加执行者。",
    topics:[["谁做动作",0,"agent"],["过去的单复数",1,"many"],["现在的惯例",1,"every"],["不猜执行者",2,"unknown"],["切换叙述角度",0,"passive"]],
    summary:[
      {"heading":"被动句从动作的承受者说起","rule":"典型被动结构是 be 加过去分词。用被动说同一件事时，动作的实际发出者不变。要交代是谁做的，可用 by 引出。","examples":[["The parcel *was sent by Ben*.","包裹是本寄出的。"]]},
      {"heading":"时间和单复数体现在 be 上","rule":"一般现在时用 am、is、are，一般过去时用 was、were。过去分词不随主语变化。规则形式如 collect → collected，不规则形式如 send → sent。","examples":[["Two parcels *were sent* yesterday.","昨天寄出了两个包裹。"],["The mail *is collected* every morning.","每天早上都有人收邮件。"]]},
      {"heading":"不要补出未知的人","rule":"被动句允许不提动作发出者。在寄送场景中，to 引出接收者，by 可引出执行者。","examples":[["A card was sent *to Mia*.","一张卡片寄给了米娅，没说是谁寄的。"]]}
    ]
  },
  D08:{
    title:"复杂被动动词组",steps:3,cover:["The repair log","已经检查了，","还是要求去检查？"],
    goal:"把被动动作和外层的完成、情态意思一起读懂，能找到完整动词组。",
    topics:[["区分惯例与进度",0,"routine"],["找齐完成和被动",0,"shape"],["情态动词后接原形",1,"need"],["检查不等于通过",0,"result"],["从要求变成记录",1,"side"]],
    summary:[
      {"heading":"完成和被动可以同时表达","rule":"现在完成时的被动用 have 或 has 加 been，再接动作的过去分词。been 是 be 的过去分词，不能漏掉。由主语决定 have 或 has。","examples":[["Both microphones *have been checked*.","两支话筒都检查过了。"]]},
      {"heading":"要求接受某个动作","rule":"情态动词后接原形 be，再接过去分词。must be checked 说的是必须检查，不能据此确认已经检查。","examples":[["The microphone *must be checked*.","话筒必须接受检查。"]]}
    ]
  },
  U03:{
    title:"双宾语和短语动词的被动",steps:2,cover:["A place to stay","谁收到了钥匙，","谁来照看小狗？"],
    goal:"认出 give 引出的两种常见被动表达，读被动句时能保留 look after 等固定搭配。",
    topics:[["谁收到了东西",0,"person"],["从物品说起",0,"item"],["保留搭配",1,"hold"],["区分形式",0,"base"]],
    summary:[
      {"heading":"give 的被动可以从两处说起","rule":"give someone something 可以从接收者说起，也可从物品说起并用 to 引出接收者。give 的过去分词是 given。能否这样换要看具体动词。","examples":[["*Mia* was given a key.","米娅收到了一把钥匙。"],["A key was given *to Mia*.","一把钥匙交给了米娅。"]]},
      {"heading":"变被动时保留完整搭配","rule":"look after 表示照看，变成被动后仍须保留 after。理解动作时将搭配一起读，不把介词误当作可删的尾巴。take care of 变成被动时也要保留 of。","examples":[["The dog was *looked after* by Mia.","小狗由米娅照看。"]]}
    ]
  },
  U04:{
    title:"被动与状态",steps:3,cover:["At the gate","门是关着的，","还是被人关上的？"],
    goal:"从报道动作或描写当时状况的语境，判断 be 加过去分词在这句话里侧重什么。",
    topics:[["动作还是状态",0,"guard"],["现场描述",1,"arrival"],["保留两种读法",1,"same"]],
    summary:[
      {"heading":"看叙述在回答哪个问题","rule":"be 加过去分词有时表示某个动作落在主语上，有时侧重主语当时的状态。能看见执行者、动作过程等，通常支持动作读法。","examples":[["The gate was closed *by the guard* at eight.","门在八点由保安关上了。"]]},
      {"heading":"从语境找状态线索","rule":"still、表示保持的动词和对现场的描写可以提示状态。单独一句缺少上下文时，保留不同读法，不凭有没有 by 硬判。","examples":[["The gate was *still closed*.","门还关着。"]]}
    ]
  },
  K08:{
    title:"部分否定与全部否定",steps:3,cover:["A team of four","并非人人都通过，","有几人通过了？"],
    goal:"区分 not all 和 none 的范围，不把「并非全部」理解成确定的人数，能看出有歧义的表达。",
    topics:[["并非全部",0,"partial"],["明确的数量",1,"none"],["区分语气和字面",0,"zero"],["准确写通知",2,"fix"],["找否定的范围",0,"notAll"]],
    summary:[
      {"heading":"not all 否定的是「全部」","rule":"not all 表示至少有一人或一项不符合。日常常暗示部分符合，严格按字面不能由它推出具体人数，也不能保证一定有人符合。","examples":[["*Not all* four students passed.","四位同学并非都通过了。"]]},
      {"heading":"none 表示一个也没有","rule":"none of 后接明确的一组人或事物，指这组中没有一个符合。All … not … 有时容易产生两种读法，应根据本意改写。","examples":[["*None of* the four students passed.","四位同学一个都没通过。"]]}
    ]
  },
  K09:{
    title:"双重否定",steps:2,cover:["A careful reply","说「并不少见」，","就是非常普遍吗？"],
    goal:"分清否定词和词内的否定意思，读出双重否定可能保留的余地，避免机械加强语气。",
    topics:[["由里到外读",0,"inside"],["保留说话分寸",0,"difference"],["判断可能性",1,"possible"]],
    summary:[
      {"heading":"先辨认词里的否定","rule":"uncommon 是不常见，impossible 是不可能。外面再加 not 时，先理解原词，再判断整句话排除了什么。","examples":[["It’s *not impossible*.","这并非不可能。"]]},
      {"heading":"别自动加重语气","rule":"not uncommon 常表示并不少见。双重否定可以委婉，也可在特定语境中加强语气。没有额外依据时，译文不擅自加入「非常」「一定」等程度。","examples":[["Delays are *not uncommon*.","延误并不少见。"]]}
    ]
  },
  K10:{
    title:"带否定意义的副词与限定词",steps:3,cover:["A tight schedule","还剩一点时间，","还是来不及了？"],
    goal:"结合行动判断 rarely、hardly ever 和 little 的否定倾向，区分 little、a little 以及表示大小的 little。",
    topics:[["判断低频",0,"seldom"],["完整的频率表达",0,"hardly"],["用行动读数量",1,"some"],["否定倾向",1,"little"],["大小还是数量",2,"cat"]],
    summary:[
      {"heading":"低频不一定是零次","rule":"rarely 表示很少，hardly ever 表示几乎从不，都自带否定倾向，通常不用再加 not。never 才直接表达从不。","examples":[["I *hardly ever* take a taxi.","我几乎不打车。"]]},
      {"heading":"little 和 a little 的侧重","rule":"接不可数名词时，little 常强调少得不够，a little 常强调还有一些。没有固定数量界线，要结合后续行动和语境。","examples":[["We have *little time*.","我们没多少时间了。"],["We have *a little time*.","我们还有一点时间。"]]},
      {"heading":"表示个头的 little","rule":"在 a little cat 这类表达里，a 和单数可数名词搭配，little 是形容词，表示小。","examples":[["A *little* cat is sleeping.","一只小猫在睡觉。"]]}
    ]
  }
} as const;

export type TwelfthUnit=keyof typeof twelfthLessons;
export const twelfthPractice:Record<TwelfthUnit,PracticeGuide>={
  L01:{"aids":{"0":{"gloss":"drive 驾驶 · van 厢式车"},"1":{"gloss":"badge 证件 · wear 佩戴"},"2":{"gloss":"open 打开"},"3":{"gloss":"wait 等待 · outside 外面"},"4":{"gloss":"upstairs 楼上"}},"selection":{"1":{},"4":{}}},
  U01:{"aids":{"0":{"gloss":"sit 坐"},"1":{"gloss":"swim 游泳"},"2":{"gloss":"pass 递 · salt 盐"},"3":{"gloss":"carry 拿 · bag 包"},"4":{"gloss":"check 核对 · address 地址"}},"selection":{"3":{}},"special":{"4":"neutralOrder"}},
  U02:{"aids":{"0":{"gloss":"bring 带 · pen 笔"},"1":{"gloss":"arrive early 早到 · sign in 签到"},"2":{"gloss":"gallery 画廊"},"3":{"gloss":"change the date 改日期"},"4":{"gloss":"wear a badge 戴证件"}},"selection":{"3":{}}},
  L02:{"aids":{"0":{"gloss":"driver 司机 · gate 大门"},"1":{"gloss":"cake 蛋糕"},"2":{"gloss":"umbrella 雨伞 · drip 滴水"},"3":{"gloss":"everyone 所有人"},"4":{"gloss":"be home 在家"}}},
  K07:{"aids":{"0":{"gloss":"promise 承诺 · go out 外出"},"1":{"gloss":"park 停车"},"2":{"gloss":"lamp 灯 · desk 书桌"},"3":{"gloss":"Monday 周一 · Sunday 周日"},"4":{"gloss":"shop 商店 · open 营业"}},"special":{"1":"neutralOrder"},"selection":{"3":{}}},
  L03:{"aids":{"0":{"gloss":"touch 触摸 · painting 画作"},"1":{"gloss":"pen 笔"},"2":{"gloss":"wait in line 排队"},"3":{"gloss":"yours 你的"},"4":{"gloss":"take photos 拍照"}}},
  L04:{"aids":{"0":{"gloss":"rain 下雨 · last night 昨晚"},"1":{"gloss":"forget → forgot → forgotten 忘记"},"2":{"gloss":"parcel 包裹 · noon 中午"},"3":{"gloss":"save 保存 · file 文件"}},"selection":{"0":{}}},
  D07:{"aids":{"0":{"gloss":"fix 修理"},"1":{"gloss":"sell → sold → sold 卖出"},"2":{"gloss":"lock → locked 锁上"},"3":{"gloss":"invitation 邀请函"},"4":{"gloss":"take → took → taken 拍摄"}},"selection":{"0":{}},"special":{"4":"neutralOrder"}},
  D08:{"aids":{"0":{"gloss":"screen 屏幕 · clean 清洁"},"1":{"gloss":"install 安装 · upstairs 楼上"},"2":{"gloss":"switch off 关掉"},"3":{"gloss":"brakes 刹车 · test 测试"},"4":{"gloss":"camera 摄像机 · repair 维修"}},"selection":{"1":{}}},
  U03:{"aids":{"0":{"gloss":"certificate 证书"},"1":{"gloss":"ticket 票"},"2":{"gloss":"animal 动物"},"3":{"gloss":"map 地图"}},"special":{"1":"neutralOrder"},"selection":{"2":{}}},
  U04:{"aids":{"0":{"gloss":"lock 锁上 · student 学生"},"1":{"gloss":"library 图书馆"},"2":{"gloss":"door 门 · lock 锁"}},"selection":{"0":{}}},
  K08:{"aids":{"0":{"gloss":"seat 座位 · free 空着的"},"1":{"gloss":"parcel 包裹 · damaged 破损的"},"2":{"gloss":"everyone 每个人 · agree 同意"},"3":{"gloss":"light 灯 · on 亮着"},"4":{"gloss":"bus 公交车 · stop 停靠"}},"selection":{"4":{}}},
  K09:{"aids":{"0":{"gloss":"error 错误 · common 常见的"},"1":{"gloss":"such 这样的 · request 请求 · unusual 不寻常的"},"2":{"gloss":"win 获胜"}}},
  K10:{"aids":{"0":{"gloss":"eat out 外出吃饭"},"1":{"gloss":"watch TV 看电视"},"2":{"gloss":"water 水 · make tea 泡茶"},"3":{"gloss":"question 问题"},"4":{"gloss":"bird 鸟 · land 落下"}},"selection":{"1":{}}}
};

export const twelfthArt:Record<TwelfthUnit,Illustrations>={
  L01:{
    
  },
  U01:{
    allow:{"kind":"role","items":["我来用","你来决定"]},
    request:{"kind":"role","items":["我提出请求","你来拍照"]}
  },
  U02:{
    compare:{"kind":"pair","items":["建议","should","要求","must"]},
    bookZh:{"kind":"follow","rows":[0,1],"at":[1.8]},
    both:{"kind":"follow","rows":[0,1,0,1],"at":[2.24,3.77,6.11]}
  },
  L02:{
    guess:{"kind":"link","items":["灯亮着 · 有脚步声","里面一定有人"]},
    people:{"kind":"link","items":["热烈的掌声","推测观众很喜欢"]}
  },
  K07:{
    firstZh:{"kind":"split","items":["没有同意","留下来"]},
    secondZh:{"kind":"split","items":["已经同意","不留下来"]},
    contrast:{"kind":"follow","rows":[0,1],"at":[4.3]},
    benZh:{"kind":"split","items":["本已承诺","今晚不打"]}
  },
  L03:{
    bookZh:{"kind":"split","items":["不要求","自己决定"]},
    optional:{"kind":"pair","items":["自己带","可以","不带","也可以"]},
    close:{"kind":"link","items":["只在周末开放","周三不可能开"]}
  },
  L04:{
    expect:{"kind":"time","anchor":81,"label":"九点十分","events":[{"start":36,"end":36,"label":"预计九点到","future":true}]},
    regretZh:{"kind":"link","items":["已经扑空","反省先前的做法"]}
  },
  D07:{
    active:{"kind":"role","items":["本","寄出","包裹"]},
    received:{"kind":"role","items":["本","寄出","包裹"]},
    passive:{"kind":"role","items":["本","寄出","包裹"]},
    agent:{"kind":"role","items":["本","寄出","包裹"]},
    unknownZh:{"kind":"role","items":["寄件人未说明","寄出","你的包裹"]},
    to:{"kind":"role","items":["寄件人待查","寄给","米娅"]},
    summary:{"kind":"role","items":["丽莎","寄给","本"]}
  },
  D08:{
    side:{"kind":"pair","items":["记录","has been","要求","must be"]}
  },
  U03:{
    baseZh:{"kind":"role","items":["本","给钥匙","米娅"]},
    gift:{"kind":"role","items":["米娅","给礼物","本"]}
  },
  U04:{
    guard:{"kind":"role","items":["保安","关上","大门"]},
    act:{"kind":"time","anchor":61,"label":"昨晚八点","events":[{"start":61,"end":61,"label":"关门"}]},
    state:{"kind":"time","anchor":73,"label":"到达时","events":[{"start":13,"end":82,"label":"关着","soft":true}]}
  },
  K08:{
    start:{"kind":"set","count":4,"chosen":[],"label":"四位报名者"},
    all:{"kind":"set","count":4,"chosen":[1,2,3,4],"label":"四人都通过"},
    three:{"kind":"set","count":4,"chosen":[1,2,3],"label":"三人通过"},
    notAll:{"kind":"set","count":4,"chosen":[1,2,3],"label":"有一位没通过"},
    two:{"kind":"set","count":4,"chosen":[1,2],"label":"两人通过也符合"},
    race:{"kind":"set","count":5,"chosen":[1,2,3,4],"label":"一种可能 · 四人跑完"},
    zero:{"kind":"set","count":5,"chosen":[],"label":"仅看字面也不能排除"},
    noneZh:{"kind":"set","count":4,"chosen":[],"label":"零人通过"},
    guests:{"kind":"set","count":6,"chosen":[],"label":"零人到场"}
  },
  K09:{
    outside:{"kind":"split","items":["并非","不常见"]}
  },
  K10:{
    milk:{"kind":"follow","rows":[0,1],"at":[2.18]}
  }
};
