import type {Exercise} from "./recorded-lesson";
import type {SeventeenthUnit} from "./seventeenth";

// The order of options is part of the saved lesson version.
export const seventeenthTasks:Record<SeventeenthUnit,Exercise[]>={
  G01:[
    {"prompt":"请圈出计划做的整件事，从不定式标记开始。","sentence":"They plan to visit the museum.","kind":"span","answer":"@2-5",
      "hint":"计划是前面的动词，参观和参观的地点一起读。","why":"他们打算参观博物馆。后面的不定式短语补充了计划内容。"},
    {"prompt":"点出这里作介词的那个单词。","sentence":"We look forward to the concert.","answer":"@3",
      "hint":"看表示期待的搭配以什么结尾，后面接的是一场音乐会。","why":"我们期待这场音乐会。后面能直接接名词短语，说明此处是介词。"},
    {"prompt":"赞助方反对增加开支。选择合适的形式。","sentence":"They object to ___ more money.","options":["spending","spend","to spend"],"answer":"spending",
      "hint":"先把反对这个搭配读完整。后面要接一项活动。","why":"他们反对多花钱。这里介词后接表示花钱这件事的动名词。"},
    {"prompt":"司机同意在外面等，补全回复。","sentence":"He agreed to ___ outside.","options":["waited","waiting","wait"],"answer":"wait",
      "hint":"这里是同意去做某事，跟计划去做一样。","why":"他同意在外面等。表示同意去做时，不定式标记后用动词原形。"},
    {"prompt":"把「我们期待见到你」排好。","sentence":"给来访者回信","kind":"order","pieces":["to","seeing you.","We","look forward"],"answer":"We look forward to seeing you.","reading":"We look forward to seeing you.",
      "hint":"先排完整的期待，再把见面这件事放到后面。","why":"我们期待见到你。前面的搭配带介词，后面用表示见面这项活动的形式。"}
  ],
  G02:[
    {"prompt":"点出表示过去作出决定的动词。","sentence":"She decided to work from home.","answer":"@1",
      "hint":"哪个动词随作决定的时间变成了过去式？","why":"她决定在家工作。发生变化的是决定，工作仍然用原形。"},
    {"prompt":"圈出他们希望做的完整内容。","sentence":"They hope to open a cafe near school.","kind":"span","answer":"@2-7",
      "hint":"从不定式标记开始，把做什么和在哪里都带上。","why":"他们希望在学校附近开一家咖啡馆。后半段说的是愿望的内容。"},
    {"prompt":"谁打算去接人？点出相应的人名。","sentence":"Mia plans to meet Tom at noon.","answer":"@0",
      "hint":"接人是后面的动作，汤姆是被接的人。","why":"米娅计划中午去接汤姆。计划和接人都由米娅负责。"},
    {"prompt":"只看到上周的这条记录，能否把修灯标为已完成？","sentence":"We planned to fix the light.","options":["可以，肯定修好","不能，只知道当时的计划","不能，肯定没修"],"answer":"不能，只知道当时的计划",
      "hint":"过去式说的是哪一个动作已经有了？","why":"我们当时计划修灯。后来有没有修好，句子没有交代。"},
    {"prompt":"把「本希望赢得比赛」排好。","sentence":"还在赛前","kind":"order","pieces":["the race.","Ben","to win","hopes"],"answer":"Ben hopes to win the race.","reading":"Ben hopes to win the race.",
      "hint":"先说本有什么愿望，再接动作和对象。","why":"本希望赢得比赛。单数变化在希望这个动词上，赢在不定式里用原形。"}
  ],
  G03:[
    {"prompt":"要说写作业之前先洗手，选合适形式。","sentence":"Wash your hands before ___ your homework.","options":["doing","do","to do"],"answer":"doing",
      "hint":"表示在某事之前的介词后面，直接接一项活动。","why":"做作业前洗手。这里开头的指令说洗手，介词后面用动名词表示做作业。"},
    {"prompt":"请点出动名词的宾语，说明读的是什么。","sentence":"I enjoy reading poems.","answer":"@3",
      "hint":"先问喜欢做什么，再在这项活动里问阅读什么。","why":"我喜欢读诗。读诗整段是喜欢的宾语，诗又是读的宾语。"},
    {"prompt":"我们尽量避免夜间开车。补全句子。","sentence":"We avoid ___ at night.","options":["to drive","drive","driving"],"answer":"driving",
      "hint":"留意避免这个动词的常用搭配。开车的动名词去掉了不发音的词尾。","why":"我们避免夜间开车。表示避免做某事，后面用动名词。"},
    {"prompt":"同一个动作，前面换了动词。怎么依次填空？","sentence":"She plans ___ tonight.\nShe enjoys ___ here.","options":["to sing","singing"],"answer":"to sing / singing","reading":"She plans to sing tonight.","echo":"She enjoys singing here.",
      "hint":"喜欢后面把唱歌这项活动当成宾语。","why":"她计划今晚唱歌，也喜欢在这儿唱。计划后接不定式，喜欢这项活动用动名词。"},
    {"prompt":"圈出介词后表示活动的完整短语。","sentence":"Ben is good at fixing old bikes.","kind":"span","answer":"@4-6",
      "hint":"介词不用圈，修什么样的车要保留。","why":"本擅长修旧自行车。修旧自行车这整个短语放在介词后。"}
  ],
  G04:[
    {"prompt":"电影一开始，观众就不再说话。怎么写？","sentence":"The audience stopped ___ when the film began.","options":["to talk","talking","talk"],"answer":"talking",
      "hint":"开场前已经在做什么？开场后这个活动结束了。","why":"电影开始时，观众停止了交谈。停止的是交谈本身。"},
    {"prompt":"你在爬山，看到了日出。哪一段交代了停下脚步的目的？请完整圈出。","sentence":"We stopped to take a picture.","kind":"span","answer":"@2-5",
      "hint":"找接下来打算做的事，动作和对象都要包括。","why":"我们停下来拍照。爬山暂停，拍一张照片是目的。"},
    {"prompt":"哪件事先发生？","sentence":"I remember meeting Jo at the station.","options":["先见到乔","先作出见面计划","先提醒乔"],"answer":"先见到乔",
      "hint":"把现在的回忆和回忆里的画面分开。","why":"我记得在车站见过乔。先有相遇的经历，后来才想起这一幕。"},
    {"prompt":"这是一条待办提醒。光看它，任务完成了吗？","sentence":"Remember to email the coach.","options":["完成了","确定没做","无法确认"],"answer":"无法确认",
      "hint":"找找有没有事后的汇报。","why":"记得给教练发邮件。这里在提醒，后面有没有照做还不知道。"},
    {"prompt":"设备已经装好。用「我没忘记买电池」汇报已办的事。","sentence":"汇报购买任务","kind":"order","pieces":["to","buy batteries.","I","remembered"],"answer":"I remembered to buy batteries.","reading":"I remembered to buy batteries.",
      "hint":"说出自己过去没忘记做，后面接要办的那件事。","why":"我没忘记买电池。开头说当时记得，后面的不定式说明具体做了什么。"}
  ],
  G05:[
    {"prompt":"谁答应打电话？点出人名。","sentence":"Jo promised to call Mia.","answer":"@0",
      "hint":"打电话是承诺的内容。谁自己作了承诺？","why":"乔答应给米娅打电话。前面作出承诺的人也是准备打电话的人。"},
    {"prompt":"老师把任务交给了谁？","sentence":"The teacher asked Ben to help Tom.","options":["汤姆","老师自己","本"],"answer":"本",
      "hint":"帮助汤姆是任务内容，先找老师请了谁。","why":"老师请本帮助汤姆。本是被请求的人，也是准备提供帮助的人。"},
    {"prompt":"点出希望被邀请的人。","sentence":"Mia wants Sam to be invited.","answer":"@2",
      "hint":"发出邀请的人没有明说。谁是这项邀请针对的人？","why":"米娅希望萨姆能受到邀请。提出愿望的是米娅，被邀请的是萨姆。"},
    {"prompt":"圈出完整的不定式短语，保留动作和接待对象。","sentence":"We want Jo to welcome the guests.","kind":"span","answer":"@3-6",
      "hint":"乔是去做这件事的人，从后面的不定式标记开始选。","why":"我们希望乔接待来宾。乔是执行者，来宾是接待对象。"},
    {"prompt":"谁负责打扫，原话交代了吗？","sentence":"The coach wants the room to be cleaned.","options":["教练","没有说","所有队员"],"answer":"没有说",
      "hint":"房间承受动作，提出要求的人并不一定亲自执行。","why":"教练希望房间得到打扫。说清了任务和对象，没指定谁来扫。"}
  ],
  G06:[
    {"prompt":"圈出让人放松的活动，包含演奏的对象。","sentence":"Playing the piano helps me relax.","kind":"span","answer":"@0-2",
      "hint":"谁或什么让我放松？把动词和乐器放在一起。","why":"弹钢琴让我放松。弹钢琴这整项活动作主语。"},
    {"prompt":"点出主句谓语动词。","sentence":"Learning new words takes practice.","answer":"@3",
      "hint":"前面说学什么，后面说这项活动需要什么。","why":"学习新词需要练习。学习新词是主语，需要才是主句的动词。"},
    {"prompt":"只说管理多个项目这一项工作，选择合适的谓语。","sentence":"Managing several projects ___ difficult.","options":["are","is","be"],"answer":"is",
      "hint":"多个项目是管理的对象。把管理项目整体换成这一件事。","why":"管理好几个项目很难。整项工作作主语，系动词用单数。"},
    {"prompt":"哪句直接评价了看书这项活动？","sentence":"A  Reading books is fun.\nB  Reading a book, Mia smiled.","options":["A","B"],"answer":"A","reading":"Reading books is fun.","echo":"Reading a book, Mia smiled.",
      "hint":"分别问什么很有趣，谁笑了。","why":"读书很有趣。这里读书是被评价的活动。另一句里笑的是米娅。"},
    {"prompt":"圈出保留人物和主要动作的整个主句。","sentence":"Waiting for the bus, Jo called her dad.","kind":"span","answer":"@4-7",
      "hint":"等车是打电话时的背景。留下谁给谁打电话。","why":"乔在等车的时候给爸爸打了电话。去掉前面的背景，主句仍然完整。"}
  ],
  G07:[
    {"prompt":"圈出被评价为明智的完整行动。","sentence":"To ask for help was wise.","kind":"span","answer":"@0-3",
      "hint":"保留求助动作的全部内容，在表示过去的系动词前收住。","why":"寻求帮助是明智的。开头整个不定式短语作主语。"},
    {"prompt":"点出连接两项活动的主句动词。","sentence":"To listen is to learn.","answer":"@2",
      "hint":"两边各有一个不定式。中间用什么把两者联系起来？","why":"倾听也是学习。中间是系动词，前面作主语，后面作表语。"},
    {"prompt":"用 it 开头，排成意思相同的说法。","sentence":"To enter now would be unsafe.","kind":"order","pieces":["unsafe","to enter now.","It","would be"],"answer":"It would be unsafe to enter now.","reading":"It would be unsafe to enter now.",
      "hint":"原来的判断带有会的意思，要把这部分保留下来。","why":"现在进入会不安全。形式主语在前，真正要评价的行动放到后面。"},
    {"prompt":"哪个改写既保留了行动也保留了评价？","sentence":"To cancel now would be costly.","options":["It would be costly to cancel now.","It would be free to cancel now.","It would be costly to wait."],"answer":"It would be costly to cancel now.","reading":"It would be costly to cancel now.",
      "hint":"逐一检查是不是现在取消，以及代价高不高。","why":"现在取消的代价会很高。改写后，行动仍然是现在取消，评价仍然是代价高。"}
  ],
  G08:[
    {"prompt":"你目送他进屋，想把进屋作为一次完整动作来讲。选最合适的说法。","sentence":"I saw him ___ the house.","options":["to enter","enter","entered"],"answer":"enter",
      "hint":"在看见后先接人，再接哪种动词形式来呈现整个事件？","why":"我看见他进了屋。人物后面直接接原形，把进屋当作完整动作。"},
    {"prompt":"我经过时听见他们在练习。哪一词突出动作正在进行？","sentence":"I heard them practicing outside.","answer":"@3",
      "hint":"听见的是我，做练习的是他们。看他们后面的动作。","why":"我听见他们正在外面练习。这里突出经过时听见的片段。"},
    {"prompt":"仅凭这句话，能知道画完成了吗？","sentence":"We saw Jo painting a picture.","options":["肯定完成","肯定没完成","没有交代"],"answer":"没有交代",
      "hint":"指出当时的活动，跟说明最后的结果是两回事。","why":"我们看见乔在画画。句子没有交代她最后画完没有。"},
    {"prompt":"听到铃声完整地响了一次。请用原形排出这句话。","sentence":"讲这一次响铃","kind":"order","pieces":["the bell","I heard","once.","ring"],"answer":"I heard the bell ring once.","reading":"I heard the bell ring once.",
      "hint":"在听到后先放发出声音的东西，再放原形。","why":"我听见铃响了一次。这里把一次响铃作为一个完整事件。"}
  ],
  U16:[
    {"prompt":"谁负责检查话筒？点人名。","sentence":"Jo had Ben test the microphone.","answer":"@2",
      "hint":"安排的人在前面，被安排做事的人紧跟在安排动词后。","why":"乔安排本检查话筒。把后面两部分连起来看，先说被安排的人，再说要做的事，所以是本去检查。"},
    {"prompt":"补全「他们让我用这台电脑」，表达许可。","sentence":"They let me ___ this computer.","options":["to use","using","use"],"answer":"use",
      "hint":"许可后面已经有接受许可的人，再接动词的哪一种形式？","why":"他们允许我用这台电脑。主动句中，表示允许的这个动词后面接人和原形。"},
    {"prompt":"排出「他被要求等候」。","sentence":"别人要求他等","kind":"order","pieces":["to wait.","was","He","made"],"answer":"He was made to wait.","reading":"He was made to wait.",
      "hint":"从被要求的这个人开始，先写出被动，再接带标记的动作。","why":"他被要求等候。变成被动，等这个动作的前面要加上不定式标记。"},
    {"prompt":"「我们获准离开」适合哪种写法？","sentence":"We were ___ to leave.","options":["made","allowed","asked"],"answer":"allowed",
      "hint":"我们拿到的是许可，没有人要求我们非走不可。","why":"我们获准离开。这里用表示被允许的搭配，别把获准当成被迫。"}
  ],
  G09:[
    {"prompt":"窗户需要由别人修理。选出完整的被动不定式。","sentence":"We want the window ___.","options":["to repair","to be repaired","repairing the house"],"answer":"to be repaired",
      "hint":"窗户是需要修的东西，不能自己动手修。","why":"我们希望窗户得到修理。这里要用不定式的被动形式。"},
    {"prompt":"请点出需要清洗的物品。","sentence":"Ben wants his jacket to be washed.","answer":"@3",
      "hint":"本是提出要求的人。找洗这个动作落在哪样物品上。","why":"本希望夹克得到清洗。被洗的是夹克，句子没有说谁来洗。"},
    {"prompt":"她喜欢被邀请，应该怎么说？","sentence":"She enjoys ___ to parties.","options":["inviting others","being invited","to invite"],"answer":"being invited",
      "hint":"她是收到邀请的人。前面的动词后接动名词。","why":"她喜欢被邀请参加聚会。动名词的被动形式让她成为接受邀请的人。"},
    {"prompt":"请点出实际被指定来翻译的人。","sentence":"We want the letter to be translated by Jo.","answer":"@8",
      "hint":"找在被动动作后面明确说明执行者的介词。","why":"我们希望这封信由乔翻译。最后的介词短语点明了乔。"},
    {"prompt":"工作单里还缺哪一项？","sentence":"The manager wants the door to be painted today.","options":["要刷的东西","提出要求的人","刷门的人"],"answer":"刷门的人",
      "hint":"负责人表达了愿望，句末只有日期信息。","why":"经理希望今天把门刷好。知道是门、知道是今天，可没有说由谁来刷。"}
  ],
  G10:[
    {"prompt":"请点出表示现在作判断的主句动词。","sentence":"Jo seems to have fallen asleep.","answer":"@1",
      "hint":"睡着是被判断的内容，哪个词说的是看起来？","why":"乔似乎已经睡着了。判断在现在，睡着在判断之前。"},
    {"prompt":"按照当时的判断，找出时间顺序。","sentence":"Sam seemed to have missed the train.","options":["先误车，后判断","先判断，后误车","一定没有误车"],"answer":"先误车，后判断",
      "hint":"把当时看起来当成参照点，推测的误车放在哪边？","why":"萨姆当时好像没赶上火车。推测中的误车早于当时的判断。"},
    {"prompt":"圈出他承认已经做过的整项活动。","sentence":"Ben admitted having used my phone.","kind":"span","answer":"@2-5",
      "hint":"保留使用的对象，也要包括表示动作更早的助动词。","why":"本承认用过我的手机。使用在承认之前。"},
    {"prompt":"你在核实报道。哪种转述最准确？","sentence":"She seems to have broken the record.","options":["已经正式确认破纪录","看起来已经破纪录","以后一定能破纪录"],"answer":"看起来已经破纪录",
      "hint":"既要保留动作比判断早，也要保留说话人有多确定。","why":"她似乎已经打破了纪录。要正式确认结果，还需要更多证据。"}
  ],
  U12:[
    {"prompt":"同伴在店里发来这条消息。他需要你提供什么？","sentence":"I can't decide which bag to buy.","options":["商店地址","选包的建议","出发时间"],"answer":"选包的建议",
      "hint":"把疑问词和包放在一起读，再看最后要做什么。","why":"我决定不了买哪个包。对方要在几个包之间作选择。"},
    {"prompt":"请点出得到说明后要操作设备的人。","sentence":"Jo taught Ben how to start the machine.","answer":"@2",
      "hint":"谁教，谁学？找按方法操作的那个人。","why":"乔教本怎么启动机器。学习操作方法的是本。"},
    {"prompt":"我不知道应该几点打电话。哪一种展开保留原意？","sentence":"I don't know when to call.","options":["when I should call","where I should call","when I called"],"answer":"when I should call","reading":"I don't know when I should call.",
      "hint":"时刻还要决定，是该何时做，不是在回想做过的时间。","why":"我不知道什么时候该打电话。展开以后保留时间和应该这层意思。"},
    {"prompt":"圈出还没解决的整段问题。","sentence":"We need to decide where to park the bus.","kind":"span","answer":"@4-8",
      "hint":"决定之后才是具体问题。连同要停的车一起读。","why":"我们得决定把车停在哪里。最后这一段问的是停车地点。"}
  ],
  U13:[
    {"prompt":"这里说的是哪段时间的情况？","sentence":"There used to be a lake here.","options":["这里将来修湖","过去这里有湖","已经习惯这个湖"],"answer":"过去这里有湖",
      "hint":"动词原形表示存在，前面的搭配让时间落在过去。","why":"这里过去有一个湖。这个搭配也能说过去的状态。"},
    {"prompt":"保留「她现在已经习惯早起」这层意思。","sentence":"She is used to ___ up early.","options":["getting","get","got"],"answer":"getting",
      "hint":"前面是表示习惯于的完整搭配。介词后放早起这个活动。","why":"她已经习惯早起。这里需要动名词，起床的第一个词要双写最后一个字母再加结尾。"},
    {"prompt":"圈出表示正在逐步适应的完整搭配，停在名词前。","sentence":"We are getting used to the noise.","kind":"span","answer":"@1-4",
      "hint":"从主语后开始，保留表示过程的词和名词前的介词。","why":"我们正在适应这种噪声。后面直接接名词，前面表示适应的过程。"},
    {"prompt":"以前走路，如今已习惯坐公交车。分别补好两处。","sentence":"I used to ___ to work.\nI'm used to ___ the bus now.","options":["taking","take"],"answer":"walk / taking","reading":"I used to walk to work.","echo":"I'm used to taking the bus now.",
      "hint":"这次前面已经有表示状态的系动词，最后的介词后面接一项活动。","why":"我过去走路上班，现在习惯坐公交车了。第一句说过去常做什么，走路用原形。第二句说现在习惯了什么，介词后用动名词。"}
  ],
  U14:[
    {"prompt":"同事已经确定了什么？","sentence":"We've decided not to cancel the meeting.","options":["取消会议","不取消会议","还没决定是否取消"],"answer":"不取消会议",
      "hint":"先看决定有没有作出，然后找被否定的具体动作。","why":"我们已经决定不取消会议。决定成立，否定的是取消这个动作。"},
    {"prompt":"只按这句话，能确定的是哪一项？","sentence":"I didn't ask Sam to leave.","options":["我没要求萨姆离开","我请萨姆留下","萨姆肯定走了"],"answer":"我没要求萨姆离开",
      "hint":"把否定和紧跟着的动作读在一起。","why":"我没有请萨姆离开。这里没有交代是否请他留下，也没有说他后来去了哪里。"},
    {"prompt":"把「我请她不要等」排好。","sentence":"请求确实已经发出","kind":"order","pieces":["not","to wait.","I asked","her"],"answer":"I asked her not to wait.","reading":"I asked her not to wait.",
      "hint":"先说我请她，再把不放在等候这个动作前。","why":"我请她不要等。否定放在后面的不定式前，保留了提出请求这件事。"},
    {"prompt":"向朋友为没有发消息道歉。按本课写法选词。","sentence":"I'm sorry for ___ you.","options":["not text","not to text","not texting"],"answer":"not texting",
      "hint":"前面是介词，后面用动名词，否定放在这个活动前。","why":"抱歉没给你发消息。介词后接带否定的动名词短语。"},
    {"prompt":"圈出整段表示不要做的事情，包括否定词。","sentence":"We asked Mia not to touch the screen.","kind":"span","answer":"@3-7",
      "hint":"被要求的人不用圈。找不要做什么，保留动作和对象。","why":"我们请米娅不要碰屏幕。否定跟着碰屏幕这个动作，不影响前面的请求。"}
  ]
};
