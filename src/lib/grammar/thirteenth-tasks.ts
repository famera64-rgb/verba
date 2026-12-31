import type {Exercise} from "./recorded-lesson";
import type {ThirteenthUnit} from "./thirteenth";

// The order of options is part of the saved lesson version.
export const thirteenthTasks:Record<ThirteenthUnit,Exercise[]>={
  A09:[
    {"prompt":"圈出提供的第二样东西，带上描述它的词。","sentence":"We offer water and hot tea.","kind":"span","answer":"@4-5",
      "hint":"温度也说明了提供哪种茶。","why":"我们提供水和热茶。右边回答提供什么，要把热和茶放在一起。"},
    {"prompt":"后面的收钱工作交给谁？","sentence":"Nina sells tickets and collects the money.","options":["Nina","买票的人","另一个人"],"answer":"Nina",
      "hint":"读到收钱以前，有新的人接手动作吗？","why":"妮娜卖票并收钱。中间没有换人，两个动作都属于妮娜。"},
    {"prompt":"连词右边的完整分句是哪一段？","sentence":"The rain stops and the crowd moves outside.","kind":"span","answer":"@4-7",
      "hint":"找到第二件事里的人，再把他们去了哪儿读完。","why":"雨停了，人群走到外面。后面另有主语，是人群在移动。"},
    {"prompt":"访客只选一种交通方式。填表示选择的词。","sentence":"Would you like to walk ___ take a bus?","options":["and","but","or"],"answer":"or",
      "hint":"两种方式只用一种。","why":"你想走路还是坐公交车？这里连着两个可以选择的动作。"},
    {"prompt":"要强调出乎意料的反差，用哪一个？","sentence":"The room is small, ___ it feels bright.","options":["or","but","if"],"answer":"but",
      "hint":"前面讲地方小，后面讲依然明亮。","why":"房间虽小，却让人觉得明亮。后面的感受和前面形成转折。"}
  ],
  A10:[
    {"prompt":"圈出介词后表示时间的完整名词短语，不含介词。","sentence":"We met after the final game.","kind":"span","answer":"@3-5",
      "hint":"要带上说的是哪一场。","why":"我们在决赛后见了面。最后那场比赛合在一起，是介词后的名词短语。"},
    {"prompt":"这里的 before 作什么用？","sentence":"Call me before your train leaves.","options":["名词","介词","从属连词"],"answer":"从属连词",
      "hint":"看你的火车后面还有没有属于它的动作。","why":"火车开走前给我打电话。火车和开走构成主谓，前面用从属连词引出这件事。"},
    {"prompt":"圈出整段时间从句，包含连接词。","sentence":"After the lights went out, everyone sat down.","kind":"span","answer":"@0-4",
      "hint":"灯发生了什么？读完再回到大家。","why":"灯熄灭以后，大家坐了下来。从表示时间的连接词到灯熄灭是一个完整的从句。"},
    {"prompt":"仅看 after 领的部分，后面接什么？","sentence":"After our long walk, we rested.","options":["名词短语","完整分句","两个动作"],"answer":"名词短语",
      "hint":"先认清休息的是谁，那个主语属于哪一部分。","why":"长时间散步后，我们休息了。这里的散步是个名词，休息属于后面的主要陈述。"},
    {"prompt":"要明确说「会议开始前」，哪种填法能补出一组主谓？","sentence":"Please sit down before ___.","options":["the meeting","the meeting starts","the first meeting"],"answer":"the meeting starts",
      "hint":"在会议这个名称后，还要读到发生了什么。","why":"请在会议开始前坐下。填入会议开始，才有自己的主语和谓语。"}
  ],
  E01:[
    {"prompt":"圈出描述我们做了什么的主句。","sentence":"When the shop opened, we bought some bread.","kind":"span","answer":"@4-7",
      "hint":"开门提供时间，接下来要保留买了什么。","why":"商店开门时，我们买了些面包。人、买的动作和买的东西都属于主句。"},
    {"prompt":"圈出完整的时间从句。","sentence":"The children cheered when the show ended.","kind":"span","answer":"@3-6",
      "hint":"从连接词起读到演出怎么了。","why":"演出结束时，孩子们欢呼起来。后半段从表示时间的连接词开头，交代欢呼发生在什么时候。"},
    {"prompt":"这句话给出的原因是什么？","sentence":"Because the path was wet, we walked slowly.","options":["我们走得慢","小路很湿","我们太累了"],"answer":"小路很湿",
      "hint":"先确定表示原因的连接词在哪儿。","why":"小路很湿，所以我们走得慢。开头的从句给出走得慢的理由。"},
    {"prompt":"按课上方法划分，这句话有几组主谓？","sentence":"I was reading when Dad called.","options":["一组","三组","两组"],"answer":"两组",
      "hint":"正在读这几个词合起来说明同一个动作。","why":"爸爸打来电话时，我正在看书。我在看书是一组，爸爸打电话是另一组。"},
    {"prompt":"在常规完整句中，哪一项能独立交代原句的主要事件？","sentence":"When the wind stopped, the children went home.","options":["The children went home.","When the wind stopped.","Went home."],"answer":"The children went home.","reading":"When the wind stopped, the children went home.",
      "hint":"把两组分开，看哪一组说完之后不必再等主要事件。","why":"风停后，孩子们回家了。孩子们回家这件事可以独立成句。"}
  ],
  E02:[
    {"prompt":"谁来关窗？","sentence":"One student turns off the fan, and the teacher closes the windows.","options":["一名学生","老师","没有说明"],"answer":"老师",
      "hint":"先看关窗的动作有没有自己的主语。","why":"一名学生关风扇，老师关窗户。老师是第二个分句自己的主语。"},
    {"prompt":"圈出并列连词后面的完整分句。","sentence":"The doors opened, and the guests walked in.","kind":"span","answer":"@4-7",
      "hint":"从第二件事里的人开始，进来的方向词也在里面。","why":"门开了，客人走了进来。客人走进来构成完整的一边。"},
    {"prompt":"这句话怎样组织两条信息？","sentence":"It was cold, but the children played outside.","options":["时间从句","原因从句","并列并带转折"],"answer":"并列并带转折",
      "hint":"两边能各自陈述吗？后面是不是有点出乎意料？","why":"天气冷，孩子们却在外面玩。两边都能独立成立，中间表示转折。"},
    {"prompt":"圈出用来交代时间的整个部分。","sentence":"When the curtain rose, everyone clapped.","kind":"span","answer":"@0-3",
      "hint":"在大家鼓掌前读完帷幕发生的变化。","why":"幕布升起时，大家鼓起掌来。开头带着连接词的一段提供时间。"},
    {"prompt":"把前后两件事作为平级消息相加，用哪个词？","sentence":"We packed the boxes, ___ the driver loaded the van.","options":["and","because","when"],"answer":"and",
      "hint":"不要把其中一件事变成另一件的原因或时间。","why":"我们装好箱子，司机把货搬上车。两个分句各有主语，并排报告不同的工作。"}
  ],
  E03:[
    {"prompt":"点出叫出租车的人。","sentence":"Sara waved to Kim and called a taxi.","answer":"@0",
      "hint":"挥手是向谁挥的？接着叫车时，有人接手吗？","why":"萨拉朝金挥了挥手，叫了辆出租车。挥手和叫车的都是萨拉。"},
    {"prompt":"从第二个动作的动词开始，圈到这个动作结束。","sentence":"The boy stood up and opened the window.","kind":"span","answer":"@5-7",
      "hint":"别把站起来的一部分或中间的连词圈进去。","why":"男孩站起身，打开了窗。第二组从打开开始，要带上窗户。"},
    {"prompt":"谁拍了照片？","sentence":"Jo found a map, and her younger brother took a photo.","options":["Jo","她弟弟","两个人都拍了"],"answer":"她弟弟",
      "hint":"拍照这个动作前面有自己的主语吗？","why":"乔找到了一张地图，她弟弟拍了张照片。后面的分句由弟弟做主语。"},
    {"prompt":"是谁慢慢关上书？","sentence":"The reader smiled and slowly closed the book.","options":["读者","作者","没说"],"answer":"读者",
      "hint":"慢慢地说明方式，能单独指一个人吗？","why":"读者笑了笑，慢慢合上了书。说明方式的词没有引入新的人。"},
    {"prompt":"排成一句话，表示我们检查了名单又给客人打了电话。","sentence":"检查名单，再打电话","kind":"order","pieces":["and","called the guests.","We","checked the list"],"answer":"We checked the list and called the guests.","reading":"We checked the list and called the guests.",
      "hint":"两个动作都由我们做，连词放在两项工作中间。","why":"我们检查了名单，又给客人打了电话。两项工作只需要在开头交代一次主语。"}
  ],
  E04:[
    {"prompt":"圈出购买的第一项，带上数量、材质。","sentence":"I bought six paper cups and a pen.","kind":"span","answer":"@2-4",
      "hint":"先找第一件东西的名称，向前带上它的两项说明。","why":"我买了六个纸杯和一支笔。从六个到纸杯，数量和材质都要带上。"},
    {"prompt":"哪一个词同时受到前面两个形容词的修饰？","sentence":"She chose a soft and warm blanket.","answer":"@6",
      "hint":"柔软和暖和说的是什么东西？","why":"她选了一条柔软又暖和的毯子。两个形容词都在说明毯子的特点。"},
    {"prompt":"应当发出几箱果汁？","sentence":"Send one box of tea and four boxes of juice.","options":["一箱","五箱","四箱"],"answer":"四箱",
      "hint":"从连接词后面开始读果汁这一项。","why":"寄一箱茶和四箱果汁。果汁有自己的数量，不用加上前面的茶。"},
    {"prompt":"圈出第二件货物的完整描述。","sentence":"We received a desk and a large wooden chair.","kind":"span","answer":"@5-8",
      "hint":"从第二个表示一件的词开始，到实际的物品名称结束。","why":"我们收到一张书桌和一把大木椅。大小和材质都要和椅子放在一起。"},
    {"prompt":"这里的 and 连接什么？","sentence":"The cook washed the carrots and the potatoes.","options":["两组宾语","两个动作","两个分句"],"answer":"两组宾语",
      "hint":"洗这个动作出现几次？动作的对象是什么？","why":"厨师洗了胡萝卜和土豆。后面两组都是洗的对象，共用一个动词。"}
  ],
  E05:[
    {"prompt":"通知要求两件都带，第一空填什么？","sentence":"Bring ___ a pen and a notebook.","options":["either","neither","both"],"answer":"both",
      "hint":"看看后面的搭档是哪个词。","why":"笔和笔记本都要带。后面已经出现表示并列的词，前面要明确两样都带。"},
    {"prompt":"圈出可选的第一种完整活动，不含连接词。","sentence":"We can either visit the museum or walk by the river.","kind":"span","answer":"@3-5",
      "hint":"从动作开始，到参观的地方结束。","why":"我们可以参观博物馆，也可以沿河散步。第一种选择要包括参观和它的对象。"},
    {"prompt":"现场有什么能用？","sentence":"Neither the printer nor the scanner works.","options":["只能打印","两台都不能用","都能用"],"answer":"两台都不能用",
      "hint":"认清成对的两个词，它们把两项都包括进来还是都排除了？","why":"打印机和扫描仪都坏了。两个连接词合在一起，否定了两项。"},
    {"prompt":"把两处取票地点列作选择。","sentence":"Collect your ticket either downstairs ___ at the gate.","options":["or","and","nor"],"answer":"or",
      "hint":"在第一处地点前找另一半。","why":"在楼下或门口取票。前面的词引出选择，后面要配上表示或者的词。"},
    {"prompt":"圈出两个动作中第二个动作及对象。","sentence":"The club both teaches music and lends instruments.","kind":"span","answer":"@6-7",
      "hint":"教音乐是第一项，第二项借出什么？","why":"俱乐部既教音乐也出借乐器。后一组要带上乐器这个对象。"}
  ],
  E06:[
    {"prompt":"会议记录要保留哪一天？","sentence":"We’ll meet not on Friday but on Monday.","options":["周一","周五","周一和周五"],"answer":"周一",
      "hint":"要找更正后采用的日期。","why":"我们周一见面，不是周五。周五被否定，后面给出的周一才是见面日期。"},
    {"prompt":"请圈出实际采用的完整交通方式，保留冠词。","sentence":"We took the train rather than the plane.","kind":"span","answer":"@2-3",
      "hint":"所选的方式在表示取舍的短语前面。","why":"我们坐的是火车，没有坐飞机。被选中的是前一项。"},
    {"prompt":"要明确更正「蓝色」这条记录，用哪一项？","sentence":"The sign is not blue ___ green.","options":["or","nor","but"],"answer":"but",
      "hint":"前面否定蓝色，后面要肯定绿色。","why":"标牌是绿色的，不是蓝色的。这个词把更正后的颜色带出来。"},
    {"prompt":"能否据此推断电话坏了？","sentence":"She sent a message rather than calling.","options":["一定坏了","不能确定","一定没坏"],"answer":"不能确定",
      "hint":"说她采取了什么方式，等于告诉你电话的状况吗？","why":"她选择发消息，没有打电话。句中没有说明她选择这种方式的原因。"}
  ],
  E07:[
    {"prompt":"分号在这里隔开什么？","sentence":"I made the soup; Kim set the table.","options":["两个相关的完整分句","两个地名","姓名和身份"],"answer":"两个相关的完整分句",
      "hint":"分别读两边，各有谁在做什么？","why":"我煮了汤，金摆好了餐具。两边各有主语和动作，都是完整分句。"},
    {"prompt":"这份行程写了几个城市？","sentence":"We visited Bath, England; Cork, Ireland; and Paris, France.","options":["六个","两个","三个"],"answer":"三个",
      "hint":"一个城市和它后面的地名算一组。","why":"我们去了英格兰的巴斯、爱尔兰的科克和法国的巴黎。两处分号把行程分成三项。"},
    {"prompt":"冒号之后在做什么？","sentence":"I had one worry: the van was too small.","options":["交代第二个担心","具体说明担心什么","列出两种车"],"answer":"具体说明担心什么",
      "hint":"前面说只有一个担心。","why":"我担心的是厢式车太小。冒号后面把那一个顾虑具体说出来了。"},
    {"prompt":"圈出冒号后列的全部东西。","sentence":"We need two tools: a pen and a ruler.","kind":"span","answer":"@4-8",
      "hint":"保留两个物品和中间的连词。","why":"我们需要两样工具，一支笔和一把尺子。冒号后两样都属于清单。"}
  ],
  E08:[
    {"prompt":"按上文补全第二个人的工作。","sentence":"Tom packed the cups, and Sara ___ the plates.","options":["bought","packed","washed"],"answer":"packed",
      "hint":"按照原句中已经出现的动作补，不添加新的工作。","why":"汤姆装了杯子，萨拉装了盘子。对照清单里省去的也是打包。"},
    {"prompt":"谁在厨房？","sentence":"Dad was in the garden, and Kim in the kitchen.","options":["Dad","Kim","两个人"],"answer":"Kim",
      "hint":"后半句话里，地点前面是谁？","why":"爸爸在花园里，金在厨房里。金和厨房配成一组，中间省去了表示所在位置的动词。"},
    {"prompt":"把后半句单独说完整，填对应的动词。","sentence":"They play chess, and Leo ___ tennis.","options":["plays","play","playing"],"answer":"plays",
      "hint":"按平时的爱好来读，想想一个人时的词尾。","why":"他们下棋，利奥打网球。还原后主语是利奥，动词要用第三人称单数。"},
    {"prompt":"这句话最自然的读法是什么？","sentence":"We need cups and spoons.","options":["我们只需要杯子","两个人各要一样","我们需要两样东西"],"answer":"我们需要两样东西",
      "hint":"后面有没有另一组人和物的对应关系？","why":"我们需要杯子和勺子。后面只有第二样物品，两个宾语共用前面的动词。"},
    {"prompt":"后半句还原后是哪一句？","sentence":"One group chose jazz, and another folk music.","options":["Another chose folk music.","Another chose jazz.","One group played folk music."],"answer":"Another chose folk music.","reading":"One group chose jazz, and another folk music.","echo":"Another chose folk music.",
      "hint":"保持后面那组人的选择，不要改成表演。","why":"一组选了爵士，另一组选了民乐。借回的是选择，音乐种类仍按原来的分工。"}
  ],
  E09:[
    {"prompt":"只有这行广告，桌子的新旧能判断吗？","sentence":"Used chairs and tables for sale.","options":["桌子一定用过","桌子一定全新","桌子的新旧待确认"],"answer":"桌子的新旧待确认",
      "hint":"试试把表示二手的词只放在椅子前，再把它分给两项。","why":"二手椅子和桌子出售。单看这一句，二手可以只说椅子，也能把桌子一起算上。"},
    {"prompt":"哪一个词能确认自行车也是新的？","sentence":"New cars and bikes. All bikes are new.","answer":"@7",
      "hint":"先看单独说明自行车的那一句，找陈述具体状态的词。","why":"新车和自行车。所有自行车都是新的。后一句直接说明自行车是新的，消除了前一句的歧义。"},
    {"prompt":"已经确认两样都免费。哪种写法明确把免费说了两遍？","sentence":"给演出和讲座写说明","options":["Free shows and talks.","Free shows and free talks.","Free shows and paid talks."],"answer":"Free shows and free talks.","reading":"Free shows and free talks.",
      "hint":"观察第二项前有没有再次写出它的价格条件。","why":"免费演出和免费讲座。重复关键的形容词，读者就不必猜第二项是否收费。"},
    {"prompt":"这家店的帽子是什么颜色？","sentence":"Red bags and hats. Every hat is white.","options":["红色","白色","没法知道"],"answer":"白色",
      "hint":"第二句有没有把帽子单独说清？","why":"红色的包和帽子。每顶帽子都是白色。所以第一句里的红色只说包。"},
    {"prompt":"任务是核对周末活动。哪一件事还需要问清？","sentence":"Weekend classes and workshops.","options":["课程是否在周末","是否有工作坊","工作坊是否也在周末"],"answer":"工作坊是否也在周末",
      "hint":"第一项前有时间说明，想想这个时间是否必然覆盖另一项。","why":"周末课程和工作坊。光看标题，工作坊究竟是不是也排在周末，还需要核对。"}
  ],
  E10:[
    {"prompt":"在两项职责中，点出形式需要修订的那个词。","sentence":"We will welcome guests and checking tickets.","answer":"@5","reading":"We will welcome guests and check tickets.",
      "hint":"分别试着把两项接到我们将要后面。","why":"我们将接待来宾并验票。验票也要跟在将要后面，所以检查这个动词用原形。"},
    {"prompt":"补齐另一项工作。","sentence":"The task involves reading notes and ___ emails.","options":["answer","to answer","answering"],"answer":"answering",
      "hint":"前面的涉及要求用什么形式表示活动？","why":"这项任务包括阅读笔记和回复邮件。两项作为涉及的活动，回复要和阅读一样，带上相同的三个词尾字母。"},
    {"prompt":"要保留在大厅的地点，怎么处理最合适？","sentence":"We can sing and play music in the hall.","options":["保留原句","去掉地点","把 play 换成 playing"],"answer":"保留原句",
      "hint":"把能唱歌和能演奏分别读一次，地点妨碍衔接吗？","why":"我们可以唱歌，也可以在大厅里演奏音乐。两个动作都能接在前面的情态动词后，长短不同也可以。"},
    {"prompt":"安排先搬箱子，再清扫房间。挑出形式和意思都合适的写法。","sentence":"We will move the boxes and ___.","options":["cleaning the room","clean the room","lock the room"],"answer":"clean the room",
      "hint":"既要能接在将要后面，又要保留清扫这项工作。","why":"我们会搬箱子和打扫房间。锁门虽然形式能接上，做的事却变了。"}
  ],
  K03:[
    {"prompt":"比较昨天的练习时间，补出替代前面动作的词。","sentence":"I practiced longer than Ana ___.","options":["did","do","does"],"answer":"did",
      "hint":"检查第一个动作说的是哪一天。","why":"我比安娜练习的时间长。两个人昨天都练习了，用过去的形式把这个动作代回来。"},
    {"prompt":"比较的是哪两种数量？","sentence":"We sold more tickets than maps.","options":["两队的票数","卖出的票和地图","卖票和买票的人数"],"answer":"卖出的票和地图",
      "hint":"地图是出售的商品，还是卖东西的人？","why":"我们卖的票比地图多。两次都在说我们卖出了多少，变化的是商品。"},
    {"prompt":"要说「我比本更常给乔打电话」，最后应保留哪一组？","sentence":"I call Jo more often than ___.","options":["I call Ben","Ben does","I do"],"answer":"Ben does",
      "hint":"第二个打电话的人是谁？对方仍然是乔。","why":"我比本更常给乔打电话。保留本作主语，再用助动词代回打电话给乔这件事。"},
    {"prompt":"说平时的阅读量，补出适合第三人称单数的形式。","sentence":"We usually read more than Nina ___.","options":["did","do","does"],"answer":"does",
      "hint":"这次讲习惯，后面只有妮娜一个人。","why":"我们平时比妮娜读得多。一般现在时，后面的替代词配合妮娜用第三人称单数。"}
  ],
  K05:[
    {"prompt":"温度升高时，奶茶卖得怎样？","sentence":"The hotter it gets, the less milk tea we sell.","options":["卖得更多","没有变化","卖得更少"],"answer":"卖得更少",
      "hint":"后半句里，变化的是售出的量。","why":"天越热，我们卖的奶茶越少。天气往热的方向变，销量却在减少。"},
    {"prompt":"在第一部分，从开头圈到具体数量对应的名词。","sentence":"The more pages I read, the more words I learn.","kind":"span","answer":"@0-2",
      "hint":"别只选更多，还要包括读的什么东西。","why":"我读的页数越多，学到的词就越多。第一边增加的是页数。"},
    {"prompt":"想说「车越少，街道越安静」，空里填什么？","sentence":"The ___ cars there are, the quieter the street is.","options":["fewer","less","more"],"answer":"fewer",
      "hint":"车能不能一辆辆地数？","why":"车辆越少，街道越安静。可数名词车用了复数，比较个数的减少。"},
    {"prompt":"按「越早出发，越早到达」排成一句。","sentence":"出发时间与到达时间","kind":"order","pieces":["we arrive.","the sooner","The earlier","we leave,"],"answer":"The earlier we leave, the sooner we arrive.","reading":"The earlier we leave, the sooner we arrive.",
      "hint":"先放出发这一边，两边的比较级前都带同一个小词。","why":"我们出发越早，到达得越早。先说出发时间的变化，后面接到达时间的变化。"}
  ],
  U05:[
    {"prompt":"昨天两位不同的人一起到场，填哪一个？","sentence":"Lily and Roy ___ here yesterday.","options":["was","is","were"],"answer":"were",
      "hint":"看是两个共同的主语，还是只选其中一人。","why":"莉莉和罗伊昨天都在这里。两个人共同作主语，过去时用复数形式。"},
    {"prompt":"看清谁是主要陈述的对象。","sentence":"The coach, together with the players, ___ outside now.","options":["are","is","am"],"answer":"is",
      "hint":"先放轻陪同信息，领头的是教练，还是队员们？","why":"教练和队员们在外面。主语是教练一个人，所以动词用单数。"},
    {"prompt":"二选一，两个选项各是一人。","sentence":"Either Jack or Jill ___ the key.","options":["have","has","having"],"answer":"has",
      "hint":"两边各指一个人，并没有说两人共同拿着。","why":"钥匙在杰克或吉尔其中一人那里。两个选项都是单数，谓语也用单数。"},
    {"prompt":"圈出决定动词形式的主语，不含陪同说明。","sentence":"The nurse, together with the doctors, was busy.","kind":"span","answer":"@0-1",
      "hint":"逗号之间提供陪同信息，别把它并入主语。","why":"护士和医生们都很忙。句子的主语只有前面的护士，所以用了单数的过去式。"}
  ],
  U06:[
    {"prompt":"作为单独的正式公告，哪一条还在等主句？","sentence":"A  The pool is closed.\nB  Because the pool is closed.\nC  Use the other pool.","options":["A","B","C"],"answer":"B","reading":"Because the pool is closed, please use the other pool.",
      "hint":"报告事实、给出命令都能独立成句。哪一句只给了原因？","why":"因为泳池关闭。只交代原因，还缺少主要陈述，可以接上请使用另一个泳池。"},
    {"prompt":"这句话可以单独作为指示牌吗？","sentence":"Keep the door closed.","options":["可以，是完整指令","不可以，缺地点","不可以，缺写出的主语"],"answer":"可以，是完整指令",
      "hint":"对读者发出要求时，听话的人通常不用写出来。","why":"请保持门关闭。这是完整的祈使句。没有单独写出主语，不等于句子残缺。"},
    {"prompt":"选一条没有逗号拼接或残句问题的通知。","sentence":"A  The bus is full, wait here.\nB  Because the bus is full.\nC  The bus is full. Wait here.","options":["A","B","C"],"answer":"C","reading":"The bus is full. Wait here.",
      "hint":"前边是完整事实，后面若有指令，也要给它合适的句界。","why":"车满了。请在这里等。句号让两条完整消息各自成立。"},
    {"prompt":"两句要表示「虽然晚了却仍然开着」，填哪个词？","sentence":"It is late, ___ the shop is still open.","options":["because","but","so"],"answer":"but",
      "hint":"后面这件事和通常的预期相反。","why":"时间不早了，店却还开着。逗号加上表示转折的连词，把两件事自然连了起来。"}
  ]
};
