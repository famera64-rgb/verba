import type {Exercise} from "./recorded-lesson";
import type {TwentysecondUnit} from "./twentysecond";

// The order of options is part of the saved lesson version.
export const twentysecondTasks:Record<TwentysecondUnit,Exercise[]>={
  N01:[
    {"prompt":"圈出紧跟在人名后面的完整身份说明。","sentence":"Ben, a local photographer, took the picture.","kind":"span","answer":"@1-3",
      "hint":"哪个词表示职业？保留职业前面的冠词和地域说明。","why":"本是当地的一名摄影师，这幅照片是他拍的。名字后面这一组词一起说明他的身份。"},
    {"prompt":"通知要大家去几家店？","sentence":"Meet us at the bookstore Page One.","options":["一家","两家","没有说是什么店"],"answer":"一家",
      "hint":"最后两个词是这家书店的英文店名。这个名字和前面的书店是什么关系？","why":"到名叫第一页的书店和我们碰面。书店和店名合起来只说一个地点。"},
    {"prompt":"根据原文，谁给大家做了蛋糕？","sentence":"My neighbor, a baker, made us a cake.","options":["邻居和另一位面包师","当面包师的邻居","没有交代谁做的"],"answer":"当面包师的邻居",
      "hint":"把面包师这几个字暂时拿开，谁还留在动作前面？","why":"我那位当面包师的邻居给大家做了蛋糕。这两种称呼说的是同一个人。"},
    {"prompt":"你要给消息里提到的人每人订一张票。需要订几张？","sentence":"Jo, our guide, will travel with Max, our driver.","options":["两张","三张","四张"],"answer":"两张",
      "hint":"先把名字和各自的身份配起来，再数同行的人。","why":"导游乔和司机马克斯要一起出行。两组身份各自跟在一个名字后面，只需要给他们订两张票。"}
  ],
  N02:[
    {"prompt":"圈出说话人插在句子中间的个人判断标记。","sentence":"Our train, I suppose, leaves at nine.","kind":"span","answer":"@2-3",
      "hint":"试试把列车和发车时间直接连起来，哪些词留在外面？","why":"我估计，我们的列车九点出发。中间插进来的两个词，告诉你这是说话人的估计。"},
    {"prompt":"先放下消息来源。从 The 开始还原主句。","sentence":"The road, according to the police, is closed.","kind":"order","pieces":["is","The road","closed."],"answer":"The road is closed.","reading":"The road is closed.",
      "hint":"被封闭的是什么？把路和它的状态连起来。","why":"这条路封闭了。主句交代的是路的状态，完整转述时还要加上据警方说。"},
    {"prompt":"谁提供了天气信息？","sentence":"The storm, according to the radio, will pass soon.","options":["广播报道","被采访的司机","说话人自己的观察"],"answer":"广播报道",
      "hint":"把「据……说」后面的内容带回来。","why":"据广播报道，暴风雨很快会过去。广播是消息来源，暴风雨才是主句谈论的对象。"},
    {"prompt":"这两句话里，哪件事有通知作依据？","sentence":"The train, I think, is late. The bus, according to the notice, is on time.","options":["火车晚点","公交车准点","两件事都有通知为据"],"answer":"公交车准点",
      "hint":"分别看两组插入语，哪一组提到外部来源？","why":"我觉得火车晚点了。据通知，公交车准点。只有第二句给出了通知这个来源。"},
    {"prompt":"替同事转述这条语音。哪种说法没有把话说得更满？","sentence":"The keys, I guess, are in the office.","options":["钥匙肯定在办公室","办公室里没有钥匙","同事猜钥匙在办公室"],"answer":"同事猜钥匙在办公室",
      "hint":"如果只留下前后的主句，会漏掉同事的哪层态度？","why":"同事猜钥匙在办公室。中间这几个词提醒我们，位置只是一个猜测。"}
  ],
  N03:[
    {"prompt":"门锁着是眼下的状态。圈出介绍这扇门以前如何处理的整段补充。","sentence":"The main gate (painted blue last summer) was locked.","kind":"span","answer":"@3-6",
      "hint":"保留颜色和时间。锁着是主句的状态，别一起带上。","why":"大门锁着。括号里补充的是，去年夏天这扇门被漆成了蓝色。"},
    {"prompt":"两个地方都提到了动作。哪个词接着说队长做了什么？","sentence":"The captain (who had just arrived) called the team.","answer":"@6",
      "hint":"刚到说的是队长之前的情况。跨过右括号再读。","why":"刚到的队长给队员打了电话。到达是插入的说明，打电话才是主句的动作。"},
    {"prompt":"借的对象被一段补充隔开了。圈出借来的东西，包含数量。","sentence":"We borrowed — with the school's permission — two cameras.","kind":"span","answer":"@8-9",
      "hint":"前面已经有借这个动作。问自己借了什么。","why":"经学校允许，我们借了两台相机。接回来的部分正好是动作的对象。"},
    {"prompt":"破折号后面的内容在这里起什么作用？","sentence":"We needed one thing — a longer cable.","options":["补充需要的具体物品","说已经找到电线","引出另一个需要帮助的人"],"answer":"补充需要的具体物品",
      "hint":"前面已经说了需要一样东西。后半句回答了哪一个问题？","why":"我们需要一样东西，一根更长的线。破折号后的名词组把前面说的东西具体点明了。"}
  ],
  N04:[
    {"prompt":"点出这组词的中心名词。","sentence":"The unexpected closure of the museum","answer":"@2",
      "hint":"意外的是场馆本身，还是它发生的变化？","why":"博物馆意外关闭。这里说的是关闭这件事，博物馆说明关的是什么。"},
    {"prompt":"这是昨天的新闻标题。哪句保留了原意，也没补上原文没有的人？","sentence":"The removal of the old sign","options":["The sign removed the old one.","The old sign was removed.","The owner removed the old sign."],"answer":"The old sign was removed.","reading":"The old sign was removed.",
      "hint":"招牌是被移走的，原文有没有说明是店主移走的？","why":"旧招牌被移走了。标题没交代谁动的手，用被动句就能把事情说清楚。"},
    {"prompt":"根据上周的记录，把标题读回完整的一句话。","sentence":"The rapid growth of the team","kind":"order","pieces":["rapidly.","The team","grew"],"answer":"The team grew rapidly.","reading":"The team grew rapidly.",
      "hint":"增长的是团队。把描述增长速度的词放在动作后。","why":"团队迅速壮大。增长这个名词变成了过去式的动词，迅速这个信息用副词保留。"},
    {"prompt":"圈出作出决定的一方，只圈名词组，不带介词。","sentence":"The approval of the plan by the school board","kind":"span","answer":"@6-8",
      "hint":"计划是获批的内容，谁批准了它？把冠词一起圈进来。","why":"校董会批准了这项计划。计划是被批准的，最后的名词组交代了谁作出决定。"},
    {"prompt":"哪句简讯既保留了全部角色，又没有把关系说反？","sentence":"The rejection of the offer by the players surprised us.","options":["We rejected the offer, which surprised the players.","The players rejected our offer, which surprised us.","The players rejected the offer, which surprised us."],"answer":"The players rejected the offer, which surprised us.","reading":"The players rejected the offer, which surprised us.",
      "hint":"谁拒绝了提议？谁只是对此感到惊讶？提议是谁提的，原文交代了吗？","why":"球员们拒绝了提议，这让我们很意外。我们感到惊讶，但不一定是提出建议的人。"}
  ],
  N05:[
    {"prompt":"只圈出说明研究对象的那组词，带上介词。","sentence":"A study of sleep by two doctors","kind":"span","answer":"@2-3",
      "hint":"研究的是谁或什么？把负责研究的人留在外面。","why":"这是两位医生做的睡眠研究。睡眠是研究对象，两位医生负责研究。"},
    {"prompt":"这个指南是谁写的，又是给谁用的？","sentence":"A guide to the city by local writers for visitors","options":["游客写给本地作家","本地作家写给游客","本地作家写给市政府"],"answer":"本地作家写给游客",
      "hint":"把写指南这个动作读回来。哪一组说明作者，哪一组说明读者？","why":"这是本地作家为游客写的城市指南。城市是指南介绍的地方，后面才是作者和读者。"},
    {"prompt":"在这个标题里，最后的地点直接告诉我们什么？","sentence":"The price of houses in the village","options":["卖房人住在哪里","价格在哪里公布","房子在哪里"],"answer":"房子在哪里",
      "hint":"先看村里有什么，再往外读这些东西的价格。","why":"村里房屋的价格。在村里先说明房子的位置，带上这个范围以后，再读这些房子的价格。"},
    {"prompt":"哪一项能从这句话确定？","sentence":"I left a report by the window.","options":["报告放在窗边","报告由窗边的人撰写","报告写的是窗户"],"answer":"报告放在窗边",
      "hint":"看一看放下这个动作，再想这里介绍的是作者还是位置。","why":"我把报告放在窗边。这里说的是报告的位置，没有给出报告作者。"},
    {"prompt":"昨天研究已经完成。选择保留了标题里所有角色的简讯。","sentence":"A study of school meals by parents for the principal","options":["校长为家长研究了学校餐食","家长为校长研究了学校餐食","学生为家长研究了校长的用餐情况"],"answer":"家长为校长研究了学校餐食","reading":"Parents studied school meals for the principal.",
      "hint":"把负责研究的人放在前面，再找出研究内容和服务对象。","why":"家长为校长研究了学校餐食。家长做研究，学校餐食是研究的内容，校长是这项研究的服务对象。"}
  ],
  N10:[
    {"prompt":"圈出说明作品由谁挑选的整组词，包含介词。","sentence":"The paintings were chosen by local artists.","kind":"span","answer":"@4-6",
      "hint":"画是被选中的东西。谁做了挑选这件事？","why":"这些画由本地艺术家选出。被动句末尾把挑选的人写出来了。"},
    {"prompt":"原文只交代了哪一项？","sentence":"The flight was cancelled because of heavy snow.","options":["航空公司作了决定","大雪是取消的原因","机长不同意起飞"],"answer":"大雪是取消的原因",
      "hint":"找到表示原因的词。原因本身能不能证明是谁作了决定？","why":"航班因大雪取消。原文给出了原因，没说由谁作的决定。"},
    {"prompt":"点出原文明确归给酒店的动作。","sentence":"The hotel announced the closure of the beach.","answer":"@2",
      "hint":"先把海滩关闭当成一件事。酒店对这件事做了什么？","why":"酒店宣布了海滩关闭的消息。酒店负责宣布，谁决定关闭海滩还不清楚。"},
    {"prompt":"两句话合起来读，谁决定缩短演出？","sentence":"The show was cut short. The director made that decision.","options":["台下观众","仍然无法确定","导演"],"answer":"导演",
      "hint":"第二句的那个决定指回哪件事？","why":"演出提前结束了。这是导演作的决定。后一句把前面没有交代的决定者补了回来。"},
    {"prompt":"新闻编辑只能采用有依据的事实。哪一条可以发表？","sentence":"According to the school, the trip was postponed. No reason was given.","options":["据学校消息，行程推迟，原因未说明","学校为安全起见推迟了行程","学校表示家长决定推迟行程"],"answer":"据学校消息，行程推迟，原因未说明",
      "hint":"检查每一种说法有没有多加一个决定者或原因。","why":"据学校消息，行程推迟了，原因没有说明。我们知道消息来自学校，无法据此推断学校作了决定。"}
  ],
  N06:[
    {"prompt":"家长说「我们为孩子们自豪」。补出和形容词搭配的介词。","sentence":"We're proud ___ our children.","options":["about","for","of"],"answer":"of",
      "hint":"回想老师介绍乐手的那句话。哪个介词跟在自豪后面？","why":"我们为孩子们自豪。表达为某人或某事感到自豪，要把形容词和后面的介词一起记住。"},
    {"prompt":"说话人自豪的具体对象是什么？圈出完整名词组，这回不带介词。","sentence":"She's proud of the team from her school.","kind":"span","answer":"@3-7",
      "hint":"从冠词开始，再看后面的词有没有帮你认清是哪支队伍。","why":"她为自己学校的队伍自豪。来自她的学校限定了队伍的范围，要和队伍一起读。"},
    {"prompt":"圈出确信的整件事，保留引出从句的连接词。","sentence":"Ben is sure that the keys are in the car.","kind":"span","answer":"@3-9",
      "hint":"本有把握的只是钥匙，还是钥匙在什么地方这件事？","why":"本确信钥匙在车里。这次形容词后面跟着一个完整的判断，不能只留下钥匙。"},
    {"prompt":"这位说话人感到高兴的原因是哪一件事？","sentence":"I'm glad your sister can come.","options":["我自己可以去","你姐姐可以来","你姐姐表示高兴"],"answer":"你姐姐可以来",
      "hint":"先认清谁感到高兴，再看后面的主语和动作。","why":"我很高兴你姐姐能来。虽然没有写出连接词，后面仍然是一整件让人高兴的事。"}
  ],
  N07:[
    {"prompt":"点出想要做采访的人。","sentence":"The reporter is eager to interview the singer.","answer":"@1",
      "hint":"表示意愿的形容词说的是谁？","why":"记者很想采访这位歌手。记者有采访的意愿，歌手是采访的对象。"},
    {"prompt":"要寄出一份说明。下句担心的是什么？","sentence":"These instructions are difficult to follow.","options":["很难给人写一份说明","很难照着这些说明做","很难找到说明书"],"answer":"很难照着这些说明做",
      "hint":"试着把说明放回最后的动词后面，再读一遍。","why":"这些说明很难照着做。难的是按说明去做，说明是动作的对象。"},
    {"prompt":"以 It's 开头，换一种说法，保留原来的难易程度。","sentence":"The door is easy to open.","kind":"order","pieces":["to open","It's","the door.","easy"],"answer":"It's easy to open the door.","reading":"It's easy to open the door.",
      "hint":"回想开这个动作朝向什么，把对象放回它后面。","why":"这扇门很容易打开。把门放回打开后面，就能看清门是动作的对象。"},
    {"prompt":"要夸「这个名字很容易记」。补全后半句。","sentence":"This name is easy ___.","options":["to remember","to remember it","remember"],"answer":"to remember",
      "hint":"记的对象已经出现在哪里了？","why":"这个名字很容易记。名字已经放在句首，后面的动词不再重复同一个对象。"},
    {"prompt":"本很想给人拍照，给乔拍照也很容易。先替本选，再替乔选。","sentence":"Ben is ___ to photograph people. Jo is ___ to photograph.","options":["eager","easy"],"answer":"eager / easy","reading":"Ben is eager to photograph people. Jo is easy to photograph.",
      "hint":"乔是拿相机的人，还是镜头中的人？","why":"本想给别人拍照，乔很容易拍。前者有拍照的意愿，后者是别人拍摄的对象。"}
  ],
  N08:[
    {"prompt":"圈出给出身份的整组名词。","sentence":"Ava, the captain of our team, called me.","kind":"span","answer":"@1-5",
      "hint":"从冠词开始，保留说明她是哪支队队长的词。","why":"艾娃是我们的队长，她给我打了电话。中间整个名词组都在介绍艾娃的身份。"},
    {"prompt":"哪个词说的是李在补充性关系从句里做的事？","sentence":"Lee, who wrote the song, sang it for us.","answer":"@2",
      "hint":"把两个逗号间的部分单独读一读。创作和演唱哪一件在里面？","why":"李写了这首歌，又唱给我们听。写歌放在补充说明里，唱歌才是主句的动作。"},
    {"prompt":"把身份说明换成关系从句。要保留「我们学校」这个信息。","sentence":"Ben, our school nurse, is on the phone.","options":["who works nearby","who is our school nurse","who knows our school nurse"],"answer":"who is our school nurse","reading":"Ben, who is our school nurse, is on the phone.",
      "hint":"他本人和学校护士指的是同一个人。认识学校护士能说明这一点吗？","why":"本是我们学校的护士，正在接电话。换成从句后，本人就是学校护士这层关系还要保留。"},
    {"prompt":"逗号后的名词组在整句中做什么？","sentence":"At noon, our new teacher opened the door.","options":["给中午换了个称呼","补充上一位老师的身份","说出开门的人"],"answer":"说出开门的人",
      "hint":"中午是时间，谁做了开门这个动作？","why":"中午，我们的新老师打开了门。老师是主句的主语，和前面表示时间的词没有同位关系。"}
  ],
  N09:[
    {"prompt":"圈出文中举出的两种具体乐器，包含连接它们的词。","sentence":"We teach instruments such as drums and guitars.","kind":"span","answer":"@5-7",
      "hint":"从第一件乐器读到第二件乐器，别把前面的类别包括进来。","why":"这里教鼓和吉他等乐器。两件具体的乐器并列作例子，乐器是它们所属的类别。"},
    {"prompt":"文中把胡萝卜放在哪一类？圈出原文的完整类别。","sentence":"We grow fresh herbs such as mint and root vegetables such as carrots.","kind":"span","answer":"@8-9",
      "hint":"从胡萝卜往前读，保留说明蔬菜哪一部分可食用的词。","why":"我们种薄荷这样的新鲜香草，也种胡萝卜这样的根菜。胡萝卜属于第二类。"},
    {"prompt":"这句话里，出租车举的是哪一类费用的例子？","sentence":"We cover meals and travel costs such as taxi fares.","options":["餐费","交通费","所有生活开支"],"answer":"交通费",
      "hint":"先看车费能放进哪一类，再回头核对原文。","why":"我们承担餐费，以及出租车费等交通费用。出租车费解释的是后面那类费用。"},
    {"prompt":"你有一条围巾想送去。仅凭这条公告，怎样判断最稳妥？","sentence":"We welcome warm clothes such as coats and sweaters.","options":["只收外套和毛衣","任何围巾都一定收","公告举了两例，围巾可以再问"],"answer":"公告举了两例，围巾可以再问",
      "hint":"举例能证明只限这些吗？能保证所有别的物品都收吗？","why":"这里欢迎大家捐赠外套、毛衣等保暖衣物。公告给出了例子，围巾是否合适，还可以再问一句。"}
  ]
};
