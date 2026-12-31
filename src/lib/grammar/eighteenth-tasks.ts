import type {Exercise} from "./recorded-lesson";
import type {EighteenthUnit} from "./eighteenth";

// The order of options is part of the saved lesson version.
export const eighteenthTasks:Record<EighteenthUnit,Exercise[]>={
  H01:[
    {"prompt":"点出说明昨天发生了什么的主句动词。","sentence":"The train leaving at six arrived late yesterday.","answer":"@5",
      "hint":"先问列车怎么样了，再看是哪一趟列车。","why":"六点发车的那班火车昨天晚点到达。六点发车用来限定列车，到达才是主句的动作。"},
    {"prompt":"圈出修饰游客的完整短语，读出他们等的是什么。","sentence":"The visitors waiting for a guide looked cold.","kind":"span","answer":"@2-5",
      "hint":"别丢掉等待的对象，读到看起来很冷之前停下。","why":"等导游的游客看起来很冷。等待和等待的对象一起修饰游客。"},
    {"prompt":"这条广告说的是哪些房间？","sentence":"Rooms facing the sea cost more.","options":["正在装修的房间","朝海的房间","所有的房间"],"answer":"朝海的房间",
      "hint":"留意窗户的朝向，这里说的是一种持续的情况。","why":"朝海的房间更贵。分词描述房间的朝向，并没有一个正在进行的动作。"},
    {"prompt":"工人正在修一座桥。怎样介绍这座正在被修的桥？","sentence":"The bridge ___ will reopen in May.","options":["repairing","being repaired"],"answer":"being repaired",
      "hint":"修桥的是工人。桥在这件事里承受动作。","why":"正在维修的桥将在五月重新开放。这里的两个词一起表达正在被修。"},
    {"prompt":"展开成定语从句，哪种表达保留了动作方向？","sentence":"The nurse helping Tom is Jo.","options":["who is helping Tom","who is being helped by Tom","who needs Tom's help"],"answer":"who is helping Tom","reading":"The nurse who is helping Tom is Jo.",
      "hint":"想一想原句里，谁给谁提供帮助。","why":"正在帮助汤姆的护士是乔。护士主动帮助汤姆，展开时也要保持这个方向。"}
  ],
  H02:[
    {"prompt":"点出读者现在关心的主句动词。","sentence":"The guests invited last week arrived early.","answer":"@5",
      "hint":"上周的动作告诉你哪些客人受邀，这次说他们到得怎么样。","why":"上周受邀的客人早早就到了。受邀修饰客人，主句说的是到达。"},
    {"prompt":"圈出用来限定照片的完整修饰语。","sentence":"Photos taken inside the hall look dark.","kind":"span","answer":"@1-4",
      "hint":"哪些照片显得暗？从拍摄动作读到地点结束。","why":"在大厅里拍的照片显得很暗。照片是被拍的，拍摄地点也在修饰语里面。"},
    {"prompt":"还原成从句，照片和孩子的关系应该怎么说？","sentence":"The picture drawn by the children won a prize.","options":["that drew the children","that was drawn by the children"],"answer":"that was drawn by the children","reading":"The picture that was drawn by the children won a prize.",
      "hint":"画是由孩子们创作出来的。","why":"孩子们画的那幅画获了奖。画是动作的承受者，还原从句时要保留被动。"},
    {"prompt":"顾客退回了一把椅子。店员说的是哪把？","sentence":"The chair damaged in transit is over there.","options":["运输途中受损的","运输途中卖掉的","尚未发货的"],"answer":"运输途中受损的",
      "hint":"注意运输途中发生了什么，它留下了什么结果。","why":"运输中受损的椅子在那边。过去分词描述椅子受损后的状态。"},
    {"prompt":"计时软件统计的这段时间发生了什么？","sentence":"The time elapsed since the last update is shown here.","options":["已被删掉","已经过去","尚未开始"],"answer":"已经过去",
      "hint":"考虑一下，时间的流逝需要有人施加动作吗？","why":"这里显示距上次更新已经过去的时间。过去分词说明时间已经流逝，不含被动的意思。"}
  ],
  H03:[
    {"prompt":"新活动要招一位主持人。点出将来会介绍乐队的人。","sentence":"We need a host to introduce the band.","answer":"@3",
      "hint":"把要招的人放在介绍这个动作前面读一读。","why":"我们需要一位介绍乐队的主持人。谁来介绍乐队？把主持人放在介绍前面，就能读通。"},
    {"prompt":"读这条采访安排。下面哪种改写保留了原意？","sentence":"Ben has two players to interview.","options":["Two players need to interview Ben.","Ben needs to interview two players.","Ben has already interviewed two players."],"answer":"Ben needs to interview two players.","reading":"Ben needs to interview two players.",
      "hint":"这是本的待办。试着问，采访谁？","why":"本还有两位球员要采访。两位球员是采访的对象，原句也没有说采访已经完成。"},
    {"prompt":"圈出说明决定内容的完整不定式。","sentence":"Her decision to move abroad was unexpected.","kind":"span","answer":"@2-4",
      "hint":"读到主要评价之前为止，不要落下搬到哪里。","why":"她搬到国外的决定出人意料。不定式补充的是决定的内容。"},
    {"prompt":"你手上有两份表格要填，按这个意思组句。","sentence":"两份表格是要填写的对象。","kind":"order","pieces":["two forms","I","to fill out.","have"],"answer":"I have two forms to fill out.","reading":"I have two forms to fill out.",
      "hint":"先说自己有两份表格，再说明需要对它们做什么。","why":"我有两份表格要填。表格是填写的对象，所以表示要填的不定式跟在表格后。"},
    {"prompt":"这句话已经说明了哪件事？","sentence":"Their plan to open a cafe sounds exciting.","options":["咖啡馆已经开张","计划已经取消","计划的内容是开咖啡馆"],"answer":"计划的内容是开咖啡馆",
      "hint":"先找计划后面的动作。计划和已经实施有区别。","why":"他们开咖啡馆的计划听起来很令人兴奋。开店是计划的内容，还不知道是否实现。"}
  ],
  H04:[
    {"prompt":"圈出说明把牛奶放在哪儿的部分。","sentence":"I put the milk in the fridge to keep it cold.","kind":"span","answer":"@4-6",
      "hint":"只圈放置动作所需的地点，别把目的带进来。","why":"我把牛奶放进冰箱保冷。冰箱里是放置地点，保冷才是目的。"},
    {"prompt":"圈出说明开窗用意的完整短语。","sentence":"Jo opened the window to let in some air.","kind":"span","answer":"@4-8",
      "hint":"先读出她做的事，再把用意完整保留下来。","why":"乔打开窗户透透气。让空气进来，说明她为什么开窗。"},
    {"prompt":"点出打算买花的那个人。","sentence":"Ben stopped at the market to buy flowers for his mother.","answer":"@0",
      "hint":"有人去市场，有人是收花的人。谁采取了行动？","why":"本在市场停下来给母亲买花。想买花和停下来的人都是本。"},
    {"prompt":"把目的放在前面，表达为了听得更清楚，我们坐到了前排。","sentence":"先说目的，再交代行动。","kind":"order","pieces":["we","in the front row.","To hear better,","sat"],"answer":"To hear better, we sat in the front row.","reading":"To hear better, we sat in the front row.",
      "hint":"先找到回答为什么的部分，让它带着逗号放在前面。","why":"为了听得清楚些，我们坐在前排。主句的主语也是想听清楚的人。"},
    {"prompt":"哪些事可以确定？","sentence":"Mia went to the shop to buy bread.","options":["店里有面包","米娅买到了面包","米娅去了商店，想买面包"],"answer":"米娅去了商店，想买面包",
      "hint":"把她为什么去和她买没买到分开。","why":"米娅去商店买面包。能确定她去了，也知道她的目的。买没买到还不清楚。"}
  ],
  H05:[
    {"prompt":"旅客抵达酒店后得知了什么？","sentence":"We got to the hotel, only to learn that our booking was missing.","options":["预订记录找不到了","他们想取消预订","他们还在路上"],"answer":"预订记录找不到了",
      "hint":"注意得知后面的内容，哪一件是出乎意料的事？","why":"我们到了酒店，却得知预订记录找不到了。结果写在得知的内容里。"},
    {"prompt":"圈出引出意外结果的整段，从限定词开始。","sentence":"I checked my bag, only to discover a second ticket.","kind":"span","answer":"@4-9",
      "hint":"查包是已经做的动作。后面连同发现的东西一起读。","why":"我检查背包，却发现还有一张票。意外的发现也可以是好消息。"},
    {"prompt":"他解释打电话的唯一目的。这句话说明了什么？","sentence":"I called only to ask a question.","options":["他已经得到了答案","他只为问个问题","他意外被问了个问题"],"answer":"他只为问个问题",
      "hint":"说话人限定了打电话的原因，有交代对方的反应吗？","why":"我打电话只是想问个问题。说清了来意，没有说是否得到答复。"},
    {"prompt":"有人想找地方坐。哪件事是意外结果？","sentence":"Ben went in to find a seat, only to discover the room was full.","options":["进屋","找座位","发现满座了"],"answer":"发现满座了",
      "hint":"先看想做什么，再看进屋以后看到什么。","why":"本进屋想找个座位，却发现里面已经满了。前一个不定式说目的，后一个引出意外结果。"}
  ],
  H06:[
    {"prompt":"谁在等出租车？点出这个人。","sentence":"Waiting for a taxi, Ben noticed Jo.","answer":"@4",
      "hint":"先问谁注意到别人，再核对是谁在等车。","why":"本等出租车时注意到了乔。句首的等待和后面的注意共用同一个主语。"},
    {"prompt":"哪一项是句子的主语？圈出完整范围。","sentence":"Finding a parking space took an hour.","kind":"span","answer":"@0-3",
      "hint":"找车位这件事花了一小时，别把花时间的谓语圈进来。","why":"找停车位花了一个小时。这里找车位整件事作主语。"},
    {"prompt":"本为什么回家休息？","sentence":"Feeling ill, Ben went home to rest.","options":["他要去看望病人","他自己身体不适","他家人生病了"],"answer":"他自己身体不适",
      "hint":"主句说的是谁回家？句首的感受通常也属于他。","why":"本感觉不舒服，就回家休息了。句首的分词短语在这里说明原因。"},
    {"prompt":"按原意展开，谁在做饭？","sentence":"Cooking dinner, Mia heard a knock.","options":["While someone else was cooking","While Mia was cooking","After Mia finished dinner"],"answer":"While Mia was cooking","reading":"While Mia was cooking dinner, she heard a knock.",
      "hint":"注意听到敲门声的人和手头正忙的事情。","why":"米娅做晚饭时听见敲门声。按这里的语境，可以展开成她在做饭的时候。"},
    {"prompt":"是哪件事直接导致列车晚点？完整圈出来。","sentence":"A tree fell across the tracks, delaying two trains.","kind":"span","answer":"@0-5",
      "hint":"要说清楚树怎么了，倒在了哪儿。不要把结果圈进来。","why":"一棵树倒在轨道上，导致两趟列车晚点。造成延误的是前面整个事件。"}
  ],
  H07:[
    {"prompt":"谁是得到帮助的一方？点出这个词。","sentence":"Helped by a neighbour, Ben carried the table upstairs.","answer":"@4",
      "hint":"邻居提供了帮助，接受帮助的人又做了什么？","why":"在邻居帮助下，本把桌子搬上了楼。本既得到帮助，也参与搬桌子。"},
    {"prompt":"报道没有解释她的动机。哪个译法最稳妥？","sentence":"Asked about her trip, Jo paused.","options":["被问到旅行时，她停顿了一下","她因为讨厌旅行而停顿","她问完别人的旅行后停了下来"],"answer":"被问到旅行时，她停顿了一下",
      "hint":"原句能告诉你她的感受和态度吗？","why":"被问到旅行时，乔停顿了一下。能确定的是停顿发生的情形，不能断言她不喜欢旅行。"},
    {"prompt":"这是一条烹饪建议。圈出表示条件的部分。","sentence":"Cooked slowly, the meat will be tender.","kind":"span","answer":"@0-1",
      "hint":"先看什么情况下会变嫩，烹调速度也要保留。","why":"如果慢慢烹调，肉就会变嫩。肉是被烹调的对象，前面给出条件。"},
    {"prompt":"要表达学生在老师的带领下进了大厅，选合适的形式。","sentence":"___ by the teacher, the students entered the hall.","options":["Led","Leading"],"answer":"Led",
      "hint":"老师才是带队的人。","why":"在老师带领下，学生们进了大厅。句首的过去分词说明学生是被带领的一方。"},
    {"prompt":"根据句首的线索，本为什么匆忙进屋？","sentence":"Frightened by the thunder, Ben hurried inside.","options":["他怕一会儿会打雷","他被雷声吓到了","他进屋后才听到雷声"],"answer":"他被雷声吓到了",
      "hint":"先看句首描述他的什么感受，再看它能否解释匆忙的行动。","why":"本被雷声吓到，赶紧进屋了。受到惊吓自然能解释匆忙进屋的原因。"}
  ],
  H08:[
    {"prompt":"什么在怦怦直跳？点出这个名词。","sentence":"Her heart pounding, Jo opened the letter.","answer":"@1",
      "hint":"把拆信的人和身体的反应分开。","why":"乔心怦怦直跳，拆开了信。前面描述她的心跳，后面的动作才是她在拆信。"},
    {"prompt":"这句话能确定什么？","sentence":"The work finished, Ben took a break.","options":["本还没开始干活","工作已经做完，本歇了歇","本独自完成了全部工作"],"answer":"工作已经做完，本歇了歇",
      "hint":"谁休息写得很清楚，谁做完所有工作交代了吗？","why":"工作结束后，本歇了歇。工作已经完成，但没有说明全是本一个人干的。"},
    {"prompt":"圈出自带主语的整个补充结构。","sentence":"The wind rising, we turned back.","kind":"span","answer":"@0-2",
      "hint":"风是背景中的主语，也要圈进去。","why":"风越来越大，我们掉头往回走。风和描述它的分词一起构成独立主格。"},
    {"prompt":"还原成两句话，窗户的状态应该怎么写？","sentence":"The windows closed, Jo switched on the fan.","options":["Jo closed every window.","The windows were open.","The windows were closed."],"answer":"The windows were closed.","reading":"The windows were closed. Jo switched on the fan.",
      "hint":"句子说了窗户的状态，没有交代谁关的。","why":"窗户关着，乔打开了风扇。我们只补出窗户关着，保留没有说明的部分。"}
  ],
  H09:[
    {"prompt":"谁的状态是闭着？点出对应的名词。","sentence":"Ben listened with his eyes closed.","answer":"@4",
      "hint":"注意听的人和闭着的部位有区别。","why":"本闭着眼睛听。说的是眼睛闭着，主句才是人在听。"},
    {"prompt":"想表达引擎还在运转，应当怎么填？","sentence":"Jo waited with the engine ___.","options":["running","packed","closed"],"answer":"running",
      "hint":"想象引擎发出声音，动作仍在持续。","why":"乔等着，引擎还在运转。现在分词补上引擎正在做的事。"},
    {"prompt":"圈出说明钥匙在哪里的介词短语。","sentence":"I sat down with the keys in my pocket.","kind":"span","answer":"@6-8",
      "hint":"只需要说明位置，钥匙本身是位置前的对象。","why":"我坐了下来，钥匙放在口袋里。最后的介词短语说明钥匙的位置。"},
    {"prompt":"这句话交代了什么？","sentence":"With the windows locked, we left the house.","options":["我们离开时窗户锁着","我们走后窗户才锁上","我们被锁在屋里"],"answer":"我们离开时窗户锁着",
      "hint":"跟在介词后面的是窗户，过去分词说明它的状态。","why":"窗户锁好后，我们离开了房子。可以确定离开时窗户锁着，没说是谁锁的。"}
  ],
  H10:[
    {"prompt":"这是待改的草稿。作者骑车时背包掉了，哪个名词会被误当成骑车的人？","sentence":"Cycling home, my bag fell off.","answer":"@3","reading":"While I was cycling home, my bag fell off.",
      "hint":"先找逗号后面的主语，读者很容易把它接到句首动作上。","why":"草稿想说我骑车回家时背包掉了，可主句主语却是包。听刚才的修改，时间从句已经说清楚，是我在骑车。"},
    {"prompt":"要说我打开门，看见花园。选出意思和动作主体都正确的句子。","sentence":"Opening the door, ___","options":["I saw the garden.","the garden looked lovely.","the door was heavy."],"answer":"I saw the garden.","reading":"Opening the door, I saw the garden.",
      "hint":"谁会打开门？把这个人放在主语的位置。","why":"我打开门，看见了花园。句首动作和主句动作都是我做的。"},
    {"prompt":"要保留后面的主句，怎样说明是我在等车？","sentence":"___, a bus passed me.","options":["Waiting outside","While I was waiting outside"],"answer":"While I was waiting outside",
      "hint":"后面的主语是公交车。前面需要说清等车的人。","why":"我在外面等车时，一辆公交车从我身旁开过。用完整的从句交代等待的人。"},
    {"prompt":"圈出自带主语的背景部分。","sentence":"The meeting over, we packed our bags.","kind":"span","answer":"@0-2",
      "hint":"已经结束的是会议，开头要把这个主语也留下。","why":"会议结束了，我们收拾行李。开头已经有了会议这个主语，不需要把结束这件事算到人身上。"},
    {"prompt":"句首表达什么作用？","sentence":"Generally speaking, this method works.","options":["要求每个人都发言","交代方法如何运转","说明这是一般情况下的判断"],"answer":"说明这是一般情况下的判断",
      "hint":"想想这几个词是给动作加背景，还是给整句下判断。","why":"一般来说，这种方法管用。开头是说话人的评注，不需要让后面的主语来做说这个动作。"}
  ],
  J10:[
    {"prompt":"按给读者的操作指令，补出谁在操作。","sentence":"While ___ setting the timer, hold this button down.","options":["it is","they are","you are"],"answer":"you are",
      "hint":"先问谁要按住按钮。","why":"设置定时器时，你要按住这个按钮。前后说的是同一个操作的人。"},
    {"prompt":"这条项目通知省去了几个词。开头的条件该怎么理解？","sentence":"If selected, the students will work with two teachers.","options":["学生被选中","老师被选中","学生挑选两位老师"],"answer":"学生被选中","reading":"If the students are selected, they will work with two teachers.",
      "hint":"从主句找主语，再想想它是挑选别人，还是被挑选的一方。","why":"学生如果入选，就会和两位老师一起工作。把学生补回去，还得保留被选中这层意思，所以要用被动形式。"},
    {"prompt":"圈出从句中可以一起省去的连续两个词。","sentence":"When she is travelling, Mia takes a notebook.","kind":"span","answer":"@1-2",
      "hint":"保留表示时间的连接词，也要保留出行这个动作。","why":"旅行时，米娅会带一本笔记本。她和主句中的米娅是同一人，主语和助动词可以一起省略。"},
    {"prompt":"表达有必要时就再试一次，补全开头。","sentence":"If ___ necessary, try again.","options":["you are","it is","we are"],"answer":"it is",
      "hint":"必要的是再试一次这件事，不是评价读者本人。","why":"如果有必要，就再试一次。固定表达里补回的是形式主语和系动词。"}
  ],
  U15:[
    {"prompt":"店家替我换了屏幕。请选择符合这件事的说法。","sentence":"I ___ at the shop.","options":["had my screen replaced","replaced my screen"],"answer":"had my screen replaced",
      "hint":"是我找店家处理，还是自己动手？","why":"我在店里请人换了屏幕。屏幕放在过去分词前面，表示它是被更换的对象。"},
    {"prompt":"暴风雨过后，他在电话里说了这句话。意思是什么？","sentence":"We had three windows broken in the storm.","options":["他家打算装三扇窗户","他请人拆掉了三扇窗户","他家有三扇窗户在风暴中损坏"],"answer":"他家有三扇窗户在风暴中损坏",
      "hint":"考虑风暴和损坏的关系，这是他希望发生的吗？","why":"他家有三扇窗户在风暴中被打破了。这里说的是遭遇，没有人委托这种服务。"},
    {"prompt":"点出接受清洗的东西。","sentence":"Ben got his coat cleaned yesterday.","answer":"@3",
      "hint":"找到被清洗的那件衣物。","why":"本昨天把外套送去洗了。外套是被清洗的对象。"},
    {"prompt":"表达米娅请人给钢琴调音。","sentence":"音乐会前的安排","kind":"order","pieces":["her piano","Mia","tuned.","had"],"answer":"Mia had her piano tuned.","reading":"Mia had her piano tuned.",
      "hint":"先说安排的人，再把接受调音的乐器放在过去分词前面。","why":"米娅请人给钢琴调了音。米娅作安排，钢琴接受调音。"}
  ]
};
