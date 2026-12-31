import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const twentyfourthLessons={
  P01:{
    title:"跨分句找主干",steps:2,cover:["A parcel from Rome","包裹是今早寄出，","还是今早送到？"],
    goal:"先跨过中间的说明，看主句在说什么。再把说明放回去，找全主语和主句里的动词，弄清时间属于哪件事。",
    topics:[["保留完整主语",0,"whole"],["主句谓语",0,"sent"],["分清两个时间",0,"time"],["没有助动词的主句",1,"shipped"],["组合通知",1,"wrap"]],
    summary:[
      {"heading":"主语内也可能有动作","rule":"名词后面的一段话可以帮我们认出它。先暂时略过这一段，找出主句真正说的事，再把说明放回完整主语。","examples":[["*The bikes that we ordered in June* were delivered today.","我们六月订的那批自行车今天送到了。"],["The bikes *were delivered* today.","只看主句，车今天送到了。"]]},
      {"heading":"找全谓语动词组","rule":"主句说「被寄出」「被送到」时，把助动词和过去分词一起找出来。地点和时间可以先放在动词组外面。","examples":[["The parcel *was sent* from Rome.","这个包裹是从罗马寄出的。"]]},
      {"heading":"时间跟着相应的动作读","rule":"分开问每个动作发生在什么时候。原文没交代的时间，不从另一个动作上借过来。","examples":[["The parcel that *arrived this morning* was sent from Rome.","今早送到的包裹是从罗马寄出的。寄出时间未知。"]]}
    ]
  },
  P02:{
    title:"分词与从句共修饰",steps:2,cover:["At the entrance","谁举着旗子，","谁迷了路？"],
    goal:"把分词短语和定语从句分别接回它们描述的人或物，再把整句话讲清楚。",
    topics:[["分词短语的对象",0,"flag"],["完整的从句",0,"lost"],["分清地点",1,"passive"],["主句的谓语",0,"frame"],["还原两段说明",1,"question"]],
    summary:[
      {"heading":"先读主句，再接回说明","rule":"名词后面的分词短语和定语从句都可以限定范围。先看主句谁对谁做了什么，再问每一段说的是哪一方。","examples":[["The guides *carrying flags* helped visitors who were lost.","举旗的是导游，迷路的是游客。"]]},
      {"heading":"看名词和动作的关系","rule":"现在分词可以说明谁在做这件事，过去分词可以说明什么东西经过了这种处理。把地点、方式等一起读，别机械地按出现顺序配对。","examples":[["Students who work here sell bread *baked nearby*.","在这里打工的学生卖附近烤的面包。"]]}
    ]
  },
  P03:{
    title:"从句嵌套",steps:2,cover:["The missing ring","米娅说，","谁找到了戒指？"],
    goal:"从最外面的消息往里读。分清说话的内容和藏在里面的说明，再检查谁做了哪件事。",
    topics:[["完整的内容",0,"speech"],["内层修饰",0,"which"],["区分人物",0,"actors"],["接回谓语",1,"clear"],["两个连接词",0,"object"]],
    summary:[
      {"heading":"先定外层范围","rule":"在「某人说……」这类句子里，先把说的全部内容读完。里面即使再带从句，也仍属于这段内容。","examples":[["Mia said *that she had found the ring that I lost*.","米娅说，她找到了我弄丢的那枚戒指。"]]},
      {"heading":"再问内层修饰什么","rule":"宾语从句里的名词还可以带定语从句。判断连接词的作用，要看它引出说话内容，还是说明前面的名词。","examples":[["The notice says that the shop *that sells maps* is closed.","告示上说，卖地图的商店没开门。"]]},
      {"heading":"别漏掉后半截","rule":"说明夹在从句主语和谓语之间时，读完说明还得往后找，直到里面的陈述完整。","examples":[["The email says that the keys that we ordered *have arrived*.","邮件说，我们订的钥匙到了。"]]}
    ]
  },
  P04:{
    title:"并列与从属交叉",steps:3,cover:["Labels for the jars","谁给果酱罐","贴标签？"],
    goal:"读到 and，找出它连接的两个动作。看主语、人称和动作对象，判断第二个动作在主句里还是从句里。",
    topics:[["从句内部的动作",0,"fill"],["核对词尾",1,"owner"],["圈出从句",1,"read"],["过去时的宾语",2,"object"],["跨过从句",2,"counter"]],
    summary:[
      {"heading":"先找并列的两个动作","rule":"and 可以连接从句里的动作，也可以越过整个从句，回到主句。把候选主语分别放回去读，检查人称和动词形式。","examples":[["The owner checks the jars that we *fill and label*.","我们装罐、贴标签，老板检查。"],["The owner *checks* the jars that we fill and *labels* them.","我们装罐，老板检查、贴标签。"]]},
      {"heading":"用动作对象交叉核对","rule":"碰到表示过去的动词，词尾可能分不出主语。看两个动作是否共用关系词所指的对象，还是后一个另带宾语。结合语义和上下文判断，不能只凭一个代词下结论。","examples":[["I sold the bowls that May *made and painted*.","做碗、给碗上彩，都是小梅做的。"]]}
    ]
  },
  P05:{
    title:"插入成分与主谓分隔",steps:2,cover:["At the station","站长说的，","就一定准吗？"],
    goal:"跨过插入的消息来源，给主语找到对应的谓语。放回去读时，分清谁在说、说得有多肯定。",
    topics:[["主句的动作",0,"pair"],["辨认来源",0,"source"],["限制范围",1,"limit"],["转述估计",1,"compare"],["换一个主语",0,"separate"]],
    summary:[
      {"heading":"把主语和谓语先接上","rule":"插入语可以打断主语和谓语之间的联系。先读两边是否成句，再辨认中间是谁的说法或什么限制。逗号本身不能决定删哪一段。","examples":[["The repairs, ~the engineer says~, *could take* a week.","工程师说，维修可能需要一周。"]]},
      {"heading":"转述时放回来源和程度","rule":"谁说的、估计还是保证，都影响可信度。by 加时间表示最迟到那个时间，可能更早。should 在这里表示预期。","examples":[["The train, the station manager says, *should arrive by six*.","站长说，火车预计最迟六点到。"]]},
      {"heading":"保留适用范围","rule":"暂时读通主句后，别把限制丢掉。至少在工作日如此，不能据此断言周末也一样。","examples":[["The bus, *at least on weekdays*, runs every hour.","这趟车至少在工作日每小时一班。"]]}
    ]
  },
  P06:{
    title:"让步与否定叠加",steps:2,cover:["A cheaper pass","月票降价了，","人人都省钱了吗？"],
    goal:"先辨认作者承认的事实，再判断主句否定的是整件事，还是「所有人都如此」。读出原文能支持的结论。",
    topics:[["让步在后",1,"seat"],["否定范围",1,"test"],["表示部分否定的词",1,"every"],["全部否定",1,"none"],["忠实转述",1,"close"]],
    summary:[
      {"heading":"让步保留事实","rule":"although 引出的事实仍然成立。主句说的是出乎预期的结果。让步放在句尾时，也要区分这两层。","examples":[["*Although the pass cost less*, not every student saved money.","月票确实降价了，但并非每个学生都省了钱。"]]},
      {"heading":"看清否定的范围","rule":"not every 和 not all 否定「全都如此」。至少有一个例外，不知道确数。不要擅自译成「全都不」，也别断定其余人一定都符合。","examples":[["*Not every* student saved money.","有人没省钱。"],["*No student* saved money.","没有一个学生省钱。"]]}
    ]
  },
  P09:{
    title:"长句分译",steps:3,cover:["Across the bridge","一句话太长，","在哪儿停一下？"],
    goal:"从事件、说话人和转折入手，试着把一个长句译成两句自然的中文。分句以后，再核对每个判断是谁说的。",
    topics:[["完整的背景",0,"split"],["切开转折",1,"twice"],["保留可能性",0,"mode"],["对应原意",2,"may"],["别拆断说话内容",0,"risk"]],
    summary:[
      {"heading":"按意思分句","rule":"时间、独立的事件和转折都可能是停顿处。先说完一件事，别只把「某人说」留在上一句。分开后，再把省去的主语补清楚。","examples":[["*After the storm passed*, the port said that ferries could sail again.","风暴过去了。港口方面说，渡轮可以复航了。"]]},
      {"heading":"切开转折时保留归属","rule":"同一人说的两件事可以分开译。第二句仍要听得出是谁的看法。必要时补「他们还说」，别把转述改成自己的判断。","examples":[["Drivers said that trips were shorter *but that tolls were higher*.","司机们说，路程短了。不过他们也说，过桥费涨了。"]]},
      {"heading":"事实和预计分开","rule":"已经发生的背景可以独立成句。主句里的可能性、消息来源不能随分句一起丢掉。","examples":[["The company, which moved in May, *says* that the new office could cut costs.","公司五月搬了家。公司表示，新办公室有望降低成本。"]]}
    ]
  },
  P10:{
    title:"段落连译",steps:2,cover:["A longer day","延长开放时间，","观众真变多了吗？"],
    goal:"自己译一小段，再回到原文核对是谁在说、说得有多肯定，以及后文怎样限制前面的说法。",
    topics:[["观点的出处",0,"owner"],["保留不确定性",0,"could"],["衔接与转折",0,"turn"],["核对试用范围",0,"limit"],["连起来读",1,"yet"]],
    summary:[
      {"heading":"先读清消息的来源","rule":"分清报道者陈述的事实和被引述者的看法。中文可以换语序，别把「有人说」直接抹掉。","examples":[["*Residents say* the water tastes better.","居民说，水喝起来口感更好了。"]]},
      {"heading":"代词要接回前文","rule":"换句后主语可能跟着换。代词指谁、指什么做法，中文读不清就补出名词，不必逐个译成「它」。","examples":[["The town built a bridge. People say *it* saves them time.","镇上建了一座桥。大家说这座桥让他们省了时间。"]]},
      {"heading":"预测与结果分开核对","rule":"回看表示可能、转折、时间和范围的地方。可以分句，也可以合译。读者得到的结论要和原文一样稳妥。","examples":[["The plan *could* work. *So far*, no one has tried it.","方案或许可行，但迄今还没人试过。"]]}
    ]
  },
  P07:{
    title:"省略与指代还原",steps:3,cover:["Two branches","哪家分店","多卖了十张票？"],
    goal:"还原比较中省去的动作，分清在比谁、比什么。碰到后面的代词，回到上下文找依据。",
    topics:[["动作还原",0,"how"],["比较的对象",0,"wrong"],["核对前者",1,"order"],["比较与所指",1,"compare"],["判断依据",2,"limit"]],
    summary:[
      {"heading":"把比较还原为同一个问题","rule":"比较句后半段常用助动词省去重复的动作。把同一问题分别问两方，再确认谁多谁少、比的是什么。","examples":[["I bought more tickets than Jo *did*.","我买了几张，乔买了几张？我的票更多。"]]},
      {"heading":"先定对象，再读数量","rule":"the former 和 the latter 按提到的先后指前者、后者，跟谁多谁少无关。普通代词要结合话题、数和语义判断。","examples":[["Jo borrowed two fewer books than Max did. *The former* borrowed three.","前者是乔。乔借三本，马克斯借五本。"]]}
    ]
  },
  P08:{
    title:"名词化与被动转译",steps:2,cover:["The gallery notice","周一公布，","还是周一闭馆？"],
    goal:"把英语名词里的事件译成自然的中文。判断被动句是否写出了执行者，分清时间跟的是哪件事。",
    topics:[["事件边界",0,"event"],["核对日期",0,"news"],["明确的执行者",1,"active"],["没有说是谁",1,"missing"],["区分时间和执行者",1,"deadline"]],
    summary:[
      {"heading":"名词可以译成事件","rule":"遇到表示动作的名词，先问哪件事发生了，涉及谁或什么。中文可以换用动词，读起来更自然。","examples":[["*The closure of the gallery* was announced on Monday.","周一公布了美术馆闭馆的消息。周一说的是公布，不一定是闭馆。"]]},
      {"heading":"被动句不一定要用「被」","rule":"原文说清谁做的，中文可以把这个人放在前面。没交代执行者时，可以不明说主语。别把推测写成原文的事实。","examples":[["The cancellation was confirmed *by the coach*.","教练确认了取消的消息。"]]},
      {"heading":"同一个介词可以引出不同信息","rule":"by 后面跟人可以说明执行者，跟时间可以表示最晚期限。要结合后面的内容和整个动作来读。","examples":[["Work on the bridge was completed *by noon*.","到中午，桥上的施工已经完成。"]]}
    ]
  }
} as const;

export type TwentyfourthUnit=keyof typeof twentyfourthLessons;
export const twentyfourthPractice:Record<TwentyfourthUnit,PracticeGuide>={
  P01:{"aids":{"0":{"gloss":"win a prize 获奖"},"1":{"gloss":"lose 丢失 · find 找到 · downstairs 在楼下"},"2":{"gloss":"desk 书桌 · July 七月"},"3":{"gloss":"design 设计 · save energy 节能"},"4":{"gloss":"ticket 票 · send 寄出"}},"selection":{"0":{},"1":{},"3":{}},"special":{"4":"neutralOrder"}},
  P02:{"aids":{"0":{"gloss":"reporter 记者 · interview 采访 · fan 球迷"},"1":{"gloss":"abroad 在国外 · provide 提供"},"2":{"gloss":"chef 厨师 · cook 烹饪 · catch 捕获"},"3":{"gloss":"invite 邀请 · met 见到了"},"4":{"gloss":"volunteer 志愿者 · fix 修理 · donate 捐赠"}},"selection":{"0":{},"1":{},"3":{}}},
  P03:{"aids":{"0":{"gloss":"report 报告 · lead to 通往 · safe 安全"},"1":{"gloss":"dress 连衣裙"},"2":{"gloss":"fix 修理 · bought 买了"},"3":{"gloss":"lift 电梯 · out of order 出故障"},"4":{"gloss":"rescue 救助 · be doing well 状况不错"}},"selection":{"0":{},"1":{},"2":{},"4":{}}},
  P04:{"aids":{"0":{"gloss":"design 设计 · test 测试"},"1":{"gloss":"letter 信 · deliver 投递"},"2":{"gloss":"editor 编辑 · post 发布"},"3":{"gloss":"cloth 布 · measure 测量"},"4":{"gloss":"act out 表演"}},"selection":{"0":{},"2":{}}},
  P05:{"aids":{"0":{"gloss":"route 线路 · save time 省时间"},"1":{"gloss":"captain 船长 · sail 航行"},"2":{"gloss":"pool 游泳池 · July 七月"},"3":{"gloss":"order 订单 · seller 卖家"},"4":{"gloss":"guard 保安 · overnight 过夜"}},"selection":{"0":{},"1":{},"4":{}}},
  P06:{"aids":{"0":{"gloss":"on time 按时 · available 可用"},"1":{"gloss":"file 文件"},"2":{"gloss":"sign up 报名 · free 免费"},"3":{"gloss":"answer the door 应门"},"4":{"gloss":"sold out 售罄 · seat 座位"}},"selection":{"2":{}}},
  P09:{"aids":{"0":{"gloss":"coach 教练 · match 比赛"},"1":{"gloss":"payment 付款"},"2":{"gloss":"entrance 入口 · shorten 缩短"},"3":{"gloss":"expect 预期 · sales 销售额"},"4":{"gloss":"report 报告 · hall 大厅"}},"selection":{"0":{},"2":{},"4":{}}},
  P10:{"aids":{"0":{"gloss":"ticket machine 售票机 · passenger 乘客"},"1":{"gloss":"fit 安装 · heating costs 取暖费"},"2":{"gloss":"app 应用 · offline 离线"},"3":{"gloss":"tablet 平板电脑 · first-year 一年级的"},"4":{"gloss":"battery 电池 · last 持续 · available 可获得的"}},"selection":{"0":{},"1":{},"3":{}}},
  P07:{"aids":{"0":{"gloss":"use 使用 · less 更少"},"1":{"gloss":"often 经常"},"2":{"gloss":"score 得分 · point 分"},"3":{"gloss":"gate 大门 · north 北 · south 南"},"4":{"gloss":"bank 银行 · car park 停车场"}},"selection":{"1":{}}},
  P08:{"aids":{"0":{"gloss":"opening 启用 · bridge 桥 · report 报道"},"1":{"gloss":"delay 延误 · flight 航班"},"2":{"gloss":"sale 出售 · approve 批准 · mayor 市长"},"3":{"gloss":"inspection 检查 · complete 完成"},"4":{"gloss":"pool 泳池 · cleaning 清洗"}},"selection":{"0":{},"2":{},"4":{}}}
};

export const twentyfourthArt:Record<TwentyfourthUnit,Illustrations>={
  P01:{
    parcel:{"kind":"lift","items":["whole","0","The parcel"," that arrived this morning","was sent from Rome."]},
    name:{"kind":"lift","items":["left","2.64","The parcel"," that arrived this morning","was sent from Rome."]},
    which:{"kind":"lift","items":["mark",".82","The parcel"," that arrived this morning","was sent from Rome."]},
    raise:{"kind":"lift","items":["lift",".58","The parcel"," that arrived this morning","was sent from Rome."]},
    bare:{"kind":"lift","items":["apart","0","The parcel"," that arrived this morning","was sent from Rome."]},
    sent:{"kind":"lift","items":["verb","1.9","The parcel"," that arrived this morning","was sent from Rome.","was sent"]},
    back:{"kind":"lift","items":["back",".42","The parcel"," that arrived this morning","was sent from Rome."]},
    whole:{"kind":"lift","items":["subject","0","The parcel"," that arrived this morning","was sent from Rome."]},
    time:{"kind":"lift","items":["mark","0","The parcel that"," arrived this morning","was sent from Rome."]},
    paid:{"kind":"text","items":["1","3.68"]},
    shipped:{"kind":"text","items":["1",".86"]},
    final:{"kind":"follow","rows":[0,1,0,1],"at":[1.82,3.63,5.36]},
    wrap:{"kind":"follow","rows":[0,1],"at":[2.16]}
  },
  P02:{
    guides:{"kind":"text","items":["2"]},
    frame:{"kind":"text","items":["2",".57"]},
    flag:{"kind":"text","items":["2",".94"]},
    lost:{"kind":"text","items":["2","1.07"]},
    recap:{"kind":"text","items":["2"]},
    read:{"kind":"follow","rows":[0,1],"at":[4.64]},
    art:{"kind":"text","items":["2"]},
    first:{"kind":"text","items":["2","2.96"]},
    passive:{"kind":"text","items":["2",".88"]},
    question:{"kind":"text","items":["2","1.31"]},
    finish:{"kind":"follow","rows":[0,1],"at":[1.79]}
  },
  P03:{
    ring:{"kind":"text","items":["3"]},
    all:{"kind":"text","items":["3","2.69"]},
    speech:{"kind":"text","items":["3","1.12","0,1,1"]},
    object:{"kind":"text","items":["3",".73","0,1,1"]},
    which:{"kind":"text","items":["3","1.58","0,1,2"]},
    jobs:{"kind":"text","items":["3",".34","0,1,2"]},
    actors:{"kind":"text","items":["3",".85","0,1,2"]},
    notice:{"kind":"text","items":["2","0","0,1"]},
    start:{"kind":"text","items":["2","1.98","0,1"]},
    inside:{"kind":"lift","items":["mark","1","the shop"," that sells maps","is closed"]},
    clear:{"kind":"lift","items":["lift",".28","the shop"," that sells maps","is closed"]},
    back:{"kind":"lift","items":["back",".27","the shop"," that sells maps","is closed"]},
    keys:{"kind":"text","items":["2","0","0,1"]},
    end:{"kind":"text","items":["2","4.52","0,1"]}
  },
  P04:{
    line:{"kind":"text","items":["2"]},
    inside:{"kind":"text","items":["2","2.45","0,1"]},
    fill:{"kind":"text","items":["2",".68","0,1"]},
    jars:{"kind":"text","items":["2","2.49","0,1"]},
    lineB:{"kind":"text","items":["3"]},
    change:{"kind":"text","items":["3","2.65","0,1,0"]},
    owner:{"kind":"text","items":["3","2.38","0,1,0"]},
    them:{"kind":"text","items":["3",".97","0,1,0"]},
    read:{"kind":"text","items":["3","2.52","0,1,0"]},
    result:{"kind":"text","items":["3","3.13","0,1,0"]},
    object:{"kind":"text","items":["2","2.05","0,1"]},
    wrap:{"kind":"text","items":["3","0","0,1,0"]},
    end:{"kind":"text","items":["3",".41","0,1,0"]}
  },
  P05:{
    train:{"kind":"lift","items":["whole","0","The train",", the station manager says,","should arrive by six."]},
    separate:{"kind":"lift","items":["mark","2.35","The train",", the station manager says,","should arrive by six."]},
    remove:{"kind":"lift","items":["lift",".23","The train",", the station manager says,","should arrive by six."]},
    main:{"kind":"lift","items":["apart","0","The train",", the station manager says,","should arrive by six."]},
    pair:{"kind":"lift","items":["verb",".26","The train",", the station manager says,","should arrive by six.","should arrive"]},
    return:{"kind":"lift","items":["back",".29","The train",", the station manager says,","should arrive by six."]},
    source:{"kind":"lift","items":["mark",".53","The train",", the station manager says,","should arrive by six."]},
    echo:{"kind":"text","items":["1","1.8"]},
    limit:{"kind":"text","items":["1",".68"]},
    rule:{"kind":"text","items":["1","1.64"]},
    compare:{"kind":"text","items":["1",".52"]}
  },
  P06:{
    tickets:{"kind":"text","items":["2"]},
    low:{"kind":"text","items":["2","2.95"]},
    claim:{"kind":"text","items":["2","2.12"]},
    reason:{"kind":"text","items":["2","1.16"]},
    read:{"kind":"text","items":["2"]},
    why:{"kind":"text","items":["2",".21"]},
    back:{"kind":"text","items":["1"]},
    every:{"kind":"text","items":["1",".15"]},
    test:{"kind":"text","items":["1",".4"]},
    none:{"kind":"text","items":["2",".16"]},
    distinguish:{"kind":"text","items":["2",".22"]},
    take:{"kind":"text","items":["2"]},
    seat:{"kind":"text","items":["2","1.07"]},
    close:{"kind":"text","items":["2","1.29"]}
  },
  P09:{
    report:{"kind":"text","items":["2"]},
    sense:{"kind":"text","items":["2","2.17"]},
    split:{"kind":"text","items":["2"]},
    risk:{"kind":"text","items":["2","1.89"]},
    mode:{"kind":"text","items":["2",".63"]},
    tunnel:{"kind":"text","items":["2"]},
    zh:{"kind":"text","items":["2","2.18"]},
    show:{"kind":"text","items":["3","1.84","0,1,1"]},
    twice:{"kind":"text","items":["3",".56","0,1,1"]},
    clue:{"kind":"text","items":["3",".38","0,1,1"]},
    may:{"kind":"text","items":["2",".61"]},
    might:{"kind":"text","items":["2",".4"]}
  },
  P10:{
    owner:{"kind":"text","items":["2"]},
    could:{"kind":"text","items":["2",".18"]},
    turn:{"kind":"text","items":["2",".6"]},
    it:{"kind":"text","items":["2",".76"]},
    limit:{"kind":"text","items":["2","1.05"]},
    path:{"kind":"text","items":["3","2.52"]},
    refer:{"kind":"text","items":["3","1.45"]},
    yet:{"kind":"text","items":["3",".92"]}
  },
  P07:{
    more:{"kind":"text","items":["1","1.74"]},
    how:{"kind":"text","items":["2"]},
    ticket:{"kind":"text","items":["2"]},
    answer:{"kind":"text","items":["2",".47"]},
    ten:{"kind":"text","items":["1"]},
    number:{"kind":"text","items":["2"]},
    order:{"kind":"text","items":["2","1.33"]},
    math:{"kind":"text","items":["2","1.12"]},
    compare:{"kind":"text","items":["2","1.61"]},
    shops:{"kind":"text","items":["1"]},
    it:{"kind":"text","items":["2"]},
    explain:{"kind":"text","items":["2","2.24"]},
    limit:{"kind":"text","items":["2",".27"]}
  },
  P08:{
    original:{"kind":"text","items":["1"]},
    two:{"kind":"text","items":["1","1.35"]},
    event:{"kind":"text","items":["1",".24"]},
    news:{"kind":"text","items":["1","1.37"]},
    plain:{"kind":"text","items":["1"]},
    why:{"kind":"text","items":["1",".11"]},
    who:{"kind":"text","items":["1",".9"]},
    missing:{"kind":"text","items":["1"]},
    added:{"kind":"text","items":["1","2.15"]},
    active:{"kind":"text","items":["1",".64"]},
    deadline:{"kind":"text","items":["1",".96"]},
    distinguish:{"kind":"text","items":["1",".36"]},
    finish:{"kind":"text","items":["1",".82"]}
  }
};
