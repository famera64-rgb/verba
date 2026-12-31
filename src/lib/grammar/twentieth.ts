import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const twentiethLessons={
  V05:{
    title:"真实条件",steps:3,cover:["The pool notice","泳池要关门，","是规定还是临时安排？"],
    goal:"看清通知说明的是反复适用的规则，还是某一次可能发生的安排，转告时保留条件。",
    topics:[["范围线索",1,"compare"],["未来的条件",1,"tenses"],["常规和预案",0,"both"],["条件在后",2,"answer"]],
    summary:[
      {"heading":"常规做法和一般规律","rule":"如果一种情况反复出现，结果也一贯如此，条件和结果常用一般现在时。usually 等频率词能帮你辨认。","examples":[["If the alarm rings, everyone *leaves* the pool.","警报一响，所有人就离开泳池。"]]},
      {"heading":"针对将来的具体安排","rule":"if 从句常用现在时表示将来，主句可用 will 加原形说结果。看时间和上下文确认是否只指某一次。条件本身不保证会发生。","examples":[["If it *rains tomorrow*, we'll move the race indoors.","明天下雨的话，我们就把比赛移到室内。"]]}
    ]
  },
  L05:{
    title:"现在与将来的非现实假设",steps:2,cover:["Room for a garden","说着过去式，","想的却是今天？"],
    goal:"借助时间和现实背景，分清与眼前情况相反的设想和说话人认为不太可能发生的将来情况。",
    topics:[["眼下的条件",0,"gardenZh"],["找出时间",1,"remoteZh"],["建议的说法",0,"wereZh"],["读出态度",1,"contrast"]],
    summary:[
      {"heading":"设想现在","rule":"if 从句常用过去式，结果常用 would 或 could 加动词原形。语境与现在的事实相反时，过去式表达假设，时间仍是现在。","examples":[["If I *had* a garden, I would grow roses.","要是我有花园，我就种玫瑰。"]]},
      {"heading":"设想将来","rule":"说到明天或下周，也能用过去式把情况说得更遥远。它反映说话人的态度，不能由此认定事情绝不会发生。","examples":[["If Jo *came tomorrow*, we'd go hiking.","乔明天要是能来，我们就去徒步了。"]]},
      {"heading":"假设中的 be","rule":"假设与现实不同，主语是 I、he、she 等也可以用 were，非正式口语里也会见到 was。I'd 在动词原形前是 I would 的缩写。","examples":[["If I *were* you, I'd keep the seeds.","如果我是你，我会把种子留着。"]]}
    ]
  },
  L06:{
    title:"过去反事实条件",steps:3,cover:["The train we missed","已经错过的火车，","怎么又赶上了？"],
    goal:"读一段事后的复盘，区分真实经过、未实现的条件和说话人设想的结果。",
    topics:[["条件的范围",1,"condition"],["过去的条件",1,"how"],["结果的形式",1,"perfect"],["说话的把握",2,"maybeZh"],["区分记录和设想",0,"distinguish"]],
    summary:[
      {"heading":"对过去作相反的设想","rule":"if + 主语 + had + 过去分词，提出当时没实现的条件。先看上下文给出的经过，再想说话人改变了哪一步。","examples":[["If we *had left* earlier, we would have caught the train.","要是当时早点出门，我们就赶上火车了。"]]},
      {"heading":"读出过去的假想结果","rule":"主语 + would have + 过去分词，表示说话人认定在那个条件下会发生的结果。换成 might have，表示也许会发生。结果可以写在前面。","examples":[["I *would have answered* if I had heard the phone.","要是我听见电话响，我就接了。"],["We *might have won* if we had trained more.","如果当时多训练一些，我们或许能赢。"]]}
    ]
  },
  L09:{
    title:"wish 与 if only",steps:3,cover:["Two rainy days","希望雨停，","还是后悔没带伞？"],
    goal:"听出 wish 和 if only 指向眼前的愿望、过去的遗憾，还是希望某件事发生变化。",
    topics:[["眼前的愿望",0,"umbrellaZh"],["后悔做过的事",1,"missZh"],["辨认时间",1,"contrast"],["期待改变",2,"stopZh"],["普通期待",2,"hopeZh"]],
    summary:[
      {"heading":"愿眼前不同","rule":"wish 或 if only 后用过去式，可以表示希望现在的情况有所不同。if only 常带更强的感情色彩，可以单独感叹。","examples":[["If only I *had* an umbrella!","要是我有把伞该多好！"]]},
      {"heading":"遗憾已经发生的事","rule":"用 had + 过去分词回看过去的决定或经历。留意 had 后面是名词，还是另一个动词的过去分词。","examples":[["I wish I *had taken* my umbrella.","我当时要是带了伞就好了。"]]},
      {"heading":"希望发生变化","rule":"wish + 主语 + would + 动词原形 常表达希望外界的情况或别人的行为改变。单纯期待未来的好结果，常用 hope。","examples":[["I wish it *would stop* raining.","真希望雨能停。"],["I *hope* it's sunny tomorrow.","希望明天天晴。"]]}
    ]
  },
  L10:{
    title:"隐含条件",steps:2,cover:["Thanks for the light","没有如果，","也能听出条件吗？"],
    goal:"从 without 和 but for 还原没有明说的条件，区分实际经历、设想和普通的缺少。",
    topics:[["隐含的条件",1,"lightZh"],["还原过去",0,"openZh"],["判断眼下的情形",0,"presentZh"],["读懂短讯",1,"factZh"]],
    summary:[
      {"heading":"把短语还原为条件","rule":"without + 名词组 可以表示假如没有，but for + 名词组 常表示要不是。根据语境补出相应的 if 从句，看看拿掉的是什么条件。","examples":[["*But for your flashlight*, we would have missed the path.","要不是你的手电筒，我们就错过那条小路了。"]]},
      {"heading":"在结果和语境里找时间","rule":"介词短语本身没有时态。谈过去未实现的结果，常见 would have + 过去分词。说眼前的情况，也可用 would 或 could 加动词原形。","examples":[["Without these glasses, I *couldn't read* the signs.","要是没有这副眼镜，我就看不清路牌。"]]},
      {"heading":"分清事实与假设","rule":"without 也可以直接说明实际缺少什么。先确认整句是在报告经历，还是在想象另一种结果。","examples":[["We *walked back* without a flashlight.","我们没带手电筒就走了回来。"]]}
    ]
  },
  L08:{
    title:"建议要求类从句",steps:3,cover:["Before the next show","提议有人去检查，","就说明检查过了吗？"],
    goal:"分清谁提出了什么要求，读懂从句里的原形和 should 写法，避免把提议转述成已完成的行动。",
    topics:[["要求的内容",0,"planZh"],["原形写法",1,"beZh"],["换一种写法",1,"shouldZh"],["辨认词义",2,"listZh"],["复盘记录",0,"learn"]],
    summary:[
      {"heading":"建议和要求的内容","rule":"suggest、recommend 表示建议，require、request 表示要求时，后面可以接 that 从句。正式写法可用主语加动词原形，即使主语是第三人称单数。","examples":[["They suggested that Ben *check* the sound.","他们建议本检查音响。"]]},
      {"heading":"两种写法，同一个要求","rule":"that 从句也可用 should 加原形。主句交代谁提出要求，从句里的动作是否落实要看后文。","examples":[["We request that each guest *show* a ticket.","我们请每位来宾出示票。"],["We request that each guest *should show* a ticket.","我们请每位来宾出示票。"]]},
      {"heading":"先判断词义","rule":"suggest 还可以表示迹象表明。这种情况下从句描述情况，按实际时间和主语选择动词形式。","examples":[["The empty seats *suggest* that sales are slow.","空座位表明票可能卖得不好。"]]}
    ]
  },
  L07:{
    title:"混合时间条件",steps:2,cover:["Two clocks","去年作的决定，","怎么影响到今天？"],
    goal:"分别找条件和结果的时间，再判断过去的决定如何影响眼前，或现在仍有的特点如何影响过去。",
    topics:[["结果落在何时",0,"effect"],["两边各自选形式",0,"look"],["长期特点的影响",1,"towerZh"],["已经过去的机会",1,"action"]],
    summary:[
      {"heading":"过去的决定影响现在","rule":"if 从句用 had 加过去分词，指过去没有实现的条件。眼下的结果用 would 或 could 加动词原形。","examples":[["If I *had learned* to drive, I could take you now.","如果我之前学了开车，现在就能送你了。"]]},
      {"heading":"一贯的特点影响过去","rule":"假设长期存在的情况不同，条件可用过去式。过去并未发生的结果，常用 would have 加过去分词。先看两边各自的时间。","examples":[["If I *were* taller, I would have reached the shelf yesterday.","如果我个子再高些，昨天就够到架子了。"]]}
    ]
  },
  V06:{
    title:"比拟从句中的假设",steps:3,cover:["Behind the door","听起来像，","就一定是真的吗？"],
    goal:"从 as if 前后的观察和已知事实，判断哪些是可能的解释，哪些只是比喻，并找出动作的先后。",
    topics:[["描述和事实",0,"fact"],["已知事实",1,"homeZh"],["圈出比拟",1,"coachZh"],["先后和证据",2,"ghostZh"]],
    summary:[
      {"heading":"从观察到解释","rule":"as if 或 as though 接在 look、sound、act 等动词后，表示看起来、听起来或表现得好像怎样。解释可能是真的，也可能只是印象。","examples":[["It sounds *as if* they're having a party.","听起来他们好像在开派对。"]]},
      {"heading":"比拟和现实的距离","rule":"谈眼前的情形，过去式有时把比拟与已知的现实拉开。要同时检查时间和语境，不能把所有过去式都判为不真实。","examples":[["He acts as if he *owned* the place.","他表现得好像这里归他所有似的。"]]},
      {"heading":"先后与真假分开","rule":"从句的过去完成时可以把经历放在过去的反应之前。能排出时间先后，也不等于证明了那件事。","examples":[["She looked as if she *had seen* a ghost.","她看起来像见了鬼似的。"]]}
    ]
  },
  V07:{
    title:"假设结果与过去预期",steps:3,cover:["By noon","同一句话，","是当时的预计，还是事后的假想？"],
    goal:"读到 would have 加过去分词，找到预测的出发点或未实现的前提，不凭这一组词断定结果。",
    topics:[["观点的出发点",0,"reportZh"],["换一个前提",1,"outageZh"],["信息是否足够",0,"unknown"],["核实结果",2,"end"]],
    summary:[
      {"heading":"转述当时的预期","rule":"would have + 过去分词 可以从过去某一刻向后看，表示预计到另一个时间已经完成。找 thought、expected 等词和截止时间，实际结果另看后文。","examples":[["She thought she *would have finished* by noon.","她当时认为自己到中午就能做完。"]]},
      {"heading":"过去假设中的结果","rule":"同一组动词也可以表示换一个前提才会有的结果。查找没实现的条件或 without 等暗含的前提。两种读法都要有上下文支持。","examples":[["Without the delay, she *would have finished* by noon.","要是没耽搁，她中午前就做完了。"]]}
    ]
  }
} as const;

export type TwentiethUnit=keyof typeof twentiethLessons;
export const twentiethPractice:Record<TwentiethUnit,PracticeGuide>={
  V05:{"aids":{"0":{"gloss":"full 满的 · walk 走路"},"1":{"gloss":"snow 下雪 · stay at home 待在家里"},"2":{"gloss":"cup 杯子 · discount 折扣"},"3":{"gloss":"cancel 取消 · bridge 桥 · closed 关闭的"}},"selection":{"0":{}},"pairs":{"1":{"choices":["will snow","snows"],"correct":"snows","label":"明晚的条件","nextLabel":"接下来的安排","hint":"表示将来的普通条件，先用现在时。"}}},
  L05:{"aids":{"0":{"gloss":"speak French 说法语 · help 帮助"},"1":{"gloss":"visit 来访 · lake 湖"},"2":{"gloss":"wait 等待"},"3":{"gloss":"win 赢 · celebrate 庆祝"}},"selection":{"1":{}}},
  L06:{"aids":{"0":{"gloss":"arrive on time 准时到达 · take a taxi 打车"},"1":{"gloss":"bring 带来 · key 钥匙"},"2":{"gloss":"book 预订 · show 演出"},"3":{"gloss":"plant 植物 · survive 活下来 · water 浇水"},"4":{"gloss":"alarm 警报器 · fail 失灵 · guard 保安"}},"selection":{"0":{}}},
  L09:{"aids":{"0":{"gloss":"closer to 离……近些"},"1":{"gloss":"send 发送 · email 电子邮件"},"2":{"gloss":"book 预订 · seat 座位"},"3":{"gloss":"bark 狗叫"},"4":{"gloss":"go well 进展顺利"}},"selection":{"2":{}}},
  L10:{"aids":{"0":{"gloss":"sudden 突然的 · play outside 在外面玩"},"1":{"gloss":"give up 放弃"},"2":{"gloss":"pump 水泵 · under water 被水淹没"},"3":{"gloss":"leave 出发 · lunch 午饭 · late 迟到"}},"selection":{"0":{}}},
  L08:{"aids":{"0":{"gloss":"nurse 护士 · recommend 建议 · rest 休息"},"1":{"gloss":"visitor 访客 · list 名单"},"2":{"gloss":"leave early 早点离开"},"3":{"gloss":"footprint 脚印 · someone 有人"},"4":{"gloss":"test 测试 · lights 灯光 · decision 决定"}},"selection":{"0":{}},"special":{"2":"neutralOrder"}},
  L07:{"aids":{"0":{"gloss":"charge 充电 · work 运转"},"1":{"gloss":"save 存钱 · buy a ticket 买票"},"2":{"gloss":"Italian 意大利语 · guide 向导"},"3":{"gloss":"be afraid of 害怕 · enter 参加"}},"pairs":{"1":{"choices":["had saved","save"],"correct":"had saved","label":"上周设想的条件","nextLabel":"眼下的结果","hint":"上周已经错过，假设当时不同，用过去完成时。"}}},
  V06:{"aids":{"0":{"gloss":"look 看起来 · rain 下雨"},"1":{"gloss":"kitten 小猫 · lion 狮子"},"2":{"gloss":"smile 微笑 · secret 秘密"},"3":{"gloss":"sound 听起来 · cry 哭"}},"selection":{"2":{}}},
  V07:{"aids":{"0":{"gloss":"May 五月 · July 七月 · move 搬家"},"1":{"gloss":"storm 风暴 · ship 船"},"2":{"gloss":"leave 离开 · by six 到六点为止"},"3":{"gloss":"finish 完成 · at eleven 十一点"}},"selection":{"0":{}}}
};

export const twentiethArt:Record<TwentiethUnit,Illustrations>={
  V05:{
    ruleZh:{"kind":"steps","items":["第一次","下一次","每一次"]},
    matchZh:{"kind":"time","anchor":22,"label":"今天","events":[{"start":69,"end":69,"label":"明天的比赛","future":true}]},
    tenses:{"kind":"follow","rows":[0,1],"at":[4.61]},
    compare:{"kind":"follow","rows":[0,1],"at":[3.39]}
  },
  L05:{
    gardenZh:{"kind":"link","items":["现在没有花园","设想现在有花园"]},
    remoteZh:{"kind":"time","anchor":20,"label":"今天","events":[{"start":74,"end":74,"label":"明天来访","future":true}]},
    contrast:{"kind":"follow","rows":[0,1],"at":[1.69]}
  },
  L06:{
    diary:{"kind":"fork","items":["record"]},
    diaryZh:{"kind":"fork","items":["record"]},
    train:{"kind":"fork","items":["build","1.5"]},
    trainZh:{"kind":"fork","items":["hypothesis"]},
    distinguish:{"kind":"fork","items":["recorded"]},
    condition:{"kind":"fork","items":["condition"]},
    how:{"kind":"fork","items":["had"]},
    result:{"kind":"fork","items":["result"]},
    maybeZh:{"kind":"link","items":["would · 会","might · 也许"]}
  },
  L09:{
    umbrellaZh:{"kind":"link","items":["眼前没伞","但愿现在有"]},
    missZh:{"kind":"time","anchor":81,"label":"现在","events":[{"start":22,"end":22,"label":"昨天没带伞"}]},
    contrast:{"kind":"follow","rows":[0,1],"at":[4.3]},
    bootsZh:{"kind":"follow","rows":[0,1],"at":[4.12]}
  },
  L10:{
    openZh:{"kind":"follow","rows":[0,1],"at":[3.23]},
    end:{"kind":"follow","rows":[0,1],"at":[2.82]}
  },
  L08:{
    planZh:{"kind":"form","items":["check","s","_","建议从句里的原形"]},
    ticketZh:{"kind":"follow","rows":[0,1],"at":[2.34]}
  },
  L07:{
    look:{"kind":"time","anchor":84,"label":"现在","events":[{"start":20,"end":20,"label":"去年学车"}]},
    effect:{"kind":"time","anchor":84,"label":"现在","events":[{"start":20,"end":20,"label":"去年学车","soft":true},{"start":84,"end":84,"label":"现在送人"}]},
    towerZh:{"kind":"time","anchor":82,"label":"现在","events":[{"start":10,"end":83,"label":"一直怕高"}]}
  },
  V06:{
    fact:{"kind":"link","items":["听见歌声","也许在开派对"]},
    ghostZh:{"kind":"time","anchor":89,"label":"现在","events":[{"start":21,"end":21,"label":"仿佛曾看见","soft":true},{"start":62,"end":62,"label":"当时的表情"}]}
  },
  V07:{
    noonZh:{"kind":"time","anchor":18,"label":"九点","events":[{"start":76,"end":76,"label":"中午前完成","future":true}]},
    reportZh:{"kind":"link","items":["will have finished","would have finished"]},
    compare:{"kind":"follow","rows":[0,1],"at":[5.48]}
  }
};
