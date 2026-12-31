import type {Exercise} from "./recorded-lesson";
import type {TwentythirdUnit} from "./twentythird";

// The order of options is part of the saved lesson version.
export const twentythirdTasks:Record<TwentythirdUnit,Exercise[]>={
  O01:[
    {"prompt":"第二句中损坏的是哪两样东西？圈出第一句里表示数量和物品的两个词。","sentence":"I packed two lamps in a box. They were both broken.","kind":"span","answer":"@2-3",
      "hint":"找一找，箱子和灯，哪种东西有两个？","why":"我把两盏灯装进箱子里。两盏灯都坏了。这里的两个，跟灯的数量对得上。"},
    {"prompt":"按送花的过程，谁最可能把花插进了花瓶？点人名。","sentence":"Lily received roses from Kate. She put them in a vase.","answer":"@0",
      "hint":"谁接到了花，谁更方便把它们插起来？","why":"莉莉收到了凯特送的玫瑰花。顺着收花的过程，最自然的理解是莉莉把花插进了花瓶。"},
    {"prompt":"看完这条消息，你知道谁要提前走吗？","sentence":"Ben called Tom at noon. He had to leave early.","options":["只有汤姆可能","两个人都有可能","只有本可能"],"answer":"两个人都有可能",
      "hint":"打电话的人和接电话的人，都可能要走吗？","why":"本中午给汤姆打了电话。接下来只说他要早走，缺少能区分这两个人的线索。"},
    {"prompt":"第二句在描述哪件东西？点第一句里对应的名词。","sentence":"We put a blanket over the chairs. It was made of wool.","answer":"@3",
      "hint":"看看哪个东西是单数，再用材料核对。","why":"我们把一条毯子盖在几把椅子上。羊毛做的是那条毯子，数量和意思都对得上。"}
  ],
  O02:[
    {"prompt":"前台以前只收现金。圈出现在让顾客受益的做法，包含动作和对象，不必圈主语。","sentence":"Now it accepts cards. This saves customers a trip to the bank.","kind":"span","answer":"@2-3",
      "hint":"留意付款方式。时间词可以留在圈外。","why":"现在前台可以刷卡了，顾客就不用专程跑银行了。省事的原因是能刷卡。"},
    {"prompt":"后一句质疑的是哪件事？","sentence":"Leo claims the tunnel is safe. That is hard to believe.","options":["很难相信有条隧道","很难相信有人叫利奥","很难相信隧道很安全"],"answer":"很难相信隧道很安全",
      "hint":"试着把「很难相信」后面补完整。","why":"利奥声称隧道很安全。让人难以相信的是隧道很安全这个说法。"},
    {"prompt":"讲解员指着展柜说这两句。第二句说的是哪件展品？点第一句中表示这件展品的词。","sentence":"We found a compass in the wreck. This is the compass you see here.","answer":"@3",
      "hint":"第二句在认一件看得见的展品。","why":"我们在沉船里发现了一个指南针。眼前这件展品就是那个指南针。"},
    {"prompt":"替朋友把后一句说清楚，哪个转述有原文依据？","sentence":"Our flight was delayed by three hours. This meant we missed the last train.","options":["因为航班晚点，我们没赶上末班火车","末班火车晚点害我们错过了航班","航班和火车都晚点了三小时"],"answer":"因为航班晚点，我们没赶上末班火车",
      "hint":"先确定是哪个交通工具晚了三小时。","why":"航班晚点三小时，结果我们没赶上末班火车。后一句把整个晚点的情况接了过来。"}
  ],
  O05:[
    {"prompt":"听到后一句，原先哪一种期待落空了？","sentence":"The cafe was open. However, the kitchen had closed.","options":["还能点一份现做的热餐","店门开着","咖啡馆今天根本没开门"],"answer":"还能点一份现做的热餐",
      "hint":"店门开着，厨房还接着做饭吗？","why":"咖啡馆开着，可厨房已经收工了。店门开着仍是事实，落空的是点份现做热餐的期待。"},
    {"prompt":"点出在第二句里提醒你留意限制的词。","sentence":"The pass covers all buses. Trains, however, cost extra.","answer":"@6",
      "hint":"哪一个词离开以后，主语和动词仍能接起来？","why":"通票涵盖所有公交车，坐火车却要另外付钱。转折词夹在火车和动词之间。"},
    {"prompt":"请圈出「无论多小心地」，不要带上主语。","sentence":"However carefully I pack, something always breaks.","kind":"span","answer":"@0-1",
      "hint":"后一个词描述打包时有多仔细。","why":"无论我打包时多小心，总有东西会碎。开头两个词连起来说程度。"},
    {"prompt":"哪句中文最适合发给一起出发的朋友？","sentence":"We can leave early. We cannot, however, check in before noon.","options":["因为可以早走，所以中午前能入住","中午前不能入住，因此不能早走","可以早出发，不过中午前办不了入住"],"answer":"可以早出发，不过中午前办不了入住",
      "hint":"把出发和入住分开看。转折词本身不表示因果。","why":"我们可以早点走，不过中午前办不了入住。两个信息可以同时成立。"}
  ],
  O06:[
    {"prompt":"圈出支持「办公室里有人」的完整一句。","sentence":"Someone must be in the office. I can hear voices inside.","kind":"span","answer":"@6-10",
      "hint":"作者是凭哪一种感官作的判断？","why":"办公室里一定有人。我听见里面有说话声。听见声音是依据，有人则是判断。"},
    {"prompt":"点出表示「因此」的词。","sentence":"All the rooms were booked. We therefore stayed elsewhere.","answer":"@6",
      "hint":"留意第二句里连接前一条信息的词。","why":"房间全订满了，因此我们住到了别处。这个词引出前面那种情况下的决定。"},
    {"prompt":"一看到这两句话，就能断定是海报促使销售额增加吗？","sentence":"We put up a poster in May. Sales rose in June.","options":["能，先后顺序足够证明","能，因为两件事在同一年","不能，还要排除其他原因"],"answer":"不能，还要排除其他原因",
      "hint":"如果正好到了销售旺季，两条记录还能同时成立吗？","why":"五月贴了海报，六月销售额增加。这只说明两件事的先后。有没有其他原因，还得再查。"},
    {"prompt":"圈出说明「这次问了谁」的完整名词短语。","sentence":"We interviewed twelve local drivers. Nine wanted better signs.","kind":"span","answer":"@2-4",
      "hint":"人数、地点范围和身份都要带上。","why":"我们采访了十二位本地司机，九位希望标志更清楚。这些意见来自这十二位司机。"}
  ],
  O07:[
    {"prompt":"圈出完整的消息来源插入语，包括引出来源的词。","sentence":"The work, according to the builder, is nearly done.","kind":"span","answer":"@2-5",
      "hint":"先读工程快完工了，再看中间哪组词说明这个消息从哪儿来。","why":"据施工方说，工程快完工了。插入部分说明判断来自施工方。"},
    {"prompt":"哪项判断有报道支持？","sentence":"Fans say the tickets cost too much. The club says prices are fair.","options":["记者反对涨价","俱乐部嫌票价高","球迷觉得票价太高"],"answer":"球迷觉得票价太高",
      "hint":"先把双方各自说的话分开。报道有没有直接提到记者的意见？","why":"球迷嫌票价贵，俱乐部认为定价合理。报道没有写出记者本人的态度。"},
    {"prompt":"这篇评论中，点出直接表示作者反对的动词。","sentence":"My colleagues support the plan. I disagree.","answer":"@6",
      "hint":"第一句是同事的态度。看作者自己怎么接。","why":"我的同事支持这个计划。我不同意。作者明确给出了相反的态度。"},
    {"prompt":"要转发这段话，哪一条更准确？","sentence":"The owner expects more guests. Neighbors fear the street will get busier.","options":["店主预计客人会增多，邻居担心街上会更忙","客流已经上升，街上已经拥堵","邻居希望增客，店主担心人多"],"answer":"店主预计客人会增多，邻居担心街上会更忙",
      "hint":"看谁在期待、谁在担心，再核对事情发生了没有。","why":"店主预计顾客会增多，邻居担心街上会更繁忙。两边说的都是对未来的看法。"}
  ],
  O08:[
    {"prompt":"标题要写成「费用可能下降」。点出原文里表示可能的词。","sentence":"The new design could reduce costs.","answer":"@3",
      "hint":"如果删掉哪一层意思，读者会以为作者说得更肯定？","why":"新设计可能会降低成本。这句话给出了一种可能，并没有报告实际的降幅。"},
    {"prompt":"原文允许出现哪一种情况？","sentence":"The last train is usually quiet.","options":["偶尔也会很吵","每晚都特别吵","从来不可能安静"],"answer":"偶尔也会很吵",
      "hint":"描述通常情况的词，是否排除了所有例外？","why":"末班火车通常很安静。偶尔有一晚很吵，仍然符合这句话。"},
    {"prompt":"「价格可能上涨」与原文哪里不同？","sentence":"Prices have risen slightly.","options":["原文没有说明涨跌","原文说已经涨了，但涨幅小","原文说价格会大幅上涨"],"answer":"原文说已经涨了，但涨幅小",
      "hint":"区分说话人拿不拿得准和实际变化有多大。","why":"价格已经小幅上涨。幅度小，不等于还没发生。"},
    {"prompt":"这份报道没有断言所有孩子都选短故事。圈出表示倾向的两个词。","sentence":"Children tend to prefer short stories.","kind":"span","answer":"@1-2",
      "hint":"目标词组在孩子和表示偏爱的动词之间。","why":"孩子往往更喜欢短故事。表示倾向的这一组词，给不同的偏好留下了空间。"}
  ],
  O03:[
    {"prompt":"句尾还原后是姐姐的什么？点出前面对应的名词。","sentence":"My voice is deeper than that of my sister.","answer":"@1",
      "hint":"换成「姐姐的……」再读一遍。","why":"我的嗓音比我姐姐的低沉。两边比较的都是嗓音。"},
    {"prompt":"两家商店在比营业时间。补出替代词。","sentence":"Our opening hours are longer than ___ of the shop opposite.","options":["that","those"],"answer":"those",
      "hint":"看营业时间在这里用的是什么形式。","why":"我们的营业时间比对面商店长。前面用复数表示营业时段，后面相应地用复数替代。"},
    {"prompt":"补出前面提过的空气。","sentence":"The air in the park is cooler than ___ in the streets.","options":["that","those"],"answer":"that",
      "hint":"别让后面表示街道的复数影响判断。","why":"公园里的空气比街上的凉爽。空气是不可数的，用单数形式的替代词。"},
    {"prompt":"从原文圈出完整的第二个比较对象，从替代词开始。","sentence":"The roofs of these houses are flatter than those of the old cottages.","kind":"span","answer":"@8-12",
      "hint":"替代词后面还要读完是谁家的屋顶。","why":"这些房子的屋顶比那些旧村舍的屋顶平。后面整组说的是旧村舍的屋顶。"}
  ],
  O04:[
    {"prompt":"圈出第二句中「这样做」所指的动作和对象。","sentence":"Please return the books. You must do so by Friday.","kind":"span","answer":"@1-3",
      "hint":"别只圈动词。退还的是什么？","why":"请还书，最晚星期五还。这样做指的是归还这些书，后面的日期说的是期限。"},
    {"prompt":"各人洗自己的杯子。第二句完整说出来，哪句符合这个场景？","sentence":"I washed my cup. Leo did too.","options":["Leo washed his cup too.","Leo washed my cup too.","Leo bought a cup too."],"answer":"Leo washed his cup too.","reading":"Leo washed his cup too.",
      "hint":"第二句的主语换了。留意「各自」这个条件。","why":"我洗了自己的杯子，利奥也洗了他自己的杯子。这里要跟着新主语换所属的说法。"},
    {"prompt":"补全第二句，用「汤姆明天会修车」排列。","sentence":"I fixed the car yesterday. Tom will tomorrow.","kind":"order","pieces":["fix","tomorrow.","the car","Tom will"],"answer":"Tom will fix the car tomorrow.","reading":"Tom will fix the car tomorrow.",
      "hint":"将来的时间留在后句，动词放在情态动词后。","why":"汤姆明天会修这辆车。前面虽然用过去式，补在情态动词后还要用原形。"},
    {"prompt":"哪两个词合起来，代替了前面提到的「填写表格」？","sentence":"You need to fill out the form. Please do so today.","kind":"span","answer":"@8-9",
      "hint":"找第二句里相当于「这样做」的部分，今天是单独补充的时间。","why":"需要填表，请今天就填。后一句用两个词代替了填写表格这件事。"}
  ],
  O09:[
    {"prompt":"第二个目的地的票价是多少？点出对应的数词。","sentence":"Tickets to Bath and York cost fifteen and ten pounds, respectively.","answer":"@8",
      "hint":"不用按票价高低重新排。","why":"去巴斯和约克的票价分别是十五英镑和十英镑。约克排在第二，对应十英镑。"},
    {"prompt":"请圈出「前者」所指的完整名词短语。","sentence":"I tried the green coat and the black jacket. The former was lighter.","kind":"span","answer":"@2-4",
      "hint":"前者是哪一件？冠词、颜色、衣服名称一起圈。","why":"我试了那件绿大衣和那件黑夹克，前者更轻。更轻的是绿大衣。"},
    {"prompt":"该给哪个房间安排维修，里面有几个座位？","sentence":"The east room and the west room have six and ten seats, respectively. The latter needs repairs.","options":["东厅，六个座位","西厅，六个座位","西厅，十个座位"],"answer":"西厅，十个座位",
      "hint":"先按顺序配座位数，再想后者是哪个房间。","why":"前者是六个座位的东厅，后者是十个座位的西厅。需要维修的是后者。"},
    {"prompt":"点出最早开始的那项活动。","sentence":"Swimming and yoga start at noon and ten in the morning, respectively.","answer":"@2",
      "hint":"先把项目和时间对齐，再比较时间早晚。","why":"游泳中午开始，瑜伽上午十点开始。第二项活动反而更早。"}
  ],
  O10:[
    {"prompt":"圈出被排除的时段，从表示时间的介词开始。","sentence":"The gate stays open. This does not apply after dark.","kind":"span","answer":"@8-9",
      "hint":"是哪一段时间不再适用？","why":"大门平时开着，天黑后不适用。后面只把天黑后的时段排除在外。"},
    {"prompt":"朋友问哪些行李能带上车，哪句转述准确？","sentence":"All bags except large suitcases are allowed.","options":["只能带大行李箱","大行李箱除外，其他包都可以","所有包都不允许带"],"answer":"大行李箱除外，其他包都可以",
      "hint":"先找默认允许的对象，再减掉例外。","why":"除了大行李箱，其他包都可以带。不能把例外当成唯一允许的东西。"},
    {"prompt":"哪件事只对住店客人开放？从动词原形开始，圈出完整的动作和时间。","sentence":"Only hotel guests may use the gym at night.","kind":"span","answer":"@4-8",
      "hint":"留住使用的地方和时段。","why":"只有住店客人才能在晚上用健身房。白天的规定，这一句没有提。"},
    {"prompt":"周二，小林出示了学生证，但没有预约。按原文判断。","sentence":"Students can visit for free on Tuesdays. They must still book in advance.","options":["还得先预约","票价必须加倍","学生随时可以直接入场"],"answer":"还得先预约",
      "hint":"价格优惠会自动免去另一项要求吗？","why":"学生星期二可以免费参观，仍然要提前预约。免费和免预约是两回事。"}
  ]
};
