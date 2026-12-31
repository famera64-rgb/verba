import type {Exercise} from "./recorded-lesson";
import type {EleventhUnit} from "./eleventh";

// The order of options is part of the saved lesson version.
export const eleventhTasks:Record<EleventhUnit,Exercise[]>={
  D03:[
    {"prompt":"校刊要送去印刷了。读完同事的留言，能确认什么？","sentence":"I’ve finished the cover.","options":["已印完","封面已做好","整本都写完了"],"answer":"封面已做好",
      "hint":"看完成这个动作的对象，究竟是哪一部分？","why":"我已经做好了封面。这里只确认了封面完成，没交代其他页面，也没说印完了。"},
    {"prompt":"两位摄影师都交过照片了。按现在完成时补全。","sentence":"Both photographers ___ sent their photos.","options":["have","has","are"],"answer":"have",
      "hint":"想想两位摄影师能换成哪个代词。","why":"两位摄影师都已经发来了照片。主语是两个人，这里用 have，后面接过去分词。"},
    {"prompt":"从今天开始到现在，已经拍了五张。选出正确的形式。","sentence":"I’ve ___ five photos today.","options":["took","take","taken"],"answer":"taken",
      "hint":"开头的缩写里已经有助动词。接下来要找动词的第三种形式。","why":"今天我已经拍了五张照片。这里用的是拍照这个动词的过去分词，不用一般过去时里的形式。"},
    {"prompt":"问朋友有没有参加过摄影比赛。按一般疑问句组句。","sentence":"你参加过摄影比赛吗？","kind":"order","pieces":["ever","entered a photo contest?","Have","you"],"answer":"Have you ever entered a photo contest?","reading":"Have you ever entered a photo contest?",
      "hint":"先放能提到主语前的助动词，接着是说话的对象。","why":"你曾经参加过摄影比赛吗？助动词放在你前面，问有没有过这种经历。"},
    {"prompt":"哪一段说明从什么时候开始？圈出整组。","sentence":"We’ve been here since last June.","kind":"span","answer":"@3-5",
      "hint":"把引出起点的小词和表示日期的词一起带上。","why":"我们从去年六月起就在这里了。去年六月是起点，前面的小词也属于表示起点的这一组。"},
    {"prompt":"她到现在已经当了三年队长。补出表示时长的词。","sentence":"She has been our captain ___ three years.","options":["since","for"],"answer":"for",
      "hint":"三年是一个起点，还是一段时间？","why":"她当我们的队长已经三年了。这里给的是整段时长，没指出从哪天开始。"}
  ],
  D04:[
    {"prompt":"作者站在什么时候回看？圈出表示参照时刻的整组词。","sentence":"By nine o’clock, the last bus had left.","kind":"span","answer":"@0-2",
      "hint":"把表示到某时为止的小词也一起圈进来。","why":"到九点时，末班车已经走了。九点是用来回看的时刻，车实际几点走并没有说。"},
    {"prompt":"谁先到餐馆？","sentence":"When I arrived, Ben had already found a table.","options":["我","本","同时到"],"answer":"本",
      "hint":"我到时，谁已经找好座位了？","why":"我到时，本已经找好了一张桌子。所以本比我先到，尽管前面先提到我。"},
    {"prompt":"昨天开场时大家已经买好了票。用过去完成时补全。","sentence":"They ___ their tickets.","options":["had buy","have bought","had bought"],"answer":"had bought",
      "hint":"回到开场的时刻，再找买的过去分词。","why":"他们之前已经买好了票。助动词要配合过去的参照点，后面接买的过去分词。"},
    {"prompt":"出门前关了窗。原句是否需要改时态？","sentence":"I closed the window before I went out.","options":["可以保留","必须改第一处","必须改第二处"],"answer":"可以保留",
      "hint":"找找这句里有没有别的词已经交代了先后。","why":"我出门前关了窗。连接前后的词已经交代了顺序，这两个一般过去时完全可以保留。"},
    {"prompt":"把已经结束的活动补到晚归的故事里。","sentence":"The party ___ by the time we got home.","options":["has ended","had ended","is ending"],"answer":"had ended",
      "hint":"我们到家的时间已经过去。聚会到那时是什么情况？","why":"等我们到家时，聚会已经结束了。到家是过去的参照点，聚会结束发生得更早。"}
  ],
  T08:[
    {"prompt":"我们还在排练。用现在完成进行时说清这两个小时。","sentence":"We ___ for two hours.","options":["have practiced","has been practicing","have been practicing"],"answer":"have been practicing",
      "hint":"看主语，再找既有中间部分又有动作过程的组合。","why":"我们排练了两个小时了。这里要强调持续的过程，复数主语后用这一整组。"},
    {"prompt":"朋友刚停下来擦汗。读这句话，哪一种解释合理？","sentence":"He’s been running.","options":["刚跑过步","明天准备跑","一定还在跑"],"answer":"刚跑过步",
      "hint":"注意擦汗时的情景。句子一定要求他此刻还在动吗？","why":"他刚才一直在跑步。活动可以刚停下来，汗还在，这正是眼前看得到的影响。"},
    {"prompt":"只知道这句话，哪一项不能确认？","sentence":"I’ve been cleaning the kitchen.","options":["打扫过厨房","每处都打扫好了"],"answer":"每处都打扫好了",
      "hint":"比较做过的事情和最终的完成程度。","why":"我一直在打扫厨房。这句话交代了活动，不能据此保证每个角落都已经清洁完毕。"},
    {"prompt":"圈出完整的现在完成进行时动词组，别带上时长。","sentence":"They have been waiting for an hour.","kind":"span","answer":"@1-3",
      "hint":"从主语后的助动词开始，到表示等待的动作结束。","why":"他们已经等了一个小时。动词组包括开头的助动词、中间的过去分词和表示等待的这一部分。"},
    {"prompt":"为什么这里的动词组只到 been 为止？","sentence":"She has been our coach for two years.","options":["表示未来计划","后面说的是身份","漏了一个动作"],"answer":"后面说的是身份",
      "hint":"看表示时长的词前面，说的是动作，还是身份？","why":"她当我们的教练已有两年了。这里说的是持续的身份，用的是现在完成时。"}
  ],
  T09:[
    {"prompt":"信里说的是昨天。四个小时算到哪一刻？","sentence":"Ben arrived at noon. I had been waiting for four hours.","options":["昨天下午四点","昨天中午","写信的现在"],"answer":"昨天中午",
      "hint":"找到本到来的那一刻。","why":"本中午到了。当时我已经等了四个小时。中午是回看的时刻，四小时向前算。"},
    {"prompt":"昨天五点停工，此前连续干了两小时。几点开始？","sentence":"We stopped at five. We had been working for two hours.","options":["三点","五点","七点"],"answer":"三点",
      "hint":"用结束的时刻往前推，不要往后加。","why":"我们五点停工，当时已经连续工作了两小时。从五点往前推，就是三点。"},
    {"prompt":"哪一组词说的是造成疲惫的持续活动？圈出完整动词组。","sentence":"She was tired. She had been swimming.","kind":"span","answer":"@4-6",
      "hint":"找出说明之前活动的那一整组动词。","why":"她当时很累，之前一直在游泳。后半句交代了当时疲惫的原因。"},
    {"prompt":"回看昨天门开的时候，选过去完成进行时。","sentence":"They ___ outside for an hour when the doors opened.","options":["have been waiting","will be waiting","had been waiting"],"answer":"had been waiting",
      "hint":"门是在过去打开的。想想这时开头的助动词要换成什么。","why":"开门时，他们已经在外面等了一小时。观察点在过去，所以把开头的助动词换成过去形式。"}
  ],
  D05:[
    {"prompt":"组长要登记已回了几封邮件。哪条可直接使用？","sentence":"I’ve replied to eight emails.\nI’ve been replying to emails.","options":["第一条","第二条","两条都行"],"answer":"第一条","reading":"I’ve replied to eight emails.","echo":"I’ve been replying to emails.",
      "hint":"哪一句可以让组长立即填上数量？","why":"我已经回了八封邮件。第二条只说一直在回邮件，没有交代回了几封。"},
    {"prompt":"要解释衣服上为什么沾着泥，选突出刚才持续过程的说法。","sentence":"I ___ in the garden.","options":["have worked","will work","have been working"],"answer":"have been working",
      "hint":"想想说话人要把哪一段活动展现在听者面前。","why":"我刚才一直在花园干活。这里特意让对方看到刚才劳动的过程，用完成进行时。"},
    {"prompt":"这位老师仍在学校任教。哪种判断符合这两句？","sentence":"I’ve taught here for years.\nI’ve been teaching here for years.","options":["第一句一定已离职","两句都说任教多年","第二句一定已离职"],"answer":"两句都说任教多年","reading":"I’ve taught here for years.","echo":"I’ve been teaching here for years.",
      "hint":"时长相同，说话人也相同。句子有没有真的提离职？","why":"两句都表示我在这儿教书多年。第二句更突出持续的活动，都不用理解成已经离职。"},
    {"prompt":"昨天下午盘点时，我们已经卖出了二十张票。怎么写？","sentence":"By then, we ___ twenty tickets.","options":["had sold","had been selling","have sold"],"answer":"had sold",
      "hint":"先看盘点的时间，再看二十张是已经售出的数，还是持续的时长。","why":"当时我们已经卖出了二十张票。说的是过去某个时刻前已经取得的成果。"},
    {"prompt":"要核实维修用了多久，圈出能填进工时表的整段。","sentence":"They had been fixing the lift for two hours.","kind":"span","answer":"@6-8",
      "hint":"工时表需要一段时间，把引出时间的词也带上。","why":"他们那时已经连续修电梯两小时了。可以填入时长，两小时不代表电梯已经修好。"}
  ],
  T10:[
    {"prompt":"明天排练从六点到八点。会议电话几点会打断排练？","sentence":"We’ll be rehearsing from six to eight.","options":["五点半","七点","八点半"],"answer":"七点",
      "hint":"把每个候选时刻放到排练的起止时间之间试试。","why":"我们六点到八点会在排练，七点正好落在排练当中。"},
    {"prompt":"预计来客到时她正在做饭，补全将来进行时。","sentence":"She ___ cooking when we arrive.","options":["will be","will is","is be"],"answer":"will be",
      "hint":"主语是她，但表示将来的助动词后面要用原形。","why":"我们到的时候她会在做饭。表示将来的助动词后面跟原形，不能换成第三人称单数。"},
    {"prompt":"明天下午三点我会在教课。把回复排好。","sentence":"我三点会在教课。","kind":"order","pieces":["be teaching","will","at three.","I"],"answer":"I will be teaching at three.","reading":"I will be teaching at three.",
      "hint":"先放说话人，再搭出将来进行时，时间放最后。","why":"我三点会在教课。先说我，接着用将来的助动词，再加表示进行的部分。"},
    {"prompt":"能确定访谈恰好从几点开始吗？","sentence":"At four, I’ll be interviewing Ben.","options":["四点整","一定是三点","没有交代"],"answer":"没有交代",
      "hint":"四点是观察的时刻。句子里有没有表示开始的动词？","why":"四点我会在采访本。只知道四点有这项活动，不能把四点当成访谈的准确起点。"},
    {"prompt":"圈出表示明晚八点正在做的事的完整动词组。","sentence":"At eight tomorrow evening, they will be driving home.","kind":"span","answer":"@5-7",
      "hint":"从表示将来的助动词开始，到动作本身为止。","why":"明晚八点他们会在开车回家。动词组里同时包含将来的方向和进行中的动作。"}
  ],
  T11:[
    {"prompt":"圈出能填写「最晚什么时候」的整个时间短语。","sentence":"We’ll have moved out by next Monday.","kind":"span","answer":"@4-6",
      "hint":"把引出期限的小词和日期一起选上。","why":"我们预计最晚到下周一就会搬走。整个短语给出界点，并没有指定搬家当天。"},
    {"prompt":"今天是周二，根据这条消息，能把哪项记进计划？","sentence":"I’ll have fixed the bike by Saturday.","options":["已经修好","预计到周六修好","周六才能开始"],"answer":"预计到周六修好",
      "hint":"把计划和今天已经能核实的事分开。","why":"预计到周六我会修好自行车。这里只承诺了期限，不能记成现在就修好了。"},
    {"prompt":"她预计到下周会读完。用将来完成时补全。","sentence":"She ___ the book by next week.","options":["will has finished","will have finish","will have finished"],"answer":"will have finished",
      "hint":"检查中间是不是原形，最后是不是过去分词。","why":"她预计到下周就会读完这本书。尽管主语是她，表示将来的助动词后仍用原形，再接过去分词。"},
    {"prompt":"客人五点到。想说那时我们还在准备，怎么表达？","sentence":"At five, we ___ dinner.","options":["will be preparing","will have prepared"],"answer":"will be preparing",
      "hint":"客人看到的是做饭的过程，还是已经摆好的晚餐？","why":"五点我们会在准备晚餐。选将来进行时，强调当时的动作，不承诺准备完毕。"},
    {"prompt":"组句，句末给出截止时间。","sentence":"我们到那时会寄出包裹。","kind":"order","pieces":["by then.","have sent","We will","the parcel"],"answer":"We will have sent the parcel by then.","reading":"We will have sent the parcel by then.",
      "hint":"先放主语和表示将来的部分，再接完成结构和寄出的东西。","why":"到那时我们会把包裹寄出去。把表示期限的短语放在句末，就交代了预计完成的时间。"}
  ],
  T12:[
    {"prompt":"今天是周一。留言里的五天算到什么时候？","sentence":"By Friday, we’ll have been camping for five days.","options":["今天","周五","下周一"],"answer":"周五",
      "hint":"看最前面给出的那一天。","why":"到周五，我们就连续露营五天了。说的是周五回看的一段时间，不是今天已经住了五天。"},
    {"prompt":"圈出表示到那时持续了多久的整组词。","sentence":"By noon, she’ll have been working for six hours.","kind":"span","answer":"@6-8",
      "hint":"前面给出中午，后面哪部分能填工时？","why":"到中午她就连续工作六小时了。表示时长的小词和六小时要一起看。"},
    {"prompt":"这句能告诉我们火车几点到终点站吗？","sentence":"By two, we’ll have been traveling for an hour.","options":["两点到","一点到","无法确定"],"answer":"无法确定",
      "hint":"说话人只计算了多长时间，还是交代了下车时间？","why":"到两点我们就行进了一小时。这个界点用来计算时长，后面是否继续走，句子没有交代。"}
  ],
  T13:[
    {"prompt":"上周的天气预报预测周日有雨。圈出表达当时预期的完整动词组。","sentence":"The forecast said it would rain on Sunday.","kind":"span","answer":"@4-5",
      "hint":"先找到表示预期的小词，再带上它后面的天气动作。","why":"天气预报说星期天会下雨。这里从预报发出的时刻，往后看星期天的天气。"},
    {"prompt":"按昨天的预期补全，注意后面的动词形式。","sentence":"We thought the train ___ at six.","options":["would leave","would left","would leaves"],"answer":"would leave",
      "hint":"前面已经交代了过去视角，后面的动作不用再变过去式。","why":"我们以为火车六点会开。表示当时预期的词后面用动词原形。"},
    {"prompt":"他们当时原打算骑车去。补全句子。","sentence":"They ___ going to ride their bikes.","options":["was","are","were"],"answer":"were",
      "hint":"先看那是过去的计划，再看主语能配哪一种过去式。","why":"他们当时打算骑车去。主语是他们，前面要用对应的复数过去式。"},
    {"prompt":"她原打算买票，后来怎样？","sentence":"She was going to buy a ticket, but the show was sold out.","options":["成功买票","票已售罄","没有想过买票"],"answer":"票已售罄",
      "hint":"哪一部分说计划，哪一部分说遇到的实际情况？","why":"她原本打算买票，可演出的票已售罄。这次有了后半句，才知道计划遇到的情况。"},
    {"prompt":"只读这条记录，能确认是否真的按时出发了吗？","sentence":"They said they would leave at dawn.","options":["确定准时","还不能确定","确定晚点"],"answer":"还不能确定",
      "hint":"这里记的是出发记录，还是别人的原话？","why":"他们说会在黎明出发。这里只记着当时的说法，没有留下实际出发的时间。"}
  ],
  T14:[
    {"prompt":"周日开会时，大家预计哪天中午会在路上？","sentence":"On Sunday, we thought we would be traveling at noon on Monday.","options":["周日中午","周一中午","每周一"],"answer":"周一中午",
      "hint":"开会时说的是随后哪一天的行程？","why":"周日我们以为周一中午会在路上。周日是当时的观察点，周一中午是预想的时刻。"},
    {"prompt":"圈出表示当时预计正在做的事的完整动词组。","sentence":"She said she would be teaching at ten.","kind":"span","answer":"@3-5",
      "hint":"从表示当时预期的词开始，直到教学这个动作。","why":"她说十点会在上课。这一组把过去的视角和随后正在进行的活动连在了一起。"},
    {"prompt":"这份计划能证明比赛恰好三点开始吗？","sentence":"They said they would be playing at three.","options":["能，三点准时开始","能，三点肯定结束","不能，只知道预计在比赛"],"answer":"不能，只知道预计在比赛",
      "hint":"看看说的是比赛当中，还是开赛的那一刻。","why":"他们说三点会在比赛。我们可以定位到预计的比赛过程，但具体开赛时间并没有说。"}
  ],
  T15:[
    {"prompt":"上月留下的预测中，预计到哪一天已经装好灯？","sentence":"In May, she predicted they would have installed the lights by June first.","options":["五月初","六月一日","五月底已确认"],"answer":"六月一日",
      "hint":"分开作出预测的月份和计划里的期限。","why":"她五月预测，到六月一日灯就会装好。五月是作预测的时候。"},
    {"prompt":"圈出表示当时预计会完成的完整动词组。","sentence":"We thought we would have moved by then.","kind":"span","answer":"@3-5",
      "hint":"从表示当时预期的词开始，到搬家这个动作结束。","why":"我们当时以为到那时就会搬好家了。这一组既有过去的视角，也有完成的意思。"},
    {"prompt":"周一说过一个期限。实际是哪天完成？","sentence":"On Monday, he said he would have finished by Friday. He finished on Thursday.","options":["周四","周五","只能确定周一"],"answer":"周四",
      "hint":"找一句写的是实际发生的动作。","why":"周一他说预计到周五就能完成，后来周四就完成了。实际完成日期要读后面那一句。"}
  ],
  T16:[
    {"prompt":"这十年的计算终点在哪里？","sentence":"In March, he said he would have been working here for ten years by August.","options":["三月采访时","八月时","八月再过十年"],"answer":"八月时",
      "hint":"月份里，一个是说话时间，另一个是预计的计算终点。","why":"三月他说，到八月就在这里工作十年了。计算终点在八月，不在三月。"},
    {"prompt":"圈出表示预计总时长的短语，带上引出时长的小词。","sentence":"She thought she would have been training for six months by then.","kind":"span","answer":"@7-9",
      "hint":"留意时长和时点的不同。","why":"她当时想，到那时自己就连续训练六个月了。六个月是从那个时点往前算的时长。"},
    {"prompt":"这句话交代了他一定在五月离开球队吗？","sentence":"He said he would have been coaching the team for a year by May.","options":["一定离开","一定续约","没有交代"],"answer":"没有交代",
      "hint":"到五月能算出任教时长，能不能据此知道下一步打算？","why":"他说，到五月自己就执教这支球队一年了。五月是计算时长的界点，之后去留还没说。"}
  ],
  T17:[
    {"prompt":"她以前是护士，现在已经转行。哪种说法突出过去的状态？","sentence":"She ___ a nurse.","options":["would be","used to be","used to was"],"answer":"used to be",
      "hint":"说的是持续身份。留意表示过去那一组后面的动词形式。","why":"她以前是护士。强调过去的身份和现在不同，表示以前的这一组后面用原形。"},
    {"prompt":"把「我们以前常放风筝」排成一句话。","sentence":"我们以前常放风筝。","kind":"order","pieces":["fly","We","kites.","used to"],"answer":"We used to fly kites.","reading":"We used to fly kites.",
      "hint":"先放人，再放表示从前常常的一组，后面接动作和对象。","why":"我们以前常放风筝。过去的意思已经由前面这一组表达，放风筝的动作保持原形。"},
    {"prompt":"这位爷爷说的是哪种情况？","sentence":"When I was young, we would skate here every winter.","options":["从前常做的事","当时的一项预测","现在提出的请求"],"answer":"从前常做的事",
      "hint":"把年轻时和每年冬天这两处合起来看。","why":"我年轻的时候，我们每年冬天都在这里滑冰。过去的背景和反复出现的季节，表明这是过去的习惯。"},
    {"prompt":"那天下午我们第一次遇到本。补出这一次相遇。","sentence":"That afternoon, we ___ Ben for the first time.","options":["would meet","used to meet","met"],"answer":"met",
      "hint":"第一次遇见同一个人，能当作反复的习惯吗？","why":"那天下午，我们第一次遇见本。一个具体的时间，一次相遇，用一般过去时。"},
    {"prompt":"句子用了普通过去式，圈出能看出反复的整组时间词。","sentence":"We visited Grandma every weekend.","kind":"span","answer":"@3-4",
      "hint":"找出表示隔多久发生一次的完整短语。","why":"我们那时每个周末都去看奶奶。一般过去时配上每个周末，也能说反复做的事情。"}
  ]
};
