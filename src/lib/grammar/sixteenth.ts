import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const sixteenthLessons={
  J01:{
    title:"时间从句",steps:3,cover:["Before the show","先说的那件事，","一定先发生吗？"],
    goal:"把说话顺序和事件先后分开，读懂 before、after、while 和 until 连接的时间关系。",
    topics:[["先后顺序",0,"zh"],["还原经过",0,"later"],["从句位置",1,"again"],["重叠关系",2,"duringZh"],["持续到某时",2,"untilZh"]],
    summary:[
      {"heading":"先后看连接词","rule":"A before B 表示 A 在 B 之前，A after B 表示 A 在 B 之后。把时间从句连同连接词一起移到句首，不会颠倒实际顺序。","examples":[["I left *after Jo arrived*.","乔到了之后我才走。"],["*Before she left*, she locked the door.","她离开前锁了门。"]]},
      {"heading":"一段时间的不同读法","rule":"表示时间的 while 引出一段背景，另一个动作可发生在这期间。until 标出动作或状态持续到的时间点。","examples":[["Jo arrived *while we were watching the film*.","我们看电影时乔到了。"],["Jo stayed *until the film ended*.","乔一直待到电影结束。"]]}
    ]
  },
  J02:{
    title:"原因从句",steps:3,cover:["Why did Jo leave?","一把不在门边的伞，","能让你想到什么？"],
    goal:"读出原因从句究竟解释一个动作，还是提供说话人作出判断的依据。",
    topics:[["解释行为",0,"why"],["圈出原因",0,"frontZh"],["判断依据",1,"evidence"],["观察到什么",1,"litZh"],["补回问句",2,"replyZh"]],
    summary:[
      {"heading":"解释行为，先问为什么","rule":"because 引出原因。先找主句动作或状态，再看原因从句是否在解释这件事为什么发生。原因从句也可以放在主句前。","examples":[["Jo left early *because she felt ill*.","乔因身体不适提前走了。"]]},
      {"heading":"解释判断，先问凭什么","rule":"原因也可以支持说话人的推断。留意 I think、how do you know 和上下文。一个线索能让推断有道理，不一定能证明它。","examples":[["I think Jo has left *because her umbrella is gone*.","我想乔已经走了，因为她的伞不见了。"]]}
    ]
  },
  J03:{
    title:"条件从句",steps:3,cover:["The game is on","怎么读通知，","才不会白跑一趟？"],
    goal:"读清条件和对应的安排，用符合场景的肯定或否定说法核对 unless 的意思。",
    topics:[["对应安排",0,"cond"],["圈出条件",0,"laterZh"],["核对例外",1,"negZh"],["主句有否定",2,"ruleZh"],["例外出现",1,"edge"]],
    summary:[
      {"heading":"条件和安排对应着读","rule":"if 表示「如果」时，从句给出条件，主句说明这个条件下的结果或要求。条件可以放在主句前，也可以放在后面。通知说明一种情况时，别替它补上另一种安排。","examples":[["*If it rains*, we'll play indoors.","如果下雨，我们就在室内打。"]]},
      {"heading":"unless 引出例外","rule":"在表示例外的规则里，unless B 常可理解为 if not B。保留主句原有的肯定或否定，再拿实际情况验一遍。发生例外时，还要看有没有其他说明。","examples":[["We'll play outside *unless it rains*.","除非下雨，我们在室外打。"],["We'll play outside *if it doesn't rain*.","如果不下雨，我们在室外打。"]]}
    ]
  },
  J04:{
    title:"让步从句",steps:3,cover:["Rain or shine","有个不利条件，","最后还去吗？"],
    goal:"听出让步背景和主句的主张，区分已承认的事实和暂时设想的情况。",
    topics:[["哪一项成立",0,"still"],["圈出背景",0,"tailZh"],["假设没有落实",1,"rainZh"],["选择事实背景",1,"thoughZh"],["组织让步句",2,"continueZh"]],
    summary:[
      {"heading":"先找让步背景，再读主张","rule":"although、though 常引出说话人承认的情况。主句表达在这种情况下仍成立的主张或事实。标准书面语里不用 although 和 but 同时连接这两个部分。","examples":[["*Although the photo is dark*, I want to use it.","虽然照片有点暗，我还是想用它。"]]},
      {"heading":"分清事实和假设","rule":"even if 把一种可能性拿出来，说明即使如此主句也成立。只凭这个结构不能断言假设已经发生。","examples":[["*Even if it rains*, I'll go.","即使下雨，我也去。"],["*Although it's raining*, I'm here.","虽然在下雨，我还是来了。"]]}
    ]
  },
  J05:{
    title:"目的与结果从句",steps:3,cover:["Did they hear me?","希望大家听见，","和大家真的听见了"],
    goal:"对比表示目的的 so that 与表示结果的 so … that，并用后文核实目标是否实现。",
    topics:[["辨认目的",0,"goal"],["程度和结果",1,"loudZh"],["能否确认结果",0,"dateZh"],["写出实际后果",1,"fact"],["结合场景",2,"cutZh"]],
    summary:[
      {"heading":"目的不保证实现","rule":"so that 常引出目的，后面可用 can、could 等说希望达到的效果。读到目的时，只能确认意图，是否实现还看下文。","examples":[["I used a microphone *so that everyone could hear me*.","我用了话筒，好让大家听清。"]]},
      {"heading":"结果有上下文作证","rule":"so + 形容词或副词 + that 常表示「如此……以至于……」。so that 连在一起有时也引出结果，要看前后是否在讲实际后果。","examples":[["I spoke *so loudly that* everyone heard me.","我说得那么响，大家都听见了。"],["The power went out, *so that* we had to stop.","停电了，结果我们只好停下。"]]}
    ]
  },
  J06:{
    title:"while 的时间、对照与让步",steps:3,cover:["Two sides of while","同一个词，","能同时说出两层意思吗？"],
    goal:"用场景和主句判断 while 主要表示时间、对照还是让步，保留上下文允许的多种读法。",
    topics:[["放到时间里",0,"during"],["比较两项",1,"contrast"],["让步的主张",2,"judgeZh"],["读出侧重点",1,"cookZh"]],
    summary:[
      {"heading":"时间与对照可以并存","rule":"while 可以把一件事放进另一件事发生的时间里，也可以并列两个不同的情况。先看上下文关心时间还是差别，不必强行排除另一层意思。","examples":[["Mia cooked *while* Ben washed the dishes.","米娅做饭时，本在洗碗。也可以突出两人分工不同。"]]},
      {"heading":"听出让步后的结论","rule":"while 引出说话人愿意承认的一点，主句仍给出不同方向的主张时，可以读成「虽然」。","examples":[["*While I like her idea*, I can't support the plan.","我虽然喜欢她的想法，却不能支持这项计划。"]]}
    ]
  },
  J07:{
    title:"as 的多种关系",steps:2,cover:["As the band played","乐队响起时，","还是因为乐队太响？"],
    goal:"结合动作的先后、理由和做法，读出 as 引出的时间、原因或方式。",
    topics:[["伴随变化",0,"skyZh"],["说明做法",1,"holdZh"],["提供理由",1,"loudZh"],["听出时间",0,"playZh"]],
    summary:[
      {"heading":"从正在回答的问题入手","rule":"as 引出时间可以表示「当……时」或「随着……」。如果它解释主句为什么发生，可以读成「因为」。时间和原因有时可以同时成立。","examples":[["*As it got darker*, the lights grew brighter.","随着天色变暗，灯光越来越亮。"],["*As the music was too loud*, we moved back.","因为音乐太响，我们往后挪了。"]]},
      {"heading":"照什么方式做","rule":"当后面的从句交代做某件事的方法、依据或示范时，as 常表示「照……那样」。","examples":[["Hold the camera *as I showed you*.","按我给你示范的方式拿相机。"]]}
    ]
  },
  J08:{
    title:"必要条件与充分条件",steps:3,cover:["A ticket to the show","手里有一张票，","就一定能进吗？"],
    goal:"在只按通知明文判断时，区分能触发承诺的充分条件和缺少就不行的必要条件。",
    topics:[["承诺已生效",0,"permit"],["不能倒推",0,"enough"],["必要条件范围",1,"reverse"],["有条件仍待确认",1,"full"],["读懂才字",2,"bookZh"]],
    summary:[
      {"heading":"充分条件是「有它就够」","rule":"在明确的承诺中，A if B 表示 B 成立就会有 A。从 B 推 A。仅凭这句话，不能断言没有 B 就不会有 A。","examples":[["We'll let you in *if* you have a ticket.","有票就让你进。"]]},
      {"heading":"必要条件是「缺它不行」","rule":"A only if B 把 B 作为 A 的必要条件。从 A 推 B，也可以从没有 B 推出没有 A。满足 B 本身不保证 A。","examples":[["We'll let you in *only if* you have a ticket.","只有持票才让你进。"],["You can join *only if* you book in advance.","只有提前预约才能参加。"]]}
    ]
  },
  J09:{
    title:"无条件让步",steps:2,cover:["No matter who wins","换一位获胜者，","安排会变吗？"],
    goal:"用不同情况检验结果是否保持不变，区分让步从句和表示某个人或某件东西的名词性结构。",
    topics:[["变化的范围",0,"read"],["不变的决定",0,"photoZh"],["名词性用法",1,"subjectZh"],["改写让步",1,"otherZh"]],
    summary:[
      {"heading":"变化的情况，不变的主句","rule":"no matter who、no matter what 等可以引出各种可能。作让步状语时，whoever、whatever 等也有类似用法。看不同情况是否都不改变主句所说的事。","examples":[["*No matter who wins*, we will take a group photo.","不论谁赢，我们都会合影。"]]},
      {"heading":"分清是人还是让步","rule":"whoever 引出的整段如果在主句中充当主语或宾语，用一个人名代入试读。这时不能简单换成 no matter who。","examples":[["*Whoever wins* gets a medal.","获胜者会得到奖牌。"],["*Whoever wins*, we will take a group photo.","不管谁获胜，我们都会合影。"]]}
    ]
  },
  U09:{
    title:"地点从句",steps:2,cover:["Where the path ends","在这里集合，","还是告诉你哪家店？"],
    goal:"对照 where 从句指出某个动作发生的地点和修饰前面的地点名词两种用法。",
    topics:[["指定位置",0,"where"],["地点名词",1,"shopZh"],["地点和对象",1,"compare"]],
    summary:[
      {"heading":"看有没有被修饰的地点名词","rule":"where 从句可直接交代在哪里做某事，常能用 there 替换来试读。放在特定地点名词后说明哪一个时，可以按定语从句理解。","examples":[["Wait *where the path ends*.","在小路尽头等。"],["Please find the shop *where we bought lunch*.","找到我们买午饭的那家店。"]]},
      {"heading":"用意思核对","rule":"不要只看前一个词。问「在哪儿做」还是「哪一个地方」，再看整段与动作或名词的关系。ask、know 等后面还要考虑是否在转述一个问题。","examples":[["Put it *where I can see it*.","把它放在我看得见的地方。"]]}
    ]
  },
  U10:{
    title:"方式与比拟从句",steps:2,cover:["It sounds as if …","门后传来琴声，","就有人在弹琴吗？"],
    goal:"从 as if 和 as though 引出的比拟或印象里，分清实际观察和说话人的理解。",
    topics:[["印象与事实",0,"lookZh"],["划出比拟",1,"walkZh"],["保留不确定",0,"joZh"]],
    summary:[
      {"heading":"观察和推断分开","rule":"sound、look 等后面的 as if、as though 从句可表达「听起来、看起来好像……」。它可能符合事实，也可能只是印象。","examples":[["It sounds *as if someone is playing the piano*.","听起来好像有人在弹钢琴。"]]},
      {"heading":"比拟可以说明做法","rule":"动作后面的 as if 或 as though 从句可以拿一个情境形容动作的样子。不要把比喻直接记成发生过的事。","examples":[["He walked on stage *as if he owned the place*.","他走上舞台，仿佛这是他的地盘。"]]}
    ]
  },
  U11:{
    title:"时间和条件从句中的将来含义",steps:3,cover:["When the doors open","说的都是明天，","为什么动词不一样？"],
    goal:"在将来安排里区分时间、条件从句和间接疑问，按意思选一般现在时或带 will 的表达。",
    topics:[["未来的时间",0,"singleZh"],["未来的条件",1,"rainZh"],["听出问题",2,"askZh"],["按语序还原",2,"whenZh"],["区分两个部分",0,"time"]],
    summary:[
      {"heading":"表示未来的时间和条件","rule":"主句说将来安排时，when 等引出的时间从句和 if 引出的真实条件从句常用一般现在时。保留第三人称单数等变化。","examples":[["We'll start *when the teacher arrives*.","老师一到，我们就开始。"],["We'll move inside *if it rains*.","如果下雨，我们就移到室内。"]]},
      {"heading":"问未来的事","rule":"when 表示「何时」、if 表示「是否」，引出间接疑问时，可用 will 表达将来，主语在 will 前。判断看从句作用，不按单个词删改。","examples":[["I wonder *if it will rain tomorrow*.","我想知道明天会不会下雨。"],["We don't know *when the show will end*.","我们不知道演出什么时候结束。"]]}
    ]
  }
} as const;

export type SixteenthUnit=keyof typeof sixteenthLessons;
export const sixteenthPractice:Record<SixteenthUnit,PracticeGuide>={
  J01:{"aids":{"0":{"gloss":"get there 到那儿"},"1":{"gloss":"take a walk 散步"},"2":{"gloss":"go out 熄灭"},"3":{"gloss":"ring 响 · talk 说话"},"4":{"gloss":"last bus 末班车"}},"selection":{"2":{},"3":{}}},
  J02:{"aids":{"0":{"gloss":"bridge 桥 · closed 封闭的"},"1":{"gloss":"floor 地面 · wet 湿的"},"2":{"gloss":"awake 醒着的 · cry 哭"},"3":{"gloss":"several 几个 · voice 人声"},"4":{"gloss":"bike 自行车 · outside 外面"}},"selection":{"1":{},"3":{}}},
  J03:{"aids":{"0":{"gloss":"line 队伍 · side door 侧门"},"1":{"gloss":"field 场地 · flood 被水淹"},"2":{"gloss":"snow 下雪"},"3":{"gloss":"enter 进入 · ID 身份证件"},"4":{"gloss":"train 训练 · windy 风大的"}},"selection":{"1":{}}},
  J04:{"aids":{"0":{"gloss":"worth buying 值得买"},"1":{"gloss":"keep playing 继续玩 · cold 寒冷的"},"2":{"gloss":"lose 输 · try again 再试"},"3":{"gloss":"open 开着的 · warm 暖和的"},"4":{"gloss":"a long way 很远的路"}},"selection":{"1":{}},"special":{"4":"neutralOrder"}},
  J05:{"aids":{"0":{"gloss":"leave a note 留便条 · find 找到"},"1":{"gloss":"cold 冷的 · freeze 结冰"},"2":{"gloss":"leave 出发 · by noon 不晚于中午"},"3":{"gloss":"heavy 重的 · lift 抬起"},"4":{"gloss":"blocked 堵住的"}},"selection":{"0":{},"1":{}}},
  J06:{"aids":{"0":{"gloss":"go out 熄灭"},"1":{"gloss":"bath 浴缸 · shower 淋浴"},"2":{"gloss":"promising 有前景的 · test 测试"},"3":{"gloss":"pack 打包 · check 核对"}},"selection":{"0":{}}},
  J07:{"aids":{"0":{"gloss":"ice 冰 · thin 薄的"},"1":{"gloss":"mix 混合 · artist 画家"},"2":{"gloss":"in the shop 在维修 · taxi 出租车"},"3":{"gloss":"run past 跑过"}},"selection":{"1":{},"3":{}}},
  J08:{"aids":{"0":{"gloss":"reply 回复 · form 表格"},"1":{"gloss":"discount 折扣 · cup 杯子"},"2":{"gloss":"vote 投票 · member 会员"},"3":{"gloss":"approve 批准 · signed 签过字的"},"4":{"gloss":"present 在场的"}},"selection":{"2":{}}},
  J09:{"aids":{"0":{"gloss":"play 比赛 · come 来"},"1":{"gloss":"happen 发生 · stay together 待在一起"},"2":{"gloss":"finish 完成 · leave 离开"},"3":{"gloss":"support 支持"}},"selection":{"1":{}}},
  U09:{"aids":{"0":{"gloss":"sit 坐下 · screen 屏幕"},"1":{"gloss":"studio 录音室 · record 录制 · song 歌曲"},"2":{"gloss":"leave 留下 · bag 包"}},"selection":{"0":{},"1":{}}},
  U10:{"aids":{"0":{"gloss":"rain 下雨"},"1":{"gloss":"bear 熊 · chase 追赶"},"2":{"gloss":"machine 机器 · work 运转"}},"selection":{"1":{}}},
  U11:{"aids":{"0":{"gloss":"get off 下车 · stop 停"},"1":{"gloss":"get better 好转"},"2":{"gloss":"flight 航班"},"3":{"gloss":"return 回来"},"4":{"gloss":"text 发消息 · leave 出发"}},"special":{"3":"neutralOrder"},"selection":{"4":{}}}
};

export const sixteenthArt:Record<SixteenthUnit,Illustrations>={
  J01:{
    zh:{"kind":"time","anchor":62,"label":"乔到达","events":[{"start":24,"end":24,"label":"我离开"}]},
    later:{"kind":"time","anchor":62,"label":"乔到达","events":[{"start":84,"end":84,"label":"我离开"}]},
    keyZh:{"kind":"time","anchor":33,"label":"电影结束","events":[{"start":75,"end":75,"label":"乔还钥匙"}]},
    again:{"kind":"time","anchor":33,"label":"电影结束","events":[{"start":75,"end":75,"label":"乔还钥匙"}]},
    match:{"kind":"time","anchor":75,"label":"乔还钥匙","events":[{"start":33,"end":33,"label":"电影结束"}]},
    lockZh:{"kind":"time","anchor":71,"label":"离开","events":[{"start":32,"end":32,"label":"锁门"}]},
    duringZh:{"kind":"time","anchor":48,"label":"乔到达","events":[{"start":12,"end":86,"label":"我们看电影"}]},
    untilZh:{"kind":"time","anchor":80,"label":"电影结束","events":[{"start":29,"end":80,"label":"乔留在场内"}]}
  },
  J02:{
    why:{"kind":"link","items":["身体不适","提前离开"]},
    tempZh:{"kind":"link","items":["屋里热","开窗"]},
    evidence:{"kind":"link","items":["伞不在了","我猜她已走"]},
    litZh:{"kind":"link","items":["灯亮着","猜他在工作"]},
    replyZh:{"kind":"follow","rows":[0,1,0,1],"at":[2.08,4.04,6.16]}
  },
  J03:{
    cond:{"kind":"link","items":["下雨","改去室内"]},
    laterZh:{"kind":"link","items":["下雨","改去室内"]},
    shirtZh:{"kind":"link","items":["两队都穿蓝色","换白色"]},
    outZh:{"kind":"link","items":["没有下雨","室外比赛"]},
    edge:{"kind":"role","items":["没有下雨 · 室外","下雨 · 需再查"]},
    notBoth:{"kind":"link","items":["未全部就绪","不会开赛"]}
  },
  J04:{
    still:{"kind":"role","items":["承认偏暗","仍想采用"]},
    rainZh:{"kind":"role","items":["可能下雨","仍然去"]},
    thoughZh:{"kind":"role","items":["确实在下雨","人已到场"]}
  },
  J05:{
    useZh:{"kind":"role","items":["实际做了 · 用话筒","希望 · 大家听清"]},
    moreZh:{"kind":"role","items":["原本希望人人听清","两人没听清"]},
    dateZh:{"kind":"role","items":["已经发送","核对情况待确认"]},
    fact:{"kind":"link","items":["声音足够响","大家听见了"]}
  },
  J06:{
    during:{"kind":"time","anchor":48,"label":"电话响","events":[{"start":12,"end":81,"label":"发言中"}]},
    contrast:{"kind":"role","items":["我 · 字字斟酌","乔 · 即兴发挥"]},
    cookZh:{"kind":"role","items":["米娅 · 做饭","本 · 洗碗"]}
  },
  J07:{
    skyZh:{"kind":"scale","items":["天色变暗","down","灯光变亮","up"]},
    playZh:{"kind":"time","anchor":55,"label":"拍照","events":[{"start":18,"end":86,"label":"演奏"}]},
    loudZh:{"kind":"link","items":["声音太响","往后挪"]},
    manyZh:{"kind":"role","items":["什么时候开门","为什么开门"]}
  },
  J08:{
    permit:{"kind":"link","items":["有票","允许入场"]},
    enough:{"kind":"role","items":["有票 · 答应放行","无票 · 未说明"]},
    lunchZh:{"kind":"link","items":["提前报名","保证有午餐"]},
    full:{"kind":"role","items":["小安有票","场馆满员 · 仍需等候"]},
    reverse:{"kind":"link","items":["已按规定放行","有票"]},
    bookZh:{"kind":"link","items":["没有预约","不能参加"]},
    loanZh:{"kind":"link","items":["已借到","按规定应当出示证件"]}
  },
  J09:{
    all:{"kind":"set","count":3,"chosen":[1,2,3],"label":"三种天气都在室内集合"},
    subjectZh:{"kind":"slot","items":["_","The winner","gets a medal.","主语"]}
  },
  U09:{
    replace:{"kind":"slot","items":["Wait","there",".","地点"]}
  },
  U10:{
    pianoZh:{"kind":"link","items":["听见琴声","猜有人在弹"]},
    link:{"kind":"role","items":["走上舞台","仿佛到了自己的地盘"]}
  },
  U11:{
    time:{"kind":"time","anchor":48,"label":"明天开门","events":[{"start":57,"end":80,"label":"进场","future":true}],"now":14},
    singleZh:{"kind":"pair","items":["the doors","open","the gate","opens"]},
    rainZh:{"kind":"link","items":["明天下雨","转到室内"]}
  }
};
