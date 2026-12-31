import type {Exercise} from "./recorded-lesson";
import type {TwentyfirstUnit} from "./twentyfirst";

// The order of options is part of the saved lesson version.
export const twentyfirstTasks:Record<TwentyfirstUnit,Exercise[]>={
  M09:[
    {"prompt":"点出表示「确实」的那个词。","sentence":"They do do their homework on Fridays.","answer":"@1",
      "hint":"一个承担强调，另一个和作业搭配，表示做。","why":"他们周五确实会做作业。前面一个词加强语气，后面一个才表示做作业。"},
    {"prompt":"昨天明明见过他。把回应排好，从 I 开始。","sentence":"我昨天确实见过他。","kind":"order","pieces":["see him","did","yesterday.","I"],"answer":"I did see him yesterday.","reading":"I did see him yesterday.",
      "hint":"助动词放在主语后面，把看到这个动作放在它后面。","why":"我昨天确实见过他。助动词表示过去，看到这个动作保留原形。"},
    {"prompt":"说他平常确实会做饭，用一般现在时加强语气。","sentence":"He ___ dinner every evening.","options":["does cook","do cooks","does cooks"],"answer":"does cook",
      "hint":"单数的变化只需要出现一次。","why":"他每天晚上确实会做饭。先用第三人称单数的助动词，再接做饭的原形。"},
    {"prompt":"哪件事得到说话人明确肯定？","sentence":"I did read your note, but I forgot the date.","options":["我记住了日期","我按时到了","我读过你的便条"],"answer":"我读过你的便条",
      "hint":"把前半句肯定的动作和后半句承认的疏忽分开。","why":"我确实读了你的便条，可我忘了日期。加强语气只针对读过这件事。"}
  ],
  M03:[
    {"prompt":"改成以 She 开头的普通陈述，保留原来的时态。","sentence":"Never has she seen snow.","kind":"order","pieces":["seen snow.","She","never","has"],"answer":"She has never seen snow.","reading":"She has never seen snow.",
      "hint":"主语回到最前面，把从未放在助动词和过去分词之间。","why":"她从来没见过雪。助动词回到主语后面，从未回到两个动词之间。"},
    {"prompt":"报道写的是去年的事。把「他从未迟到」强调出来。","sentence":"Never ___ late last year.","options":["he arrived","did he arrive","did he arrived"],"answer":"did he arrive",
      "hint":"前置后需要助动词。过去只标一次。","why":"去年他从未迟到。过去落在助动词上，后面到达这个动作恢复原形。"},
    {"prompt":"补出强调「她平时很少搭公交车」的正式说法。","sentence":"Rarely ___ the bus.","options":["does she take","she takes","does she takes"],"answer":"does she take",
      "hint":"表示很少的词已前置。现在这个习惯的单数变化落在哪里？","why":"她很少搭公交。主语前的助动词承担单数变化，搭乘这个动作用原形。"},
    {"prompt":"圈出完整主语，别只选最后一个名词。","sentence":"No student in the class knew the answer.","kind":"span","answer":"@0-4",
      "hint":"把范围限定在这个班。一直圈到动词前。","why":"班里没有一个学生知道答案。开头整个名词组作主语，所以不靠倒装来表示否定。"},
    {"prompt":"采访中的这句话在做什么？","sentence":"Never have we faced a bigger challenge.","options":["询问挑战的大小","说明每次都遇上更大的挑战","强调这是迄今最大的挑战"],"answer":"强调这是迄今最大的挑战",
      "hint":"开头的从未，和后面表示比较的词组放在一起读。","why":"我们从未面对过更大的挑战。说话人用倒装强调这次挑战之大，没有向听众提问。"}
  ],
  M04:[
    {"prompt":"圈出限定了人数的完整主语。","sentence":"Only two guests stayed for dinner.","kind":"span","answer":"@0-2",
      "hint":"从句首开始，把人数和说的是哪一类人一起保留。","why":"只有两位客人留下来吃了晚饭。这里限制的是主语，后面直接接过去式。"},
    {"prompt":"改成以 Ben 开头的陈述句，保留「到午夜才」的意思。","sentence":"Only at midnight did Ben call me.","kind":"order","pieces":["only at midnight.","called me","Ben"],"answer":"Ben called me only at midnight.","reading":"Ben called me only at midnight.",
      "hint":"把时间放回后面。现在由实义动词自己表示过去。","why":"本到午夜才打电话给我。恢复普通语序后，过去由打电话这个动词来表示。"},
    {"prompt":"他只在周日开店。按句首给出的时间，选出主句。","sentence":"Only on Sundays ___ his shop.","options":["does he open","does he opens","he opens"],"answer":"does he open",
      "hint":"现在的习惯，主语是他。助动词已体现人称，后面的动词用什么形式？","why":"他只在周日开店。助动词表示第三人称单数，开这个动作用原形。"},
    {"prompt":"按「只有道路开放时，我们才能离开」排列整句。","sentence":"Only when ...","kind":"order","pieces":["can","we leave.","Only when","the road is open"],"answer":"Only when the road is open can we leave.","reading":"Only when the road is open can we leave.",
      "hint":"先把道路开放这个条件说完。主句才需要调换情态动词和主语。","why":"只有道路开放时，我们才能离开。条件里的道路依然在系动词前面，主句里的情态动词移到了我们前面。"},
    {"prompt":"字幕要保留「直到演出结束，莱奥才知道她的名字」。哪句适合？","sentence":"A  Only Leo learned her name after the show.\nB  Only after the show did Leo learn her name.","options":["A","B"],"answer":"B","reading":"Only after the show did Leo learn her name.",
      "hint":"字幕有说明其他人都不知道吗？留意限制词的范围。","why":"直到演出结束，莱奥才知道她的名字。前一句强调只有他一个人得知，后一句才强调时间。"}
  ],
  M06:[
    {"prompt":"以 If 开头，还原整个句子，不改变结果。","sentence":"Had Jo asked, I would have helped.","kind":"order","pieces":["had asked,","If Jo","I would have helped."],"answer":"If Jo had asked, I would have helped.","reading":"If Jo had asked, I would have helped.",
      "hint":"把开头的助动词还给条件里的主语，其余部分保留。","why":"乔要是开口，我当时就帮忙了。还原时，过去完成时里的助动词回到乔后面。"},
    {"prompt":"哪一句在等对方回答有没有看过通知？","sentence":"A  Had you seen the notice, you would have called.\nB  Had you seen the notice before you called?","options":["A","B"],"answer":"B","reading":"Had you seen the notice before you called?",
      "hint":"读完后半段。一个给出假想结果，另一个询问时间先后。","why":"你打电话前看过通知吗？另一句说的是你当时要是看过，就会打电话了。"},
    {"prompt":"选择和开头条件意思相同的说法。","sentence":"Were the room larger, we could invite more people.","options":["If the room had been larger yesterday","If the room were larger","If the room will be larger"],"answer":"If the room were larger","reading":"If the room were larger, we could invite more people.",
      "hint":"开头的系动词要放回房间后面，时间不必改。","why":"房间要是再大些，我们就能多请些人了。把系动词放回主语后，仍然是在设想现在。"},
    {"prompt":"还原条件，保留原来的不定式。","sentence":"Were costs to rise, we would adjust the price.\nIf costs ___, we would adjust the price.","options":["were to rise","had risen","are rising"],"answer":"were to rise","reading":"If costs were to rise, we would adjust the price.",
      "hint":"看原句里上涨这个动作前，还有哪个词要保留。","why":"成本如果上涨，我们就会调整价格。还原后系动词和不定式都保留下来。"},
    {"prompt":"圈出让后面的请求生效的完整条件。","sentence":"Should your plans change, please let us know.","kind":"span","answer":"@0-3",
      "hint":"从句首开始。计划有变是前提，通知我们是请求。","why":"如果你的计划有变，请告诉我们。开头是正式的条件表达，没有要求你更改计划。"}
  ],
  M07:[
    {"prompt":"圈出被挑出来强调的完整物品名称。","sentence":"It was the red bag that Jo lost.","kind":"span","answer":"@2-4",
      "hint":"从冠词开始，到物品名称结束，不包含连接词。","why":"乔丢的是那个红色的包。动词后面缺的物品被放到了强调位置。"},
    {"prompt":"从 We 开始，恢复普通语序。","sentence":"It was at the station that we first met.","kind":"order","pieces":["first met","at the station.","We"],"answer":"We first met at the station.","reading":"We first met at the station.",
      "hint":"先说谁第一次见面，再交代在哪里见面。","why":"我们在车站初次见面。地点回到句末，原来强调的是在哪里相遇。"},
    {"prompt":"同事已经知道是周二送来的，猜是本送的。哪句话最直接地纠正他？","sentence":"A  It was Jo who brought it on Tuesday.\nB  It was on Tuesday that Jo brought it.","options":["A","B"],"answer":"A","reading":"It was Jo who brought it on Tuesday.",
      "hint":"时间没有争议，争议在哪里？","why":"是乔周二带来的。两句话的事情相同，第一句把人放到了重点位置。"},
    {"prompt":"这里的 it 起什么作用？","sentence":"It is clear that the plan has changed.","options":["强调作计划的人","指代这个计划","占主语位置，后面说明什么很清楚"],"answer":"占主语位置，后面说明什么很清楚",
      "hint":"后面本身是不是一个完整的事件？前面是否在评价这件事？","why":"很明显，计划变了。后面的从句说清楚了什么事很明显，前面用形式主语占位。"},
    {"prompt":"哪句还原成「他昨天到了」，不会漏掉说话人额外的评价？","sentence":"A  It was lucky that he arrived yesterday.\nB  It was yesterday that he arrived.","options":["A","B"],"answer":"B","reading":"It was yesterday that he arrived.",
      "hint":"哪一句还表达了说话人感到庆幸？","why":"他是昨天到的。还原以后，就是他昨天到了。另一句说他昨天到很幸运，把评价删掉就丢了信息。"}
  ],
  M05:[
    {"prompt":"圈出完整主语，包括颜色。","sentence":"On the wall hung a blue jacket.","kind":"span","answer":"@4-6",
      "hint":"墙是地点。挂在那里的是什么？","why":"墙上挂着一件蓝夹克。出现在动词后面的名词组，才是这句话的主语。"},
    {"prompt":"改成先说主语，再说位置的句子。","sentence":"Beside the river stood an old mill.","kind":"order","pieces":["beside the river.","stood","An old mill"],"answer":"An old mill stood beside the river.","reading":"An old mill stood beside the river.",
      "hint":"先说哪座建筑，再说它矗立在哪里。","why":"一座老磨坊矗立在河边。还原后，老磨坊在动词前面。"},
    {"prompt":"两位朋友走过来了。用人称代词接话。","sentence":"Here ___!","options":["come they","they comes","they come"],"answer":"they come",
      "hint":"代词在动词前，别忘了是两个人。","why":"他们来了。代词放在前面，主语是复数，动词用原形。"},
    {"prompt":"句首给出了地点。点出真正做动作的人。","sentence":"At the gate, Mia checked our tickets.","answer":"@3",
      "hint":"这里不是有什么东西出现了。看谁在验票。","why":"在门口，米娅检查了我们的票。地点放到开头，主语和动作仍然按通常的顺序排列。"}
  ],
  M08:[
    {"prompt":"圈出整个主语，停在系动词前。","sentence":"What Jo wants is a day off.","kind":"span","answer":"@0-2",
      "hint":"先找到「乔想要的东西」这整块，别提前圈进答案。","why":"乔想要的是休一天假。开头的从句合起来作主语，休假才是具体的愿望。"},
    {"prompt":"朋友问你最喜欢什么。从 What 开头，按分裂句顺序回答。","sentence":"我最喜欢的是结尾。","kind":"order","pieces":["is","the ending.","What","I like best"],"answer":"What I like best is the ending.","reading":"What I like best is the ending.",
      "hint":"把我最喜欢的东西放在系动词前，内部不必用提问的顺序。","why":"我最喜欢的是结尾。前半句保持陈述语序，到系动词后才揭晓答案。"},
    {"prompt":"大家已经知道缺了东西。说话人补充的具体信息是什么？","sentence":"What was missing was a map of the city.","options":["一张城市地图","缺了些东西","丢地图的人"],"answer":"一张城市地图",
      "hint":"这里有两个相同的系动词。前一个在从句里，后一个才引出答案。","why":"少的是一张城市地图。前面说缺的东西，第二个系动词后面才交代缺的究竟是什么。"},
    {"prompt":"从 We 开始，还原成普通的过去时陈述。","sentence":"What we did was change the locks.","kind":"order","pieces":["the locks.","We","changed"],"answer":"We changed the locks.","reading":"We changed the locks.",
      "hint":"前面原来有过去的标记。还原后，谁来表示过去？","why":"我们把锁换了。原句强调采取了什么行动，还原后，换这个动作自己表示过去。"}
  ],
  M10:[
    {"prompt":"句首这个词说的是谁的状态？点出主语里的中心名词。","sentence":"Busy as my sister was, she still came to see me.","answer":"@3",
      "hint":"先读逗号前，想一想究竟是谁忙。","why":"姐姐虽然很忙，还是来看我了。忙说的是姐姐的状态，提前的是形容词。"},
    {"prompt":"从 Although 开始，用普通语序保留这层让步。","sentence":"Cold as the water was, we went in.","kind":"order","pieces":["was cold,","Although","we went in.","the water"],"answer":"Although the water was cold, we went in.","reading":"Although the water was cold, we went in.",
      "hint":"把冷放回系动词后面，再接上实际行动。","why":"水虽然很冷，我们还是下水了。还原以后，前半句按水很冷的顺序读。"},
    {"prompt":"改为 Although 开头。哪一种写法既保留身份又合乎普通语序？","sentence":"Beginner as she was, she won the race.","options":["Although she was beginner","Although she was a beginner","Although was she a beginner"],"answer":"Although she was a beginner","reading":"Although she was a beginner, she won the race.",
      "hint":"初学者是单数可数名词。还原以后，它前面还缺什么？","why":"她虽然是个初学者，却赢了比赛。身份名词回到系动词后，前面要补上不定冠词。"},
    {"prompt":"店里只剩最后两双鞋。这句话里，价格和购买决定是什么关系？","sentence":"Expensive as the shoes were, I bought both pairs.","options":["因为便宜才买","价格高却仍然买了","价格太高放弃了"],"answer":"价格高却仍然买了",
      "hint":"先弄清实际买了几双，再看和价格之间有没有反差。","why":"鞋虽然贵，我还是买了两双。承认价格高，却给出了和通常预期相反的结果，这就是让步。"}
  ],
  V08:[
    {"prompt":"你想说「本也在家办公」。选出接话的部分。","sentence":"I work from home. — So ___ Ben.","options":["do","does","is"],"answer":"does",
      "hint":"上一句说的是平时的情况。这回是谁在家办公？","why":"我在家办公，本也是。一般现在时，换成一个人的名字，助动词用第三人称单数。"},
    {"prompt":"对方说「我们准备好了」。你也准备好了，用 So 开头接话。","sentence":"We're ready.","kind":"order","pieces":["I.","am","So"],"answer":"So am I.","reading":"So am I.",
      "hint":"准备好是状态。换成我以后，系动词要跟谁搭配？","why":"我也准备好了。上句用的是系动词，接话换成我，就用和我搭配的形式。"},
    {"prompt":"你昨天也没赶上公交车，怎样接话？","sentence":"I didn't catch the bus yesterday.","options":["Neither do I.","Neither did I.","So did I."],"answer":"Neither did I.","reading":"Neither did I.",
      "hint":"对方说的是哪一天？他说赶上了，还是没赶上？","why":"我昨天也没赶上。否定已经在开头说过了，接着只需保留一般过去时。"},
    {"prompt":"朋友看到你手上的印章，提醒你已经有票了。你的回应是什么意思？","sentence":"You already have a ticket. — So I do!","options":["你也买了票","我还得再买一张","对哦，我还真有票"],"answer":"对哦，我还真有票",
      "hint":"两个人谈论的都是你的票。有没有换成另一个人的情况？","why":"你已经有票了。还真是！两边说的都是你的情况，主语在助动词前，是在确认朋友的提醒。"}
  ],
  V09:[
    {"prompt":"先说出的是两道题中的一道。圈出提前的完整宾语。","sentence":"The last question I couldn't answer.","kind":"span","answer":"@0-2",
      "hint":"我没能回答什么？把题目是哪一道也圈进来。","why":"最后那道题，我没答上来。前面三个词一起说明我没能回答的对象。"},
    {"prompt":"从 We 开头，改成普通陈述，保留否定。","sentence":"That promise we cannot keep.","kind":"order","pieces":["that promise.","cannot","We","keep"],"answer":"We cannot keep that promise.","reading":"We cannot keep that promise.",
      "hint":"先说谁不能做到，最后放上没能兑现的东西。","why":"我们无法兑现那个承诺。承诺原本放在句首作话题，还原以后作宾语。"},
    {"prompt":"朋友正在评论一把老椅子。换回普通顺序，逗号前是哪一句？","sentence":"Old it may be, but it's comfortable.","options":["It may be old","It old may be","Old may it be"],"answer":"It may be old","reading":"It may be old, but it's comfortable.",
      "hint":"老旧是椅子的特点。系动词后面可以接什么？","why":"椅子虽然旧，坐起来却很舒服。还原后，老旧这个形容词回到系动词后面说明椅子的特点。"},
    {"prompt":"说话人主要在对比什么？","sentence":"His poems I love. His novels I rarely read.","options":["两个不同的读者","写作时间的早晚","自己对两类作品的态度"],"answer":"自己对两类作品的态度",
      "hint":"两句里做判断的是同一个人。被放到最前面的两组词有什么不同？","why":"他的诗我很喜欢，小说我却很少读。读者没有换，换的是每次先拿出来谈的作品。"}
  ]
};
