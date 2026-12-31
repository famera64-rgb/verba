import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const eighteenthLessons={
  H01:{
    title:"现在分词后置定语",steps:3,cover:["At the bus stop","站台上这么多人，","说的是哪一群？"],
    goal:"读懂名词后的现在分词短语，分清动作、状态和正在发生的被动。",
    topics:[["找主句",0,"main"],["限定范围",0,"stayZh"],["持续状态",1,"lostZh"],["被动过程",2,"filmedZh"],["读回从句",0,"expand"]],
    summary:[
      {"heading":"找主句，再看名词和分词的关系","rule":"名词后的现在分词短语可作后置定语。名词通常是分词动作的发出者，也可能是处于某种状态的对象。时间看主句和语境。","examples":[["The man *carrying a guitar* got on first.","背着吉他的那位男士先上了车。"],["Bags *containing liquids* need a special label.","装有液体的包需要特别的标签。"]]},
      {"heading":"读完整个结构再判断主动和被动","rule":"比较 doing 和 being done。前者可描述名词发出的动作，后者常表示这个对象正在承受某个动作。","examples":[["The woman *taking photos* is my aunt.","正在拍照的女士是我姑姑。"],["The woman *being photographed* is my aunt.","正在被拍照的女士是我姑姑。"]]}
    ]
  },
  H02:{
    title:"过去分词后置定语",steps:3,cover:["Two dates, one parcel","周一寄出，今天收到，","一句话怎样交代两件事？"],
    goal:"找出主句的动词，理解过去分词作后置定语时表达的被动、结果或完成。",
    topics:[["词形相同",0,"sendZh"],["辨认范围",0,"tie"],["动作方向",0,"tie"],["结果状态",1,"markZh"],["完成含义",2,"shortZh"]],
    summary:[
      {"heading":"辨认后置定语","rule":"先找主句谓语。修饰名词的过去分词短语常表达被动，可尝试用定语从句解释名词与动作的关系。","examples":[["The files *sent on Monday* arrived today.","周一寄出的文件今天到了。"],["The report *that was revised yesterday* arrived today.","昨天修改的那份报告今天到了。"]]},
      {"heading":"关注结果，不机械套用被动","rule":"过去分词可以强调动作留下的状态。少数不及物动词的过去分词可表示动作已发生，不含被动意义。","examples":[["Parcels *marked with a star* are ready for pickup.","标有星号的包裹可以领取了。"],["the time *elapsed since the start*","开始以来已经过去的时间"]]}
    ]
  },
  H03:{
    title:"不定式后置定语",steps:3,cover:["Someone to help","跟在名词后面的动作，","和这个名词是什么关系？"],
    goal:"把不定式放回短句，区分谁做、对什么做，以及决定的内容。",
    topics:[["认清主语",0,"readBack"],["动作对象",1,"letterZh"],["修饰范围",2,"choiceZh"],["按原意组句",1,"thanksZh"],["区分内容",2,"choiceZh"]],
    summary:[
      {"heading":"把名词放回动作里","rule":"不定式跟在名词后作定语时，试着还原谁做、对什么做。前面的名词可能是动作的发出者，也可能是它的对象。","examples":[["a guide *to show us around*","带我们参观的向导"],["a letter *to write*","一封要写的信"]]},
      {"heading":"抽象名词后可跟具体内容","rule":"plan、decision 等词后的不定式可以说明计划或决定的内容。先判断动作和名词的关系，再考虑是否在说明做事的目的。","examples":[["Their decision *to leave* surprised me.","他们要离开的决定让我吃惊。"]]}
    ]
  },
  H04:{
    title:"不定式表目的",steps:3,cover:["Upstairs for a reason","人已经上了楼，","想办的事办成了吗？"],
    goal:"区分动作所需的信息和附加的目的，读清意图属于谁，避免把目的当成结果。",
    topics:[["动作所需地点",0,"shelfZh"],["目的范围",0,"goal"],["确认行动者",1,"earlyZh"],["目的放前面",1,"position"],["意图与结果",2,"phoneZh"]],
    summary:[
      {"heading":"先读动作，再问为什么","rule":"动作所需的地点等信息要先补足。动作已经清楚后，若不定式回答为什么这样做，可理解为目的状语，常可用 in order to 表达。","examples":[["Jo put the books *on the shelf*.","乔把书放在架子上。"],["Jo went upstairs *to find a box*.","乔为了找箱子上了楼。"]]},
      {"heading":"目的前后都可以放","rule":"在简单的主动句中，主句的行动者通常也是想要达成目的的人。目的说明意图，是否达成还要看下文。","examples":[["*To save time*, Ben packed everything the night before.","为了省时间，本前一天晚上就打包好了一切。"],["We left early *to catch the train*.","我们为赶火车提前出发了。"]]}
    ]
  },
  H05:{
    title:"不定式表意外结果",steps:2,cover:["Too late for the train","本想赶上火车，","结果呢？"],
    goal:"结合上下文区分目的和意外结果，识别 only to do 的两种常见读法。",
    topics:[["确认意外",0,"newZh"],["定位转折",0,"luckyZh"],["意图未必达成",1,"switchZh"],["同句两层",0,"luckyZh"]],
    summary:[
      {"heading":"意外结果是后来的事","rule":"主句说已发生的事，后接 only to do 常可读作“结果却……”。看是否接着出现了出乎意料的情况，结果也可以是好消息。","examples":[["We opened the box, *only to find it empty*.","我们打开箱子，却发现里面是空的。"]]},
      {"heading":"语境也可能限定目的","rule":"only 也可只限定目的，表示“只是为了”。结合来意与后续事实判断，别只看单词或逗号。","examples":[["I came here *only to say goodbye*.","我来这里只为道别。"]]}
    ]
  },
  H06:{
    title:"现在分词状语",steps:3,cover:["A familiar face","谁走进房间，","谁看到了老朋友？"],
    goal:"读出现在分词作状语时的动作主体，识别用前面整件事引出结果的情况。",
    topics:[["听清主体",0,"owner"],["活动作主语",0,"compareZh"],["读出原因",1,"knowZh"],["还原背景",0,"full"],["事件与结果",2,"lateZh"]],
    summary:[
      {"heading":"先找主句里的主语","rule":"句首的现在分词短语作状语时，通常和主句共用主语，表示背景、时间、原因等。若活动本身作主语，后面的谓语直接评价这项活动。","examples":[["*Walking into the room*, I saw an old friend.","我走进房间时看见一位老朋友。"],["*Walking into the room* took courage.","走进那个房间需要勇气。"]]},
      {"heading":"也可能是事情造成的结果","rule":"句末的分词短语有时描述前面整个事件的结果。试着说出是哪件事造成了后果，不能只靠最后一个名词或逗号来判断。","examples":[["A pipe burst, *flooding the hall*.","水管爆裂，大厅进了水。"]]}
    ]
  },
  H07:{
    title:"过去分词状语",steps:3,cover:["Inside the envelope","同一个人，","先被邀请，再上台发言"],
    goal:"找到过去分词描述的对象，再结合上下文判断原因、时间和条件。",
    topics:[["描述对象",0,"lineZh"],["时间关系",1,"askZh"],["条件说明",1,"handZh"],["主动与被动",2,"calledZh"],["解释原因",0,"stageZh"]],
    summary:[
      {"heading":"先看描述对象","rule":"句首的过去分词短语作状语时，通常描述主句主语受到的影响或所处的状态。主句主语可以同时是另一个动作的发出者。","examples":[["*Invited by the host*, Jo gave a short speech.","乔应主持人邀请作了简短发言。"]]},
      {"heading":"再看上下文的关系","rule":"过去分词本身不等于“因为”。根据语境可读出时间、条件、原因等，证据不足时不强加原因。","examples":[["*Asked about the show*, Mia smiled.","被问到这场演出时，米娅笑了。"],["*Washed by hand*, this shirt will last longer.","这件衬衫如果手洗，会穿得更久。"]]}
    ]
  },
  H08:{
    title:"独立主格",steps:2,cover:["When the show was over","前后各有一个主角，","动作分别属于谁？"],
    goal:"读懂有独立逻辑主语的补充结构，把它和主句分开还原。",
    topics:[["两个主语",0,"sunZh"],["读懂状态",1,"packedZh"],["识别背景",0,"term"],["补回对应关系",1,"gateZh"]],
    summary:[
      {"heading":"看分词前有没有自己的主语","rule":"独立主格可由名词短语和现在分词、过去分词等组成，整体补充背景。先还原内部关系，再读主句。常见于书面表达，先以读懂为主。","examples":[["*The sun setting*, we headed home.","太阳渐渐落山，我们动身回家。"]]},
      {"heading":"读出结果状态","rule":"名词短语后接过去分词时，往往交代它已经处于什么状态。名词常是动作的承受者。主句没有交代谁做的，就不必擅自补人。","examples":[["*Our bags packed*, we left the hotel.","行李收拾妥当，我们就离开了酒店。"]]}
    ]
  },
  H09:{
    title:"with 复合结构",steps:3,cover:["A light in the room","留一盏灯，","给动作加上周围的情形"],
    goal:"把 with 后面的对象和描述它的词组配对，读懂同时存在的状态、动作与位置。",
    topics:[["认清对象",0,"oneZh"],["补全动作",2,"musicZh"],["读出位置",2,"bagZh"],["状态与主体",2,"taxiZh"]],
    summary:[
      {"heading":"先找对象，再看它怎么样","rule":"with + 宾语 + 宾语补足语，可以交代伴随的情况。补足语可以用形容词、副词、介词短语等说明对象的状态或位置。","examples":[["Ben worked with *the door open*.","本开着门工作。"],["Jo stood there with *a bag on her shoulder*.","乔站在那儿，肩上背着个包。"]]},
      {"heading":"分词看的是宾语","rule":"with 后的现在分词常表示该对象正在进行的动作，过去分词常表示它受到的动作或留下的状态。","examples":[["with *music playing*","音乐放着"],["with *her bag packed*","她的包已收拾好"]]}
    ]
  },
  H10:{
    title:"悬垂修饰",steps:3,cover:["Who was reading?","读通知的人，","怎么变成了日期？"],
    goal:"核对分词动作的隐含主语，修正悬垂修饰，同时保留有独立主语的结构和固定评注语。",
    topics:[["发现错位",0,"odd"],["调整主语",0,"rightZh"],["明确背景",1,"whileZh"],["保留独立结构",2,"nightZh"],["评注与动作",2,"speakingZh"]],
    summary:[
      {"heading":"先检查谁能做这个动作","rule":"普通分词状语没有明说主语时，通常由主句主语来承担。若动作对不上，让真正的行动者作主句主语，或把背景改成主语明确的从句。","examples":[["*Reading the notice*, I noticed the date.","读通知时，我注意到了日期。"],["*While I was reading the notice*, the date caught my eye.","我读通知时，日期引起了我的注意。"]]},
      {"heading":"避免误改","rule":"独立主格有自己的逻辑主语，generally speaking、strictly speaking 等固定评注语是说话人对整句的评论。读清用途后再检查。","examples":[["*Generally speaking*, the trains are reliable.","一般来说，这些列车挺可靠。"]]}
    ]
  },
  J10:{
    title:"状语从句省略",steps:3,cover:["When in doubt","有些词没有写出来，","怎样知道该补什么？"],
    goal:"还原状语从句里省略的主语和 be，区分主语相同与 if necessary 等固定表达。",
    topics:[["指令中的人",0,"manualZh"],["还原被动",1,"labelZh"],["看清省略范围",0,"trim"],["固定表达",2,"helpZh"]],
    summary:[
      {"heading":"从主句找共同主语","rule":"在合适的时间、条件等从句中，从句主语与主句主语相同，且有 be 时，常可一起省略。还原时要核对主语、单复数和动作方向。","examples":[["While *you are* using the machine, you must wear gloves.","你使用机器时必须戴手套。"],["If *it is* washed in hot water, this shirt may shrink.","这件衬衫用热水洗可能会缩水。"]]},
      {"heading":"固定用法单独读","rule":"if necessary 常可还原为 if it is necessary。指令里的隐含主语 you 不适合直接搬到这里。还原是一种读懂关系的办法，别把所有分词都解释成省略。","examples":[["*If necessary*, call the office.","如有必要，请给办公室打电话。"]]}
    ]
  },
  U15:{
    title:"have 与 get 加宾语和过去分词",steps:3,cover:["One bike, two stories","同一辆车，","一次送修，一次失窃"],
    goal:"理解 have 或 get 后宾语和过去分词的关系，用上下文判断安排服务与意外遭遇。",
    topics:[["服务安排",0,"repairZh"],["意外遭遇",1,"lossZh"],["受影响的对象",2,"gotZh"],["重组委托",0,"tyreZh"]],
    summary:[
      {"heading":"先识别宾语与过去分词","rule":"have 或 get + 宾语 + 过去分词可表示请人做事或让事情办妥。宾语是所述动作的承受者。与直接说自己做要区分开。","examples":[["I *had my bike repaired*.","我请人修好了车。"],["I *repaired my bike*.","我自己修了车。"]]},
      {"heading":"意图要靠语境判断","rule":"同样的结构也可以说自己遭遇了某事。结合动词意思、前因后果判断。get 的用法常见于口语，不能仅凭形式判断意愿。","examples":[["I *had my bike stolen*.","我的自行车被偷了。"],["I *got my bike repaired*.","我找人修好了车。"]]}
    ]
  }
} as const;

export type EighteenthUnit=keyof typeof eighteenthLessons;
export const eighteenthPractice:Record<EighteenthUnit,PracticeGuide>={
  H01:{"aids":{"0":{"gloss":"leave 出发 · arrive 到达 · late 晚"},"1":{"gloss":"visitor 游客 · guide 导游"},"2":{"gloss":"face 面向 · cost more 更贵"},"3":{"gloss":"repair 修理 · reopen 重新开放"},"4":{"gloss":"nurse 护士 · help 帮助"}},"selection":{"0":{},"1":{}}},
  H02:{"aids":{"0":{"gloss":"guest 客人 · invite 邀请 · early 早"},"1":{"gloss":"taken 拍摄 · hall 大厅 · dark 暗"},"2":{"gloss":"drawn 画 · win a prize 获奖"},"3":{"gloss":"damage 损坏 · in transit 在运输途中"},"4":{"gloss":"since 自从 · last 上一次 · update 更新"}},"selection":{"0":{},"1":{}}},
  H03:{"aids":{"0":{"gloss":"host 主持人 · introduce 介绍 · band 乐队"},"1":{"gloss":"player 球员 · interview 采访 · already 已经"},"2":{"gloss":"abroad 到国外 · unexpected 意外的"},"3":{"gloss":"form 表格 · fill out 填写"},"4":{"gloss":"open 开办 · cafe 咖啡馆 · exciting 令人兴奋的"}},"selection":{"0":{},"2":{}},"special":{"3":"neutralOrder"}},
  H04:{"aids":{"0":{"gloss":"milk 牛奶 · fridge 冰箱 · keep 保持"},"1":{"gloss":"let in 让…进来 · air 空气"},"2":{"gloss":"market 市场 · buy 买 · flower 花"},"3":{"gloss":"front row 前排 · hear 听到"},"4":{"gloss":"bread 面包 · shop 商店"}},"selection":{"0":{},"1":{},"2":{}},"special":{"3":"neutralOrder"}},
  H05:{"aids":{"0":{"gloss":"booking 预订 · missing 找不到的"},"1":{"gloss":"check 检查 · discover 发现 · second 第二"},"2":{"gloss":"call 打电话 · question 问题"},"3":{"gloss":"seat 座位 · full 满的"}},"selection":{"1":{}}},
  H06:{"aids":{"0":{"gloss":"wait 等 · notice 注意到"},"1":{"gloss":"parking space 车位 · took 花费"},"2":{"gloss":"feel ill 感觉不适 · rest 休息"},"3":{"gloss":"knock 敲门声 · cook 做饭"},"4":{"gloss":"fall 倒下 · tracks 铁轨 · delay 耽误"}},"selection":{"0":{},"1":{},"4":{}}},
  H07:{"aids":{"0":{"gloss":"neighbour 邻居 · carry 搬"},"1":{"gloss":"trip 旅行 · pause 停顿"},"2":{"gloss":"slowly 慢慢地 · tender 嫩的"},"3":{"gloss":"lead 带领 · enter 进入 · hall 大厅"},"4":{"gloss":"thunder 雷声 · frightened 受惊的 · hurry 赶紧"}},"selection":{"0":{},"2":{}}},
  H08:{"aids":{"0":{"gloss":"pound 怦怦直跳 · letter 信"},"1":{"gloss":"finish 完成 · take a break 休息"},"2":{"gloss":"wind 风 · rise 增强 · turn back 返回"},"3":{"gloss":"window 窗户 · switch on 打开 · fan 风扇"}},"selection":{"0":{},"2":{}}},
  H09:{"aids":{"0":{"gloss":"eye 眼睛 · listen 听"},"1":{"gloss":"engine 引擎 · run 运转"},"2":{"gloss":"pocket 口袋 · key 钥匙"},"3":{"gloss":"lock 锁上 · window 窗户"}},"selection":{"0":{},"2":{}}},
  H10:{"aids":{"0":{"gloss":"cycle 骑车 · fall off 掉落"},"1":{"gloss":"garden 花园 · lovely 可爱的"},"2":{"gloss":"outside 外面 · pass 经过"},"3":{"gloss":"meeting 会议 · over 结束 · pack 收拾"},"4":{"gloss":"method 方法 · work 奏效"}},"selection":{"0":{},"3":{}}},
  J10:{"aids":{"0":{"gloss":"set 设置 · timer 定时器 · button 按钮"},"1":{"gloss":"select 选中 · work with 和……一起工作"},"2":{"gloss":"travel 旅行 · notebook 笔记本"},"3":{"gloss":"necessary 必要的 · try 尝试"}},"selection":{"2":{}}},
  U15:{"aids":{"0":{"gloss":"screen 屏幕 · replace 更换"},"1":{"gloss":"window 窗户 · broken 破损的 · storm 风暴"},"2":{"gloss":"coat 外套 · clean 清洗"},"3":{"gloss":"piano 钢琴 · tune 调音"}},"selection":{"2":{}},"special":{"3":"neutralOrder"}}
};

export const eighteenthArt:Record<EighteenthUnit,Illustrations>={
  H01:{
    who:{"kind":"focus","items":["Passengers","waiting","乘客在等车"]},
    expand:{"kind":"slot","items":["Passengers","who are waiting for the airport bus","should go to gate six.","等车的乘客"]},
    lostZh:{"kind":"focus","items":["Bags","containing","包里有液体"]},
    filmedZh:{"kind":"role","items":["摄影师","拍摄","姑姑"]},
    newsZh:{"kind":"focus","items":["athletes","being interviewed","接受采访的人"]}
  },
  H02:{
    tie:{"kind":"slot","items":["The report","that was revised yesterday","came out today.","被修改的是报告"]},
    markZh:{"kind":"focus","items":["Parcels","marked","带有标记的包裹"]}
  },
  H03:{
    readBack:{"kind":"slot","items":["The guide","will show us around",".","谁来带路"]},
    deskZh:{"kind":"role","items":["待招募的人","接待","客人"]},
    letterZh:{"kind":"slot","items":["I will write","a letter",".","我要写的是信"]},
    thanksZh:{"kind":"slot","items":["I need to thank","three guests",".","感谢谁"]},
    choiceZh:{"kind":"pair","items":["名词","决定","内容","离开"]}
  },
  H04:{
    goal:{"kind":"link","items":["行动 · 上楼","目的 · 找箱子"]},
    earlyZh:{"kind":"pair","items":["谁打包","本","谁想省时","本"]},
    trainZh:{"kind":"link","items":["行动 · 提前出发","目标 · 赶上火车"]}
  },
  H05:{
    expect:{"kind":"link","items":["本想赶上","却发现车已开走"]}
  },
  H06:{
    owner:{"kind":"focus","items":["I","walking","走进房间的人也是我"]},
    full:{"kind":"slot","items":["_","As I walked into the room",", I saw an old friend.","我走进房间时"]},
    foxZh:{"kind":"focus","items":["Jo","carrying chairs","乔在搬椅子"]},
    knowZh:{"kind":"link","items":["不认识路","向保安求助"]},
    noiseZh:{"kind":"focus","items":["guard","hearing","听到响声的是保安"]},
    floodZh:{"kind":"link","items":["水管爆裂","大厅进水"]},
    lateZh:{"kind":"link","items":["开门晚了","在外面等了一小时"]}
  },
  H07:{
    lineZh:{"kind":"role","items":["主持人","邀请","乔"]},
    same:{"kind":"pair","items":["接受邀请","乔","上台发言","乔"]},
    askZh:{"kind":"slot","items":["_","When she was asked about the show",", Mia smiled.","交代当时的情形"]},
    handZh:{"kind":"slot","items":["_","If it is washed by hand",", this shirt will last longer.","说明条件"]},
    calledZh:{"kind":"role","items":["主持人","叫上台","米娅"]}
  },
  H08:{
    sunZh:{"kind":"pair","items":["落下","太阳","回家","我们"]},
    packedZh:{"kind":"pair","items":["收拾好了","行李","离开酒店","我们"]}
  },
  H09:{
    light:{"kind":"room","items":["closed","on","夜里十点"]},
    one:{"kind":"room","items":["closed","on","夜里十点"]},
    oneZh:{"kind":"room","items":["closed","on","门关着"]},
    two:{"kind":"room","items":["open","on","还是那间办公室"]},
    twoZh:{"kind":"room","items":["open","on","门开着"]},
    demo:{"kind":"room","items":["closed","on","离开时"]},
    demoZh:{"kind":"room","items":["closed","on","门关着，灯亮着"]},
    other:{"kind":"room","items":["open","off","C"]},
    otherZh:{"kind":"room","items":["open","off","C · 门开着，灯关着"]},
    musicZh:{"kind":"focus","items":["music","playing","音乐正放着"]}
  },
  H10:{
    odd:{"kind":"pair","items":["按原意","我在读","按句法","日期在读？"]},
    rightZh:{"kind":"focus","items":["I","reading","读通知的人回到主语位置"]}
  },
  J10:{
    trim:{"kind":"cut","items":["While","you are","using the machine","主语和 be 一起省去"]},
    manualZh:{"kind":"slot","items":["When","you are","using this tool","补回操作的人"]},
    labelZh:{"kind":"slot","items":["If","it is","washed in hot water","它被洗"]},
    helpZh:{"kind":"slot","items":["If","it is","necessary, call the office.","如果有必要"]}
  },
  U15:{
    repairZh:{"kind":"role","items":["维修师傅","修理","我的车"]},
    selfZh:{"kind":"follow","rows":[1,0,1],"at":[2.22,4.15]},
    lossZh:{"kind":"pair","items":["车","被偷","我","遭受损失"]}
  }
};
