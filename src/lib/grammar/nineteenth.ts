import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const nineteenthLessons={
  V01:{
    title:"陈述句转述",steps:3,cover:["Pass it on","在这里等你，","换个人说还是这里吗？"],
    goal:"区分直接引用和间接转述，按说话人、时间和地点决定哪些词需要变化。",
    topics:[["分清引用",0,"quoteZh"],["转达双方",0,"sameZh"],["同一地点",1,"where"],["次日转述",2,"todayZh"],["同时换两个条件",2,"todayZh"]],
    summary:[
      {"heading":"引用保留原话，转述保留关系","rule":"直接引语用引号保留说话人的原话。间接引语从转述者的角度讲相同内容，先确认谁做、对谁做，再选代词。","examples":[["Ben says, “*I'll call you*.”","本说，“我会给你打电话。”"],["Ben says *he will call me*.","本说他会给我打电话。"]]},
      {"heading":"地点和日期看实际情况","rule":"先把 here、tomorrow 等词指向真实地点、日期。转述时参照点没变，可以保留。变了就换成合适的词或明确的名称。","examples":[["Mia says she'll meet me *here tomorrow*.","周一在图书馆说，米娅说她明天会在这儿见我。"],["Mia says she'll meet me *at the library today*.","周二在家说，米娅说她今天会在图书馆见我。"]]}
    ]
  },
  V02:{
    title:"时态回移",steps:3,cover:["Still true today?","她说她住在这里，","现在一定搬走了吗？"],
    goal:"理解过去时转述中的常规回移，结合当前情况判断哪些时态可以保留，哪些事实还不能确定。",
    topics:[["信息边界",0,"meaning"],["当前仍然有效",1,"nowZh"],["当时的意图",2,"wouldZh"],["先于原话",2,"hadZh"],["比较前后",2,"wouldZh"]],
    summary:[
      {"heading":"回移围绕过去的说话时点","rule":"转述动词用过去时时，原话的一般现在时常回移为一般过去时，will 常变为 would。原话的一般过去时可用过去完成时突出先于说话，先后明确时也可保留。","examples":[["Ben said he *would call* later.","本说他晚些时候会打电话。"],["Jo said she *had sent* the email.","乔说她发过邮件了。"]]},
      {"heading":"回移不等于事实失效","rule":"原话到现在仍然成立时，既可以按常规回移，也可以保留现在时，强调仍然适用。过去式本身不足以证明事实已改变。","examples":[["Mia said she *lived* near the station.","米娅说她住在车站附近。"],["Mia said she *lives* near the station.","米娅说她住在车站附近，转述者认为现在仍如此。"]]}
    ]
  },
  V03:{
    title:"问句转述",steps:3,cover:["A question at the station","她问的是哪条路，","我又该怎么转述？"],
    goal:"把两类问句放进转述句里，保留问题的内容，用陈述语序，不把提问误传成答案。",
    topics:[["是不是",0,"reportZh"],["转述语序",1,"backZh"],["语义选择",0,"seatsZh"],["助动词的去留",2,"worksZh"],["问的范围",0,"order"]],
    summary:[
      {"heading":"一般疑问句保留是否","rule":"原话问是不是、有没有，转述时常用 ask + if 或 whether + 主语 + 谓语。这样传达的是问题，不表示已经知道答案。","examples":[["She asked *whether the west gate was open*.","她问西门开没开。"]]},
      {"heading":"特殊疑问句保留疑问词","rule":"问哪儿、何时等，就保留 where、when 等。后面用陈述语序，再根据转述时点调整时态。原句只为提问而加的 do、does、did 通常去掉。","examples":[["He asked *where the ticket office was*.","他问售票处在哪里。"],["He wants to know *when the bus leaves*.","他想知道公交车几点开。"]]}
    ]
  },
  V04:{
    title:"命令与请求的转述",steps:3,cover:["A favour or a question?","能帮我开门吗，","是在问能力还是请人帮忙？"],
    goal:"根据语境转述请求、指令与提醒，保留动作的执行人和否定位置，区分交代任务与任务完成。",
    topics:[["区分用意",0,"ableZh"],["转述提醒",1,"noticeZh"],["选择执行人",1,"driverZh"],["复原禁令",2,"negativeZh"],["分清是否完成",0,"chairZh"]],
    summary:[
      {"heading":"先看说话人想让对方做什么","rule":"请求可用 ask someone to do，指令常用 tell someone to do，提醒可用 remind someone to do。中间的人是要做事的人。若真在询问能力，可用 ask if someone can 或 could do。","examples":[["Jo *asked me to open* the door.","乔请我开门。"],["She *reminded us to take* our passes.","她提醒我们带上通行证。"]]},
      {"heading":"不要做和没要求做","rule":"转达禁止时，用 tell 或 ask + 人 + not to do。否定转述动词则表示没有提出这项要求。转述了要求，并不说明对方已照办。","examples":[["She told us *not to block* the exit.","她叫我们别堵出口。"],["She *didn't tell* us to block the exit.","她没叫我们堵出口。"]]}
    ]
  }
} as const;

export type NineteenthUnit=keyof typeof nineteenthLessons;
export const nineteenthPractice:Record<NineteenthUnit,PracticeGuide>={
  V01:{"aids":{"0":{"gloss":"stay 留下"},"1":{"gloss":"help 帮忙"},"2":{"gloss":"meet 见面"},"3":{"gloss":"clinic 诊所 · Tuesday 周二 · Wednesday 周三"},"4":{"gloss":"at school 在学校 · Wednesday 周三"}},"pairs":{"1":{"choices":["she","I"],"correct":"she","label":"谁提出帮忙","nextLabel":"谁会得到帮助","hint":"米娅是原来的说话人。现在从我的角度介绍她。"}}},
  V02:{"aids":{"0":{"gloss":"York 约克"},"1":{"gloss":"entry 入场 · free 免费"},"2":{"gloss":"help 帮忙"},"3":{"gloss":"buy 买 · ticket 票"},"4":{"gloss":"pack 收拾 · soon 很快"}},"selection":{"3":{}}},
  V03:{"aids":{"0":{"gloss":"platform 月台 · busy 繁忙的"},"1":{"gloss":"locker 储物柜"},"2":{"gloss":"shop 商店 · open 开着的"},"3":{"gloss":"show 展览 · start 开始"},"4":{"gloss":"lift 电梯 · work 运转"}},"special":{"1":"neutralOrder"},"selection":{"2":{},"4":{}}},
  V04:{"aids":{"0":{"gloss":"drive 开车"},"1":{"gloss":"bring 带来 · ticket 票"},"2":{"gloss":"guest 客人 · meet 迎接"},"3":{"gloss":"late 迟到"},"4":{"gloss":"check 检查 · lights 灯光"}},"selection":{"2":{}},"special":{"3":"neutralOrder"}}
};

export const nineteenthArt:Record<NineteenthUnit,Illustrations>={
  V01:{
    translate:{"kind":"pair","items":["I","米娅","you","我"]},
    sameZh:{"kind":"say","items":["米娅对我","I","you","我对同事","she","me","3.55","6.82"]},
    callZh:{"kind":"role","items":["本","打电话给","我"]},
    day:{"kind":"say","items":["原话 · 周一","tomorrow","周二","转达 · 周二","today","周二","2.6","3.5"]},
    friZh:{"kind":"say","items":["原话 · 周四","yesterday","周三","转达 · 周五","Wednesday","周三","1.6","2.5"]}
  },
  V02:{
    homeZh:{"kind":"time","anchor":28,"label":"原话","events":[{"start":13,"end":42,"label":"当时住在附近"}],"now":84},
    meaning:{"kind":"time","anchor":28,"label":"去年说话","events":[{"start":13,"end":42,"label":"当时的情况"},{"start":84,"end":84,"label":"现在未知","soft":true}],"now":84},
    nowZh:{"kind":"follow","rows":[0,1]},
    wouldZh:{"kind":"time","anchor":27,"label":"当时说","events":[{"start":62,"end":62,"label":"计划打电话","future":true}],"now":89},
    hadZh:{"kind":"time","anchor":62,"label":"乔说","events":[{"start":28,"end":28,"label":"已发出"}],"now":90}
  },
  V03:{
    flip:{"kind":"swap","items":["is","the ticket office","where","4.36"]},
    simpler:{"kind":"cut","items":["When","does","the bus leave","下一步 · 让动词与主语配合"]},
    worksZh:{"kind":"form","items":["leave","_","s","一班车 · 一般现在时"]}
  },
  V04:{
    askZh:{"kind":"role","items":["乔","请求","我开门"]},
    toldZh:{"kind":"role","items":["负责人","指示","我们关门"]},
    driverZh:{"kind":"role","items":["米娅","打电话给","司机"]},
    negativeZh:{"kind":"split","items":["下了指令","不要堵出口"]},
    diffZh:{"kind":"split","items":["没有这条指令","堵出口"]}
  }
};
