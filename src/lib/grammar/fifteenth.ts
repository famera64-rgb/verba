import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const fifteenthLessons={
  I01:{
    title:"that 引导的宾语从句",steps:3,cover:["From the newsroom","是谁说的，","说了什么？"],
    goal:"用「说了什么」找到 that 引导的宾语从句，保留从句内的主语、谓语和否定，分清消息来源和消息内容。",
    topics:[["保留时间",0,"thing"],["区分两个主语",1,"doer"],["判断否定",0,"not"],["连接的作用",1,"inside"],["区分预测",2,"guess"]],
    summary:[
      {"heading":"从句整体可以作宾语","rule":"say、think、know、believe 等动词后可接 that 引导的宾语从句。先读主句动作，再问说了什么、想什么或知道什么。","examples":[["The manager says *that the pool is open*.","馆长说泳池开放。"]]},
      {"heading":"引导内容的 that 不占内部位置","rule":"这里的 that 引出陈述内容。从句有自己的主语和谓语，that 不替代任何人或物。阅读时保留原来的否定、时态和说话人的态度。","examples":[["I think *that our team will win*.","我觉得我们队会赢。"]]}
    ]
  },
  I02:{
    title:"省略 that 的宾语从句",steps:3,cover:["A missing word","没写出来的那个词，","前后怎么接？"],
    goal:"读懂常见动词后省略 that 的宾语从句，和名词后省去宾语关系词的定语从句作对照。",
    topics:[["听到全部内容",0,"short"],["找名词后的描述",1,"report"],["补回引导词",2,"finish"],["还原对象",1,"restore"],["选择结构",1,"two"]],
    summary:[
      {"heading":"常见动词后的 that 可以省略","rule":"在口语和常见表达中，say、think、know 等后面引出陈述内容的 that 常能省去。省略后，从句的主语和谓语仍在。容易误读时可保留 that。","examples":[["I know *the shop closes at six*.","我知道这家店六点关门。"]]},
      {"heading":"两种省略用还原来区分","rule":"动词后的整句可以说明知道或认为的内容。名词后的限定性定语从句可省去作宾语的关系词，前面的名词放回从句里能作动作的对象。","examples":[["The story *Mia wrote* was short.","米娅写的那篇报道很短。"],["I think *Mia wrote the story*.","我想那篇报道是米娅写的。"]]}
    ]
  },
  I03:{
    title:"主语从句",steps:3,cover:["An unexpected win","让大家意外的，","是人还是整件事？"],
    goal:"认出由从句担任的主语，在它结束的位置找到主句的谓语，读出对整件事的评价。",
    topics:[["主语的终点",0,"event"],["主句的动作",1,"outer"],["前后主谓",2,"state"],["保留开头",0,"subject"],["比较位置",0,"whole"]],
    summary:[
      {"heading":"主语可以由整个从句担任","rule":"先找主句在说什么，再问什么人或事带来这个结果。that 引出的陈述从句放在句首作主语时，要保留 that。","examples":[["*That our team won* surprised us.","我们队赢了，这让我们很意外。"]]},
      {"heading":"区分里外两组主谓","rule":"从句里的动词有自己的主语。单个陈述从句作主语时，主句通常把它看作一件事，谓语用单数。","examples":[["That two players *are* missing *is* a problem.","两名队员缺席是个问题。"]]}
    ]
  },
  I04:{
    title:"形式主语 it",steps:3,cover:["A shorter start","句首只有 it，","真正重要的事在哪儿？"],
    goal:"在常见评价句中把后置的从句还原到主语位置，区分形式主语和指代前文事物的 it。",
    topics:[["确定评价对象",0,"rooms"],["指代上文",1,"point"],["还原主语",2,"move"],["找占位的词",0,"start"],["两种角色",1,"comparison"]],
    summary:[
      {"heading":"形式主语先占位置","rule":"It is clear、strange、true 等后可接 that 从句。it 先占主语位置，从句给出被评价的事。在这类句中可尝试把整个从句放回句首理解。","examples":[["*It* is clear that we need more time.","很明显，我们需要更多时间。"],["*That we need more time* is clear.","我们需要更多时间，这一点很清楚。"]]},
      {"heading":"普通指代要找具体所指","rule":"先读上下文。若 it 指一个已知的东西，通常能把这个东西的名称放回去。天气和时间等固定表达另作判断。","examples":[["Look at this map. *It* is clear.","看这张地图。它画得很清楚。"]]}
    ]
  },
  I05:{
    title:"形式宾语 it",steps:2,cover:["What helps?","有帮助的，","究竟是哪件事？"],
    goal:"在 find it helpful to… 和 make it clear that… 中找到先占宾语位置的 it、评价和后面给出的具体内容。",
    topics:[["先占哪个位置",0,"position"],["单独找评价",0,"correct"],["找被说明的事",1,"tell"],["组装表达",0,"say"]],
    summary:[
      {"heading":"形式宾语在动词后占位","rule":"在 find it 加形容词再接 to 做某事这样的结构中，it 先占宾语位置，形容词给出评价，后面的动作说明评价的对象。","examples":[["I find *it* helpful *to read aloud*.","我觉得朗读很有帮助。"]]},
      {"heading":"用问题找真正的内容","rule":"make it clear that… 表示把某件事说清楚。问「说清了什么」找后面的从句。若动词后已是具体的名词或指代它的代词，要结合语境判断。","examples":[["She made it clear *that guests could not enter*.","她明确表示访客不能入内。"]]}
    ]
  },
  I06:{
    title:"表语从句",steps:3,cover:["What’s the problem?","一句话说完，","问题究竟是什么？"],
    goal:"看系动词后面的句子怎样说明主语的具体内容，区分表语从句和宾语从句。",
    topics:[["圈出表语",0,"content"],["外面的系动词",0,"verbs"],["宾语用法",1,"tells"],["待解的问题",2,"unknown"],["恢复计划",1,"idea"]],
    summary:[
      {"heading":"表语从句说明主语的内容","rule":"系动词 be 后面可以接完整从句，说明问题、事实、计划、好消息等究竟是什么。that 可引出陈述内容，when 等也可引出待解的问题。","examples":[["The problem is *that the bus is late*.","问题是公交车晚点了。"],["The question is *when we can leave*.","问题是我们什么时候能出发。"]]},
      {"heading":"先看外层的动词","rule":"say、hope 等动作或态度动词后可接宾语从句。主语和内容之间用系动词相连时，后面的从句可以作表语。别只凭 that 判断。","examples":[["The driver *says* that the bus is late.","司机说公交车晚点了。"]]}
    ]
  },
  I07:{
    title:"同位语从句与定语从句",steps:3,cover:["What was the news?","知道哪条消息，","就知道消息内容吗？"],
    goal:"比较名词后的两类 that 从句，检查前面的名词能否放回从句，区分说明内容和限定对象。",
    topics:[["还原宾语",1,"object"],["保留内容",1,"term"],["缺什么信息",2,"reported"],["反向辨认",1,"full"],["关系词作主语",1,"rel"]],
    summary:[
      {"heading":"同位语从句说出名词的具体内容","rule":"news、promise、idea 等名词后，that 从句可以说清这条消息、承诺或想法的具体内容。that 只连接，后面本身能说完一件事。","examples":[["The news *that the match was cancelled* surprised us.","比赛取消的消息让我们意外。"]]},
      {"heading":"定语从句指出是哪一个","rule":"把前面的名词还原到从句中。若能作里面动作的宾语，就像 Mia shared the news，这一段在描述名词。关系词也能作主语等成分，不能只凭句子长短或有没有 that 判断。","examples":[["The news *that Mia shared* surprised us.","米娅分享的消息让我们意外。"],["Mia shared *the news*.","米娅分享了这条消息。"]]}
    ]
  },
  I08:{
    title:"what 引导的名词性结构",steps:3,cover:["What she made","手里拿着一件东西，","还是心里有个疑问？"],
    goal:"比较 what 引出的所指内容和间接疑问，先读整段在主句里的作用，再看 what 在从句内的角色。",
    topics:[["辨明所指",0,"meaning"],["间接疑问",1,"ask"],["主句的主语",2,"beauty"],["从句的宾语",2,"inside2"],["内部的主语",1,"boxZh"]],
    summary:[
      {"heading":"看所指，也看有没有疑问","rule":"what she made 可表示她做的东西，相当于 the thing she made。跟在 wonder 等动词后也可以引出「她做了什么」这个问题，具体读法结合语境。","examples":[["I kept *what she made*.","我留下了她做的东西。"],["I wonder *what she made*.","我想知道她做了什么。"]]},
      {"heading":"整段与内部各有作用","rule":"先看 what 引出的整段在主句中作主语还是宾语，再看 what 本身在内部作主语还是宾语等。指物的 what 已含「东西」的意思，不重复加 the thing。","examples":[["*What she made* was beautiful.","她做的东西很漂亮。"],["He wonders *what* is inside.","他想知道里面是什么。"]]}
    ]
  },
  I09:{
    title:"间接疑问句",steps:3,cover:["Where is the bus?","想问的事没变，","词序变了吗？"],
    goal:"把直接问题放进更大的句子，判断哪些词要归位，哪些本来就在合适的位置。",
    topics:[["还原词序",0,"move"],["动词归位",1,"back"],["疑问主语",2,"whoZh"],["范围判断",0,"read"],["句末标点",1,"unsureZh"]],
    summary:[
      {"heading":"疑问词留在前面","rule":"在 tell me、know、wonder 等后面嵌入问题，一般用「疑问词 + 主语 + 谓语」。疑问词本身作主语时，后面直接接谓语。句末标点看整句是否发问。","examples":[["Could you tell me *where the bus is*?","能告诉我接驳车在哪儿吗？"],["I wonder *who took my bag*.","我想知道谁拿了我的包。"]]},
      {"heading":"动词保留时态和人称","rule":"只为普通提问而加的 do、does、did 不再保留。把时态、人称和数的变化放回实义动词。原有的 be、情态动词等仍要保留，放在主语后。","examples":[["When *does* the bus leave?","车什么时候开？"],["I don't know when the bus *leaves*.","我不知道车什么时候开。"]]}
    ]
  },
  I10:{
    title:"whether 与 if",steps:3,cover:["If the bus is late","还是这一班车，","是在问，还是在做打算？"],
    goal:"区别 if 表示是否和如果的场景，判断普通宾语从句和几种更适合用 whether 的结构。",
    topics:[["判断含义",0,"wonderZh"],["条件范围",0,"callZh"],["介词之后",2,"prepZh"],["紧接两种可能",1,"notZh"],["决定是否参加",2,"infZh"]],
    summary:[
      {"heading":"先问后半句在做什么","rule":"在 wonder、ask 等后面用 if 或 whether 引出能用「是或否」回答的问题。if 引出的部分如果是另一件事发生的条件，就读成「如果」。","examples":[["I wonder *if* the bus is late.","我想知道车是不是晚点了。"],["I'll call you *if* the bus is late.","如果车晚点，我就给你打电话。"]]},
      {"heading":"书面表达中用 whether 的位置","rule":"介词后、直接接 to do 表示「是否做」、紧接 or not 时用 whether。作普通宾语时，or not 放到句末，if 和 whether 通常都可以。","examples":[["We haven't decided *whether to leave*.","我们还没决定是否离开。"],["It depends on *whether* she agrees.","这要看她是否同意。"]]}
    ]
  },
  U08:{
    title:"复合关系词的名词性用法",steps:2,cover:["Who gets the key?","领钥匙的人，","一定有名字吗？"],
    goal:"读懂 whoever 和 whatever 引出的整段内容，判断它在大句子里指人还是指物、作主语还是宾语。",
    topics:[["指人的主语",0,"meaning"],["选择对象",1,"takeZh"],["内部的角色",0,"inside"]],
    summary:[
      {"heading":"整段填进一个位置","rule":"whoever 表示符合描述的任何人，whatever 可表示所说的任何东西。先试着用一个人名或一个名词短语替换整段，看它作主语还是宾语。","examples":[["*Whoever arrives first* gets the key.","谁先到谁就拿钥匙。"],["Take *whatever you need*.","你需要什么就拿什么。"]]},
      {"heading":"里面还要看一次","rule":"整段在大句里有作用，关系词在里面也有作用。whoever arrives first 里是人到达，whoever 作主语。whatever you need 里是你需要东西，whatever 作宾语。","examples":[["Please return *whatever* you borrow.","借了什么都请归还。"]]}
    ]
  }
} as const;

export type FifteenthUnit=keyof typeof fifteenthLessons;
export const fifteenthPractice:Record<FifteenthUnit,PracticeGuide>={
  I01:{"aids":{"0":{"gloss":"test 考试 · start 开始"},"1":{"gloss":"owner 房主 · fix 修理"},"2":{"gloss":"show 演出 · over 结束的"},"3":{"gloss":"live 居住"},"4":{"gloss":"sales 销售额 · rise 上升"}},"selection":{"0":{}}},
  I02:{"aids":{"0":{"gloss":"team 队伍 · win 获胜"},"1":{"gloss":"hotel 酒店 · choose 选择"},"2":{"gloss":"believe 相信 · late 晚的"},"3":{"gloss":"singer 歌手 · hear 听到 · prize 奖"},"4":{"gloss":"book 书 · old 旧的"}},"selection":{"0":{},"2":{}}},
  I03:{"aids":{"0":{"gloss":"store 店 · worry 使担心"},"1":{"gloss":"stop 停下 · save a life 救人"},"2":{"gloss":"both 两者 · unusual 不寻常的"},"3":{"gloss":"pilot 飞行员 · safe 安全的 · relieve 使放心"},"4":{"gloss":"surprise 使意外"}},"selection":{"0":{},"1":{}}},
  I04:{"aids":{"0":{"gloss":"possible 可能的 · stop 停靠"},"1":{"gloss":"soup 汤 · hot 烫的"},"2":{"gloss":"need help 需要帮助"},"3":{"gloss":"odd 奇怪的 · nobody 没有人"},"4":{"gloss":"watch 手表"}},"selection":{"0":{},"3":{}}},
  I05:{"aids":{"0":{"gloss":"useful 有用的 · take notes 做笔记"},"1":{"gloss":"guide 向导 · hear 听见"},"2":{"gloss":"fee 费用 · optional 可选择的"},"3":{"gloss":"get up 起床 · early 早"}},"selection":{"0":{},"1":{}},"special":{"3":"neutralOrder"}},
  I06:{"aids":{"0":{"gloss":"trouble 麻烦 · lose 丢失"},"1":{"gloss":"fact 事实 · full 满的"},"2":{"gloss":"rain 雨"},"3":{"gloss":"meet 见面"},"4":{"gloss":"start 开始"}},"selection":{"0":{},"1":{}},"special":{"4":"neutralOrder"}},
  I07:{"aids":{"0":{"gloss":"reject 拒绝 · suggestion 建议"},"1":{"gloss":"fact 事实 · unlocked 未锁的 · worry 使担心"},"2":{"gloss":"message 消息 · noon 中午"},"3":{"gloss":"rumor 传闻 · spread 传开"},"4":{"gloss":"shock 使震惊 · false 虚假的"}},"selection":{"1":{}}},
  I08:{"aids":{"0":{"gloss":"save 保存 · write 写"},"1":{"gloss":"happen 发生 · wonder 想知道"},"2":{"gloss":"say 说 · happy 高兴的"},"3":{"gloss":"choose 选择 · like 喜欢"},"4":{"gloss":"move 移动"}},"selection":{"2":{},"3":{},"4":{}}},
  I09:{"aids":{"0":{"gloss":"exit 出口"},"1":{"gloss":"live 住"},"2":{"gloss":"call 打电话"},"3":{"gloss":"bridge 桥 · how old 多大年纪"},"4":{"gloss":"not sure 不确定"}},"special":{"0":"neutralOrder"},"selection":{"2":{},"3":{}}},
  I10:{"aids":{"0":{"gloss":"check 检查 · closed 关着的"},"1":{"gloss":"rain 雨 · stop 停"},"2":{"gloss":"free 空着的"},"3":{"gloss":"ticket 票"},"4":{"gloss":"join 参加"}},"selection":{"1":{}},"special":{"4":"neutralOrder"}},
  U08:{"aids":{"0":{"gloss":"know the way 认识路 · lead 带领"},"1":{"gloss":"choose 选择"},"2":{"gloss":"keep 留下 · send 送来"}},"selection":{"0":{},"2":{}}}
};

export const fifteenthArt:Record<FifteenthUnit,Illustrations>={
  I01:{
    thing:{"kind":"slot","items":["The manager says","that the pool is open",".","说的内容 · 宾语从句"]},
    inside:{"kind":"pair","items":["the pool","is open"]},
    compare:{"kind":"restore","items":["The pool","closed","yesterday."]},
    doer:{"kind":"pair","items":["The coach","says","volunteers","will welcome"]}
  },
  I02:{
    short:{"kind":"slot","items":["I think","that Ben took the photo",".","认为的内容"]},
    known:{"kind":"restore","items":["I know","that","the shop closes at six."]},
    restore:{"kind":"restore","items":["Mia wrote","the story","."]},
    two:{"kind":"follow","rows":[0,1],"at":[3.72]},
    which:{"kind":"restore","items":["Mia wrote","the note","."]}
  },
  I03:{
    whole:{"kind":"slot","items":["_","That our team won","surprised us.","什么让我们吃惊"]},
    inner:{"kind":"pair","items":["our team","won"]},
    outer:{"kind":"pair","items":["That our team won","surprised"]},
    state:{"kind":"pair","items":["two players","are","整件事","is"]}
  },
  I04:{
    moved:{"kind":"slot","items":["It is clear","that we need more time",".","真正要评价的事"]},
    rooms:{"kind":"slot","items":["_","That both rooms are empty","is strange.","整件事作主语"]},
    point:{"kind":"focus","items":["this map","It","有具体的所指"]},
    move:{"kind":"slot","items":["_","That the library is moving","is true.","核对主语"]},
    boundary:{"kind":"follow","rows":[0,1]}
  },
  I05:{
    meaning:{"kind":"pair","items":["this map","helpful"]},
    position:{"kind":"pair","items":["it","to read aloud"]},
    role:{"kind":"pair","items":["it","that we needed a pass"]}
  },
  I06:{
    content:{"kind":"slot","items":["The problem is","that the bus is late",".","问题是什么 · 表语从句"]},
    verbs:{"kind":"pair","items":["The problem","is","the bus","is late"]},
    explain:{"kind":"join","items":["The good news","was","that the driver had arrived."]}
  },
  I07:{
    both:{"kind":"mirror","items":["The news","that the match was cancelled","that Mia shared","surprised us.","1"]},
    full:{"kind":"slot","items":["_","The match was cancelled",".","能直接写进简报的内容"]},
    object:{"kind":"restore","items":["Mia shared","the news","."]},
    rel:{"kind":"focus","items":["the news","that","分享的对象"]},
    distinct:{"kind":"mirror","items":["The news","that the match was cancelled","that Mia shared","surprised us.","2"]},
    meaning:{"kind":"restore","items":["The school made","the promise","."]},
    reported:{"kind":"restore","items":["We discussed","the suggestion","."]},
    end:{"kind":"restore","items":["The students supported","the idea","."]}
  },
  I08:{
    inside:{"kind":"restore","items":["She made","something","."]},
    inside2:{"kind":"restore","items":["She made","something","."]}
  },
  I09:{
    move:{"kind":"swap","items":["is","the bus","where"]},
    back:{"kind":"link","items":["does + leave","leaves"]}
  },
  I10:{
    
  },
  U08:{
    name:{"kind":"graft","items":["Whoever arrives first","Mia","gets the key."]}
  }
};
