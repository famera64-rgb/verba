import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const eleventhLessons={
  D03:{
    title:"现在完成",steps:5,cover:["Back in the studio","相机借出去以后，","现在能用了吗？"],
    goal:"从结果、经历和持续三种角度理解现在完成时，能选对 have 或 has，接上过去分词。",
    topics:[["眼前能确认的结果",0,"returned"],["主语与助动词",1,"others"],["过去式和过去分词",1,"photo"],["询问经历",2,"used"],["持续的起点",3,"since"],["持续的时间",3,"duration"]],
    summary:[
      {"heading":"现在完成时把过去和现在联系起来","rule":"常用来说明当前的结果、到现在为止的经历，或从过去延续到现在的状态。要看动词和语境，不能把“完成”理解成所有事情都结束了。","examples":[["Ben *has returned* the camera.","本已经把相机还回来了。"],["I’ve *never* used it.","我从没用过它。"]]},
      {"heading":"先看主语，再用过去分词","rule":"第三人称单数用 has，其他常见主语用 have。规则动词如 return → returned，不规则动词要查过去分词，如 take → took → taken。一般疑问句把 have 或 has 提到主语前。","examples":[["Mia *has taken* three photos.","米娅已经拍了三张照片。"],["*Have* you ever used this camera?","你曾用过这台相机吗？"]]},
      {"heading":"说清起点或时长","rule":"since 接起点，for 接一段时间。表示持续至今的身份时，be 用过去分词 been。","examples":[["I’ve been on the team *since May*.","我从五月起就是队员了。"],["I’ve been the editor *for two years*.","我当编辑已有两年了。"]]}
    ]
  },
  D04:{
    title:"过去完成",steps:3,cover:["The last train","都说到车站了，","为什么没坐上车？"],
    goal:"读出过去的参照时刻和更早的动作，区分叙述顺序和事情发生的顺序。",
    topics:[["找回看的时刻",0,"station"],["还原事件顺序",0,"train"],["不规则形式",1,"bought"],["叙述中的先后",2,"before"],["回看更早的事",0,"rewind"]],
    summary:[
      {"heading":"先确定过去的参照点","rule":"过去完成时说明某件事在过去的另一个时刻或动作之前已经发生。参照点也可能在前文。不要根据句子先后判断事件顺序。","examples":[["I arrived at eight. The train *had already left*.","我八点到，火车已经开走了。"]]},
      {"heading":"所有人称都用 had 加过去分词","rule":"规则动词如 start → started，不规则动词要看过去分词，如 buy → bought。already 可以放在 had 和过去分词中间。","examples":[["We *had bought* our tickets online.","我们之前已在网上买好票了。"]]},
      {"heading":"顺序清楚时有选择","rule":"before 等词已交代先后时，常可用一般过去时叙述。也可用过去完成时突出一件事到那时已完成。","examples":[["I bought a ticket *before* I got on the bus.","我上车前买了票。"]]}
    ]
  },
  T08:{
    title:"现在完成进行时",steps:3,cover:["Paint on your sleeve","刷子都放下了，","为什么还用进行？"],
    goal:"用现在完成进行时说持续到现在或刚结束的活动，分清活动的痕迹与任务的完成情况。",
    topics:[["说出持续的活动",0,"build"],["刚结束的活动",1,"stopped"],["过程和结果",1,"door"],["找全动词组",0,"plural"],["持续的状态",2,"team"]],
    summary:[
      {"heading":"从过去看到眼前的一段活动","rule":"现在完成进行时用 have 或 has 加 been，再接动词的 -ing 形式。第三人称单数用 has。常配合 for 表时长、since 表起点。","examples":[["We *have been painting* since nine.","我们从九点就一直在刷漆。"]]},
      {"heading":"过程可以刚结束","rule":"活动可能仍在进行，也可能刚结束并留下眼前的痕迹。形式本身不保证任务完成，也不保证还没完成。","examples":[["I’ve *been painting* the wall.","我刚才一直在刷墙。"]]},
      {"heading":"别只看 have been","rule":"表示身份、所属等状态时，常用现在完成时。看 been 后面是否还接了表示活动的动词。","examples":[["I’ve *been on the team* since May.","我从五月起就是队员了。"]]}
    ]
  },
  T09:{
    title:"过去完成进行时",steps:2,cover:["Before the lights went out","灯灭的时候，","已经排练了多久？"],
    goal:"站在过去某一刻，读出此前持续的活动和时长，不把时长自动算到现在。",
    topics:[["先找终点",0,"power"],["算回活动的起点",0,"practice"],["过去的痕迹",1,"wet"],["参照点的变化",0,"structure"]],
    summary:[
      {"heading":"以过去时点为终点回看","rule":"过去完成进行时用 had been 加动词的 -ing 形式。常回看某个过去时刻之前一直在做的事，时长从那个参照点往前算。","examples":[["We *had been practicing* for two hours.","到那时我们已经连练了两小时。"]]},
      {"heading":"活动可以在那之前刚结束","rule":"持续的活动也能解释当时的情景。它不一定持续到参照点，更不能据此断定现在还在做。","examples":[["The field was wet. It *had been raining*.","当时场地很湿，之前一直在下雨。"]]}
    ]
  },
  D05:{
    title:"完成与完成进行的对比",steps:3,cover:["The writing desk","交出去几页，","还是写了多久？"],
    goal:"按实际要回答的问题，区分工作成果与活动过程，也能认出两种表达都成立的情况。",
    topics:[["记录成果",0,"pages"],["活动留下的痕迹",0,"hours"],["两个可行的说法",1,"lived"],["从过去回看",2,"written"],["区分进度和工时",2,"writing"]],
    summary:[
      {"heading":"按要表达的重点选","rule":"完成时常交代结果、数量或次数。完成进行时常突出持续的活动，不能单凭它推断做完了多少。","examples":[["I’ve written *three pages*.","我已经写好了三页。"],["I’ve been writing *for three hours*.","我一直在写，写了三小时。"]]},
      {"heading":"表示时长不限定形式","rule":"live、work 等动词有时两种形式都能表达延续至今的事实。说状态时如表示认识某人，通常用普通完成时。","examples":[["I’ve *lived* here for ten years.","我在这里住了十年了。"],["I’ve *been living* here for ten years.","我在这里连续住了十年了。"]]},
      {"heading":"过去也能区分过程和成果","rule":"从过去的时刻回看，had 加过去分词可说已完成的成果，had been 加动词的 -ing 形式可说此前持续的过程。","examples":[["By three, I *had written* two pages.","到三点我已经写好两页了。"]]}
    ]
  },
  T10:{
    title:"将来进行时",steps:3,cover:["On the air","明早九点来电，","有人能接吗？"],
    goal:"把将来某个时刻放进活动的时间段，用 will be 加动词的 -ing 形式描述那时正在发生的事。",
    topics:[["找出活动中的时刻",0,"live"],["进行中的动作",0,"form"],["说出完整结构",1,"flight"],["不要误读起点",2,"ongoing"],["完整动词组",1,"record"]],
    summary:[
      {"heading":"把将来时刻放进动作中","rule":"will be 加动词的 -ing 形式可以描述将来某时正在进行的活动。will 不随人称变化，I’ll、we’ll 分别是 I will、we will 的缩写。","examples":[["We’ll *be recording* at ten.","十点我们会在录音。"]]},
      {"heading":"观察时刻未必是开始时刻","rule":"说某时正在做什么，通常不能据此确定起点和终点。要明确开始时间，可以用 start 等动词。","examples":[["The show will *start* at nine.","节目将在九点开始。"],["At nine, we’ll *be doing* the show.","九点我们会在做节目。"]]}
    ]
  },
  T11:{
    title:"将来完成时",steps:3,cover:["By Friday","周五交稿时，","能完成多少？"],
    goal:"从未来的期限回看预计达到的结果，识别 will have 和过去分词，区分预测与已经发生的事实。",
    topics:[["读出期限",0,"limit"],["核对完成状态",0,"seats"],["助动词的形式",1,"written"],["预计届时的进度",2,"during"],["把承诺排好",1,"sent"]],
    summary:[
      {"heading":"把未来期限当作观察点","rule":"将来完成时用 will have 加过去分词，描述到将来某一时刻预计已经完成的事。will 后的 have 保持原形。","examples":[["She’ll *have written* the report by then.","预计到那时她会写好报告。"]]},
      {"heading":"期限、过程与实际结果","rule":"by 表示到某个界点为止，事情可以提前完成。will be doing 说届时在做什么，will have done 说预计届时已经做完什么。将来的预计不等于今天已完成。","examples":[["We’ll have installed the seats *by noon*.","预计到中午我们就装好座椅了。"]]}
    ]
  },
  T12:{
    title:"将来完成进行时",steps:2,cover:["Ten years in June","到明年六月，","教龄就有十年了？"],
    goal:"读懂将来完成进行时中的截止时刻和持续时长，不把计算终点误当作活动停止的日子。",
    topics:[["区分现在和将来",0,"ten"],["找完整的时长",0,"span"],["能否确定结束",0,"drive"]],
    summary:[
      {"heading":"找到从哪一刻回看","rule":"will have been 加动词的 -ing 形式，表示预计到将来某一刻，某项活动将持续多久。by 引出界点，for 引出时长。","examples":[["*By next June*, I’ll have been teaching here *for ten years*.","到明年六月，我在这里就连续教书十年了。"]]},
      {"heading":"别把计算点误当成停止点","rule":"说明到那时持续多久，并不表示届时一定停止。强调已完成的数量时，常用将来完成时。","examples":[["By ten, we’ll have *been driving* for three hours.","到十点我们就连续开了三小时车。"]]}
    ]
  },
  T13:{
    title:"过去将来表达",steps:3,cover:["An old voice note","昨天说的明天，","到底是哪一天？"],
    goal:"从过去的说话时刻看后来的计划或预测，区分当时的打算和事情的实际结果。",
    topics:[["从过去看将来",0,"retell"],["动词原形",0,"would"],["过去的打算",1,"parents"],["寻找后续证据",2,"called"],["判断能确认的事实",1,"store"]],
    summary:[
      {"heading":"回到过去看随后发生的事","rule":"过去视角中的将来常用 would 加动词原形，表示当时的预期。事件可以发生在今天之前，关键是它相对于过去的参照点更晚。","examples":[["Mia said she *would call* me on Tuesday.","米娅说她周二会给我打电话。"]]},
      {"heading":"还原原本的打算","rule":"was 或 were going to 加动词原形可表达过去已有的计划。I、he、she 等常用 was，you、we、they 等用 were。计划是否实现要看后文。","examples":[["We *were going to take* the train.","我们当时打算坐火车。"]]}
    ]
  },
  T14:{
    title:"过去视角下的将来进行",steps:2,cover:["The broadcast schedule","周一看周二，","那时正在播什么？"],
    goal:"读出过去预想中随后某时正在发生的活动，识别 would be 加动词的 -ing 形式。",
    topics:[["还原预想的时刻",0,"news"],["读出进行的结构",0,"inside"],["核对起点",1,"start"]],
    summary:[
      {"heading":"从过去看后来的进行过程","rule":"would be 加动词的 -ing 形式可以描述当时预想中、随后某一时刻正在发生的事。先看过去的背景，再找预想的时刻。","examples":[["They said they *would be filming* at six.","他们说六点时会在拍摄。"]]},
      {"heading":"预想不等于实况","rule":"预计某时正在进行，不一定从那时才开始，也不能证明后来真的照常进行。","examples":[["Ben said the news would *start* at seven.","本说新闻会在七点开播。"]]}
    ]
  },
  T15:{
    title:"过去视角下的将来完成",steps:2,cover:["The Friday deadline","当时说周五前完成，","后来真的完成了吗？"],
    goal:"读懂过去预计到随后某时已完成的事，区分预测与后来的实际记录。",
    topics:[["找预计的期限",0,"expected"],["识别过去的预测",0,"split"],["以后续记录为准",0,"fact"]],
    summary:[
      {"heading":"先看原来的语境","rule":"在明确的过去转述或预测中，would have 加过去分词可表示当时预计到随后某个时点已做完某事。脱离语境，这个形式也可能有别的意思。","examples":[["Ben said they *would have finished* by Friday.","本说他们预计到周五就会完成。"]]},
      {"heading":"分开预计和实绩","rule":"原来预计的期限不能证明后来如期完成，也不能证明延期。实际结果要看后续证据。","examples":[["They *finished on Saturday*.","他们周六才完工。"]]}
    ]
  },
  T16:{
    title:"过去视角下的将来完成进行",steps:2,cover:["An old interview","访谈里说的三十年，","算到哪一天？"],
    goal:"从旧访谈中找出过去预期的后续时点和此前持续的年数。",
    topics:[["过去预想的界点",0,"retire"],["认出预计的时长",0,"years"],["读出预测的边界",1,"result"]],
    summary:[
      {"heading":"把长结构拆成两个问题","rule":"过去转述中看到 would have been 加动词的 -ing 形式，先找当时预期的未来时点，再问到那时某项活动会持续多久。","examples":[["She said she *would have been teaching* for thirty years by then.","她说到那时自己就连续教书三十年了。"]]},
      {"heading":"别把预计的年数填到采访当天","rule":"by 引出时长计算的界点，for 引出持续的长度。计算的界点不一定是活动结束的日子。","examples":[["He said he would have been playing here *for fifteen years by July*.","他说到七月他就在这儿演奏十五年了。"]]}
    ]
  },
  T17:{
    title:"过去的习惯与状态",steps:3,cover:["After school","从前常做的事，","和那一天的事"],
    goal:"区分过去的状态、反复动作和单次事件，按语境使用 used to、would 或一般过去时。",
    topics:[["过去的身份",0,"home"],["表达以前常做",0,"base"],["判断 would 的意思",1,"memory"],["一次发生",2,"lost"],["频率的证据",2,"found"]],
    summary:[
      {"heading":"过去的状态或习惯","rule":"used to 加动词原形，说过去持续的状态或反复的动作，通常暗示现在已有变化。一般过去时也能说过去的状态和习惯，本身不强调今昔对比。","examples":[["I *used to live* near the river.","我以前住在河边。"]]},
      {"heading":"回忆反复动作要有背景","rule":"交代过去背景后，would 加动词原形可叙述那时常做的事。单纯说当时住在哪里、拥有什么，通常选 used to 或一般过去时。","examples":[["When I was little, I *would stop* at the bakery every day.","小时候我每天都会在面包店停一停。"]]},
      {"heading":"一次事件用一般过去时","rule":"要明确说过去只发生了一次的事，用一般过去时。一般过去时也可配 every day 等说明反复，不能只凭动词形式判断频率。","examples":[["One Friday, I *lost* my keys there.","有个星期五，我在那儿丢了钥匙。"]]}
    ]
  }
} as const;

export type EleventhUnit=keyof typeof eleventhLessons;
export const eleventhPractice:Record<EleventhUnit,PracticeGuide>={
  D03:{"aids":{"0":{"gloss":"cover 封面 · finish 完成"},"1":{"gloss":"both 两位都 · photographer 摄影师 · sent 是 send 的过去分词"},"2":{"gloss":"take photos 拍照"},"3":{"gloss":"enter a photo contest 参加摄影比赛"},"4":{"gloss":"last June 去年六月"},"5":{"gloss":"captain 队长"}},"special":{"3":"neutralOrder"},"selection":{"4":{}}},
  D04:{"aids":{"0":{"gloss":"by 到某时为止 · last bus 末班车"},"1":{"gloss":"arrive 到达 · find a table 找到空桌"},"2":{"gloss":"buy → bought → bought"},"3":{"gloss":"close 关上 · go out 出门"},"4":{"gloss":"party 聚会 · by the time 到……的时候"}},"selection":{"0":{}}},
  T08:{"aids":{"0":{"gloss":"practice → practicing 练习"},"1":{"gloss":"run 跑步"},"2":{"gloss":"clean the kitchen 打扫厨房"},"3":{"gloss":"wait 等待"},"4":{"gloss":"coach 教练"}},"selection":{"3":{}}},
  T09:{"aids":{"0":{"gloss":"noon 中午 · wait 等待"},"1":{"gloss":"work 工作"},"2":{"gloss":"tired 疲惫的 · swim 游泳"},"3":{"gloss":"outside 外面 · wait 等待"}},"selection":{"2":{}}},
  D05:{"aids":{"0":{"gloss":"reply to 回复 · email 邮件"},"1":{"gloss":"garden 花园"},"2":{"gloss":"teach → taught 教书"},"3":{"gloss":"by then 到那时 · sell → sold 卖出"},"4":{"gloss":"fix 修理 · lift 电梯"}},"selection":{"4":{}}},
  T10:{"aids":{"0":{"gloss":"rehearse 排练"},"1":{"gloss":"cook 做饭 · arrive 到达"},"2":{"gloss":"teach 教"},"3":{"gloss":"interview 采访"},"4":{"gloss":"drive home 开车回家"}},"special":{"2":"neutralOrder"},"selection":{"4":{}}},
  T11:{"aids":{"0":{"gloss":"move out 搬走 · next Monday 下周一"},"1":{"gloss":"fix 修理"},"2":{"gloss":"finish → finished 完成"},"3":{"gloss":"prepare 准备"},"4":{"gloss":"parcel 包裹 · by then 到那时"}},"selection":{"0":{}},"special":{"4":"neutralOrder"}},
  T12:{"aids":{"0":{"gloss":"camp 露营"},"1":{"gloss":"noon 中午 · work 工作"},"2":{"gloss":"travel 旅行"}},"selection":{"1":{}}},
  T13:{"aids":{"0":{"gloss":"forecast 预报"},"1":{"gloss":"thought 当时以为 · leave 开走"},"2":{"gloss":"ride 骑"},"3":{"gloss":"sold out 售罄"},"4":{"gloss":"at dawn 在黎明"}},"selection":{"0":{}}},
  T14:{"aids":{"0":{"gloss":"travel 旅行 · noon 中午"},"1":{"gloss":"teach 教课"},"2":{"gloss":"play 打比赛"}},"selection":{"1":{}}},
  T15:{"aids":{"0":{"gloss":"install 安装 · light 灯"},"1":{"gloss":"move 搬家 · by then 到那时"},"2":{"gloss":"Thursday 周四 · Friday 周五"}},"selection":{"1":{}}},
  T16:{"aids":{"0":{"gloss":"March 三月 · August 八月"},"1":{"gloss":"train 训练"},"2":{"gloss":"coach 执教 · team 球队"}},"selection":{"1":{}}},
  T17:{"aids":{"0":{"gloss":"nurse 护士"},"1":{"gloss":"fly kites 放风筝"},"2":{"gloss":"skate 滑冰 · winter 冬天"},"3":{"gloss":"meet → met 遇见"},"4":{"gloss":"visit 探望 · Grandma 奶奶"}},"special":{"1":"neutralOrder"},"selection":{"4":{}}}
};

export const eleventhArt:Record<EleventhUnit,Illustrations>={
  D03:{
    back:{"kind":"time","anchor":82,"label":"现在","events":[{"start":30,"end":30,"label":"归还"},{"start":30,"end":82,"label":"现在有相机","soft":true}]},
    present:{"kind":"time","anchor":82,"label":"现在","events":[{"start":30,"end":30,"label":"归还"}]},
    battery:{"kind":"follow","rows":[1,0],"at":[3.04]},
    others:{"kind":"pair","items":["Ben","has","We","have"]},
    usedZh:{"kind":"time","anchor":86,"label":"现在","events":[{"start":12,"end":86,"label":"到现在为止","soft":true}]},
    twiceZh:{"kind":"time","anchor":86,"label":"现在","events":[{"start":10,"end":86,"label":"累计两次","soft":true}]},
    sinceZh:{"kind":"time","anchor":85,"label":"现在","events":[{"start":19,"end":85,"label":"五月加入"}]},
    months:{"kind":"time","anchor":85,"label":"现在","events":[{"start":19,"end":85,"label":"六个月"}]},
    still:{"kind":"time","anchor":85,"label":"现在","events":[{"start":12,"end":85,"label":"担任编辑"}]}
  },
  D04:{
    stationZh:{"kind":"time","anchor":65,"label":"昨晚八点","events":[{"start":65,"end":65,"label":"到站"}],"now":92},
    train:{"kind":"time","anchor":65,"label":"昨晚八点","events":[{"start":65,"end":65,"label":"到站"}],"now":92},
    leftZh:{"kind":"time","anchor":65,"label":"到站","events":[{"start":26,"end":26,"label":"开走"}],"now":92},
    rewind:{"kind":"time","anchor":65,"label":"到站","events":[{"start":26,"end":26,"label":"开走"}],"now":92},
    movie:{"kind":"time","anchor":65,"label":"到影院","events":[{"start":28,"end":28,"label":"开场"}],"now":92}
  },
  T08:{
    paintZh:{"kind":"time","anchor":80,"label":"现在","events":[{"start":15,"end":80,"label":"刷墙"}]},
    watch:{"kind":"time","anchor":80,"label":"现在","events":[{"start":15,"end":80,"label":"从上午到现在"}]},
    benZh:{"kind":"time","anchor":83,"label":"现在","events":[{"start":14,"end":83,"label":"修窗"}]},
    why:{"kind":"time","anchor":83,"label":"袖口有漆","events":[{"start":13,"end":68,"label":"刚才在刷"}]},
    doorZh:{"kind":"time","anchor":84,"label":"现在","events":[{"start":16,"end":66,"label":"刷门"}]}
  },
  T09:{
    powerZh:{"kind":"time","anchor":67,"label":"昨晚八点","events":[{"start":67,"end":67,"label":"停电"}],"now":92},
    practiceZh:{"kind":"time","anchor":67,"label":"昨晚八点","events":[{"start":16,"end":67,"label":"六点开始排练"}],"now":92},
    rainZh:{"kind":"time","anchor":67,"label":"停雨","events":[{"start":15,"end":67,"label":"下了三小时"}],"now":92},
    wetZh:{"kind":"time","anchor":71,"label":"场地湿","events":[{"start":14,"end":53,"label":"下雨"}],"now":93},
    bike:{"kind":"time","anchor":68,"label":"手上有油","events":[{"start":17,"end":55,"label":"修车"}],"now":92}
  },
  D05:{
    hoursZh:{"kind":"time","anchor":82,"label":"现在","events":[{"start":16,"end":82,"label":"写了三小时"}]},
    contrast:{"kind":"follow","rows":[0,1]},
    both:{"kind":"time","anchor":82,"label":"现在","events":[{"start":15,"end":82,"label":"十年"}]},
    count:{"kind":"time","anchor":66,"label":"昨天三点","events":[{"start":43,"end":43,"label":"两页写好"}],"now":93},
    spent:{"kind":"time","anchor":66,"label":"昨天三点","events":[{"start":16,"end":66,"label":"写了一小时"}],"now":93}
  },
  T10:{
    intro:{"kind":"time","anchor":15,"label":"现在","events":[{"start":42,"end":87,"label":"值班","future":true}]},
    nineZh:{"kind":"time","anchor":65,"label":"明早九点","events":[{"start":39,"end":87,"label":"主持节目","future":true}],"now":11},
    liveZh:{"kind":"time","anchor":55,"label":"下午两点半","events":[{"start":38,"end":87,"label":"直播","future":true}],"now":10},
    flightZh:{"kind":"time","anchor":63,"label":"十一点","events":[{"start":39,"end":86,"label":"飞行中","future":true}],"now":11},
    beginZh:{"kind":"time","anchor":52,"label":"九点","events":[{"start":52,"end":86,"label":"节目","future":true}],"now":11},
    ongoingZh:{"kind":"time","anchor":62,"label":"九点","events":[{"start":35,"end":86,"label":"节目","future":true}],"now":11}
  },
  T11:{
    twoZh:{"kind":"time","anchor":82,"label":"周五","events":[{"start":14,"end":82,"label":"预计范围","soft":true,"future":true}],"now":14},
    limit:{"kind":"time","anchor":82,"label":"周五","events":[{"start":37,"end":37,"label":"第一次","future":true},{"start":66,"end":66,"label":"第二次","future":true}],"now":14},
    slots:{"kind":"time","anchor":82,"label":"周五","events":[{"start":37,"end":37,"label":"第一次","future":true},{"start":66,"end":66,"label":"第二次","future":true}],"now":14},
    seatsZh:{"kind":"time","anchor":83,"label":"明天中午","events":[{"start":16,"end":83,"label":"预计完成","soft":true,"future":true}],"now":14},
    duringZh:{"kind":"time","anchor":60,"label":"四点","events":[{"start":38,"end":86,"label":"编辑中","future":true}],"now":10},
    afterZh:{"kind":"time","anchor":60,"label":"四点","events":[{"start":12,"end":60,"label":"预计已完成","soft":true,"future":true}],"now":10}
  },
  T12:{
    tenZh:{"kind":"time","anchor":82,"label":"明年六月","events":[{"start":13,"end":82,"label":"任教十年"}],"now":65},
    span:{"kind":"time","anchor":82,"label":"明年六月","events":[{"start":13,"end":82,"label":"十年"}],"now":65},
    driveZh:{"kind":"time","anchor":84,"label":"十点","events":[{"start":14,"end":84,"label":"七点出发"}],"now":36}
  },
  T13:{
    then:{"kind":"time","anchor":23,"label":"周一","events":[{"start":57,"end":57,"label":"周二打电话","future":true}],"now":88},
    retellZh:{"kind":"time","anchor":23,"label":"周一","events":[{"start":57,"end":57,"label":"预期来电","future":true}],"now":88},
    when:{"kind":"time","anchor":20,"label":"周二","events":[{"start":58,"end":58,"label":"预计周四到","future":true}],"now":89}
  },
  T14:{
    newsZh:{"kind":"time","anchor":22,"label":"周一","events":[{"start":68,"end":68,"label":"周二六点","future":true}]},
    inside:{"kind":"time","anchor":68,"label":"周二六点","events":[{"start":43,"end":88,"label":"预计在拍摄","future":true}]},
    friday:{"kind":"time","anchor":67,"label":"周五七点","events":[{"start":43,"end":89,"label":"预计在播出","future":true}]}
  },
  T15:{
    explain:{"kind":"time","anchor":75,"label":"周五","events":[{"start":16,"end":16,"label":"周一说","future":true},{"start":22,"end":75,"label":"预计完工","soft":true,"future":true}],"now":92},
    factZh:{"kind":"time","anchor":75,"label":"预计周五","events":[{"start":16,"end":16,"label":"周一开会"},{"start":89,"end":89,"label":"周六完成"}]},
    missing:{"kind":"time","anchor":79,"label":"六月","events":[{"start":20,"end":20,"label":"四月预计"},{"start":29,"end":79,"label":"预计完成","soft":true,"future":true}]}
  },
  T16:{
    meaning:{"kind":"time","anchor":81,"label":"预计退休","events":[{"start":52,"end":52,"label":"采访"}]},
    years:{"kind":"time","anchor":81,"label":"预计退休","events":[{"start":12,"end":52,"label":"已教二十年"},{"start":52,"end":81,"label":"再教十年","future":true}]},
    result:{"kind":"time","anchor":82,"label":"七月","events":[{"start":11,"end":59,"label":"采访前"},{"start":59,"end":82,"label":"预计","future":true}]}
  },
  T17:{
    homeZh:{"kind":"time","anchor":85,"label":"现在","events":[{"start":11,"end":60,"label":"过去住在河边"}]},
    lostZh:{"kind":"time","anchor":85,"label":"现在","events":[{"start":36,"end":36,"label":"丢了钥匙"}]},
    final:{"kind":"follow","rows":[1,0],"at":[2.77]}
  }
};
