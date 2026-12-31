import type {Exercise} from "./recorded-lesson";
import type {TwentyfourthUnit} from "./twentyfourth";

// The order of options is part of the saved lesson version.
export const twentyfourthTasks:Record<TwentyfourthUnit,Exercise[]>={
  P01:[
    {"prompt":"圈出完整主语，包括说明是哪几张照片的部分。","sentence":"The photos that Sam took in Paris won a prize.","kind":"span","answer":"@0-6",
      "hint":"获奖的是哪些照片？把地点也带回来。","why":"萨姆在巴黎拍的那些照片获奖了。拍摄地点帮助我们认出这些照片，也在完整的主语里。"},
    {"prompt":"圈出主句的谓语动词组，地点留在外面。","sentence":"The keys that you lost were found downstairs.","kind":"span","answer":"@5-6",
      "hint":"钥匙是被找到的。少了表示过去的助动词，意思就没说完整。","why":"你丢的钥匙在楼下被找到了。说钥匙被找到，要把助动词一起圈进来。"},
    {"prompt":"核对订单。凭这句话，哪件事可以确定？","sentence":"The desk that arrived on Monday was made in July.","options":["周一做好了桌子","七月份桌子送到了","周一桌子送到了"],"answer":"周一桌子送到了",
      "hint":"先读是哪张桌子，再读制作时间。","why":"周一到的那张桌子是七月做的。周一说的是到货。"},
    {"prompt":"展会简报里，哪个动词直接说了机器做的事？","sentence":"The machine that our team designed saves energy.","answer":"@6",
      "hint":"先想想谁负责设计，谁在节能。","why":"我们团队设计的机器很节能。设计是团队做的事，节能才是主句说的事。"},
    {"prompt":"用「周五寄出的票今天到了」组织一句通知。","sentence":"The tickets …","kind":"order","pieces":["arrived today.","on Friday","that we sent","The tickets"],"answer":"The tickets that we sent on Friday arrived today.","reading":"The tickets that we sent on Friday arrived today.",
      "hint":"先把说的是哪几张票交代清楚，再接它们到了。","why":"我们周五寄出的票今天到了。周五跟着寄出，今天跟着到达。"}
  ],
  P02:[
    {"prompt":"谁拿着照相机？点出表示身份的名词。","sentence":"Reporters carrying cameras interviewed fans who had tickets.","answer":"@0",
      "hint":"有票的是球迷。看看拿相机的说明紧跟谁。","why":"拿着相机的记者采访了有票的球迷。拿相机这段说的是记者。"},
    {"prompt":"只圈出说明是哪批书的定语从句。","sentence":"Teachers working abroad use books that our school provides.","kind":"span","answer":"@5-8",
      "hint":"先定位书，再找一整段交代谁提供了书。","why":"在国外工作的老师使用我们学校提供的书。学校提供的这一段跟在书的后面。"},
    {"prompt":"能确定哪件事？","sentence":"The chefs who work upstairs cook fish caught in the lake.","options":["鱼在楼上养大","厨师在湖边工作","这些鱼是在湖里捕的"],"answer":"这些鱼是在湖里捕的",
      "hint":"找找湖和哪个动作挨在一起。","why":"在楼上工作的厨师烹制从湖里捕来的鱼。楼上是厨师工作的地方，湖才是捕鱼的地方。"},
    {"prompt":"两段说明之间，哪个词表示主句的动作？","sentence":"The students invited by Jo met a writer who lives nearby.","answer":"@5",
      "hint":"被邀请说明哪些学生。住在附近说明哪位作家。","why":"乔邀请的学生见了一位住在附近的作家。见面才是主句要说的事。"},
    {"prompt":"谁修车，车又从哪儿来？选意思相符的一句。","sentence":"The volunteers who live nearby fix bikes donated by shops.","options":["附近的商店修志愿者捐的车","住在附近的志愿者修商店捐的车","商店把修好的车捐给附近的志愿者"],"answer":"住在附近的志愿者修商店捐的车",
      "hint":"先分清住在附近的是谁，再看谁捐了车。","why":"住在附近的是志愿者，他们负责修车。商店捐了这些自行车。"}
  ],
  P03:[
    {"prompt":"圈出报告说的全部内容，带上开头的连接词。","sentence":"The report says that the road that leads to town is safe.","kind":"span","answer":"@3-11",
      "hint":"只说通往城里的路还不完整，还得把路的情况读出来。","why":"报告说，通往城里的那条路是安全的。描述路的方向和判断路是否安全，都在报告的内容里面。"},
    {"prompt":"圈出专门说明是哪条裙子的从句，带上连接词。","sentence":"Jo said that she liked the dress that you made.","kind":"span","answer":"@7-9",
      "hint":"谁做的裙子？从紧跟裙子的连接词开始圈。","why":"乔说她喜欢你做的那条裙子。你做的这一小段只说明裙子。"},
    {"prompt":"谁修了车？点出人名。","sentence":"Ben said that May had fixed the bike that Tom bought.","answer":"@3",
      "hint":"不找买车的人，只看修车这个动作。","why":"本说，小梅修好了汤姆买的自行车。汤姆买车，小梅修车。"},
    {"prompt":"能从这则通知读出什么？","sentence":"The sign says that the lift that serves this floor is out of order.","options":["这层楼禁止进入","这层楼的电梯坏了","这栋楼所有电梯都坏了"],"answer":"这层楼的电梯坏了",
      "hint":"把说明哪部电梯的部分暂时挪开，再看剩下的话。","why":"告示说，停靠这一层的电梯坏了。别扩大成整栋楼所有的电梯。"},
    {"prompt":"哪个词引出了听到的消息？请直接点它。","sentence":"I heard that the dog that you rescued is doing well.","answer":"@2",
      "hint":"从哪里起，一直到句末，都是你听说的事情？","why":"我听说你救的那只狗状况不错。前一个连接词引出听到的消息，后一个才说明是哪只狗。"}
  ],
  P04:[
    {"prompt":"谁设计并测试这些游戏？点出主语。","sentence":"The company sells games that we design and test.","answer":"@5",
      "hint":"设计和测试的对象都是游戏。","why":"公司销售我们设计和测试的游戏。这两个动作共用从句里的我们。"},
    {"prompt":"谁把信送出去？","sentence":"Ben reads the letters that they write and delivers them.","options":["本","写信的那些人","信里提到的人"],"answer":"本",
      "hint":"送信这个动词带了单数词尾。","why":"本读了他们写的信，然后把信送出去。送和读都跟着本。"},
    {"prompt":"圈出限定照片的整个从句，从连接词开始。","sentence":"The editor checks the photos that we take and posts them online.","kind":"span","answer":"@5-7",
      "hint":"拍照和发布各是谁做的？看发布这个词的词尾。","why":"编辑检查我们拍的照片，再发布到网上。说明照片的部分到拍摄就结束了。"},
    {"prompt":"照原句，谁负责把布剪开？","sentence":"I bought the cloth that Jo measured and cut.","options":["买布的人","乔","买布的人和乔一起"],"answer":"乔",
      "hint":"量和剪都需要一个对象，试着给它们都补上布。","why":"我买了乔量好、剪好的布。量和剪两个动作，在这里共用了布这个对象。"},
    {"prompt":"哪两个动作用的是同一个主语？","sentence":"We read the story that Max wrote and acted it out.","options":["写故事和表演","读故事和写故事","读故事和表演"],"answer":"读故事和表演",
      "hint":"表演的对象已经有代词说明。把开头的我们放回去试试。","why":"我们读了马克斯写的故事，又把它演了出来。写故事的是马克斯，读和演的才是我们。"}
  ],
  P05:[
    {"prompt":"请圈出主句的谓语动词组。","sentence":"The new route, the drivers say, will save time.","kind":"span","answer":"@6-7",
      "hint":"司机负责说。新线路会怎样？","why":"司机们说，新线路会节省时间。把主语新线路放回去，就能找全主句的动词。"},
    {"prompt":"圈出插入语，包含其中表示说话的动词。","sentence":"The ship, the captain says, is ready to sail.","kind":"span","answer":"@2-4",
      "hint":"谁告诉你船可以出发？","why":"船长说，船已经准备好启航。船准备好了，船长是这个消息的来源。"},
    {"prompt":"仅凭这句话，哪项能确定？","sentence":"The pool, at least in July, stays open until nine.","options":["全年都开到九点","七月开到九点","只有七月开放"],"answer":"七月开到九点",
      "hint":"至少在七月，能不能推出别的月份不开？","why":"泳池至少在七月开到九点。别的月份几点关门，这句话没有说。"},
    {"prompt":"哪条消息发给同事最准确？","sentence":"Our order, the seller says, should arrive by Friday.","options":["卖家保证周五当天送达","我们已在周五收到货","卖家说，预计最迟周五到货"],"answer":"卖家说，预计最迟周五到货",
      "hint":"把预计到货和保证送达分开。","why":"卖家说，预计最迟周五就能到货。也可能更早，还没有作保证。"},
    {"prompt":"句尾说谁会留下？点出主语的中心名词。","sentence":"Two guards, the manager tells us, will stay overnight.","answer":"@1",
      "hint":"把经理对我们说的这几个词先放在一边。","why":"经理告诉我们，两名保安会留下来过夜。留下的是保安。"}
  ],
  P06:[
    {"prompt":"哪件事是主句要报告的结果？","sentence":"The team finished on time although not all the tools were available.","options":["团队按时完工了","工具全部到位","团队没能完工"],"answer":"团队按时完工了",
      "hint":"找出尽管引出的困难，再看另一部分。","why":"尽管有些工具用不上，团队还是按时完工了。主句交代的是完工情况。"},
    {"prompt":"能据此判断什么？","sentence":"Although the file was small, not everyone could open it.","options":["没人能打开","有一个人打开了","有人打不开"],"answer":"有人打不开",
      "hint":"被否定的是人人都能打开，没说到底几个人能打开。","why":"虽然文件很小，还是有人打不开。原句没交代能打开的人数。"},
    {"prompt":"连着圈两个词，表示「并非所有」。","sentence":"Although the course was free, not all the students signed up.","kind":"span","answer":"@5-6",
      "hint":"从否定词起圈，紧接着带上表示全体的词。","why":"虽然课程免费，学生却没有全部报名。把表示全体的词和前面的否定连起来读。"},
    {"prompt":"哪种情况符合原文？","sentence":"Although the lights were on, no one answered the door.","options":["只有一人应门","无人应门","有人应门，有人没应"],"answer":"无人应门",
      "hint":"这里直接否定了有人来应门。","why":"灯虽然亮着，但没有人来应门。这回，一个例外也没有。"},
    {"prompt":"给观众转发哪一句最准确？","sentence":"Although the show was sold out, not every seat was taken.","options":["票卖光了，现场仍有空位","票没卖完，现场全空","卖完票后只有一个人缺席"],"answer":"票卖光了，现场仍有空位",
      "hint":"票卖完和人到齐是两件事，留意有没有确切数字。","why":"票确实卖光了，座位却没坐满。原文没说有几个人缺席。"}
  ],
  P09:[
    {"prompt":"准备先交代时间背景。请圈出原文对应的完整部分。","sentence":"After the rain stopped, the coach said that the match could begin.","kind":"span","answer":"@0-3",
      "hint":"把雨怎么了讲完。别把说话的人带到上一句里。","why":"雨停了。教练说，比赛可以开始了。先把雨停这件事讲完，再说教练的消息。"},
    {"prompt":"译到「不过，付款更方便了」，这是谁的评价？","sentence":"Users said that the app was slower but that payments were easier.","options":["用户","开发人员","报道的作者"],"answer":"用户",
      "hint":"后面又引出一项内容，前面是谁说的？","why":"用户说，应用变慢了。不过他们也觉得，付款更方便了。两点都是用户的评价。"},
    {"prompt":"译成「新入口能缩短排队时间」时，哪个词提醒你要保留「可能」？","sentence":"The park says that the new entrance may shorten waiting times.","answer":"@7",
      "hint":"找出表示并不确定的那个词。","why":"园方说，新入口可能缩短等候时间。表示可能的词，决定了我们能把效果说到哪一步。"},
    {"prompt":"哪一种分译把已经发生的事和预测都交代清楚了？","sentence":"The store, which opened in July, expects sales to rise.","options":["这家店七月开业了。销售额已经上升。","销售额上升了。门店预计七月开业。","这家店七月开业了。店方预计销售额会上升。"],"answer":"这家店七月开业了。店方预计销售额会上升。",
      "hint":"开业和销售额上升，哪一件还是预期？","why":"已经发生的是七月开业。销售额上升是店方预期，分成两句也要保留这一点。"},
    {"prompt":"想把时间背景单列一句，在哪个词后停？点原文。","sentence":"When the doors finally opened, people reported that the hall was empty.","answer":"@4",
      "hint":"让第二句从报告情况的人开始。","why":"门终于开了。大家说，厅里空无一人。让说话人和他说的内容留在同一句里。"}
  ],
  P10:[
    {"prompt":"给中文稿补回消息来源。请圈出谁对排队时间作了评价，只圈说话人。","sentence":"A new ticket machine arrived last week. Several passengers say the wait is shorter now.","kind":"span","answer":"@7-8",
      "hint":"找第二句话里作出评价的那一群人，包括数量限定。","why":"上周来了一台新售票机。几位乘客说现在等的时间短了。这是乘客的感受。"},
    {"prompt":"同事写「新窗户降低了取暖费」。点出原文里提醒你不能这样写的那个词。","sentence":"The school has fitted new windows. They may reduce heating costs.","answer":"@7",
      "hint":"装好窗户是一回事，费用降没降是另一回事。","why":"学校已经装了新窗户。取暖费可能会降低。提醒我们别急着下结论的，是表示可能的词。"},
    {"prompt":"口头转达试用情况，哪一种说法保留了前后的关系？","sentence":"The app is easy to use. It does not work offline, though.","options":["这款应用操作简单，所以不用联网","这款应用好用，可是离线就用不了","虽然这款应用难用，但离线也能用"],"answer":"这款应用好用，可是离线就用不了",
      "hint":"第二句末尾在补充一个不便之处。","why":"这款应用容易上手，不过离线时用不了。句末那个词提醒我们，后面说的是局限。"},
    {"prompt":"草稿写成「所有学生都试过了」。圈出原文里限定试用对象的整组词，从限制词开始。","sentence":"The college has bought new tablets. Only first-year students have tried them.","kind":"span","answer":"@6-8",
      "hint":"别漏掉说明「仅仅」的词，也别把动作带进来。","why":"学院新买了平板电脑。只有一年级学生试用过。说所有学生都用过，就把范围扩大了。"},
    {"prompt":"请先自己转述，再挑一句适合发给同事的消息。","sentence":"The team has tested a new battery. Engineers say it could last longer. The full results are not available yet.","options":["新电池更耐用，工程师已公布完整结果","测试还没开始，工程师无法作出判断","团队已测试新电池，工程师认为它可能更耐用，完整结果尚未出炉"],"answer":"团队已测试新电池，工程师认为它可能更耐用，完整结果尚未出炉",
      "hint":"把已做的事、谁的判断、还不知道的事分开。","why":"新电池已经测过了。工程师认为它可能更耐用，但完整结果还没出来。把这三层意思连起来，消息就准确了。"}
  ],
  P07:[
    {"prompt":"后半句省下的是哪件事？","sentence":"The hotel uses less water than the school does.","options":["学校用水","酒店去学校","学校给酒店供水"],"answer":"学校用水",
      "hint":"分别问两处各用了多少水。","why":"酒店用的水比学校少。学校和酒店用的是同一个动作，都是用水。"},
    {"prompt":"谁和说话人一样，都给安打过电话？点人名。","sentence":"I called Ann more often than Leo did.","answer":"@6",
      "hint":"后半句里谁和我做同一件事？","why":"我给安打电话，比利奥给她打得勤。安是接电话的人，利奥才是另一位打电话的人。"},
    {"prompt":"哪支队伍得了四分？","sentence":"The red team scored fewer points than the blue team did. The former scored four points.","options":["蓝队","两队都是","红队"],"answer":"红队",
      "hint":"先定提到队伍的先后，再看分数。","why":"红队比蓝队得分少。前者是红队，四分说的是红队。"},
    {"prompt":"南门今天卖了多少张票？","sentence":"The north gate sold five more tickets than the south gate did. The latter sold thirty.","options":["三十五张","三十张","二十五张"],"answer":"三十张",
      "hint":"问的是第二个提到的售票处，不用急着加减。","why":"北门多卖了五张。后者说的是南门，它卖了三十张。"},
    {"prompt":"要确认哪家有停车场，哪种做法更稳妥？","sentence":"The bank is older than the hotel. It has a car park.","options":["凭位置认定一定是酒店","凭句首认定一定是银行","先问清所指再去停车"],"answer":"先问清所指再去停车",
      "hint":"两个地点都可以用这个代词，有没有更明确的线索？","why":"银行的历史比酒店久。说到停车场，话题可能还在银行，但不能只凭代词的位置打包票。"}
  ],
  P08:[
    {"prompt":"圈出完整的名词短语，对应「新桥通车」这件事。","sentence":"The opening of the new bridge was reported yesterday.","kind":"span","answer":"@0-5",
      "hint":"从句首一直圈到桥，先不管什么时候报道。","why":"昨天有了新桥通车的报道。前面这一整组词说的是新桥通车。"},
    {"prompt":"哪件事发生在周三？","sentence":"The delay of the flight was announced on Wednesday.","options":["公布航班延误消息","确定航班周三才起飞","周三处理了延误退款"],"answer":"公布航班延误消息",
      "hint":"看周三这个时间跟在什么动作后面。","why":"周三公布了航班延误的消息。周三是公布时间，不一定是飞行日期。"},
    {"prompt":"把被动改成主动，谁可以直接放在句首？圈出人的完整称呼。","sentence":"The sale of the land was approved by the mayor.","kind":"span","answer":"@8-9",
      "hint":"介词留在外面，把表示身份的名词和前面的冠词一起圈上。","why":"市长批准出售这块地。原句明确交代了谁批准。"},
    {"prompt":"给同事发一条消息，哪种译法没有多加信息？","sentence":"The inspection of the building was completed last week.","options":["工程师上周检查了大楼","大楼上周通过了安全检查","上周完成了对大楼的检查"],"answer":"上周完成了对大楼的检查",
      "hint":"完成检查和通过检查有区别，原文提到工程师了吗？","why":"上周完成了对大楼的检查。没说谁检查的，检查结果也没有写出来。"},
    {"prompt":"圈出能让你确定最迟完成时间的两个词。","sentence":"The cleaning of the pool was finished by Friday.","kind":"span","answer":"@7-8",
      "hint":"表示期限的介词也要圈上。","why":"最迟到周五，泳池就清洗完了。这里说的是截止时间，没有指出谁洗的。"}
  ]
};
