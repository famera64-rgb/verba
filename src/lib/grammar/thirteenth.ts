import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const thirteenthLessons={
  A09:{
    title:"连词与连接范围",steps:3,cover:["A busy morning","两个人，","还是两件事？"],
    goal:"沿着 and、or、but 找到彼此对应的两部分，看清连词连接的是词、短语还是完整分句。",
    topics:[["保留完整一项",0,"compare"],["谁在做",1,"act"],["两个完整消息",1,"clause"],["二选一",2,"pick"],["转折",2,"contrast"]],
    summary:[
      {"heading":"并列连词连接的范围","rule":"and 常表示并列，or 表示选择，but 常表示转折。先找两边能在句中做同样工作的成分，保留完整短语。","examples":[["They hand out *maps and name tags*.","他们发地图和姓名牌。"]]},
      {"heading":"从一个动作看到两件事","rule":"先找动作由谁来做。共用一个主语，可以并列两个动作。各自带有主语和谓语时，可以连接两个分句。","examples":[["Mia *opens the door and checks the lights*.","米娅开门，又检查灯光。"],["Mia opens the door and *Leo checks the lights*.","米娅开门，利奥检查灯光。"]]}
    ]
  },
  A10:{
    title:"介词与从属连词",steps:3,cover:["Before lunch","午饭前，","还是出发前？"],
    goal:"看 before、after 等词后面的结构，分清接名词短语和引出带主谓的时间从句。",
    topics:[["找名词短语",0,"long"],["看主谓",1,"who"],["辨认时间从句",2,"before"],["别跨过边界",2,"short"],["补成从句",1,"side"]],
    summary:[
      {"heading":"介词后接名词或名词短语","rule":"按常用教学分类，before、after 后接名词或名词短语时作介词。多个词合起来也可以只表示一个事物。","examples":[["Return the keys *before the morning tour*.","上午参观活动开始前交回钥匙。"]]},
      {"heading":"从属连词引出时间从句","rule":"before、after 后有自己的主语和谓语时，按从属连词理解。只看它引出的部分，别把主句的主谓也算进去。","examples":[["Return the keys *before you leave*.","离开前交回钥匙。"],["*After the visitors leave*, we lock the gate.","访客走后，我们锁大门。"]]}
    ]
  },
  E01:{
    title:"主句与从句边界",steps:3,cover:["When the bell rang","铃响以后，","我们做了什么？"],
    goal:"找出有连接词的时间和原因从句，用主语和谓语核对边界，读出主句的完整意思。",
    topics:[["时间在前",0,"main"],["时间在后",1,"same"],["原因与陈述",2,"ice"],["多词谓语",1,"driver"],["独立站住",0,"when"]],
    summary:[
      {"heading":"用连接词和主谓关系找边界","rule":"when 引出时间，because 引出原因。圈出连接词和它带出的完整分句，再读主句，核对主句要说的事是否完整。","examples":[["*When the bell rang*, we left.","铃响时，我们离开了。"],["We left early *because the roads were icy*.","因为路面结冰，我们早早离开了。"]]},
      {"heading":"顺序改变，分工可以不变","rule":"时间从句放句首时，通常用逗号和主句分开。放在主句后时，常不需要逗号。一个谓语可以包含多个动词形式，不能只数动词。","examples":[["*The bus was waiting* when we arrived.","我们到的时候，车正在等。"]]}
    ]
  },
  E02:{
    title:"并列分句",steps:3,cover:["Two messages","两条短消息，","接成一句话"],
    goal:"核对两个分句各自的主语和谓语，区分平级的并列分句与提供时间、原因的从句。",
    topics:[["各自分工",0,"new"],["圈出一边",0,"together"],["转折还是时间",2,"got"],["从句提供背景",1,"time"],["同层相加",1,"parallel"]],
    summary:[
      {"heading":"并列分句各自有主谓","rule":"用 and、but、or 等连接两个可以独立成立的分句，两边在句中平级。先核对每个动作属于谁。","examples":[["Leo sets up the chairs, and *Mia tests the screen*.","利奥摆椅子，米娅测试屏幕。"]]},
      {"heading":"两组主谓也可能有主从之分","rule":"when、because 等引出的从句可以交代时间、原因。检查其中一部分是否在给另一部分提供背景，别只看逗号。","examples":[["*When the lights went out*, the music started.","灯灭的时候，音乐响了。"]]}
    ]
  },
  E03:{
    title:"共用主语的并列谓语",steps:3,cover:["One key, two jobs","开门的人，","也负责开灯吗？"],
    goal:"区分共用主语的并列谓语和另有主语的并列分句，把第二个动作正确地连回做事的人。",
    topics:[["跟回主语",0,"trick"],["完整的第二个动作",0,"find"],["新主语",1,"different"],["修饰词不换人",2,"word"],["还原两项工作",0,"share"]],
    summary:[
      {"heading":"共用主语的并列谓语","rule":"同一个主语后可以有两个并列动作。连词后没有另一个主语时，第二个动作仍连回原主语。宾语离动作近，也未必是做事的人。","examples":[["*Nina* thanked Leo and cleared the tables.","妮娜谢过利奥，收拾了桌子。"]]},
      {"heading":"新主语和修饰语","rule":"连词后另有主语和谓语时，分别核对两个分句的主语。若只插入 quietly 等表示方式的副词，做事的人并没有变。","examples":[["Leo unlocked the door, and *Mia* turned on the lights.","利奥开了门锁，米娅开了灯。"],["The guard checked the door and *quietly* left.","保安检查了门，悄悄离开了。"]]}
    ]
  },
  E04:{
    title:"并列宾语与修饰语",steps:3,cover:["The order form","两件物品，","每件要多少？"],
    goal:"识别共用动词的并列宾语和并列修饰语，把数量、性质和中心名词放回各自的范围。",
    topics:[["数量和属性",0,"full"],["同一名词",1,"quality"],["各自的数量",0,"two"],["保留整项",2,"materials"],["区分动作和物品",0,"how"]],
    summary:[
      {"heading":"并列宾语可以各有修饰语","rule":"从共同的动词出发，问需要、购买或带来什么。并列物品各自的数量、颜色等跟着对应的中心名词走。","examples":[["We need *two lamps* and *three chairs*.","我们需要两盏灯和三把椅子。"]]},
      {"heading":"并列修饰语也可以共用一个名词","rule":"当两个词都在回答同一个物品怎么样，它们可以共同修饰同一名词。若材料没有说明另一项的属性，不要自行补上。","examples":[["We need a *small and sturdy* table.","我们需要一张小而结实的桌子。"]]}
    ]
  },
  E05:{
    title:"成对连接词",steps:3,cover:["Two ways in","两个入口，","是都开还是选一个？"],
    goal:"读懂 both…and、either…or 和 neither…nor，找齐各自连接的两端，再根据意思安排路线。",
    topics:[["两项都包括",0,"second"],["圈出第一端",1,"phone"],["两端的意思",2,"none"],["补全搭档",1,"options"],["共同的主语",0,"work"]],
    summary:[
      {"heading":"看清两项之间的关系","rule":"both A and B 把两者都包括在内。either A or B 给出选择。neither A nor B 把两者都排除，本身已经有否定含义。","examples":[["*Both* doors *and* windows were open.","门窗都开着。"],["*Neither* the shop *nor* the café is open.","商店和咖啡馆都没开。"]]},
      {"heading":"两边可以各是一组","rule":"成对连接词可以连接两个名词短语、两个动作或两个地点等。分别从连接词后面读起，把对象或修饰语读完整。","examples":[["Leave the key either *at the desk* or *in the box*.","把钥匙放在服务台或盒子里。"]]}
    ]
  },
  E06:{
    title:"否定与替代选择",steps:2,cover:["A change of plan","是更正地点，","还是在做选择？"],
    goal:"读懂 not A but B 更正的内容和 A rather than B 突出的选择，避免把取舍误解成禁令。",
    topics:[["更新记录",0,"record"],["保留所选",1,"took"],["更正语气",0,"wrong"],["不额外推测",1,"notban"]],
    summary:[
      {"heading":"not A but B 用来更正","rule":"先否定 A，再肯定 B。两边可以是对应的地点、时间或其他成分，读到 but 后再确认要采用的信息。","examples":[["The meeting is not today but *tomorrow*.","会议不在今天，在明天。"]]},
      {"heading":"A rather than B 可以表示取舍或对比","rule":"在表达选择的句子里，A 是选中的一项，B 是对照项。说话人的选择本身并不能证明 B 被禁止。","examples":[["I chose to *walk* rather than take the bus.","我选择步行，没有坐公交。"]]}
    ]
  },
  E07:{
    title:"分号与冒号",steps:3,cover:["Read the notice","同一个分号，","分开的是什么？"],
    goal:"通过两边的内容判断分号是接两句还是分组，读懂冒号带出的解释和列举。",
    topics:[["两个分句",0,"check"],["数完整列项",1,"group"],["读出说明",2,"one"],["列举内容",2,"two"]],
    summary:[
      {"heading":"分号的两种常见作用","rule":"若两边都能独立成句，分号可连接意思相关的两个分句。若列项内部已有逗号，分号常用来分隔较大的项目。","examples":[["The field is wet*;* the match is off.","场地湿了，比赛取消了。"],["Guests include Jo, a nurse*;* Sam, a cook*;* and Lee, a driver.","来宾有护士乔、厨师萨姆和司机李。"]]},
      {"heading":"冒号让读者向后找具体内容","rule":"在正文中，常用完整陈述引出一份清单或解释。读到冒号，先看前面提出了什么，再看后面如何展开。","examples":[["There was one problem*: the gate was locked*.","有个问题，大门锁着。"]]}
    ]
  },
  E08:{
    title:"并列中的省略",steps:3,cover:["The missing action","两组人各带什么，","动作去哪儿了？"],
    goal:"在对照清楚的并列分句里，借用前面出现过的谓语，还原后面省去的内容。",
    topics:[["补动作",0,"restore"],["地点配对",1,"up"],["形式调整",1,"townzh"],["避免多补",2,"difference"],["检查对应",0,"unpack"]],
    summary:[
      {"heading":"用对应关系还原省略","rule":"在有清楚对照的并列分句中，后面可省略重复谓语。先把人物、物品或地点一一对应，再从前面补回有依据的动作。","examples":[["Mia brought bread, and *Ben fruit*.","米娅带了面包，本带了水果。"],["Ben *brought* fruit.","本带了水果。"]]},
      {"heading":"还原意思，再检查形式","rule":"单独写出完整分句时，时态要符合语境，谓语要和新主语一致。若只有两件物品共用动词，优先按并列宾语读。","examples":[["I work downstairs, and Jo *upstairs*.","我在楼下工作，乔在楼上。"],["Jo *works* upstairs.","乔在楼上工作。"]]}
    ]
  },
  E09:{
    title:"并列范围歧义",steps:3,cover:["The archive box","旧照片和信件，","信也一定旧吗？"],
    goal:"判断修饰语可能覆盖的范围。句子不够明确时保留不同读法，借上下文或追问确认。",
    topics:[["保留读法",0,"one"],["找实际依据",1,"next"],["写清两项",2,"repeat"],["读后文",1,"clear"],["补一条信息",0,"info"]],
    summary:[
      {"heading":"先区分确定信息和可能读法","rule":"并列名词前的形容词可能只修饰第一项，也可能覆盖多项。结合词义和场景判断，两种都说得通时，暂不替第二项下结论。","examples":[["*Old photos* and letters.","可能只明确照片是旧的，也可能照片和信件都是旧的。"]]},
      {"heading":"用证据限定范围","rule":"看后文有没有单独交代第二项。自己写通知时，确认信息后可以重复修饰语，或分别说明两项的不同特点。","examples":[["Old photos and *old letters*.","旧照片和旧信。"],["Old photos and *new letters*.","旧照片和新信。"]]}
    ]
  },
  E10:{
    title:"平行结构修订",steps:2,cover:["A clear list","分工写成一排，","读着哪里卡住了？"],
    goal:"找出并列各项共用的开头，按同一种表达方式修订职责清单，保留原来的意思。",
    topics:[["共用情态动词",0,"why"],["不同开头",1,"both"],["长度不同",1,"long"],["保留原意",0,"meaning"]],
    summary:[
      {"heading":"先找到共用的结构","rule":"把每项分别接到共同的开头上。will、can 等后面紧接原形，并列的几个动作都要能单独接回去。","examples":[["You can *print* forms, *scan* cards and *take* photos.","你能打印表格、扫描卡片和拍照。"]]},
      {"heading":"平行看的是用法","rule":"involve 后可用动词的 -ing 形式表示所涉及的活动。并列项可以长短不同，也可以带各自的修饰语。修订时先保留原意。","examples":[["The job involves *packing* boxes and *loading* vans.","工作包括打包箱子和给货车装货。"]]}
    ]
  },
  K03:{
    title:"比较从句的省略",steps:3,cover:["More than whom?","比谁多，","还是比什么多？"],
    goal:"从 than 后保留的线索，找出比较的双方。借助语境还原省去的谓语或共同成分。",
    topics:[["时态一致",0,"result"],["保留对象",1,"supply"],["避免歧义",2,"poss"],["换到现在",0,"what"]],
    summary:[
      {"heading":"看比较对象，补回共同内容","rule":"than 后保留另一个主语时，可以借助 do、does 或 did 代回前面的一般现在或一般过去的实义动作。比较两个物品的数量时，则可能共用主语和动作。","examples":[["Mia borrowed more books than *Ben did*.","米娅比本借的书多。"],["Mia borrowed more books than *DVDs*.","米娅借的书比光盘多。"]]},
      {"heading":"有两种读法就补清楚","rule":"若 than 后的人既能做动作，又能当动作的对象，上下文也不能确定时，把谓语或主语和谓语写出来。","examples":[["Mia likes Jo more than *Sam does*.","米娅比萨姆更喜欢乔。"],["Mia likes Jo more than *she likes Sam*.","米娅喜欢乔胜过喜欢萨姆。"]]}
    ]
  },
  K05:{
    title:"关联比较",steps:2,cover:["Two things change","等得越久，","还剩多少时间？"],
    goal:"识别 the… the… 关联比较，分别读出两边变化的量和方向，再说明它们的关系。",
    topics:[["相反方向",0,"left"],["圈出变化量",1,"spent"],["可数的东西",1,"fast"],["恢复结构",0,"form"]],
    summary:[
      {"heading":"两边都用 the 加比较级","rule":"the 加比较级引出第一种变化，后一个 the 加比较级引出相关的变化。两边既能同向，也能反向。","examples":[["*The longer* we wait, *the less time* we have.","我们等得越久，剩下的时间越少。"]]},
      {"heading":"读完变化的量","rule":"数量词后可带上名词。fewer 接可数名词复数，less 常接不可数名词。more 可用于两类名词。","examples":[["*The fewer bags* we carry, *the faster* we walk.","我们带的包越少，走得越快。"]]}
    ]
  },
  U05:{
    title:"并列主语的一致",steps:2,cover:["Who is on duty?","两个人名，","动词一定用复数吗？"],
    goal:"区别 and 构成的并列主语和 together with 补充的人物，再判断 or 连接的清楚情形。",
    topics:[["共同主语",0,"plural"],["插入说明",0,"remove"],["单数选项",1,"two"],["看清结构",0,"g"]],
    summary:[
      {"heading":"先找真正的主语","rule":"and 连接两个不同的人共同作主语，谓语通常用复数。together with 引出的陪同信息不改变原主语的数。","examples":[["Mia and Ben *are* at the desk.","米娅和本都在服务台。"],["Mia, together with Ben, *is* at the desk.","米娅和本一起在服务台。"]]},
      {"heading":"or 连接的两个选项","rule":"若两项都是单数，通常用单数。两项都是复数时用复数。单复数混合时常采用就近一致，也可调整措辞避开不自然的组合。","examples":[["Either Mia or Ben *is* on duty.","米娅或本其中一人值班。"],["Either the guide or the drivers *are* on duty.","向导或司机们值班。"]]}
    ]
  },
  U06:{
    title:"句界与标点",steps:2,cover:["A notice at the gate","一句没说完，","两句挤到了一起"],
    goal:"在正式通知中识别只写了从句的残句和只用逗号拼接的独立句，根据意思修好句子。",
    topics:[["识别残句",0,"why"],["给出指令",1,"imp"],["分开两句",1,"breaks"],["转折修订",1,"result"]],
    summary:[
      {"heading":"正式正文里别让从句悬空","rule":"只写 when、because 等引出的从句，往往还缺主句。补上合适的主要陈述，或在只报告事实时去掉多余的连接词。对话中的简短回答另当别论。","examples":[["Because the road is closed, *the bus will stop here*.","因为道路封闭，公交车会停在这里。"]]},
      {"heading":"独立句之间要有合适的连接","rule":"正式书面语中，两个独立分句一般不能只靠逗号拼接。可以用句号分开，关系紧密时可用分号，也可用逗号和合适的并列连词。祈使句也能独立成句。","examples":[["The gate is locked*, so* use the side door.","大门锁着，所以请走侧门。"]]}
    ]
  }
} as const;

export type ThirteenthUnit=keyof typeof thirteenthLessons;
export const thirteenthPractice:Record<ThirteenthUnit,PracticeGuide>={
  A09:{"aids":{"0":{"gloss":"offer 提供"},"1":{"gloss":"collect 收取"},"2":{"gloss":"crowd 人群"},"3":{"gloss":"walk 走路"},"4":{"gloss":"bright 明亮的"}},"selection":{"0":{},"2":{}}},
  A10:{"aids":{"0":{"gloss":"final 最后的 · game 比赛"},"1":{"gloss":"train 火车"},"2":{"gloss":"go out 熄灭 · sit down 坐下"},"3":{"gloss":"walk 散步 · rest 休息"},"4":{"gloss":"meeting 会议"}},"selection":{"0":{},"2":{}}},
  E01:{"aids":{"0":{"gloss":"bread 面包 · bought 买了"},"1":{"gloss":"cheer 欢呼 · show 演出"},"2":{"gloss":"path 小路 · wet 湿的"},"3":{"gloss":"call 打电话"},"4":{"gloss":"wind 风"}},"selection":{"0":{},"1":{}}},
  E02:{"aids":{"0":{"gloss":"fan 风扇 · close 关"},"1":{"gloss":"guest 客人"},"2":{"gloss":"cold 冷的 · outside 外面"},"3":{"gloss":"curtain 幕布 · rise 升起 · clap 鼓掌"},"4":{"gloss":"pack 打包 · load 装载 · van 厢式车"}},"selection":{"1":{},"3":{}}},
  E03:{"aids":{"0":{"gloss":"wave to 向…挥手 · call a taxi 叫出租车"},"1":{"gloss":"stand up 站起来"},"2":{"gloss":"younger brother 弟弟 · take a photo 拍照"},"3":{"gloss":"reader 读者 · slowly 慢慢地"},"4":{"gloss":"guest 客人 · list 名单"}},"selection":{"0":{},"1":{}},"special":{"4":"neutralOrder"}},
  E04:{"aids":{"0":{"gloss":"paper 纸 · pen 笔"},"1":{"gloss":"soft 柔软的 · warm 暖和的 · blanket 毯子"},"2":{"gloss":"box 箱 · juice 果汁"},"3":{"gloss":"wooden 木制的 · receive 收到"},"4":{"gloss":"carrot 胡萝卜 · potato 土豆"}},"selection":{"0":{},"1":{},"3":{}}},
  E05:{"aids":{"0":{"gloss":"notebook 笔记本"},"1":{"gloss":"visit 参观 · museum 博物馆"},"2":{"gloss":"printer 打印机 · scanner 扫描仪"},"3":{"gloss":"collect 领取 · downstairs 在楼下"},"4":{"gloss":"lend 借出 · instrument 乐器"}},"selection":{"1":{},"4":{}}},
  E06:{"aids":{"1":{"gloss":"train 火车 · plane 飞机"},"2":{"gloss":"sign 标牌"},"3":{"gloss":"send a message 发消息"}},"selection":{"1":{}}},
  E07:{"aids":{"0":{"gloss":"set the table 摆好餐具"},"1":{"gloss":"England 英格兰 · Ireland 爱尔兰 · France 法国"},"2":{"gloss":"worry 担心 · van 厢式车"},"3":{"gloss":"ruler 尺子"}},"selection":{"3":{}}},
  E08:{"aids":{"0":{"gloss":"pack 打包 · plate 盘子"},"1":{"gloss":"garden 花园 · kitchen 厨房"},"2":{"gloss":"chess 国际象棋"},"3":{"gloss":"spoon 勺子"},"4":{"gloss":"jazz 爵士乐 · folk music 民间音乐"}}},
  E09:{"aids":{"0":{"gloss":"used 二手的 · for sale 出售"},"1":{"gloss":"bike 自行车"},"2":{"gloss":"talk 讲座 · paid 收费的"},"3":{"gloss":"red 红色的 · white 白色的"},"4":{"gloss":"workshop 工作坊"}},"selection":{"1":{}}},
  E10:{"aids":{"0":{"gloss":"welcome 欢迎 · check 检查"},"1":{"gloss":"answer emails 回复邮件"},"2":{"gloss":"hall 大厅 · play music 演奏音乐"},"3":{"gloss":"clean 打扫 · lock 锁"}},"selection":{"0":{}}},
  K03:{"aids":{"0":{"gloss":"practice 练习 · longer 更久"},"1":{"gloss":"sell 卖 · ticket 票"},"2":{"gloss":"often 经常 · call 打电话"},"3":{"gloss":"read 阅读"}}},
  K05:{"aids":{"0":{"gloss":"hotter 更热 · sell 卖"},"1":{"gloss":"page 页 · word 单词"},"2":{"gloss":"car 汽车 · quiet 安静的"},"3":{"gloss":"earlier 更早 · sooner 更快"}},"selection":{"1":{}},"special":{"3":"neutralOrder"}},
  U05:{"aids":{"0":{"gloss":"yesterday 昨天"},"1":{"gloss":"player 队员 · coach 教练"},"2":{"gloss":"key 钥匙"},"3":{"gloss":"nurse 护士 · busy 忙的"}},"selection":{"3":{}}},
  U06:{"aids":{"0":{"gloss":"pool 泳池"},"1":{"gloss":"keep 保持"},"2":{"gloss":"full 满的 · wait 等待"},"3":{"gloss":"late 晚 · still 仍然"}}}
};

export const thirteenthArt:Record<ThirteenthUnit,Illustrations>={
  A09:{
    link:{"kind":"join","items":["Mia","and","Leo"]},
    compare:{"kind":"join","items":["maps","and","name tags"]},
    act:{"kind":"join","items":["opens the door","and","checks the lights"]},
    clause:{"kind":"join","items":["Mia opens the door","and","Leo checks the lights"]}
  },
  A10:{
    who:{"kind":"pair","items":["you","leave"]},
    side:{"kind":"follow","rows":[0,1],"at":[3.53]},
    bags:{"kind":"pair","items":["the show","ends"]}
  },
  E01:{
    watch:{"kind":"pair","items":["the bell","rang"]},
    main:{"kind":"pair","items":["the bell","rang","we","left"]},
    here:{"kind":"move","items":["when the bell rang","we left","first"]},
    transfer:{"kind":"move","items":["when the bell rang","we left","last"]}
  },
  E02:{
    leo:{"kind":"pair","items":["Leo","sets up"]},
    together:{"kind":"join","items":["Leo sets up the chairs","and","Mia tests the screen"]},
    new:{"kind":"pair","items":["Our team","prepares","two students","hand out"]},
    got:{"kind":"join","items":["The show ended late","but","we caught the bus"]}
  },
  E03:{
    share:{"kind":"pair","items":["Leo","unlocked","Leo","turned on"]},
    trick:{"kind":"pair","items":["Nina","thanked","Nina","cleared"]},
    different:{"kind":"pair","items":["Leo","unlocked","Mia","turned on"]},
    back:{"kind":"pair","items":["The guard","checked","The guard","left"]}
  },
  E04:{
    two:{"kind":"join","items":["two lamps","and","three chairs"]},
    quality:{"kind":"join","items":["small","and","sturdy"]},
    both:{"kind":"pair","items":["long","shelf","narrow","shelf"]},
    materials:{"kind":"join","items":["a glass jar","and","a paper bag"]}
  },
  E05:{
    second:{"kind":"join","items":["the front door","and","the side door"]},
    work:{"kind":"join","items":["prints tickets","and","checks bags"]},
    options:{"kind":"join","items":["at the desk","or","in the box"]},
    signzh:{"kind":"join","items":["book online","or","pay at the door"]},
    none:{"kind":"set","count":2,"chosen":[],"label":"两处都没开"}
  },
  E06:{
    new:{"kind":"role","items":["排除门口","改为服务台"]}
  },
  E07:{
    check:{"kind":"join","items":["The field is wet","；","the match is off"]},
    groups:{"kind":"set","count":4,"chosen":[1,2,3,4],"label":"四个地点"}
  },
  E08:{
    restore:{"kind":"restore","items":["Ben","brought","fruit."]},
    unpack:{"kind":"restore","items":["Others","like","comedy."]},
    up:{"kind":"restore","items":["Jo","works","upstairs."]},
    townzh:{"kind":"restore","items":["Mia","lives","in Leeds."]}
  },
  E09:{
    one:{"kind":"role","items":["照片是旧的","信件待确认"]},
    two:{"kind":"role","items":["照片是旧的","信件也是旧的"]}
  },
  E10:{
    meaning:{"kind":"pair","items":["will","greet","will","check","will","give"]}
  },
  K03:{
    back:{"kind":"restore","items":["Ben","borrowed","three books."]},
    supply:{"kind":"restore","items":["Mia","borrowed","two DVDs."]},
    fruitzh:{"kind":"pair","items":["Leo bought","apples","Leo bought","pears"]}
  },
  K05:{
    left:{"kind":"scale","items":["等待增加","up","剩余减少","down"]},
    good:{"kind":"scale","items":["练习更多","up","表现更好","up"]},
    spent:{"kind":"scale","items":["票数增加","up","花费增加","up"]},
    fast:{"kind":"scale","items":["包的数量减少","down","速度增加","up"]}
  },
  U05:{
    plural:{"kind":"pair","items":["Mia and Ben","are"]},
    remove:{"kind":"pair","items":["Mia","is"]}
  },
  U06:{
    
  }
};
