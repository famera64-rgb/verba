// A chapter case uses a single continuous English message. Each clue points
// back to the original, never to an alternative translation of the answer.
export type ReviewTask={
  prompt:string;line:number;action:string;evidence:string;result:string;reason:string;
}&({kind?:"choice";choices:string[];answer:number;clues:string[]}|{kind:"span";hint:string});

export type ReviewContext={
  firstRead?:string;ready?:string;translation?:string;
  source:string;followUp:string;followUpTitle:string;action:string;sampleHeading:string;
};
type Case={
  context?:ReviewContext;
  chapter:string;title:string;heading:string;intro:string;
  message:string[];skills:string[];
  audio:{label:string;title:string;glossary:string};
  questions:ReviewTask[];
  response:{intro:string;glossary:string;prompt:string;request:string;sample:string;reason:string};
};

export const chapterCases:Record<number,Case>={
  11:{
    chapter:"第十一章",title:"编辑台的收稿记录",heading:"把已经收到的稿件和交稿计划分开",
    intro:"周四下午，你接手校刊编辑台。听同事的留言，更新收稿记录。",
    message:["I’ve received Mia’s photos.","Ben has been writing the story all morning.","He says he’ll have sent it by Friday."],
    skills:["确认哪些材料已收到","区分还在写和已写完","读懂承诺的期限"],
    audio:{"label":"同事的交接留言","title":"At the editor’s desk","glossary":"receive 收到 · photos 照片 · story 报道 · send 发出"},
    questions:[
      {"prompt":"哪些资料现在可以移入「已收到」？","choices":["本的报道","米娅的照片","两份都可以"],"answer":1,
        "clues":["写了一上午和已经收到报道之间还差哪一步？","","把编辑亲口确认收到的东西找出来。"],
        "line":0,"action":"received","evidence":"received Mia’s photos","result":"照片可以入档",
        "reason":"第一句是编辑确认已经收到的材料。第二句只说明本一直在写报道。"},
      {"prompt":"本的稿件这栏，怎样备注才准确？","choices":["周五前后再开始写","今天已经收到","承诺到周五发出"],"answer":2,
        "clues":["看看本说的是开始写的时间，还是预计能发出的时间。","听到的是承诺，还是收件记录？",""],
        "line":2,"action":"by Friday","evidence":"he’ll have sent it by Friday","result":"写下交稿期限",
        "reason":"这里从周五回看预计已经完成的动作。能确认的是承诺，不能断定他已经发出了。"}
    ],
    response:{intro:"同事正在整理明天的版面，想确认手上有什么。",glossary:"everything 全部材料 · yet 到现在",
      prompt:"告诉同事已经收到什么，哪一项还需要核实。",request:"Have we got everything yet?",
      sample:"We’ve got the photos. I’m not sure about the story yet. Ben says he’ll have sent it by Friday.",
      reason:"只确认照片已经到手。用 Ben says 引出他的承诺，保留消息来源。"}
  },
  12:{
    chapter:"第十二章",title:"展馆入口的公告",heading:"看懂参观规定，分清谁来做什么",
    intro:"你带同伴参观摄影展，到入口才看到新通知。帮他理清要准备的东西和现场的规定。",
    message:["You don’t have to bring headphones.","You mustn’t take photos inside.","All bags will be checked at the gate."],
    skills:["找出可以不带的物品","读出禁止事项","看懂哪些物品要检查"],
    audio:{"label":"入口通知","title":"At the gallery","glossary":"headphones 耳机 · inside 在里面 · gate 大门 · check 检查"},
    questions:[
      {"prompt":"同伴没带耳机，但想在里面拍照。哪一件事违反了通知？","choices":["没带耳机","在里面拍照","两件都违反"],"answer":1,
        "clues":["第一句取消的是携带义务。再找明确禁止做的事。","","把两处否定分别读一遍，它们给人的选择一样多吗？"],
        "line":1,"action":"mustn’t","evidence":"mustn’t take photos inside","result":"馆内不准拍照",
        "reason":"耳机不必自带。拍照则是明确禁止的，两处否定的意思不同。"},
      {"prompt":"要安排入场检查。通知中还缺少哪条信息？","choices":["检查地点","检查对象","检查人是谁"],"answer":2,
        "clues":["地点在最后几个词里。","注意第三句的主语，说的是哪些物品。",""],
        "line":2,"action":"checked","evidence":"All bags will be checked at the gate","result":"没有写出检查人",
        "reason":"通知写了在门口检查所有包，却没写由谁来检查。不能擅自替工作人员分配任务。"}
    ],
    response:{intro:"同伴想在包里翻找耳机。先回答他，再提醒他入场需注意的事。",glossary:"own 自己的 · need 需要",
      prompt:"告诉他耳机的要求，再提醒他不要在里面拍照。",request:"Do I need my own headphones?",
      sample:"No, you don’t. Just remember, we mustn’t take photos inside.",
      reason:"先回答不需要自带，再用 mustn’t 指出禁止事项。若只说不必拍照，朋友可能误以为拍不拍都行。"}
  },
  13:{
    chapter:"第十三章",title:"一张没写全的值班单",heading:"对上值班人，问清地点",
    intro:"你接手周末值班表。先确认每个人做什么，再核对门口布置的两样东西。",
    message:["Mia checks tickets, and Leo, bags.","Please bring the blue signs and flags.","The signs go by the front door."],
    skills:["补回省略的动作","找齐要带的物品","确认哪些物品放前门"],
    audio:{"label":"同事留言","title":"Saturday at the hall","glossary":"check 检查 · sign 指示牌 · flag 旗子 · front door 前门"},
    questions:[
      {"prompt":"有访客需要查包，你该让他去找谁？","choices":["Mia","Leo","两人都查包"],"answer":1,
        "clues":["米娅的名字后面紧跟着她负责检查的东西。","","这里有两个人和两样东西，试着一一对应。"],
        "line":0,"action":"Leo, bags","evidence":"Mia checks tickets, and Leo, bags","result":"利奥负责查包",
        "reason":"米娅查票，利奥查包。后半句借用前面的 checks，不能因为漏写动作就把两个对象都交给米娅。"},
      {"prompt":"你已经把指示牌放在前门。还需要向同事确认哪一项？","choices":["指示牌的位置","是否要带旗子","旗子摆在哪里"],"answer":2,
        "clues":["最后一句直接说了指示牌放在什么位置。","第二句列了两样都要带的物品。",""],
        "line":2,"action":"The signs","evidence":"The signs go by the front door","result":"留言只写了指示牌的位置",
        "reason":"第二句让你带上指示牌和旗子。最后一句只给指示牌安排了位置。旗子是否也放在那里，还有待确认。"}
    ],
    response:{intro:"同伴拿着一捆旗子走过来。",glossary:"these flags 这些旗子",
      prompt:"告诉他已经确认的位置只适用于指示牌，再提议问问米娅。",request:"Where do these flags go?",
      sample:"The signs go by the front door. Let's ask Mia about the flags.",
      reason:"先说已经知道的摆放位置，再点明要确认的物品。即使同一条留言列出两样东西，也不能直接给它们安排同一个位置。"}
  },
  14:{
    chapter:"第十四章",title:"今天谁来领书",heading:"核准读者名单，发出通知",
    intro:"你负责图书馆的借阅小组。普通读者有十二人，其中四人预约了书。另一个小组有三名志愿者。",
    message:["Readers who reserved a book should come at two.","Our three volunteers, who have library cards, should come at three.","Please bring the email that confirms your time."],
    skills:["按条件筛出领取人","分清补充说明和条件","确定该带哪一封邮件"],
    audio:{"label":"两份领取通知","title":"Library pickup","glossary":"reserve 预约 · volunteer 志愿者 · library card 借书证 · confirm 确认"},
    questions:[
      {"prompt":"两点那一批，应该发给哪些普通读者？","choices":["十二人全发","只发给四位预约者","发给其余八人"],"answer":1,
        "clues":["先看看读者这个名词后面有没有限制范围的条件。","","找一找谁做过预约。这里有没有否定这个动作？"],
        "line":0,"action":"who reserved a book","evidence":"Readers who reserved a book","result":"按预约名单发给四人",
        "reason":"从句限定了这里的读者。四人来自登记信息，时刻来自通知。两者合起来才是发信名单。"},
      {"prompt":"三点那一批还要按借书证重新筛选吗？","choices":["不用，三名志愿者全到","只选一位持证者","要先等新的持证名单"],"answer":0,
        "clues":["","哪儿说了只要一个人？先找明确的人数。","轻轻读过两处逗号中间的词，再看是谁应该过来。"],
        "line":1,"action":"who have library cards","evidence":"Our three volunteers, who have library cards","result":"三位志愿者全都要来",
        "reason":"这条已经指明了三名志愿者，借书证只是补充这三人的共同情况。去掉插入的说明，人数和时间仍然清楚。"}
    ],
    response:{intro:"一名已经预约的普通读者来问领取安排。",glossary:"bring 带来 · reserve 预约",
      prompt:"告诉对方到场时间，再说明应当带哪一封邮件。",request:"I reserved a book. When should I come, and what should I bring?",
      sample:"Please come at two and bring the email that confirms your time.",
      reason:"先按他的预约身份选两点，再用定语从句说明是确认时间的那封邮件。没有必要把志愿者的安排也讲一遍。"}
  },
  15:{
    chapter:"第十五章",title:"会议记录能写到哪一步",heading:"把决定和待确认的事分开写",
    intro:"你参加校园电影夜的筹备会。散会后收到三条记录，只把确定的内容写进公告。",
    message:["The team announced that the film would start at seven.","We still don't know whether the hall is free.","The news that Jo shared surprised us."],
    skills:["写清已宣布的决定","标明场地还未确认","分清来源和具体内容"],
    audio:{"label":"筹备会记录","title":"Film night","glossary":"announce 宣布 · hall 礼堂 · free 空着的 · share 分享"},
    questions:[
      {"prompt":"现在能明确写进公告的是哪一项？","choices":["七点开场","礼堂已订好","乔负责放映"],"answer":0,
        "clues":["","再读表示还不知道的那部分，场地确定了吗？","乔分享了一条消息，能看出谁负责放映吗？"],
        "line":0,"action":"that the film would start at seven","evidence":"announced that the film would start at seven","result":"已公布七点开场",
        "reason":"宣布后面接了一整件事。句中用了过去的视角，仍然说清了宣布的时间安排。"},
      {"prompt":"只看最后一条，你能写下乔说了什么具体消息吗？","choices":["能，礼堂已空出来","不能，只知道谁分享了消息和大家的反应","能，乔宣布了放映时间"],"answer":1,
        "clues":["会场情况还在确认，末句有没有交代消息内容？","","先把那条消息放回分享后面，看看有没有说消息就是放映时间。"],
        "line":2,"action":"that Jo shared","evidence":"The news that Jo shared","result":"保留消息来源，不擅自补内容",
        "reason":"把消息放回去，只能得到乔分享了消息。这一段在描述哪条消息，并没有把具体内容写出来。"}
    ],
    response:{intro:"同事在准备发通知，来找你核实。",glossary:"use 使用 · hall 礼堂",
      prompt:"先把时间告诉对方，再明确场地是否已确认。",request:"What time does the film start? Can we use the hall?",
      sample:"The film starts at seven. We don't know yet whether we can use the hall.",
      reason:"把确定的开场时间直接说出来。再把能否使用礼堂放进还不知道的内容里，保留这点不确定性。"}
  },
  16:{
    chapter:"第十六章",title:"雨天去哪儿排练",heading:"核对场地和预约条件",
    intro:"你是乐队的排练联络人。明天预报有雨，室内礼堂已预约，但管理员还没确认能否开放。",
    message:["If it rains, we'll meet at the cafe.","We can use the hall only if we have a booking.","The manager hasn't confirmed whether the hall will open."],
    skills:["按天气找到集合点","看清入场的必要条件","辨认还没定下来的安排"],
    audio:{"label":"场地使用说明","title":"Rehearsal plans","glossary":"rehearsal 排练 · booking 预约 · manager 管理员 · confirm 确认"},
    questions:[
      {"prompt":"明天真的下雨时，通知大家先去哪儿集合？","choices":["直接进礼堂","去咖啡馆","取消集合"],"answer":1,
        "clues":["找到下雨这项条件对应的集合点，礼堂开放了吗？","","第一句给出下雨时的安排，哪儿说了取消？"],
        "line":0,"action":"If it rains","evidence":"we'll meet at the cafe","result":"如果下雨就在咖啡馆碰面",
        "reason":"通知给出了下雨时的约定。天气预报让我们可以准备预案，却还不能把可能的雨当成事实。"},
      {"prompt":"你找到了预约凭证。能直接宣布礼堂一定开放吗？","choices":["已经有预约，可以宣布","不能，预约是必要条件","能确认礼堂一定关闭"],"answer":1,
        "clues":["先看限制预约的两个词。有预约会不会还要等对方确认？","","没有确认开放，也不等于确认关闭。"],
        "line":1,"action":"only if we have a booking","evidence":"only if we have a booking","result":"有预约仍需等确认",
        "reason":"规定要求必须预约，没有承诺预约后一定能用。最后一条也说开放情况还没确认。"}
    ],
    response:{intro:"一位队员发来消息，担心明天的雨。",glossary:"what if 如果……怎么办",
      prompt:"给出下雨时的集合点，同时保留场馆未确认这一点。",request:"What if it rains? Is the hall open for us?",
      sample:"If it rains, we'll meet at the cafe. We don't know yet whether the hall will open.",
      reason:"同样在谈明天，前面下雨是条件，后面要问的是礼堂是否开放。把两种关系分开，队友就知道下一步该怎么做。"}
  },
  17:{
    chapter:"第十七章",title:"排练前的三条留言",heading:"在筹备清单上写清谁来做",
    intro:"你负责排练厅的筹备。根据同事的留言，分清已经办好的事、尚在计划的事和需要提醒的人。",
    message:["I remembered to book the room.","Ben plans to test the lights tonight.","Please remind Jo not to lock the side door."],
    skills:["确认已办的预订","分清计划和结果","提醒乔别锁侧门"],
    audio:{"label":"筹备组留言","title":"Before rehearsal","glossary":"book 预订 · test 检查 · remind 提醒 · side door 侧门"},
    questions:[
      {"prompt":"哪一项可以先勾为已办？","choices":["本已经检查了灯","场地已预订","乔已经锁了门"],"answer":1,
        "clues":["检查灯前面的动词表示计划，什么时候收到完成报告了呢？","","留意提醒对象后面的否定。提醒也没有说明执行结果。"],
        "line":0,"action":"remembered to book","evidence":"I remembered to book the room","result":"预订没有忘，已办",
        "reason":"说话人用过去式肯定地说自己记得去订房，通常表示已经办了。和单独提醒某人记得做不同。"},
      {"prompt":"第二行在分工表上该怎么写？","choices":["今晚打算检查，负责人是本","检查完成，负责人是本","今晚打算检查，负责人是乔"],"answer":0,
        "clues":["","已经有计划和已经做完之间还差哪一步？","先找是谁作了计划。最后一句才说到乔。"],
        "line":1,"action":"Ben plans to test","evidence":"Ben plans to test the lights tonight","result":"本计划今晚检查灯光",
        "reason":"计划者也是打算做这件事的人。只说今晚的计划，不能把它记成检查合格。"}
    ],
    response:{intro:"排练厅里，同事把乔叫了过来。",glossary:"directly 直接 · lock 锁上",
      prompt:"直接对乔说，提醒她关于侧门的那件事。",request:"Jo is here. Could you give her the message directly?",
      sample:"Jo, please don't lock the side door.",
      reason:"原来是请人提醒乔，现在乔就在面前。直接称呼她，再把不要做的动作讲清楚。别把提醒的内容说成侧门现在的状态。"}
  },
  18:{
    chapter:"第十八章",title:"开幕前的交接",heading:"核对送件、领取和登记人",
    intro:"展览快开幕了。你接手签到台，先理清海报的来去，再替同事改一处会让人误解的记录。",
    message:["The posters delivered by Jo are on the desk.","The students waiting outside will collect them.","Checking the list, I noticed a missing name."],
    skills:["核实送件人","找准来领取的一组人","说清谁在核对名单"],
    audio:{"label":"前台交接","title":"Before the doors open","glossary":"poster 海报 · deliver 送来 · collect 领取 · missing 遗漏的"},
    questions:[
      {"prompt":"谁把海报送到了前台？","choices":["正在等候的学生","乔","没有说明是谁"],"answer":1,
        "clues":["第二句说的是接下来谁来领取。先回第一句找送来这个动作。","","物品是被送来的。再读紧跟在送来后面的那个名字。"],
        "line":0,"action":"delivered by Jo","evidence":"The posters delivered by Jo","result":"送来海报的是乔",
        "reason":"海报是被送来的，后面的短语说明送件人。海报现在已经在桌上。"},
      {"prompt":"第二行该填到哪条交接记录里？","choices":["外面等候的学生已取走海报","所有学生都要来领取","外面等候的学生会来取海报"],"answer":2,
        "clues":["再看主句动词前面的词。领取已经发生了吗？","读读学生后面的那段，哪一群学生在等？",""],
        "line":1,"action":"waiting outside","evidence":"The students waiting outside will collect them","result":"外面等候的学生会来取",
        "reason":"等候限定领取人，主句说领取还在后面，不能提前勾成已领取。"}
    ],
    response:{intro:"同事改用“有个名字引起我的注意”来写记录。草稿里，名字像是在检查名单。",glossary:"catch my eye 引起我的注意",
      prompt:"按原留言的口吻改写。保留后半句，让检查名单的人在前半句出现。",request:"Checking the list, a missing name caught my eye.",
      sample:"While I was checking the list, a missing name caught my eye.",
      reason:"名单是我检查的。补出时间从句，让两个主语各自清楚。原留言的写法同样自然。"}
  },
  19:{
    chapter:"第十九章",title:"把周一的留言转给新同事",heading:"把三件事连成一则交接",
    intro:"今天是周二早上。场地安排仍然有效，投影仪还没检查。你要把米娅昨天的留言转给没到场的同事。",
    message:["The hall will be closed tomorrow.","Please tell the teams that booked it to use Room 4.","Can you check whether the projector works?"],
    skills:["说清哪一天不能用","找准要通知的队伍","转达检查设备的请求"],
    audio:{"label":"米娅的原话 · 周一下午","title":"A change of rooms","glossary":"hall 大厅 · book 预订 · projector 投影仪 · work 运转"},
    questions:[
      {"prompt":"先确定通知范围。要找哪些队伍？","choices":["已经到了现场的队伍","预订了大厅的队伍","所有使用过四号房的队伍"],"answer":1,
        "clues":["留言提到到场时间了吗？看看队伍后面那一段。","","四号房是新的去处。原来预订的是哪里？"],
        "line":1,"action":"that booked it","evidence":"the teams that booked it","result":"只找预订过大厅的队伍",
        "reason":"队伍后面的定语从句限定通知范围。里面的代词指上一句的大厅，四号房是临时安排的新地点。"},
      {"prompt":"周二早上，哪条转述保留了原来的日期？","choices":["米娅说大厅今天不开放","米娅说大厅明天不开放"],"answer":0,
        "clues":["","如果周二还说“明天”，同事会把通知记在哪一天？"],
        "line":0,"action":"tomorrow","evidence":"The hall will be closed tomorrow","result":"原话的明天，就是今天",
        "reason":"米娅在周一说的明天是周二。现在就要用这个场地，直接说今天，同事才不会把日期记到周三。"}
    ],
    response:{intro:"新同事问起设备。你是接到留言的志愿者，请用自己的口吻转达米娅最后的请求。",glossary:"projector 投影仪 · check 检查 · whether 是否",
      prompt:"说清谁请你做什么。先别替投影仪下结论。",request:"What did Mia ask you to do about the projector?",
      sample:"Mia asked me to check whether the projector works.",
      reason:"原话是礼貌请求。我要检查的是投影仪能不能工作，检查还没有结果。转述时也可以用过去式 worked，重点是保留是否这个意思。"}
  },
  20:{
    context:{source:"复盘",followUp:"提问",followUpTitle:"Tomorrow’s shift",action:"给志愿者留话",sampleHeading:"一种转达方式"},
    chapter:"第二十章",title:"迟到之后的复盘",heading:"给下一班志愿者留一条有用的提醒",
    intro:"活动结束了。同事把复盘写成「大家走侧门，准时赶上了讲座」。先核对录音，再给明天的志愿者留话。",
    message:["We were late for the talk.","If we had used the side entrance, we would have been on time.","The organizer suggested that we arrive ten minutes early next time."],
    skills:["从经过里确认迟到的事实","认出没有走过的那条路","把建议留给下一次活动"],
    audio:{"label":"志愿者的复盘","title":"After the talk","glossary":"talk 讲座 · side entrance 侧门 · on time 准时 · organizer 组织者"},
    questions:[
      {"prompt":"记录里该怎样写这次到场的情况？","choices":["走了侧门，准时到场","迟到了，走侧门只是事后的设想","走了侧门，还是迟到了"],"answer":1,
        "clues":["先听第一句。后面的准时到场，是实际经过还是换条路的结果？","","侧门出现在条件里，大家真的走了吗？"],
        "line":1,"action":"had used","evidence":"If we had used the side entrance, we would have been on time","result":"这次迟到了，准时是设想中的结果",
        "reason":"记录先说迟到了。后面说的是当时如果改走侧门会怎样。把它写成真的走过侧门，就改变了经过。"},
      {"prompt":"下一次的安排，哪项已经可以确认？","choices":["大家答应提前十分钟到","讲座会提前十分钟开始","组织者提议提前十分钟到"],"answer":2,
        "clues":["录音提到了大家的答复吗？","留意建议改变的是到场时间，还是开讲时间。",""],
        "line":2,"action":"suggested","evidence":"suggested that we arrive ten minutes early next time","result":"写下建议，保留是否采纳的余地",
        "reason":"组织者提出了建议。留言没有说大家同意了，也没有改动讲座的开始时间。"}
    ],
    response:{intro:"明天的志愿者发来一条消息。把组织者的原意转给他，别替团队作承诺。",glossary:"suggest 建议 · ten minutes early 提前十分钟",
      prompt:"试着告诉同伴，组织者建议大家什么时候到。",request:"What did the organizer suggest for tomorrow?",
      sample:"The organizer suggested that we arrive ten minutes early.",
      reason:"这句话把建议归给组织者。也可以在 arrive 前加 should。两种说法都没有声称大家一定会照做。"}
  },
  21:{
    context:{source:"采访",followUp:"提问",followUpTitle:"The editor asks",action:"换个语序转述",sampleHeading:"一种改写"},
    chapter:"第二十一章",title:"给采访字幕纠错",heading:"把强调的重点留在字幕里",
    intro:"剪辑师写了两行字幕。第一行是「通话后，只有米娅确认了日期」，第二行是「是米娅订的大厅」。请你对照采访录音校一遍。",
    message:["Jo found the invitation on Monday.","Only after the call did Mia confirm the date.","It was Ben who booked the hall."],
    skills:["先认清发现请柬的人","读出确认日期的时间限制","找出实际预订大厅的人"],
    audio:{"label":"活动筹备人的采访","title":"After the call","glossary":"invitation 请柬 · confirm 确认 · book 预订 · hall 大厅"},
    questions:[
      {"prompt":"第一行里的「只有米娅」该怎么改？","choices":["米娅在通话后才确认日期","保留原句，其他人都没有确认","只有米娅打了电话"],"answer":0,
        "clues":["","限制词后面紧跟的是米娅，还是一组表示时间的词？","采访说了谁打电话吗？再看句中的动作。"],
        "line":1,"action":"Only after the call","evidence":"Only after the call did Mia confirm the date","result":"强调的是通话以后才确认",
        "reason":"原话把时间限制放到最前面，主语前多了助动词。它没有排除别人也确认过日期的可能。"},
      {"prompt":"第二行要纠正什么？","choices":["订的是会议室，没订大厅","订大厅的是本，没说是米娅","预订时间是周一"],"answer":1,
        "clues":["大厅在句末。说话人把什么放在强调结构的中间？","","周一说的是发现请柬，最后一句交代了预订时间吗？"],
        "line":2,"action":"was Ben","evidence":"It was Ben who booked the hall","result":"预订大厅的人是本",
        "reason":"确认日期和预订大厅是两件事。最后一句强调预订大厅的人，不能把前一句的主语沿用下来。"}
    ],
    response:{intro:"剪辑师还想把第一行改成普通语序。听他的要求，用一句话保留原来强调的时间。",glossary:"after the call 通话后 · confirm 确认",
      prompt:"用米娅作开头，说清到什么时候才确认日期。",request:"Could you say that again, starting with Mia?",
      sample:"Mia confirmed the date only after the call.",
      reason:"时间限制放回后面，过去由 confirmed 表示。保留 only，才能读出在通话结束之前还没有确认。"}
  },
  22:{
    context:{source:"简讯",followUp:"后续",followUpTitle:"After the meeting",action:"接着看观众的经历",sampleHeading:"一种转述"},
    chapter:"第二十二章",title:"校对一条演出简讯",heading:"把事情、来源和后来的设想说清楚",
    intro:"这是一段演出快讯。有人把它写成了「当地记者取消了演出」。请你核对原文，再听一位观众的经历。",
    message:["The cancellation of the concert, according to local reporters, upset many fans.","The notice gave no reason.","The box office offered refunds."],
    skills:["找到引发失望的事件","分清消息来源与决定者","辨别得知消息的时间和事后设想"],
    audio:{"label":"演出快讯","title":"A change of plans","glossary":"cancellation 取消 · local reporters 当地记者 · upset 使难过 · refund 退款"},
    questions:[
      {"kind":"span","prompt":"第一句里，什么事情让歌迷难过？圈出完整的事件。",
        "line":0,"action":"cancellation","evidence":"The cancellation of the concert","result":"让歌迷难过的是音乐会取消这件事",
        "reason":"前面这一组词一起作主语。中间补充的是消息来源，后面的动词才告诉你这件事对歌迷的影响。","hint":"歌迷难过的原因要说清取消了什么。记者这部分说明消息从哪里来。"},
      {"prompt":"怎样改写，既保留来源又不猜测谁作了决定？","choices":["当地记者取消了音乐会，许多歌迷很难过","据当地记者报道，售票处决定取消演出","据当地记者报道，音乐会取消让许多歌迷很难过"],"answer":2,
        "clues":["这组插入语能证明记者作了决定吗？","售票处提供退款，就能断定是它决定取消的吗？",""],
        "line":0,"action":"according to","evidence":"according to local reporters","result":"保留报道来源，决定者仍不确定",
        "reason":"报道来自当地记者。通知没有说明原因，售票处提供退款。这些信息都不足以判断谁决定取消演出。"}
    ],
    response:{intro:"编辑还想补上乔的经历。连同前面的简讯，一起核对再转述。",glossary:"learn of 得知 · cancellation 取消 · stay home 待在家里",
      prompt:"乔什么时候才知道？留在家里是事实还是设想？能确定是谁取消了演出吗？",request:"Only after the meeting did Jo learn of the cancellation. If she had known earlier, she would have stayed home.",
      sample:"Jo found out only after the meeting. She would have stayed home if she had known sooner. We don’t know who cancelled the concert.",
      reason:"乔在会后才知道。后一句是事后的设想，不能把待在家里写成事实。提到取消的决定时，仍要分开消息来自谁和决定由谁作出。"}
  },
  23:{
    chapter:"第二十三章",title:"校报截稿前",heading:"一则准确的校园新闻",
    intro:"你在值校报晚班。这是刚收到的三句话，先替它想个标题。",
    context:{source:"简讯",followUp:"编辑的提问",followUpTitle:"Before we print",action:"听听编辑怎么写",sampleHeading:"一种改法",
      firstRead:"标题里，你准备写谁做了什么？",ready:"核对原文",translation:"学生代表希望图书馆设一间安静的自习室。馆长支持这个建议，不过她说，目前还没有作出决定。"},
    message:["Student representatives have asked for a quiet study room in the library.","The library director welcomes the idea.","She says, however, that no decision has been made."],
    skills:["找出最先提议的人","区分支持与决定","给标题留下准确的分寸"],
    audio:{label:"校园简讯",title:"A quiet place to study",glossary:"representative 代表 · director 馆长 · welcome 支持，欢迎 · decision 决定"},
    questions:[
      {kind:"span",prompt:"谁提议增设自习室？请圈出完整的身份。",line:0,action:"asked for",evidence:"Student representatives",
        result:"提议来自学生代表",reason:"学生代表提出请求。馆长支持这个想法，但支持者和发起人要分开。",hint:"要说清楚这些学生是以什么身份提出要求的。"},
      {prompt:"第三句里的她，给报道补了哪条重要信息？",choices:["馆长说还没有定下来","学生代表说申请已经获批","馆长表示反对这个建议"],answer:0,
        clues:["","提出申请和得到批准之间还有一步。","留意馆长对这个想法的态度。"],line:2,action:"however",evidence:"no decision has been made",
        result:"支持提议，尚未拍板",reason:"她指馆长。转折后的内容限制了标题能写到哪一步，不能把支持提议写成已经批准。"}
    ],
    response:{intro:"编辑发来一个备选标题。对照你自己的写法，告诉他哪里需要改。",glossary:"headline 标题 · approve 批准",
      prompt:"编辑的标题能直接发吗？试着改写，保留一个确切事实。",request:"How about this headline? Library approves new study room.",
      sample:"Student representatives call for a quiet study room.",reason:"可以写「学生代表呼吁增设安静自习室」，也可以突出馆长支持。原文没说已经批准。"}
  },
  24:{
    chapter:"第二十四章",title:"还能赶上末班车吗？",heading:"替夜班同事核对出行消息",
    intro:"新同事不确定下班后该怎么回家。先读这段试行记录，用自己的话转达一遍。",
    context:{source:"记录",followUp:"同事的问题",followUpTitle:"After my shift",action:"听同事的安排",sampleHeading:"一种答复",
      firstRead:"如果只能给同事发一条中文消息，你会怎么说？",ready:"核对关键细节",translation:"试行一周期间，末班车从晚上十一点半推迟到十一点五十分发车。几位工作到很晚的护士说，这样回家方便了些。可对午夜才下班的员工来说，这班车发得还是太早。"},
    message:["During a one-week trial, the last bus left at 11:50 p.m. instead of 11:30.","Several nurses who worked late said this made their journey home easier.","It still left too early for staff whose shifts ended at midnight."],
    skills:["还原试行时的发车时间","保留说话人和受益范围","用同事的下班时间检验结论"],
    audio:{label:"末班车试行记录",title:"The last bus",glossary:"trial 试行 · instead of 而非 · several 几位 · shift 班次 · midnight 午夜"},
    questions:[
      {prompt:"你说的发车时间，哪一条和记录相符？",choices:["全月都在晚上十一点五十分发车","试行的一周，末班车比原来晚开二十分钟","试行期间，发车从十一点五十分提前到十一点半"],answer:1,
        clues:["看看第一句开头，记录覆盖多久？","","先读实际发车时间，再看它替换了哪个时间。"],line:0,action:"instead of",evidence:"11:50 p.m. instead of 11:30",
        result:"试行一周，发车推迟了二十分钟",reason:"十一点半是原时间。试行期间改成了十一点五十分。试行结束后是否沿用，文中没有说。"},
      {kind:"span",prompt:"有人转述成「医院证实所有晚班员工都受益」。原文到底是谁说回家方便了？圈出完整主语。",line:1,action:"said",evidence:"Several nurses who worked late",
        result:"这是几位工作到很晚的护士的感受",reason:"中间的说明指出是哪几位护士。几位护士的经历不能代表全体员工，更不能改成医院的正式结论。",hint:"从说人数的词开始，一直读到说话这个动作之前。"}
    ],
    response:{intro:"同事说出了自己的下班时间。请给他一个能用来安排回程的答复。",glossary:"finish work 下班 · catch the bus 赶上公交车",
      prompt:"按试行记录，他能赶上吗？把前面的好处和对他的限制都说清楚。",request:"I finish work at midnight. Could I have caught that bus during the trial?",
      sample:"No. The change helped some nurses, but the bus still left ten minutes before your shift ended.",
      reason:"试行期间，车在他下班前十分钟就开走了。发车推迟确实方便了部分人，对午夜下班的人却还是太早。"}
  }
};
