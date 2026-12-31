import type {PracticeGuide} from "./lesson-guide";
import type {Illustrations} from "./lesson-illustrations";

export const twentysecondLessons={
  N01:{
    title:"名词性同位语",steps:2,cover:["Meet the team","来了两个人，","还是一个人有两种称呼？"],
    goal:"判断两组名词是否指同一个人或事物，读懂紧跟在名称旁边的身份说明。",
    topics:[["找出身份",0,"name"],["名称和对象",1,"namedZh"],["同位还是并列",0,"twoZh"],["多组说明",0,"teamZh"]],
    summary:[
      {"heading":"同位语解释同一对象","rule":"一个名词或名词组紧跟在另一个旁边，可以用名字、身份或说明指向同一个人或事物。把两组分别放进句子，核对说的是不是同一位。","examples":[["Mia, *our singer*, has arrived.","米娅，我们的歌手，已经到了。"]]},
      {"heading":"区分补充、指明和并列","rule":"补充身份常用逗号隔开。紧接名称来指明具体对象时可以不用逗号。看到 and，再检查它是否接出了另一个对象。","examples":[["Our violinist *Ben* is outside.","我们的小提琴手本在外面。"],["Mia *and* our singer have arrived.","米娅和我们的歌手都到了。"]]}
    ]
  },
  N02:{
    title:"插入性评论",steps:2,cover:["Check the time","八点开始，","到底是谁说的？"],
    goal:"划出插入性评论，接回主句，再说清哪些内容是个人判断、哪些来自转述。",
    topics:[["个人判断",0,"lift"],["接回主句",0,"coreZh"],["判断归属",1,"ticketZh"],["辨别不同信息",1,"newsZh"],["保留分寸",0,"back"]],
    summary:[
      {"heading":"找到主句","rule":"读到插入性评论，先试着把两边接起来，检查主语和动词能否搭配。读通以后，把评论放回原句。","examples":[["The show, *I think*, starts at eight.","我想，演出八点开始。"],["The show starts at eight.","演出八点开始。"]]},
      {"heading":"把态度和来源带回来","rule":"I think、I believe 可以说明这是个人判断。according to … 可以引出消息来源。转述时保留这些限定，避免把猜测说成保证，把来源当成动作的主语。","examples":[["The doors, *according to the ticket*, open at six.","按票面上写的，六点开门。"]]}
    ]
  },
  N03:{
    title:"破折号与括号",steps:2,cover:["A brief blackout","灯突然灭了，","哪几个词把故事接了下去？"],
    goal:"在破折号和括号之间识别补充范围，读出原句从哪里接上。辨别只用一个破折号的情况。",
    topics:[["补充边界",1,"backupZh"],["主句的动词",1,"main"],["补回宾语",1,"bringZh"],["单个破折号",1,"lastZh"]],
    summary:[
      {"heading":"读过成对的标记","rule":"破折号或括号可以把补充信息隔开。先找起止位置，再接起两边的句子。补充里也能出现动作，别急着把它当成主句的谓语。","examples":[["The lights — *all six of them* — went out.","六盏灯全灭了。"],["The lights *went out*.","灯灭了。"]]},
      {"heading":"检查原句需要什么","rule":"接续处可能是动词，也可能是宾语或其他成分。看前半句还缺什么。只有一道破折号时，后面也可能用来说明或解释前面的内容。","examples":[["We found the problem — *a broken switch*.","我们找到了问题，是一个坏掉的开关。"]]}
    ]
  },
  N04:{
    title:"名词化表达",steps:3,cover:["A cancelled concert","音乐会取消了，","谁作的决定？"],
    goal:"找到名词组的中心，把压缩在名词里的动作读出来。根据原文交代的角色，决定可以说到哪一步。",
    topics:[["中心名词",0,"londonZh"],["从名词到动作",1,"verb"],["保留修饰信息",1,"manner"],["找出行动者",2,"officeZh"],["简讯改写",2,"finish"]],
    summary:[
      {"heading":"先找中心名词","rule":"把前后的修饰暂时拿开，问整组说的是哪一种东西或哪一件事。带介词的说明常跟在中心词后面。","examples":[["the sudden *cancellation* of the concert","音乐会的突然取消"]]},
      {"heading":"把事件还原成动作","rule":"名词可以把动作压缩成一件事。还原时看谁做、什么受影响。修饰事件的形容词有时可换成副词。时态要从上下文判断。","examples":[["The concert was *suddenly cancelled*.","音乐会突然被取消了。"]]},
      {"heading":"按原文保留角色","rule":"没有写明执行者，可以用被动句。原文写明由谁执行，才有依据把他放到主动句的主语位置。","examples":[["the cancellation of the concert *by the city council*","市议会取消音乐会这件事"],["*The city council* cancelled the concert.","市议会取消了音乐会。"]]}
    ]
  },
  N05:{
    title:"多层介词短语",steps:2,cover:["A study of traffic","谁做的研究，","做给谁看？"],
    goal:"先找到整组名词的中心，再看每一层说明和谁连在一起，分清研究对象、执行者和使用者。",
    topics:[["研究对象",0,"topic"],["作者与读者",0,"reader"],["一层套一层",1,"inner"],["地点还是作者",1,"riverZh"],["标题变成一句话",0,"sentenceZh"]],
    summary:[
      {"heading":"先认中心，再分角色","rule":"遇到表示研究、报告等的名词，先把它改说成一件事。结合上下文看 of 或 on 是否引出内容、by 是否引出执行者、for 是否引出服务对象。","examples":[["A study of traffic *by local students* for the city council.","本地学生为市议会做的交通研究。"]]},
      {"heading":"看关系，别只看位置","rule":"连续的介词短语可能各自补充中心，也可能一层接着一层。逐组问「说明谁、说明什么」。同一个介词也能有不同意思。","examples":[["The cost of *repairs to the bridge*.","修桥的费用。"],["Meet me *by the river*.","到河边来找我。"]]}
    ]
  },
  N10:{
    title:"施事缺省",steps:2,cover:["Who closed the pool?","记者报道了闭馆，","决定是记者作的吗？"],
    goal:"在被动句和事件名词中核对动作的执行者，区分消息来源、原因和决定者，知道什么时候应该保留未知。",
    topics:[["明确的执行者",1,"engineersZh"],["原因和决定者",0,"name"],["两个不同的动作",0,"coachZh"],["后文补充",1,"managerZh"],["转述消息",0,"source"]],
    summary:[
      {"heading":"先分清有几件事","rule":"被动句和表示事件的名词都可能省去施事。把「报道」「作决定」「执行」分开找依据。明确报道者，不等于明确决定者。","examples":[["The coach *reported* the cancellation of practice.","教练通知了训练取消的消息。谁决定取消，原句没说。"]]},
      {"heading":"看上下文能补到哪一步","rule":"被动句里的 by 词组有时直接引出执行者。上下文也能交代某个角色。只补原文能证实的内容，原因、地点和消息来源都不能自动填成决定者。","examples":[["The pool was inspected *by two engineers*.","泳池由两位工程师检查过了。"]]}
    ]
  },
  N06:{
    title:"形容词的补足成分",steps:2,cover:["After the concert","老师很自豪，","让她自豪的是什么？"],
    goal:"从形容词出发，读出情绪或判断所针对的对象，分清一个名词组和一件完整的事。",
    topics:[["搭配和意思",0,"worryZh"],["确定完整对象",0,"teamZh"],["判断内容",1,"sureZh"],["省去连接词",1,"show"]],
    summary:[
      {"heading":"先找态度，再读对象","rule":"有些形容词可接介词短语补出对象。proud of、worried about 等搭配要一起记。对象后面还有说明时，一并读完。","examples":[["I'm proud *of our young musicians*.","我为我们年轻的乐手们自豪。"]]},
      {"heading":"判断可以针对整件事","rule":"sure、glad 等形容词还可以接 that 从句。找出从句里的主语和谓语，读完整件事。口语里有时会省去 that。","examples":[["I'm sure *(that) the band is ready*.","我确信乐队准备好了。"]]}
    ]
  },
  N07:{
    title:"形容词加不定式",steps:3,cover:["Two roles for Mia","同一个米娅，","这次是老师还是学生？"],
    goal:"看形容词和动作的关系，判断主语是要做这件事的人，还是动作涉及的对象。还原后检查有没有多余的代词。",
    topics:[["谁做动作",0,"beginZh"],["谁是对象",1,"itZh"],["普通说法",1,"itZh"],["避免重复",2,"correct"],["同一动作换角色",1,"contrast"]],
    summary:[
      {"heading":"看意愿还是难易","rule":"eager to do 说明主语想做某事。easy 或 difficult 加不定式常用来评价做某件事的难易。这时句首的人或物可能正是动作的对象。","examples":[["Mia is *eager* to teach.","米娅很想教课。"],["Mia is *easy* to teach.","米娅很好教。"]]},
      {"heading":"把动作单独说出来","rule":"问「谁做、对谁做」。如果主语已经是后面动作的对象，同一位置不用再加指它的代词。","examples":[["This book is easy *to read*.","这本书很容易读。"],["It's easy to read *this book*.","读这本书很容易。"]]}
    ]
  },
  N08:{
    title:"同位与非限定修饰辨析",steps:2,cover:["A line for the program","两边都有逗号，","中间放的东西一样吗？"],
    goal:"对比身份说明和补充性关系从句。先看补充信息说的是谁，再看里面有没有自己的主语和谓语。",
    topics:[["身份说明",0,"nounZh"],["两层动作",0,"verb"],["换形式保留原意",1,"change"],["跳出逗号判断",1,"last"]],
    summary:[
      {"heading":"看补充部分的内部结构","rule":"名词性同位语用另一组名词说明同一对象。非限定性定语从句给已经明确的对象补充情况，里面有自己的主语和谓语。两种写法都可以有逗号。","examples":[["Jo, *our pianist*, lives in York.","乔是我们的钢琴师，住在约克。"],["Jo, *who plays the piano*, lives in York.","乔弹钢琴，住在约克。"]]},
      {"heading":"检查主句和细节","rule":"先接回两端，确认原句在说谁。改写时核对身份、动作和所属关系。逗号后面的名词也能是主句主语，不能光凭标点认同位语。","examples":[["After the concert, *our pianist* went home.","演出结束后，我们的钢琴师回家了。"]]}
    ]
  },
  N09:{
    title:"举例与类别",steps:2,cover:["What can we bring?","清单里举了两个例子，","别的就不能带吗？"],
    goal:"把例子和它所属的类别配对，读清并列清单的范围，区分明确列举和需要另行确认的内容。",
    topics:[["认出成员",0,"examples"],["两个类别",1,"scope"],["判断范围",1,"snackZh"],["信息限度",0,"ask"]],
    summary:[
      {"heading":"从 such as 往两边读","rule":"such as 常用于举例。往前找被举例的类别，往后看具体成员。类别前的限定词会影响范围，要一起保留。","examples":[["*Indoor sports* such as badminton.","羽毛球这样的室内运动。"]]},
      {"heading":"区分例子和完整清单","rule":"先看并列的是类别还是例子，再用语义和上下文核对。举了几样东西，通常不能推出只限这几样，也不能保证同类的其他东西全都符合。","examples":[["We need art supplies *such as pencils and brushes*.","我们需要绘画用品，比如铅笔和画笔。"]]}
    ]
  }
} as const;

export type TwentysecondUnit=keyof typeof twentysecondLessons;
export const twentysecondPractice:Record<TwentysecondUnit,PracticeGuide>={
  N01:{"aids":{"0":{"gloss":"local 当地的 · photographer 摄影师"},"1":{"gloss":"bookstore 书店 · Page One 第一页"},"2":{"gloss":"neighbor 邻居 · baker 面包师"},"3":{"gloss":"guide 导游 · driver 司机"}},"selection":{"0":{}}},
  N02:{"aids":{"0":{"gloss":"suppose 估计 · leave 出发"},"1":{"gloss":"police 警方 · closed 封闭的"},"2":{"gloss":"storm 暴风雨 · pass 过去"},"3":{"gloss":"notice 通知 · late 晚点 · on time 准点"},"4":{"gloss":"guess 猜测 · keys 钥匙"}},"selection":{"0":{}},"special":{"1":"neutralOrder"}},
  N03:{"aids":{"0":{"gloss":"gate 大门 · painted 漆成 · locked 锁着的"},"1":{"gloss":"captain 队长 · arrive 到达"},"2":{"gloss":"borrow 借入 · permission 允许"},"3":{"gloss":"need 需要 · cable 线缆"}},"selection":{"0":{},"1":{},"2":{}}},
  N04:{"aids":{"0":{"gloss":"unexpected 意外的 · closure 关闭 · museum 博物馆"},"1":{"gloss":"removal 移走 · sign 招牌 · owner 店主"},"2":{"gloss":"growth 增长 · rapid 迅速的"},"3":{"gloss":"approval 批准 · school board 校董会"},"4":{"gloss":"rejection 拒绝 · offer 提议 · player 球员"}},"selection":{"0":{},"3":{}},"special":{"2":"neutralOrder"}},
  N05:{"aids":{"0":{"gloss":"sleep 睡眠 · doctor 医生"},"1":{"gloss":"guide 指南 · visitor 游客"},"2":{"gloss":"price 价格 · village 村庄"},"3":{"gloss":"leave 放下 · window 窗户"},"4":{"gloss":"school meals 学校餐食 · principal 校长"}},"selection":{"0":{}}},
  N10:{"aids":{"0":{"gloss":"chosen 被选中 · artist 艺术家"},"1":{"gloss":"flight 航班 · heavy snow 大雪"},"2":{"gloss":"announce 宣布 · closure 关闭"},"3":{"gloss":"cut short 提前结束 · director 导演"},"4":{"gloss":"trip 行程 · postpone 推迟 · reason 原因"}},"selection":{"0":{},"2":{}}},
  N06:{"aids":{"0":{"gloss":"children 孩子们"},"1":{"gloss":"team 队伍 · from 来自"},"2":{"gloss":"keys 钥匙 · car 汽车"},"3":{"gloss":"glad 很高兴 · come 来"}},"selection":{"1":{},"2":{}}},
  N07:{"aids":{"0":{"gloss":"reporter 记者 · singer 歌手"},"1":{"gloss":"instructions 说明 · follow 遵照"},"2":{"gloss":"door 门 · open 打开"},"3":{"gloss":"remember 记住"},"4":{"gloss":"photograph 拍摄"}},"selection":{"0":{}},"special":{"2":"neutralOrder"},"pairs":{"4":{"choices":["eager","easy"],"correct":"eager","label":"本","nextLabel":"乔","hint":"本想拿起相机拍别人。要表达他的意愿，用哪个词？"}}},
  N08:{"aids":{"0":{"gloss":"captain 队长 · team 队伍"},"1":{"gloss":"wrote 写了 · sang 唱了"},"2":{"gloss":"school nurse 校园护士 · on the phone 在通话"},"3":{"gloss":"noon 中午 · open 打开"}},"selection":{"0":{},"1":{}}},
  N09:{"aids":{"0":{"gloss":"instrument 乐器 · drums 鼓 · guitar 吉他"},"1":{"gloss":"herb 香草 · mint 薄荷 · root 根 · carrot 胡萝卜"},"2":{"gloss":"cover 承担 · fare 车费"},"3":{"gloss":"warm 保暖的 · coat 外套 · sweater 毛衣"}},"selection":{"0":{},"1":{}}}
};

export const twentysecondArt:Record<TwentysecondUnit,Illustrations>={
  N01:{
    name:{"kind":"link","items":["米娅","我们的歌手"]}
  },
  N02:{
    zh:{"kind":"aside","items":["mark","0","The show",", I think,","starts at eight."]},
    lift:{"kind":"aside","items":["lift","1.06","The show",", I think,","starts at eight."]},
    core:{"kind":"aside","items":["apart","0","The show",", I think,","starts at eight."]},
    coreZh:{"kind":"aside","items":["apart","0","The show",", I think,","starts at eight."]},
    back:{"kind":"aside","items":["back","0.5","The show",", I think,","starts at eight."]}
  },
  N03:{
    zh:{"kind":"aside","items":["mark","0","The lights"," — all six of them —","went out."]},
    lift:{"kind":"aside","items":["lift","0.56","The lights"," — all six of them —","went out."]},
    plain:{"kind":"aside","items":["apart","0","The lights"," — all six of them —","went out."]},
    back:{"kind":"aside","items":["back","1.37","The lights"," — all six of them —","went out."]},
    end:{"kind":"follow","rows":[0,1],"at":[3.86]}
  },
  N04:{
    news:{"kind":"unpack","items":["head"]},
    newsZh:{"kind":"unpack","items":["object","5.94"]},
    scene:{"kind":"unpack","items":["start"]},
    patient:{"kind":"unpack","items":["patient"]},
    verb:{"kind":"unpack","items":["verb"]},
    manner:{"kind":"unpack","items":["manner"]},
    sentence:{"kind":"unpack","items":["done"]},
    finish:{"kind":"role","items":["市议会","取消","音乐会"]}
  },
  N05:{
    author:{"kind":"role","items":["本地学生","研究","交通"]},
    inner:{"kind":"follow","rows":[0,1],"at":[4.87]}
  },
  N10:{},
  N06:{
    called:{"kind":"link","items":["自豪","为谁"]},
    show:{"kind":"follow","rows":[0,1],"at":[4.55]}
  },
  N07:{
    beginZh:{"kind":"role","items":["米娅","教","初学者"]},
    itZh:{"kind":"role","items":["老师","教","米娅"]},
    contrast:{"kind":"follow","rows":[0,1],"at":[2.29]},
    correct:{"kind":"cut","items":["The singer is difficult to interview","her",".","同一个对象只保留一次"]}
  },
  N08:{
    compare:{"kind":"follow","rows":[0,1],"at":[4.31]},
    change:{"kind":"follow","rows":[0,1],"at":[2.68]}
  },
  N09:{
    examples:{"kind":"link","items":["绘画用品","铅笔、画笔"]},
    scope:{"kind":"follow","rows":[0,1],"at":[3.1]}
  }
};
