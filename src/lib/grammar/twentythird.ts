import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const twentythirdLessons={
  O01:{
    title:"跨句代词回指",steps:2,cover:["Opening night","两个人在忙，","谁拿着钥匙？"],
    goal:"把代词换回原来的人或物，用数量和动作核对。线索不够时，知道哪里需要再问一句。",
    topics:[["数量与语义",0,"keys"],["分清动作的对象",0,"give"],["线索是否足够",1,"amb"],["把对象换回去",0,"many"]],
    summary:[
      {"heading":"先看代词和动作","rule":"把代词换回前文，核对数量、对象和动作是否都说得通。英语里 they 也可以指单个人，单靠数量有时不能定论。","examples":[["I packed two mugs. *They* both broke.","我装了两个杯子，两个都碎了。"]]},
      {"heading":"按事情的经过判断","rule":"最近的名词未必就是所指。追踪谁做了什么，区分最自然的理解和原文明确给出的信息。","examples":[["Mia took the keys from Zoe. *She* put them away.","米娅从佐伊手里接过钥匙。接着收好钥匙的最可能是米娅。"]]},
      {"heading":"允许信息不足","rule":"两个对象都讲得通，且没有别的线索时，就需要更多上下文。写给别人时可以改用名字。","examples":[["Eva met Nora. *She* was tired.","伊娃遇见了诺拉。只凭这两句，不能确定谁累了。"]]}
    ]
  },
  O02:{
    title:"概括性指代",steps:2,cover:["After work","多出三小时，","是谁的功劳？"],
    goal:"区分代词具体指的对象和它概括的事，用后一句的意思检验自己的理解。",
    topics:[["一句里的变化",0,"shift"],["说法还是事实",0,"term"],["具体对象",1,"place"],["概括一件事",1,"explain"]],
    summary:[
      {"heading":"指一个对象，还是概括一件事","rule":"先找可能的对象和事件，再看下文给它安上了什么动作或特征。this、that 都能接住前文整件事。","examples":[["The shop stayed open late. *This* gave us time to look around.","商店晚些才关门，这让我们有时间逛逛。"],["*This* is the oldest shop in town.","这是镇上最老的店。"]]},
      {"heading":"换回完整意思再检验","rule":"如果一个名词解释不了后文的结果，试着换成「谁做了什么」或「发生了什么变化」。中文可说「这样一来」或直接说出这件事。","examples":[["The rent doubled. *That* forced us to move.","房租翻了一番，我们只好搬家。"]]}
    ]
  },
  O05:{
    title:"篇章转折",steps:2,cover:["Room for everyone","座位翻倍，","大家就都能进吗？"],
    goal:"先说出前文带来的预期，再看后文修正了哪一点。借句子结构分清 however 的两种用法。",
    topics:[["保留前面的事实",0,"expect"],["句中转折",0,"park"],["程度让步",1,"busyZh"],["保留两层意思",1,"end"]],
    summary:[
      {"heading":"转折常常修正的是预期","rule":"前一句仍可能是真的。先想想它让人期待什么，再读 however 所在的分句，看它修正或补充了哪一点。","examples":[["The park is open. The lake, *however*, is closed to swimmers.","公园开放，不过湖里不能游泳。"]]},
      {"heading":"however 加形容词或副词","rule":"引出让步时常表示「无论多么……」。读完让步部分，再找主句里始终成立的结果。不能只靠它在不在句首判断。","examples":[["*However cold* it gets, the shop stays open.","无论多冷，店里都照常营业。"],["*However carefully* we plan, things can go wrong.","无论计划多周密，也可能出岔子。"]]}
    ]
  },
  O06:{
    title:"推论与证据",steps:3,cover:["Outside the bakery","闻到面包香，","就能买了吗？"],
    goal:"分开亲眼看到的事和由此作出的推断，找到支持结论的依据，再检查它能说明到哪一步。",
    topics:[["先结论后证据",1,"basis"],["指向结论",1,"there"],["判断证据的力度",0,"test"],["限制结论的对象",2,"why"]],
    summary:[
      {"heading":"把依据和推论拆开","rule":"直接观察、数据、记录可以作依据。therefore 常引出由此得出的结论，但连接词本身不能证明结论成立。","examples":[["It was sold out. We *therefore* chose another show.","票卖完了，所以我们选了另一场。"]]},
      {"heading":"前后顺序可以调换","rule":"结论可以放在依据前面。问一句「凭什么这样说」，比只记先后顺序可靠。","examples":[["The dog must be nearby. *I can hear it barking.*","狗一定就在附近。我能听见它叫。"]]},
      {"heading":"别让结论超过证据","rule":"留意调查对象、时间、样本大小。两件事一起出现，单凭这一点还不能断定哪件事导致了另一件。","examples":[["*Of the ten diners*, eight liked the soup.","十位受访者中有八位喜欢汤，不能推成所有顾客都喜欢。"]]}
    ]
  },
  O07:{
    title:"转述与观点归属",steps:3,cover:["The night market","同一条新闻，","是谁说太吵？"],
    goal:"把评论还给说话人，区分记者在转述别人的意见，还是自己也作出了判断。",
    topics:[["找来源",1,"restore"],["观点归属",0,"voice"],["明确表态",1,"my"],["不把担忧当结论",2,"scope"]],
    summary:[
      {"heading":"把话还给说话人","rule":"先圈出表示说、认为、担心的词，再找这个动作的主语。作者转述某个观点，本身不代表作者赞同。","examples":[["*Residents say* the market is too noisy.","居民说夜市太吵。这句话交代了居民的意见。"]]},
      {"heading":"插入语也能说明消息来源","rule":"读完主干，把 according to 等引出的来源补回去。留意来源说的是哪一项判断。","examples":[["The lane, *according to cyclists*, is safer.","据骑车的人说，这条车道更安全。"]]},
      {"heading":"作者的立场要有依据","rule":"寻找作者自己表达赞同、保留或反对的地方。转述时也要保留「希望」「担心」这些表示态度的词。","examples":[["*I disagree* with that view.","我不同意那个看法。"]]}
    ]
  },
  O08:{
    title:"判断的确定程度",steps:2,cover:["On the front page","消息一缩短，","口气就变了？"],
    goal:"检查标题有没有把可能写成肯定、把倾向写成一律，或把一点改善写成显著改善。",
    topics:[["判断的分寸",0,"strong"],["频率范围",1,"oftenZh"],["读懂幅度",1,"compare"],["保留倾向",1,"exception"]],
    summary:[
      {"heading":"预测不等于结果","rule":"may、could 等常表示可能。will 在预测中常表达更肯定的判断，但仍然指向未来。结合语境判断，别硬换算成概率。","examples":[["The bus *may* arrive early.","公交车可能早到。"],["The bus *arrived* early.","公交车到早了。"]]},
      {"heading":"倾向允许例外","rule":"tend to、usually 常说通常的情况，不能随意换成 always、every。","examples":[["Trains *tend to* fill up on Fridays.","星期五的火车往往会坐满。"]]},
      {"heading":"程度和把握分开","rule":"slightly、a little 常说明变化的幅度。弄清原句是在说「变了多少」，还是「有没有可能变」。","examples":[["Sales rose *slightly*.","销售额小幅上升。"],["Sales *may* rise.","销售额可能会上升。"]]}
    ]
  },
  O03:{
    title:"比较中的替代",steps:2,cover:["The price tag","这辆车的价格，","该跟什么比？"],
    goal:"还原比较中 that 和 those 代替的名词，检查比较的两端是否同类，单复数是否相合。",
    topics:[["找出被替代的词",0,"how"],["匹配复数",1,"roomsZh"],["不可数名词",1,"serviceZh"],["还原整组表达",0,"restore"]],
    summary:[
      {"heading":"还原比较对象","rule":"比较中的 that 可以替代前文的单数或不可数名词部分，those 常替代复数。还原以后，两端应当比较同类事物。","examples":[["The cost of tea is lower than *that* of coffee.","比较茶和咖啡的成本。that 代替 the cost。"],["Our bags are lighter than *those* on the shelf.","我们的包比架子上的那些包轻。"]]},
      {"heading":"不要被附近名词带偏","rule":"of、in、at 等后面的词常说明归属或位置。先找被省掉的名词，再看它用单数还是复数。","examples":[["The air here is cleaner than *that* in big cities.","这里的空气比大城市的空气干净。比较的是空气。"]]}
    ]
  },
  O04:{
    title:"动词短语替代",steps:2,cover:["My turn","轮到我了，","我要做什么？"],
    goal:"还原 do so 或助动词后省去的动作，按新的主语、时间和语境调整人物指向。",
    topics:[["找齐动作",0,"all"],["人称与所属",1,"person"],["保留后句的时间",1,"why"],["定位替代结构",0,"online"]],
    summary:[
      {"heading":"do so 代替做过或提到的事","rule":"回到前文找出动作和必要的对象，再接后面新增的方式、地点或时间。","examples":[["Please sign the form. You can *do so* here.","请在表上签字。你可以在这里签。"]]},
      {"heading":"助动词后可以省掉重复部分","rule":"上下文清楚时，动作可省去，留下助动词或情态动词。补全时按后一句的主语和时间选动词形式。","examples":[["I cooked last night. Jo *will* tonight.","昨晚我做饭。今晚乔会做饭。"]]},
      {"heading":"物品归谁要看上下文","rule":"省掉的动作涉及所属关系时，可能指原来的人，也可能随主语改变。没有线索就别武断。","examples":[["I packed my bag. Mia *did too*.","我收好了自己的包。米娅也收了。她收的是什么包要看语境。"]]}
    ]
  },
  O09:{
    title:"前后列举对应",steps:2,cover:["Two trains","两趟列车，","哪趟先开？"],
    goal:"按列举顺序配对两组信息，再从前面提到的两个对象中辨认前者和后者。",
    topics:[["列举顺序",0,"word"],["还原前者",1,"redZh"],["两次对应",1,"blueZh"],["校对时刻",0,"before"]],
    summary:[
      {"heading":"分别按位置配对","rule":"respectively 表示两组项目按列举顺序对应。第一项配第一项，第二项配第二项，不按数值或时间重新排序。","examples":[["Tea and coffee cost two and three dollars, *respectively*.","茶和咖啡分别卖两美元和三美元。"]]},
      {"heading":"前者和后者","rule":"回指刚提到的两个对象时，the former 指按叙述顺序排在前面的那一个，the latter 指后面那一个。","examples":[["I tried tea and coffee. I preferred *the latter*.","我尝了茶和咖啡，更喜欢后者，也就是咖啡。"]]}
    ]
  },
  O10:{
    title:"例外与限制",steps:2,cover:["A day at the pool","人人都能进，","也包括我吗？"],
    goal:"把公告里的例外、时间和必要条件接回原来的规定，判断一个具体的人在某个时刻能不能使用服务。",
    topics:[["排除的时段",0,"how"],["准确转达许可",0,"books"],["限制的动作",1,"unknown"],["两条要求",1,"both"]],
    summary:[
      {"heading":"例外缩小适用范围","rule":"先读清原来的规定，再看 except 或 does not apply 把什么人、事、时间排除在外。别因为一个例外就推翻整条规则。","examples":[["The desk is open every day *except Sunday*.","服务台每天开放，星期天除外。"]]},
      {"heading":"限制落在哪件事上","rule":"only 引出的条件常常只是必要条件。保留它限制的完整动作，也留意 also、in addition 补上的其他要求。","examples":[["*Only members* can book online.","只有会员可以在线预约，没说现场预约也有同样的限制。"]]}
    ]
  }
} as const;

export type TwentythirdUnit=keyof typeof twentythirdLessons;
export const twentythirdPractice:Record<TwentythirdUnit,PracticeGuide>={
  O01:{"aids":{"0":{"gloss":"lamp 灯 · broken 坏了的"},"1":{"gloss":"receive 收到 · vase 花瓶"},"2":{"gloss":"noon 中午 · leave early 早走"},"3":{"gloss":"blanket 毯子 · wool 羊毛"}},"selection":{"0":{},"1":{},"3":{}}},
  O02:{"aids":{"0":{"gloss":"accept 接受 · card 银行卡 · trip 一趟"},"1":{"gloss":"claim 声称 · tunnel 隧道"},"2":{"gloss":"wreck 沉船 · compass 指南针"},"3":{"gloss":"delay 延误 · miss 没赶上"}},"selection":{"0":{},"2":{}}},
  O05:{"aids":{"0":{"gloss":"kitchen 厨房 · close 关门"},"1":{"gloss":"pass 通票 · cost extra 额外收费"},"2":{"gloss":"pack 打包 · break 摔碎"},"3":{"gloss":"check in 办理入住 · noon 中午"}},"selection":{"1":{},"2":{}}},
  O06:{"aids":{"0":{"gloss":"voice 说话声 · inside 里面"},"1":{"gloss":"book 预订 · elsewhere 别处"},"2":{"gloss":"poster 海报 · sales 销售额 · rise 上升"},"3":{"gloss":"interview 采访 · sign 标志"}},"selection":{"0":{},"1":{},"3":{}}},
  O07:{"aids":{"0":{"gloss":"builder 施工方 · nearly 几乎"},"1":{"gloss":"fan 球迷 · fair 合理的"},"2":{"gloss":"colleague 同事 · support 支持"},"3":{"gloss":"owner 店主 · expect 预计 · fear 担心"}},"selection":{"0":{},"2":{}}},
  O08:{"aids":{"0":{"gloss":"design 设计 · reduce 降低"},"1":{"gloss":"quiet 安静"},"2":{"gloss":"price 价格 · rise 上涨"},"3":{"gloss":"prefer 更喜欢"}},"selection":{"0":{},"3":{}}},
  O03:{"aids":{"0":{"gloss":"voice 嗓音 · deep 低沉的"},"1":{"gloss":"opening hours 营业时间 · opposite 对面的"},"2":{"gloss":"cool 凉爽 · street 街道"},"3":{"gloss":"roof 屋顶 · flat 平的 · cottage 村舍"}},"selection":{"0":{},"3":{}}},
  O04:{"aids":{"0":{"gloss":"return 归还 · by Friday 最迟星期五"},"1":{"gloss":"wash 洗 · cup 杯子"},"2":{"gloss":"fix 修理 · car 汽车"},"3":{"gloss":"fill out 填写 · form 表格"}},"selection":{"0":{},"3":{}},"special":{"2":"neutralOrder"}},
  O09:{"aids":{"0":{"gloss":"ticket 车票 · pound 英镑"},"1":{"gloss":"coat 大衣 · jacket 夹克 · lighter 更轻的"},"2":{"gloss":"east 东 · west 西 · repair 维修"},"3":{"gloss":"swimming 游泳 · yoga 瑜伽 · noon 中午"}},"selection":{"0":{},"1":{},"3":{}}},
  O10:{"aids":{"0":{"gloss":"gate 大门 · dark 天黑"},"1":{"gloss":"suitcase 行李箱 · allow 允许"},"2":{"gloss":"guest 客人 · gym 健身房"},"3":{"gloss":"for free 免费 · in advance 提前"}},"selection":{"0":{},"2":{}}}
};

export const twentythirdArt:Record<TwentythirdUnit,Illustrations>={
  O01:{
    a:{"kind":"text","items":["1"]},
    b:{"kind":"text","items":["2"]},
    meaning:{"kind":"text","items":["2","3"]},
    many:{"kind":"text","items":["2","2"]},
    keys:{"kind":"text","items":["2"]},
    she:{"kind":"text","items":["2"]},
    give:{"kind":"text","items":["2","1.12"]},
    take:{"kind":"text","items":["1"]},
    again:{"kind":"text","items":["2"]},
    rev:{"kind":"text","items":["2",".6"]},
    meet:{"kind":"text","items":["1"]},
    ride:{"kind":"text","items":["2"]},
    ambZh:{"kind":"text","items":["2","1.69"]},
    ask:{"kind":"text","items":["2"]},
    name:{"kind":"text","items":["2"]},
    close:{"kind":"text","items":["2"]}
  },
  O02:{
    past:{"kind":"text","items":["1"]},
    now:{"kind":"text","items":["2"]},
    who:{"kind":"text","items":["2","2.83"]},
    box:{"kind":"text","items":["2"]},
    next:{"kind":"text","items":["2"]},
    end:{"kind":"text","items":["3"]},
    this:{"kind":"text","items":["3",".9"]},
    shift:{"kind":"text","items":["3","1.46"]},
    clinic:{"kind":"text","items":["1"]},
    help:{"kind":"text","items":["2"]},
    explain:{"kind":"text","items":["2",".36"]},
    other:{"kind":"text","items":["1"]},
    place:{"kind":"text","items":["2"]},
    check:{"kind":"text","items":["2","4.14"]},
    wrap:{"kind":"follow","rows":[0,1],"at":[3.21]}
  },
  O05:{
    hall:{"kind":"text","items":["1"]},
    hope:{"kind":"text","items":["1",".72"]},
    but:{"kind":"text","items":["2"]},
    fact:{"kind":"text","items":["2",".26"]},
    expect:{"kind":"text","items":["2","1.04"]},
    wind:{"kind":"text","items":["1"]},
    lake:{"kind":"text","items":["2"]},
    park:{"kind":"lift","items":["lift","2.42","The lake",", however,","is closed to swimmers."]},
    back:{"kind":"lift","items":["back",".28","The lake",", however,","is closed to swimmers."]},
    busy:{"kind":"text","items":["1"]},
    busyZh:{"kind":"text","items":["1","1.04"]},
    condition:{"kind":"text","items":["1","1.88"]},
    correct:{"kind":"text","items":["1"]},
    end:{"kind":"follow","rows":[0,1],"at":[2.75]}
  },
  O06:{
    lights:{"kind":"text","items":["1"]},
    bread:{"kind":"text","items":["2"]},
    conclusion:{"kind":"text","items":["3"]},
    obs:{"kind":"text","items":["3"]},
    guess:{"kind":"text","items":["3"]},
    test:{"kind":"text","items":["3",".36"]},
    train:{"kind":"text","items":["1"]},
    reach:{"kind":"text","items":["2"]},
    miss:{"kind":"text","items":["3"]},
    there:{"kind":"text","items":["3","2.68"]},
    both:{"kind":"follow","rows":[0,1,2],"at":[1.7,5.63]},
    email:{"kind":"text","items":["1"]},
    bike:{"kind":"text","items":["2"]},
    basis:{"kind":"text","items":["2",".26"]},
    result:{"kind":"text","items":["2"]},
    why:{"kind":"text","items":["2","1.08"]}
  },
  O07:{
    fact:{"kind":"text","items":["1"]},
    residents:{"kind":"text","items":["2"]},
    vendors:{"kind":"text","items":["3"]},
    when:{"kind":"text","items":["3"]},
    complain:{"kind":"text","items":["3","1.54"]},
    plus:{"kind":"text","items":["3"]},
    voice:{"kind":"text","items":["3"]},
    lane:{"kind":"lift","items":["whole","0","The new lane",", according to cyclists,","is safer."]},
    apart:{"kind":"lift","items":["lift",".38","The new lane",", according to cyclists,","is safer."]},
    restore:{"kind":"lift","items":["back",".12","The new lane",", according to cyclists,","is safer."]},
    writer:{"kind":"text","items":["1"]},
    agree:{"kind":"text","items":["2"]},
    my:{"kind":"text","items":["2","1.18"]},
    long:{"kind":"follow","rows":[0,1],"at":[1.91]},
    scope:{"kind":"text","items":["2",".22"]}
  },
  O08:{
    may:{"kind":"text","items":["1"]},
    mayZh:{"kind":"text","items":["1",".5"]},
    will:{"kind":"text","items":["2",".7"]},
    strong:{"kind":"text","items":["2"]},
    when:{"kind":"text","items":["1",".54"]},
    suggest:{"kind":"text","items":["1",".58"]},
    oftenZh:{"kind":"text","items":["1","1.19"]},
    exception:{"kind":"follow","rows":[0,1],"at":[1.2]},
    sizeZh:{"kind":"text","items":["1","1.14"]},
    compare:{"kind":"follow","rows":[0,1],"at":[3.14]}
  },
  O03:{
    both:{"kind":"follow","rows":[0,1],"at":[1.15]},
    how:{"kind":"text","items":["2"]},
    return:{"kind":"text","items":["1"]},
    roomsZh:{"kind":"text","items":["1","2.58"]},
    serviceZh:{"kind":"text","items":["1"]},
    end:{"kind":"follow","rows":[0,1],"at":[2.98]}
  },
  O04:{
    lock:{"kind":"text","items":["1"]},
    do:{"kind":"text","items":["2"]},
    zh:{"kind":"text","items":["2","1.34"]},
    all:{"kind":"text","items":["2",".28"]},
    time:{"kind":"text","items":["1","3.51"]},
    online:{"kind":"text","items":["2"]},
    leo:{"kind":"text","items":["1"]},
    me:{"kind":"text","items":["2"]},
    one:{"kind":"text","items":["2","1.14"]},
    my:{"kind":"text","items":["2"]},
    person:{"kind":"text","items":["2"]},
    why:{"kind":"text","items":["2","2.5"]}
  },
  O09:{
    red:{"kind":"pair","items":["red","nine"]},
    blue:{"kind":"pair","items":["red","nine","blue","eight"]},
    before:{"kind":"pair","items":["red","09:00","blue","08:00"]},
    count:{"kind":"pair","items":["music","12","photography","20"]},
    options:{"kind":"text","items":["1"]},
    latter:{"kind":"text","items":["2"]},
    blueZh:{"kind":"text","items":["2","2.36"]},
    former:{"kind":"text","items":["3"]},
    redZh:{"kind":"text","items":["3",".4"]},
    close:{"kind":"text","items":["2"]}
  },
  O10:{
    top:{"kind":"text","items":["1"]},
    rule:{"kind":"text","items":["1"]},
    except:{"kind":"text","items":["2"]},
    what:{"kind":"text","items":["2","2.06"]},
    how:{"kind":"text","items":["2",".59"]},
    books:{"kind":"text","items":["1","1.06"]},
    onlyZh:{"kind":"text","items":["1","2.03"]},
    reason:{"kind":"text","items":["1"]},
    both:{"kind":"follow","rows":[0,1],"at":[1.08]}
  }
};
