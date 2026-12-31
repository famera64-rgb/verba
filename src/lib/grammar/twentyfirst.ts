import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const twentyfirstLessons={
  M09:{
    title:"助动词 do 强调",steps:2,cover:["The missing message","他说没收到，","我明明发了呀。"],
    goal:"从对话里辨认强调用的 do，选择合适的形式，听出说话人要纠正的误会。",
    topics:[["两个相同的词",0,"insistZh"],["还原过去的强调",0,"base"],["现在的习惯",1,"helpZh"],["强调的边界",0,"hotelZh"]],
    summary:[
      {"heading":"肯定句里的「确实」","rule":"一般现在时或一般过去时中，实义动词前可以加 do、does 或 did 表示强调。重读助动词，能用来反驳怀疑、确认事实。","examples":[["I *did call* the hotel.","我确实给酒店打过电话。"]]},
      {"heading":"看位置和时间","rule":"疑问句里助动词常在主语前。强调时它在主语后，留意带 not 的否定句。一般现在时第三人称单数用 does，其他人称用 do。一般过去时用 did。后面的实义动词用原形。","examples":[["*Did you* send it?","你发了吗？"],["I *did send* it.","我确实发了。"]]}
    ]
  },
  M03:{
    title:"否定成分前置",steps:3,cover:["A rare sight","一句话没在提问，","助动词怎么跑到了前面？"],
    goal:"认出否定或近乎否定的状语，能还原普通语序，并用主语的位置判断是否需要倒装。",
    topics:[["还原正常语序",0,"coachZh"],["保留时间",1,"newZh"],["近于否定的状语",1,"oneZh"],["主语边界",2,"nobodyZh"],["读懂语气",0,"meaning"]],
    summary:[
      {"heading":"句首是否定或限制性状语","rule":"never、rarely 等状语前置以加强语气时，主语和第一个助动词或情态动词交换位置，其他动词留在后面。这是陈述，常见于正式表达。","examples":[["*Never have I* seen so many stars.","我从未见过这么多星星。"]]},
      {"heading":"没有单独的助动词","rule":"一般现在时补 do 或 does，一般过去时补 did，后面的实义动词用原形。还原时把状语放回常规位置，恢复动词形式。","examples":[["Never *did Mia mention* the cost.","米娅从没提过费用。"],["Mia never *mentioned* the cost.","米娅从没提过费用。"]]},
      {"heading":"否定词是主语的一部分","rule":"如果句首整组词本身回答「谁」或「什么」，通常保留主语在前、谓语在后的顺序。","examples":[["*Not one guest* complained.","没有一位客人投诉。"]]}
    ]
  },
  M04:{
    title:"only 前置",steps:3,cover:["After lunch","午饭后才发现，","还是只有她发现？"],
    goal:"分清 only 限定的是时间、条件还是主语，读懂强调的重点，并能把助动词和主要动词放回合适的位置。",
    topics:[["强调的是谁",1,"personZh"],["还原普通语序",0,"fullZh"],["一般现在时",0,"base"],["前置的条件",2,"modal"],["记录的重点",1,"compare"]],
    summary:[
      {"heading":"限制性状语放在句首","rule":"only 限定时间、方式或条件，整组状语放到句首时，主句通常把助动词或情态动词放到主语前。前置的从句内部保留原语序。","examples":[["*Only if you have a pass* can you enter.","只有持证才能进入。"]]},
      {"heading":"原句没有单独的助动词","rule":"一般现在时按主语补 do 或 does，一般过去时补 did。由它表示时态，后面的实义动词用原形。","examples":[["Only after lunch *did Mia notice* the error.","直到午饭后，米娅才发现错误。"]]},
      {"heading":"只有某人或某物","rule":"only 直接限定主语时，整组仍是主语，无须因为 only 在句首就倒装。","examples":[["*Only Mia* noticed the error.","只有米娅注意到了这个错误。"]]}
    ]
  },
  M06:{
    title:"条件倒装",steps:3,cover:["A missed call","听着像个问题，","为什么不用回答？"],
    goal:"根据整句话辨认省略 if 的条件分句，把 had、were 和 should 放回主语后，保留原来的时间和语气。",
    topics:[["过去条件的语序",0,"restore"],["问句还是条件",0,"questionZh"],["当下的设想",1,"wereZh"],["将来的变化",1,"laterZh"],["邮件中的前提",2,"shouldZh"]],
    summary:[
      {"heading":"识别省略 if 的条件","rule":"正式表达可把 had、were 或 should 提到条件分句的主语前，同时省去 if。先读完整句，看后面是否接上相应的结果、请求或安排。","examples":[["*Had I known*, I would have called.","我要是知道，就打电话了。"]]},
      {"heading":"保留时间和原来的结构","rule":"过去的假设常还原为 if + 主语 + had + 过去分词。说眼前的假设可还原为 if + 主语 + were。were to 加原形可以设想将来。","examples":[["*Were I in your place*, I would wait.","换作是我，我会等等。"],["*Were the date to change*, we'd call.","如果日期有变，我们会打电话。"]]},
      {"heading":"通知中的 should","rule":"Should + 主语 + 原形 表示如果恰好发生某事。还原为 if + 主语 + should + 原形，保留条件语气。","examples":[["*Should you need help*, please call us.","如需帮助，请致电。"]]}
    ]
  },
  M07:{
    title:"it 强调句",steps:3,cover:["The booking","有人记错了，","该纠正哪一处？"],
    goal:"把 it 强调句还原为普通陈述，指出被纠正的信息，并能和形式主语结构区分。",
    topics:[["被强调的对象",0,"placeZh"],["地点放回句末",1,"read"],["纠正合适的误会",0,"focusZh"],["识别评价",2,"check"],["两种结构的区别",2,"timeZh"]],
    summary:[
      {"heading":"强调句把一部分挑出来","rule":"It is 或 It was + 焦点 + that 从句。强调人时也可以用 who。焦点可以是人、事物、时间或地点。","examples":[["It was *Mia* who booked the small room.","订小会议室的是米娅。"]]},
      {"heading":"还原，再判断作用","rule":"先去掉强调框架，再把焦点放回合适的位置。能恢复原事件，就能看出强调的是主语、宾语还是状语。","examples":[["It was *the small room* that Mia booked.","米娅订的是小会议室。"],["Mia booked *the small room*.","米娅订了小会议室。"]]},
      {"heading":"评价整件事","rule":"It was surprising that … 等结构中，it 可以作形式主语。后面的从句说明被评价的事情，评价词需要保留。","examples":[["It was *odd* that Lee called at noon.","李中午来电话，这件事让人觉得奇怪。"]]}
    ]
  },
  M05:{
    title:"处所与方向倒装",steps:2,cover:["At the end of the street","先看到一条街，","然后谁出现了？"],
    goal:"在地点和方向开头的描写里找到真正的主语，辨别名词和人称代词常用的不同语序。",
    topics:[["主语范围",0,"subject"],["还原描写",0,"regularZh"],["提醒同伴",1,"itZh"],["地点和主语",1,"close"]],
    summary:[
      {"heading":"地点或方向引出新事物","rule":"描写位置、出现或移动时，可以先给出地点或方向，再说动词，最后说出名词主语。先找动词，再问谁在那里或谁出现了。","examples":[["Across the bridge came *two young musicians*.","两位年轻乐手从桥那头走来。"]]},
      {"heading":"人称代词通常在动词前","rule":"here、there 等开头的提示语里，名词主语可放在动词后。换成人称代词，通常用主语加动词的顺序。普通地点状语在句首也不一定要倒装。","examples":[["Here comes *the bus*!","公交车来了！"],["Here *it* comes!","它来了！"]]}
    ]
  },
  M08:{
    title:"what 分裂句",steps:2,cover:["What we need","缺的是新话筒，","还是安静的屋子？"],
    goal:"把 what 引出的内容作为整块来读，结合前一个问题找到系动词另一边真正补充的信息。",
    topics:[["已知内容",0,"replyZh"],["从问句到陈述",0,"order"],["读出焦点",0,"answer"],["行动还原",1,"explain"]],
    summary:[
      {"heading":"先读 what 引出的整块","rule":"what 从句可以表示所需要的东西、做过的事等。内部用陈述语序。常见的 what 分裂句把这一块放在系动词前，再给出焦点。","examples":[["*What we need* is a quiet room.","我们需要的是一间安静的屋子。"]]},
      {"heading":"顺着问题找焦点","rule":"先看对方想知道什么，再读系动词后的答案。What … did was 后面可以用动词原形或带 to 的不定式说明具体行动。","examples":[["What we did was *move upstairs*.","我们做的是搬到楼上去。"]]}
    ]
  },
  M10:{
    title:"让步倒装",steps:2,cover:["One more mile","她都这么累了，","怎么还在走？"],
    goal:"从前后事实读出让步，把提前的形容词或名词放回普通语序，保留原句的反差。",
    topics:[["找回状态",0,"state"],["还原语序",0,"restore"],["身份名词",1,"article"],["辨认关系",1,"bedZh"]],
    summary:[
      {"heading":"把提前的成分放回去","rule":"形容词或名词提前到 as 前，有时表示让步。先读出主语处在什么状态或具有什么身份，再看后文有没有出乎意料的结果。","examples":[["*Tired* as she was, she kept walking.","她虽然很累，还是继续往前走。"],["Although she was *tired*, she kept walking.","用 although 改写后，形容词回到系动词后。"]]},
      {"heading":"留意冠词和语境","rule":"这类书面让步结构里，提前的单数身份名词通常省去不定冠词。还原时按普通名词规则补回。as 也能表示原因，要结合上下文判断。","examples":[["*Child* as he was, he found the path.","他虽然还是个孩子，却找到了那条小路。"],["Although he was *a child*, he found the path.","换成普通语序，补回 a。"]]}
    ]
  },
  V08:{
    title:"肯否附和倒装",steps:2,cover:["On the way home","你也走这条路，","怎么接一句「我也是」？"],
    goal:"接住上一句的肯否和动词形式，用新的主语附和，区分「我也是」和「还真是」。",
    topics:[["换主语",0,"sisterZh"],["保留原来的动词",0,"beZh"],["否定附和",1,"once"],["说话意图",1,"sureZh"]],
    summary:[
      {"heading":"换人接话","rule":"前一句肯定，常用 so + 助动词、情态动词或 be + 新主语。沿用前句的时态，形式要适合新主语。一般现在时和一般过去时的普通动词可借 do、does 或 did。","examples":[["I live nearby. — So *does my sister*.","我住在附近。我妹妹也住在附近。"]]},
      {"heading":"区分否定附和与确认","rule":"否定附和可用 neither 或 nor，引出的助动词用肯定形式。so 后先说主语再说助动词，还可以确认对方说得对。","examples":[["I didn't go. — *Neither did I*.","我没去。我也没去。"],["You know her. — *So I do*!","你认识她。还真是！"]]}
    ]
  },
  V09:{
    title:"话题前置",steps:2,cover:["Two paintings","两幅画放在一起，","你想先谈哪一幅？"],
    goal:"把提前的宾语或表语放回去读，分清谈论的对象和真正的主语，理解前置带来的对照。",
    topics:[["辨认宾语",0,"find"],["普通语序",0,"subject"],["表语还原",1,"back"],["前置的用意",0,"contrastZh"]],
    summary:[
      {"heading":"先看动词需要什么","rule":"宾语可以提前成为谈论的话题。试着把它放回动词后，分清谁做了动作、动作指向什么。这类前置不要求交换主语和助动词。","examples":[["*This painting* I like.","这幅画我喜欢。"],["I like *this painting*.","我喜欢这幅画。"]]},
      {"heading":"看清评价落在谁身上","rule":"有时说话人先点出一项特征，再说主语和系动词。把表语放回系动词后面，可以看清评价对象。结合下半句读出对比或让步。","examples":[["*Expensive* it may be, but I love it.","它贵是贵，可我很喜欢。"],["It may be *expensive*, but I love it.","它也许很贵，可我很喜欢。"]]}
    ]
  }
} as const;

export type TwentyfirstUnit=keyof typeof twentyfirstLessons;
export const twentyfirstPractice:Record<TwentyfirstUnit,PracticeGuide>={
  M09:{"aids":{"0":{"gloss":"homework 作业 · on Fridays 每周五"},"1":{"gloss":"see 看见 · yesterday 昨天"},"2":{"gloss":"cook dinner 做晚饭 · every evening 每天晚上"},"3":{"gloss":"note 便条 · date 日期"}},"selection":{"0":{}},"special":{"1":"neutralOrder"}},
  M03:{"aids":{"0":{"gloss":"snow 雪"},"1":{"gloss":"arrive late 迟到"},"2":{"gloss":"take the bus 搭公交"},"3":{"gloss":"student 学生 · class 班级"},"4":{"gloss":"face 面对 · challenge 挑战"}},"special":{"0":"neutralOrder"},"selection":{"3":{}}},
  M04:{"aids":{"0":{"gloss":"guest 客人 · stay for dinner 留下吃晚饭"},"1":{"gloss":"midnight 午夜 · call 打电话"},"2":{"gloss":"on Sundays 每逢周日 · shop 店"},"3":{"gloss":"road 道路 · open 开放的 · leave 离开"},"4":{"gloss":"learn 得知 · show 演出"}},"selection":{"0":{}},"special":{"1":"neutralOrder","3":"neutralOrder"}},
  M06:{"aids":{"0":{"gloss":"ask 开口请求 · help 帮忙"},"1":{"gloss":"notice 通知 · before 在……之前"},"2":{"gloss":"larger 更大的 · invite 邀请"},"3":{"gloss":"cost 成本 · rise 上涨 · adjust 调整"},"4":{"gloss":"plan 计划 · change 改变"}},"special":{"0":"neutralOrder"},"selection":{"4":{}}},
  M07:{"aids":{"0":{"gloss":"red 红色的 · lose 丢失"},"1":{"gloss":"station 车站 · meet 见面"},"2":{"gloss":"bring 带来 · Tuesday 周二"},"3":{"gloss":"clear 清楚的 · plan 计划"},"4":{"gloss":"lucky 幸运的 · arrive 到达"}},"selection":{"0":{}},"special":{"1":"neutralOrder"}},
  M05:{"aids":{"0":{"gloss":"wall 墙 · hang 挂 · jacket 夹克"},"1":{"gloss":"beside 在旁边 · mill 磨坊"},"2":{"gloss":"they 他们 · come 来"},"3":{"gloss":"gate 门口 · check 检查"}},"selection":{"0":{},"3":{}},"special":{"1":"neutralOrder"}},
  M08:{"aids":{"0":{"gloss":"want 想要 · a day off 一天假"},"1":{"gloss":"like best 最喜欢 · ending 结尾"},"2":{"gloss":"missing 缺少的 · map 地图"},"3":{"gloss":"change 更换 · lock 锁"}},"selection":{"0":{}},"special":{"1":"neutralOrder","3":"neutralOrder"}},
  M10:{"aids":{"0":{"gloss":"busy 忙碌的 · sister 姐姐"},"1":{"gloss":"water 水 · go in 进去"},"2":{"gloss":"beginner 初学者 · race 比赛"},"3":{"gloss":"expensive 昂贵的 · both pairs 两双"}},"selection":{"0":{}},"special":{"1":"neutralOrder"}},
  V08:{"aids":{"0":{"gloss":"work from home 在家办公"},"1":{"gloss":"ready 准备好的"},"2":{"gloss":"catch the bus 赶上公交车"},"3":{"gloss":"already 已经 · ticket 票"}},"special":{"1":"neutralOrder"}},
  V09:{"aids":{"0":{"gloss":"last 最后的 · answer 回答"},"1":{"gloss":"promise 承诺 · keep a promise 信守承诺"},"2":{"gloss":"comfortable 舒服的"},"3":{"gloss":"poem 诗 · novel 小说 · rarely 很少"}},"selection":{"0":{}},"special":{"1":"neutralOrder"}}
};

export const twentyfirstArt:Record<TwentyfirstUnit,Illustrations>={
  M09:{},
  M03:{
    coachZh:{"kind":"follow","rows":[0,1],"at":[5.09]},
    end:{"kind":"follow","rows":[1,0],"at":[4.85]}
  },
  M04:{
    plain:{"kind":"front","items":["plain"]},
    plainZh:{"kind":"front","items":["time"]},
    shift:{"kind":"front","items":["move","1.14"]},
    subject:{"kind":"front","items":["gap"]},
    carry:{"kind":"front","items":["carry","3.48"]},
    base:{"kind":"front","items":["settle"]},
    full:{"kind":"front","items":["done"]},
    compare:{"kind":"follow","rows":[0,1],"at":[4.17]}
  },
  M06:{
    restore:{"kind":"restore","items":["If I","had","known you were waiting, …"]},
    shipZh:{"kind":"link","items":["Had they left","If they had left"]},
    wereZh:{"kind":"restore","items":["If I","were","in your place, I would wait."]},
    laterZh:{"kind":"link","items":["Were the date to change","If the date were to change"]},
    keep:{"kind":"restore","items":["If you","should","need help, …"]}
  },
  M07:{
    focusZh:{"kind":"slot","items":["It was","Mia","who booked the small room.","订房的人"]},
    how:{"kind":"follow","rows":[0,1],"at":[7.12]},
    read:{"kind":"restore","items":["Mia booked","the small room","."]},
    timeZh:{"kind":"follow","rows":[0,1],"at":[4.92]}
  },
  M05:{
    regularZh:{"kind":"link","items":["先说剧院","再说地点"]},
    contrast:{"kind":"follow","rows":[0,1],"at":[3.56]}
  },
  M08:{
    order:{"kind":"follow","rows":[0,1],"at":[3.72]},
    answer:{"kind":"link","items":["我们需要的东西","一间安静的屋子"]},
    end:{"kind":"follow","rows":[0,1],"at":[3.91]}
  },
  M10:{
    state:{"kind":"follow","rows":[0,1],"at":[4.1]},
    article:{"kind":"follow","rows":[0,1],"at":[5.57]}
  },
  V08:{
    how:{"kind":"steps","items":["同样如此","助动词","新主语"]},
    sisterZh:{"kind":"follow","rows":[0,1],"at":[3.58]},
    once:{"kind":"follow","rows":[0,1],"at":[1.87]},
    end:{"kind":"follow","rows":[0,1],"at":[3.04]}
  },
  V09:{
    contrastZh:{"kind":"follow","rows":[0,1],"at":[1.94]},
    find:{"kind":"follow","rows":[0,1],"at":[3.28]},
    buyZh:{"kind":"follow","rows":[0,1],"at":[2.01]},
    back:{"kind":"follow","rows":[0,1],"at":[2.4]}
  }
};
