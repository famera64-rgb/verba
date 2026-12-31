import type {Exercise} from "./recorded-lesson";
import type {FourteenthUnit} from "./fourteenth";

// The order of options is part of the saved lesson version.
export const fourteenthTasks:Record<FourteenthUnit,Exercise[]>={
  F05:[
    {"prompt":"要说「一位女儿在这里工作的老师」，空里填什么？","sentence":"I know a teacher ___ daughter works here.","options":["who","whose","which"],"answer":"whose",
      "hint":"工作的是女儿，女儿跟老师是什么关系？","why":"我认识一位老师，她的女儿在这里工作。名词女儿前面需要一个表达所属关系的词。"},
    {"prompt":"窗户属于什么？点出原文中的名词。","sentence":"We entered a room whose windows faced south.","answer":"@3",
      "hint":"先把后半句还原成它的窗户朝南，再找它是哪个房间。","why":"我们走进一间窗户朝南的房间。这里用窗户的朝向帮助确定房间。"},
    {"prompt":"圈出从句中作主语的整组词。","sentence":"The woman whose little dog escaped called us.","kind":"span","answer":"@2-4",
      "hint":"逃出去的是哪只小狗？别漏了表示属于谁的词。","why":"小狗跑丢的那位女士给我们打来了电话。逃出去的是她的小狗，打来电话的是女士。"},
    {"prompt":"按原句还原从句，哪句准确？","sentence":"I met the artist whose work you bought.","options":["You bought the artist’s work.","The artist bought your work.","I bought your work."],"answer":"You bought the artist’s work.","reading":"I met the artist whose work you bought.","echo":"You bought the artist’s work.",
      "hint":"买东西的人已经写在从句里了。","why":"我见到了那位艺术家，你买过他的作品。你买的是艺术家的作品，别把买家和作者对调。"},
    {"prompt":"只有一个空位，选出完整正确的表达。","sentence":"This is the team ___ captain called me.","options":["who its","whose its","whose"],"answer":"whose",
      "hint":"表示所属的意思只需要说一次。","why":"这就是队长给我打过电话的那支队。关系词已经表示这支队的，不用再加一个表示它的词。"}
  ],
  F06:[
    {"prompt":"后面的地点要表示我们曾在这里工作，选哪一项？","sentence":"This is the office ___ we worked.","options":["where","which","who"],"answer":"where",
      "hint":"工作发生在哪里？把在办公室放回去。","why":"这是我们工作过的办公室。办公室给出工作的地点，用表示地点的关系副词。"},
    {"prompt":"从句说我们拍了这座桥，填哪个关系词？","sentence":"This is the bridge ___ we photographed.","options":["where","when","which"],"answer":"which",
      "hint":"桥是拍摄的对象，还是站着拍照的地方？","why":"这就是我们拍过的那座桥。我们拍摄了桥，桥直接作拍摄的宾语。"},
    {"prompt":"圈出完整的定语从句，不含被描述的名词。","sentence":"I remember the summer when we lived by the sea.","kind":"span","answer":"@4-9",
      "hint":"从表示时间的连接词开始，把住在哪里也读完。","why":"我记得我们住在海边的那个夏天。后面一整段说明是哪年夏天。"},
    {"prompt":"用表示原因的关系副词补全。","sentence":"Tell me the reason ___ you left early.","options":["which","why","where"],"answer":"why",
      "hint":"想说的是你为什么走得早。","why":"告诉我你早走的原因。后面已经有你离开这件事，需要带出原因。"},
    {"prompt":"句中 date 是选了什么，还是在什么时候选的？","sentence":"Is this the date that you picked?","options":["被选择的日期","作选择的时间","选择的人"],"answer":"被选择的日期",
      "hint":"把日期放回选择这个动作后面试试。","why":"这是你选的日期吗？日期正好是被选中的对象。"}
  ],
  F07:[
    {"prompt":"还原成「我和她谈过话」，哪一个词不能漏掉？","sentence":"She is the manager I spoke ___ yesterday.","options":["to","for","on"],"answer":"to",
      "hint":"想一想和某人讲话的完整搭配。","why":"她就是我昨天交谈过的经理。省去的是关系代词，跟某人交谈的介词还要留着。"},
    {"prompt":"介词已在前面，选正式写法。","sentence":"The doctor to ___ I wrote replied today.","options":["who","that","whom"],"answer":"whom",
      "hint":"前面的名词是医生，介词后面该用哪种形式？","why":"我写信的那位医生今天回信了。正式写法中，介词后指人用宾格形式。"},
    {"prompt":"填入介词后指物的关系代词。","sentence":"The desk at ___ I worked was small.","options":["whom","which","that"],"answer":"which",
      "hint":"工作时用的是书桌，介词已经前移了。","why":"我工作用的那张书桌很小。这里的书桌是物，放在介词后的关系代词用指物的形式。"},
    {"prompt":"选出没有改变介词关系的改写。","sentence":"the artist with whom I worked","options":["the artist I worked with","the artist I worked for","the artist I spoke to"],"answer":"the artist I worked with","reading":"The artist I worked with.",
      "hint":"一起工作和替他工作，关系不一样。","why":"跟我合作的那位艺术家。把介词放回末尾，依然要保留和他一起工作的意思。"}
  ],
  F08:[
    {"prompt":"圈出决定哪些人可以入场的整段定语从句。","sentence":"Guests who have badges may enter.","kind":"span","answer":"@1-3",
      "hint":"找一找用来筛选访客的条件，带上关系词。","why":"有证件的访客可以进场。关系词和后面持有证件这一组一起限定访客。"},
    {"prompt":"只看这一条，能确定来了几位吗？","sentence":"The students who live nearby came.","options":["不能确定","全部学生","只有一位"],"answer":"不能确定",
      "hint":"句子有没有告诉你住得近的学生有几位？","why":"住在附近的学生来了。这句话给出范围，具体有多少人还不知道。"},
    {"prompt":"小组只有这三人。确认拿到钥匙的有几个？","sentence":"The three guards, who arrived early, got the keys.","options":["一人","两人","三人"],"answer":"三人",
      "hint":"轻轻略过逗号中间的部分，再看主句说的是谁。","why":"三名保安都拿到了钥匙，他们到得早。到得早只是补充这三个人的情况。"},
    {"prompt":"指已经确定的自行车，再补一句昨天买的。","sentence":"This bike, ___ I bought yesterday, is blue.","options":["that","which","不填"],"answer":"which",
      "hint":"虽说是买的对象，可逗号中间是补充说明。","why":"这辆自行车是蓝色的，我昨天买的。补充用法里指物用这个关系词，即使作宾语也不能省。"},
    {"prompt":"四个人里只有两人迟到。只要求迟到的那部分人留下，哪句符合？","sentence":"A  The players who arrived late must stay.\nB  The players, who arrived late, must stay.","options":["A","B"],"answer":"A","reading":"The players who arrived late must stay.",
      "hint":"一条用迟到来挑人，另一条把迟到当成已知这群人的共同情况。","why":"迟到的队员必须留下。要用迟到来挑出其中两个人，所以用限定性定语从句。"}
  ],
  F09:[
    {"prompt":"哪一个名词是后面说的蓝色的东西？","sentence":"I opened the box, which was blue.","answer":"@3",
      "hint":"能有颜色的是动作，还是物品？","why":"我打开盒子，盒子是蓝色的。这里说颜色，关系词指盒子。"},
    {"prompt":"圈出导致队伍赶不上车的情况，选逗号前的完整分句。","sentence":"We left home late, which made us miss the bus.","kind":"span","answer":"@0-3",
      "hint":"需要把谁、做什么、什么时候全都连起来。","why":"我们出门晚了，所以没赶上公交车。关系词把出门晚这件事接到后面的结果上。"},
    {"prompt":"后面谈的是哪一种损失？","sentence":"I lost my phone, which meant I couldn’t call home.","options":["不能给家里打电话","家人丢了手机","家里的电话坏了"],"answer":"不能给家里打电话",
      "hint":"把丢手机这件事接到意味着后面，再看具体后果。","why":"我丢了手机，这意味着没法给家里打电话。关系词指我丢了手机这件事，后面接它带来的结果。"},
    {"prompt":"没有别的背景，怎样理解最稳妥？","sentence":"I bought a painting, which pleased Ben.","options":["一定只指画","两种理解都可能","一定只指购买行为"],"answer":"两种理解都可能",
      "hint":"一幅画能让人高兴，买下它这件事也可以吗？","why":"我买了幅画，本很高兴。画本身和买画这件事都有可能让他高兴，还要听下文。"}
  ],
  F10:[
    {"prompt":"点出穿白衣的人对应的名词。","sentence":"I met three nurses by a car who were dressed in white.","answer":"@3",
      "hint":"能穿白衣，还和复数动词搭配，是哪个名词？","why":"我在车旁遇到三位穿白衣的护士。车是地点说明里的词，描述的是护士。"},
    {"prompt":"按单数动词判断，谁拿着相机？","sentence":"I saw two children with a man who was holding a camera.","options":["那位男士","两个孩子","相机"],"answer":"那位男士",
      "hint":"两个候选都能拿东西，别忘了核对单复数。","why":"我看到两个孩子和一位拿相机的男士。拿相机的动作配单数男士。"},
    {"prompt":"仅凭 was 的形式能排除一个人吗？","sentence":"I saw a teacher beside a parent who was smiling.","options":["能排除老师","能排除家长","不能，都是单数"],"answer":"不能，都是单数",
      "hint":"分别数数老师和家长各有几人。","why":"我看到一位老师在一位家长旁边。两个人单独来看都是单数，单靠这个动词还不能排除任何一位。"},
    {"prompt":"明确要写乐手在唱歌。哪一版让从句紧跟乐手？","sentence":"A  I saw a man by a musician who was singing.\nB  I saw a musician by a man who was singing.","options":["A","B"],"answer":"A","reading":"I saw a man by a musician who was singing.",
      "hint":"注意题目要求从句紧跟哪一个名词。","why":"我看见一位男士，旁边是正在唱歌的乐手。把描述紧跟在乐手后面，可以让读者更容易找到对应关系。"}
  ],
  U07:[
    {"prompt":"点出在从句里作主语、不能直接省去的关系词。","sentence":"The nurse who helped me smiled.","answer":"@2",
      "hint":"还原成护士帮助我。哪一个词在从句里接手护士这个位置？","why":"帮过我的护士笑了。帮助这个动作还需要主语，关系词自己承担这个位置。"},
    {"prompt":"按课上的限定用法，哪一组可以去掉关系词？","sentence":"A  a film that won a prize\nB  a film that they recommended","options":["A","B"],"answer":"B","reading":"We saw a film they recommended.",
      "hint":"注意第二组里已经有谁在做推荐这个动作。","why":"他们推荐的电影。已有他们作主语，电影是推荐的对象。第一组电影自己得奖，从句的主语不能少。"},
    {"prompt":"已经点明名字，要补充他住在附近，选哪一项？","sentence":"Sam, ___ lives nearby, will help.","options":["who","that","不填"],"answer":"who",
      "hint":"逗号之间要补充这个人住在哪里，住这个动作也缺主语。","why":"萨姆会帮忙，他就住在附近。指人的补充说明里，这个关系词作主语，要保留。"},
    {"prompt":"丢失的是女孩的车钥匙，补全这句话。","sentence":"I met a girl ___ car key was missing.","options":["who","where","whose"],"answer":"whose",
      "hint":"先还原成她的车钥匙不见了。","why":"我遇见一位丢了车钥匙的女孩。车钥匙属于这位女孩，关系词要交代所属。"},
    {"prompt":"要说我们去年买下的那所房子，填哪一项？","sentence":"This is the house ___ we bought last year.","options":["where","which","when"],"answer":"which",
      "hint":"买的是什么？还是在哪里进行购买？","why":"这是我们去年买下的房子。房子是买的对象，在从句里作宾语。"}
  ]
};
