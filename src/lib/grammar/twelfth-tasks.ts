import type {Exercise} from "./recorded-lesson";
import type {TwelfthUnit} from "./twelfth";

// The order of options is part of the saved lesson version.
export const twelfthTasks:Record<TwelfthUnit,Exercise[]>={
  L01:[
    {"prompt":"从这条自我介绍能确认什么？","sentence":"I can drive a van.","options":["车已开走","会开厢式车","一定今天开车"],"answer":"会开厢式车",
      "hint":"说话人是在介绍能做什么，还是汇报已经做完的事？","why":"我会开厢式车。这里说明的是能力，没有确认他今天实际开了车。"},
    {"prompt":"圈出表示要求及动作的动词组。","sentence":"Everyone must wear a badge.","kind":"span","answer":"@1-2",
      "hint":"从表示要求的小词开头，别把戴的东西也带进来。","why":"每个人都必须戴证件。把必须和佩戴放在一起，证件是佩戴的对象。"},
    {"prompt":"选出符合结构的说法。","sentence":"She ___ the door.","options":["can open","can opens","cans open"],"answer":"can open",
      "hint":"情态动词和它后面紧接的词都不用加单数词尾。","why":"她能打开这扇门。即使是第三人称单数，这一组里也不需要加单数词尾。"},
    {"prompt":"补全表示「可能正在等」的结构。","sentence":"Ben may ___ waiting outside.","options":["is","to be","be"],"answer":"be",
      "hint":"先找紧跟在情态动词后的那一个动词。","why":"本可能正在外面等。情态动词后面要用原形，再接表示等待的进行形式。"},
    {"prompt":"圈出完整的推测和动作，不含地点。","sentence":"The children may be playing upstairs.","kind":"span","answer":"@2-4",
      "hint":"把正在做的事读完，问在哪儿的部分留在外面。","why":"孩子们可能正在楼上玩。从推测到正在玩是一组，楼上只说明地点。"}
  ],
  U01:[
    {"prompt":"在档案室，正式询问自己是否可以坐在这儿。","sentence":"___ I sit here?","options":["May","Do","Am"],"answer":"May",
      "hint":"这次要问管理员允不允许你自己做。","why":"我可以坐在这儿吗？向管理员询问许可时，这样开口自然，也比较正式。"},
    {"prompt":"新队员正在填技能表。这一问应该填什么？","sentence":"Can you swim?","options":["是否愿意今天下水","是否会游泳","游泳馆是否开放"],"answer":"是否会游泳",
      "hint":"表格在了解个人技能。","why":"你会游泳吗？放在技能表里，它问的是能力。"},
    {"prompt":"客人刚坐下，希望你递盐。这句话怎么理解？","sentence":"Could you pass the salt?","options":["你从前递过盐吗","我可以拿盐吗","请把盐递给我好吗"],"answer":"请把盐递给我好吗",
      "hint":"谁要动手？盐在哪里？","why":"请你把盐递过来好吗？这是饭桌上委婉的请求，说的是眼前的事。"},
    {"prompt":"同伴向你求助。圈出在句子里指明由谁帮忙的代词。","sentence":"Can you carry this bag for me?","answer":"@1",
      "hint":"一位发出请求，一位实际搬包。看看动作前面是谁。","why":"你能帮我拿这个包吗？句子里的你是拿包的人，我是求助的人。"},
    {"prompt":"请朋友帮忙检查地址，先放表示委婉请求的词。","sentence":"能请你核对一下地址吗？","kind":"order","pieces":["you","the address?","Could","check"],"answer":"Could you check the address?","reading":"Could you check the address?",
      "hint":"先引出请求，再说请谁做什么。","why":"能请你核对一下地址吗？这句话让对方帮忙，后面的检查用原形。"}
  ],
  U02:[
    {"prompt":"朋友在问参观建议，想表达「最好带支笔」，不想说成规定。","sentence":"You ___ bring a pen.","options":["should","must","have to"],"answer":"should",
      "hint":"活动方没有要求带笔，你只是觉得带着方便。","why":"你最好带支笔。建议对方做一件有用的事，用这个词就够了。"},
    {"prompt":"在这两件事里，通知明确要求做的是哪件？","sentence":"You should arrive early. You must sign in.","options":["早到","签到","两件事都必须"],"answer":"签到",
      "hint":"别把建议和必须满足的条件放在一起。","why":"你最好早点到，而且必须签到。通知明确要求的是签到。"},
    {"prompt":"用 have to 的正确形式，说本每天得开门。","sentence":"Ben ___ open the gallery every day.","options":["have to","has to","has"],"answer":"has to",
      "hint":"这是现在每天的安排。主语是一个人。","why":"本每天得打开画廊的门。主语是第三人称单数，表示需要的这一组也要跟着变。"},
    {"prompt":"上星期被迫改了日期，圈出表示「不得不」的两个词。","sentence":"We had to change the date last week.","kind":"span","answer":"@1-2",
      "hint":"只圈说明有必要的两个词，把实施的动作留在外面。","why":"上周我们不得不改日期。这两个词合起来说明当时有这个需要。"},
    {"prompt":"两位同事说的是同一场馆。两句话一定相互矛盾吗？","sentence":"You must wear a badge. We have to wear badges.","options":["一定矛盾","第二句只是爱好","可以在说同一规定"],"answer":"可以在说同一规定",
      "hint":"留意一位在提醒你，另一位在说我们需要怎么做。","why":"你必须戴证件。我们得戴证件。这两个说法完全可以用来转达同一条要求。"}
  ],
  L02:[
    {"prompt":"这句话印在安全须知上，用意是什么？","sentence":"Drivers must stop at the gate.","options":["猜司机停车了","要求司机停车","说明司机昨天停过"],"answer":"要求司机停车",
      "hint":"是谁写给谁看的？读者要不要照办？","why":"司机必须在大门口停车。写在安全须知里的这一句是要求。"},
    {"prompt":"看到空盘子，朋友说了这句。她的意思是？","sentence":"The cake must be good.","options":["蛋糕一定很好吃","规定必须做好蛋糕","请你尝一下"],"answer":"蛋糕一定很好吃",
      "hint":"空盘子在这里给了什么线索？","why":"蛋糕一定很好吃。这是朋友从盘子空了推出来的判断。"},
    {"prompt":"哪一句给出了推测的依据？","sentence":"Everyone's umbrella is dripping. It must be raining.","options":["第二句","两句都是要求","第一句"],"answer":"第一句",
      "hint":"把直接能看到的情况和从中作出的判断分开。","why":"大家的伞都在滴水。外面一定在下雨。第一句讲看到的情况，第二句才是据此作出的推测。"},
    {"prompt":"训练规定队员八点在场。这句说的是哪一种？","sentence":"Everyone must be here at eight.","options":["规定","根据证据猜测"],"answer":"规定",
      "hint":"别只看动词的形式。谁要按照这条安排来做？","why":"所有人必须八点到场。这是要求。后面跟表示在场的动词，也可以用来提要求。"},
    {"prompt":"看到门口的鞋就这样推测，能断言已经亲眼看见了她吗？","sentence":"Mia must be home.","options":["一定见到","还不能断言"],"answer":"还不能断言",
      "hint":"门口有鞋和亲眼见到本人，提供的是什么证据？","why":"米娅一定在家。说话人很有把握，但只凭这句不能说已经亲眼看见米娅。"}
  ],
  K07:[
    {"prompt":"哪一句确认做出了不外出的承诺？","sentence":"I didn’t promise to go out.\nI promised not to go out.","options":["第一句","第二句","都确认了"],"answer":"第二句","reading":"I didn’t promise to go out.","echo":"I promised not to go out.",
      "hint":"看看哪一句先肯定了作出承诺这件事。","why":"第一句是我没有答应要出去。第二句才是我答应不出去，承诺本身成立。"},
    {"prompt":"组句，表示我们同意不在这里停车。","sentence":"我们同意不在这里停车。","kind":"order","pieces":["here.","not to park","We","agreed"],"answer":"We agreed not to park here.","reading":"We agreed not to park here.",
      "hint":"先肯定我们同意了，再把不停车作为同意的内容。","why":"我们同意不在这里停车。否定词放在表示停车的那一组前面。"},
    {"prompt":"需要买什么？","sentence":"We need a lamp, not a desk.","options":["灯","书桌","两样都要"],"answer":"灯",
      "hint":"把否定词后面那一项先排除掉。","why":"我们需要一盏灯，不是书桌。被排除的是书桌，灯仍然需要。"},
    {"prompt":"请圈出被排除的完整时间部分，带上否定词。","sentence":"Call me on Monday, not on Sunday.","kind":"span","answer":"@4-6",
      "hint":"把否定词、介词和星期几一起找出来。","why":"星期一给我打电话，星期天别打。否定只落在后一个时间上。"},
    {"prompt":"管理员只写了这句，哪项是有把握的记录？","sentence":"The shop didn’t open yesterday.","options":["店员生病","商店永久关闭","昨天没有营业"],"answer":"昨天没有营业",
      "hint":"别把没有营业的原因或期限也加进去。","why":"这家店昨天没有开门。这句只否定昨天营业，不能由此推断原因和今后的安排。"}
  ],
  L03:[
    {"prompt":"有人打算触碰展品，哪种回应符合规则？","sentence":"You must not touch the paintings.","options":["不能碰","可以碰","只是不要求碰"],"answer":"不能碰",
      "hint":"注意这里的否定词和表示必须的小词连起来表示什么。","why":"不准触摸画作。这条是禁令，不给参观者自己决定碰不碰的选择。"},
    {"prompt":"两人只有一位带了笔。仅按这条通知判断，谁违反了规定？","sentence":"You don’t have to bring a pen.","options":["带笔的人","没带笔的人","两人都没有"],"answer":"两人都没有",
      "hint":"如果只是不要求，能不能断言另一种做法就违规？","why":"不用带笔。它没有强制带，也没有禁止带，所以两人的做法都不违反这一条。"},
    {"prompt":"米娅不必排队，补全句子。","sentence":"Mia doesn’t ___ wait in line.","options":["has to","have to","had to"],"answer":"have to",
      "hint":"前面的助动词已经表示人称，后面保持什么形式？","why":"米娅不必排队。第三人称单数已经体现在否定助动词上，后面用原形。"},
    {"prompt":"这串钥匙是新的，你的那串已经用了十年。朋友说这句是在做什么？","sentence":"These can’t be yours.","options":["不许你拿","判断不可能是你的","要求你归还"],"answer":"判断不可能是你的",
      "hint":"钥匙的新旧是一个线索，还是一条命令？","why":"这不可能是你的钥匙。朋友从钥匙的新旧判断归属，排除了是你的这种可能。"},
    {"prompt":"门上要写「禁止拍照」，选意思合适的一组。","sentence":"You ___ take photos here.","options":["don’t have to","might","mustn’t"],"answer":"mustn’t",
      "hint":"想想是不是还允许自己选择要不要拍。","why":"这里禁止拍照。表示禁令的词后直接接拍照的动作原形。"}
  ],
  L04:[
    {"prompt":"看见地上湿漉漉，他推测昨晚下过雨。圈出完整动词组。","sentence":"It must have rained last night.","kind":"span","answer":"@1-3",
      "hint":"带上推测的小词和后面两部分，时间留在外面。","why":"昨晚一定下过雨。说话人是从眼前的迹象回头推测。"},
    {"prompt":"只想说有可能忘了，还不太确定。选更合适的表达。","sentence":"She ___ forgotten the date.","options":["must have","might have"],"answer":"might have",
      "hint":"两种都回看过去。这次想给其他解释留出更多余地。","why":"她可能是忘了日期。说话人只是提出一种可能，还留有其他解释。"},
    {"prompt":"快递员还没回复。按计划写下这句，能确认包裹丢了吗？","sentence":"The parcel should have arrived by noon.","options":["能，确定丢了","能，确定已签收","不能，仍需核对"],"answer":"不能，仍需核对",
      "hint":"预计的期限能代表签收记录吗？","why":"按理包裹中午前就该到了。只有预期，没有签收或丢失的明确证据。"},
    {"prompt":"文件没保存就关机，事后这样说是在表达什么？","sentence":"I should have saved the file.","options":["反省当时的做法","承诺今后会保存","解释没保存的原因"],"answer":"反省当时的做法",
      "hint":"结合前面的失误，这里说的是哪种更好的做法？","why":"我本该保存文件。这是对自己先前做法的反省。"}
  ],
  D07:[
    {"prompt":"圈出修理自行车的人名。","sentence":"The bike was fixed by Leo.","answer":"@5",
      "hint":"找表示由谁做的那一部分，别选被修的东西。","why":"自行车是利奥修好的。主语是自行车，实际动手的人在后面。"},
    {"prompt":"两张门票昨天已经售出。补全动词组。","sentence":"Two tickets ___ yesterday.","options":["were sold","was sold","were sell"],"answer":"were sold",
      "hint":"先看时间和票数，再找出售的过去分词。","why":"两张票昨天被卖掉了。用复数过去式，再接出售的过去分词。"},
    {"prompt":"图书馆每晚都会锁门，按现在的常规描述。","sentence":"The door ___ every night.","options":["is locked","are locked","is lock"],"answer":"is locked",
      "hint":"一扇门，平时的安排。看看哪个选项最后用了过去分词。","why":"每天晚上都会锁门。主语是一扇门，用现在的单数形式，后面接锁上的过去分词。"},
    {"prompt":"通知里有哪个信息还需要询问？","sentence":"The invitation was sent to Anna on Friday.","options":["寄给谁","星期几寄的","是谁寄的"],"answer":"是谁寄的",
      "hint":"把时间、收件人和寄件人分开核对。","why":"邀请函周五寄给了安娜。知道收件人和日期，但通知没写是谁寄的。"},
    {"prompt":"从照片说起，保留拍摄者，把完整句子排好。","sentence":"这些照片是米娅拍的。","kind":"order","pieces":["taken","by Mia.","The photos","were"],"answer":"The photos were taken by Mia.","reading":"The photos were taken by Mia.",
      "hint":"先放被拍的照片，再说动作，最后交代是谁拍的。","why":"这些照片是米娅拍的。说话的起点换成了照片，拍照的人仍是米娅。"}
  ],
  D08:[
    {"prompt":"哪条是每天都会发生的流程？","sentence":"The screen has been cleaned.\nThe screen is cleaned every morning.","options":["第一条","第二条"],"answer":"第二条","reading":"The screen has been cleaned.","echo":"The screen is cleaned every morning.",
      "hint":"找找重复的时间和描述惯例的动词。","why":"第一条说屏幕已经清洁过了。第二条说每天早上都清洁屏幕，是惯例。"},
    {"prompt":"圈出整个表示「已经被安装」的动词组。","sentence":"The lights have been installed upstairs.","kind":"span","answer":"@2-4",
      "hint":"从表示完成的助动词开始，读到安装的动作就停。","why":"楼上这些灯已经装好了。最前面表示完成，中间连接被动，最后交代安装这个动作。"},
    {"prompt":"电子设备必须关掉。选合适的形式。","sentence":"All phones must ___ switched off.","options":["been","are","be"],"answer":"be",
      "hint":"紧跟情态动词的动词要用什么形式？","why":"所有手机都必须关机。情态动词后接原形，接着用过去分词表达被关掉。"},
    {"prompt":"从这句检查记录本身，能确认什么？","sentence":"The brakes have been tested.","options":["已经做了测试","一定合格","一定不合格"],"answer":"已经做了测试",
      "hint":"仔细区分做了测试和测试的结果。","why":"刹车已经测试过了。这件事做了，可要知道是不是合格，还需要看结果。"},
    {"prompt":"昨天的要求已落实。请按现在完成时的被动写一条新记录。","sentence":"The cameras ___ repaired.","options":["must be","have been","has been"],"answer":"have been",
      "hint":"摄像机有好几台。这次写的是进度，不是要求。","why":"这些摄像机已经修好了。复数主语配合表示完成的助动词，后面接被动的部分。"}
  ],
  U03:[
    {"prompt":"这句里收到证书的人是谁？","sentence":"Anna was given a certificate by Tom.","options":["汤姆","安娜","没有交代"],"answer":"安娜",
      "hint":"主语是收到证书的人还是颁发证书的人？","why":"安娜从汤姆那里收到了一张证书。这里从收到的人说起，汤姆是发证书的人。"},
    {"prompt":"调整词序，从票说起，说明票交给了本。","sentence":"两张票交给了本。","kind":"order","pieces":["were given","Two tickets","to Ben."],"answer":"Two tickets were given to Ben.","reading":"Two tickets were given to Ben.",
      "hint":"先放票，再用表示给谁的小词引出本。","why":"两张票交给了本。从东西说起，要保留表示给谁的那一部分。"},
    {"prompt":"圈出「得到照看」的完整被动动词组，包含搭配里的小词。","sentence":"The animals were looked after by two students.","kind":"span","answer":"@2-4",
      "hint":"从构成被动的动词开始，带齐表示照看的两个词。","why":"这些动物由两名学生照看。完整的被动表达要把照看这组词全留下。"},
    {"prompt":"从收件人说起，补出 give 的过去分词。","sentence":"I was ___ a map.","options":["gave","give","given"],"answer":"given",
      "hint":"原形、过去式和过去分词在这个动词里各不一样。","why":"我收到了一张地图。表示被动，最后要接给的过去分词，用第三种形式。"}
  ],
  U04:[
    {"prompt":"摄影记录写了谁完成的动作。哪部分交代执行者？","sentence":"The door was locked by a student.","kind":"span","answer":"@4-6",
      "hint":"把引出动作执行者的词和人的整个称呼一起选上。","why":"门是一位学生锁上的。这里说明了执行者，叙述的重点是锁门这件事。"},
    {"prompt":"早上来拿书，只看到眼前的状况。哪种理解更贴切？","sentence":"The library was still closed.","options":["图书馆仍没开门","我亲眼看到有人锁门","我知道谁关了门"],"answer":"图书馆仍没开门",
      "hint":"看看表示仍然的小词，话里出现关门的人了吗？","why":"图书馆仍然关着。这句描写看到的状态，说话人未必看到了关门的过程。"},
    {"prompt":"没有其他上下文，能确定这句话在记录锁门动作吗？","sentence":"The door was locked.","options":["一定在记动作","一定在讲状态","还得看上下文"],"answer":"还得看上下文",
      "hint":"试着把它分别放到值班报告和现场描述里。","why":"这句可以说门被锁上了，也可能只说门锁着。需要前后的信息来判断。"}
  ],
  K08:[
    {"prompt":"公告能让你确定什么？","sentence":"Not all seats are free.","options":["至少有一个座位不空","一个空位都没有","一半座位空着"],"answer":"至少有一个座位不空",
      "hint":"先想想这句话一定排除了哪一种情况。","why":"并非所有座位都空着。至少有一个不空，但不能确定到底空了几个。"},
    {"prompt":"抽查八个包裹。能填进「破损数」的是哪个数字？","sentence":"None of the eight parcels were damaged.","options":["八","无法确定","零"],"answer":"零",
      "hint":"表示一个也没有的说法，范围包括几个包裹？","why":"八个包裹没有一个破损。破损数可以明确填零。"},
    {"prompt":"只按字面能断定一定有人同意吗？","sentence":"Not everyone agreed.","options":["至少两人同意","还不能确定","全都同意"],"answer":"还不能确定",
      "hint":"有没有直接说某个人同意了？","why":"并非每个人都同意。常常暗示部分人同意，但如果要求严格依据，能确定的只是有人没同意。"},
    {"prompt":"确认四盏灯一盏都不亮。选最明确的开头。","sentence":"___ the four lights are on.","options":["None of","Not all"],"answer":"None of",
      "hint":"希望对方听完就知道亮灯数为零。","why":"四盏灯没有一盏亮着。要表达清楚一个也没有，用这一组更合适。"},
    {"prompt":"只圈出合起来表示「并非所有」的部分。","sentence":"Not all the buses stop here.","kind":"span","answer":"@0-1",
      "hint":"把否定词和它否定的范围一起圈进来。","why":"并非所有公交车都停这里。否定的是所有车都停这个说法，不等于没有车在此停靠。"}
  ],
  K09:[
    {"prompt":"常见前面加否定前缀，词义如何变化？","sentence":"This error is uncommon.","options":["这个错误不常见","这个错误常见","从没发生过"],"answer":"这个错误不常见",
      "hint":"看词的开头有没有表示否定的一小段。","why":"这种错误不常见。词头改变了常见的意思，但并不表示从未发生。"},
    {"prompt":"没有更多背景，选最贴近原话的评语。","sentence":"Such requests are not unusual.","options":["这类请求极其稀有","这类请求并不罕见","人人都会提这种请求"],"answer":"这类请求并不罕见",
      "hint":"否定不寻常，能不能直接推出每个人都会这么做？","why":"这类请求并不罕见。先理解不寻常，再读外面的否定，别擅自扩大到人人如此。"},
    {"prompt":"只凭这句，能为参加活动的人保证胜利吗？","sentence":"Winning is not impossible.","options":["肯定能赢","根本没机会","只能说有机会"],"answer":"只能说有机会",
      "hint":"排除不可能，和保证一定会发生，是不是一回事？","why":"获胜并非不可能。说话人留出了获胜的可能，没有作出保证。"}
  ],
  K10:[
    {"prompt":"什么记录和这句话相容？","sentence":"Ben rarely eats out.","options":["一日三餐都在外面","偶尔在外面吃","每次吃饭都在外面"],"answer":"偶尔在外面吃",
      "hint":"别把很少理解成习惯性地经常做。","why":"本很少在外面吃饭。偶尔在外面吃一次，跟这句话可以同时成立。"},
    {"prompt":"圈出合起来表示「几乎从不」的部分。","sentence":"We hardly ever watch TV.","kind":"span","answer":"@1-2",
      "hint":"找描述看电视频率的那一组，不要带上动作。","why":"我们几乎从不看电视。这两个词合在一起说明频率很低。"},
    {"prompt":"还有些水可以泡茶，想突出还剩一点。","sentence":"There is ___ water left. Let’s make tea.","options":["little","a little","many"],"answer":"a little",
      "hint":"注意下一步还打算泡茶。","why":"还有一点水，我们来泡茶吧。愿意拿来泡茶，重点在还有一些可用。"},
    {"prompt":"会议马上开始，负责人想说几乎没时间提问了。","sentence":"We have ___ time for questions.","options":["little","a little","a few"],"answer":"little",
      "hint":"想传达不足，后面还是不可数的时间。","why":"我们几乎没有时间提问了。这里强调剩下的时间太少。"},
    {"prompt":"哪项最符合原话？","sentence":"A little bird landed on the table.","options":["桌上剩了一点鸟食","几乎没有鸟","一只小鸟落在桌上"],"answer":"一只小鸟落在桌上",
      "hint":"先看它后面是不是一种能一只只数的动物。","why":"一只小鸟落在了桌上。这里的小是在形容鸟的大小，不在表示剩了多少。"}
  ]
};
