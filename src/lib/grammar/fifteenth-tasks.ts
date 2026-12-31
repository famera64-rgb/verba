import type {Exercise} from "./recorded-lesson";
import type {FifteenthUnit} from "./fifteenth";

// The order of options is part of the saved lesson version.
export const fifteenthTasks:Record<FifteenthUnit,Exercise[]>={
  I01:[
    {"prompt":"圈出老师说的完整内容，从连接词开始。","sentence":"Our teacher says that the test starts at ten.","kind":"span","answer":"@3-8",
      "hint":"考试是主语，几点开始也是老师说的内容。","why":"老师说考试十点开始。连接词到最后的时间一起作宾语。"},
    {"prompt":"谁要修门？","sentence":"The owner says that Sam will fix the door.","options":["Sam","房主","没有说明"],"answer":"Sam",
      "hint":"说话人的名字不一定是动作的执行者。","why":"房主说萨姆会修门。房主报告消息，萨姆才是修门的人。"},
    {"prompt":"报道里说的是哪一种情况？","sentence":"They say that the show is not over.","options":["没有演出","演出还没结束","演出已经结束"],"answer":"演出还没结束",
      "hint":"看否定紧挨着哪一个状态。","why":"他们说演出还没结束。否定的是已经结束这个状态。"},
    {"prompt":"这个 that 在句中做什么？","sentence":"We know that Mia lives here.","options":["代替米娅","作居住的宾语","引出知道的内容"],"answer":"引出知道的内容",
      "hint":"把后面的主语和谓语读出来，有没有缺指人的词？","why":"我们知道米娅住在这里。后面的主谓已经齐全，这个词只负责引出内容。"},
    {"prompt":"只凭这句话，能写进简报的是哪一项？","sentence":"I believe that sales will rise.","options":["销售额已经上升","所有人都同意","说话人看好销售"],"answer":"说话人看好销售",
      "hint":"先读说话人对后面这件事持什么态度。","why":"我相信销售额会上升。后面说的是一种预测，不能改成已经发生的事实。"}
  ],
  I02:[
    {"prompt":"从第二个主语开始，圈出她认为的完整内容。","sentence":"She thinks our team can win.","kind":"span","answer":"@2-5",
      "hint":"找到哪一队，再读到能够做的事。","why":"她觉得我们队能赢。我们队和能赢一起构成认为的内容。"},
    {"prompt":"中间的 they chose 在说明什么？","sentence":"The hotel they chose was quiet.","options":["哪一家酒店","谁安静","他们认为的事"],"answer":"哪一家酒店",
      "hint":"先把中间拿开，看看哪一个东西很安静。","why":"他们选的酒店很安静。中间是在说明哪一家酒店，可以还原成他们选了这家酒店。"},
    {"prompt":"按原意把 that 加回去，应当放在哪个词之后？点出这个词。","sentence":"We believe the bus is late.","answer":"@1",
      "hint":"从哪里起是相信的具体内容？","why":"我们相信公交车晚点了。引出内容的词放在相信后面、公交车前面。"},
    {"prompt":"把描述歌手的部分还原，哪句保留了原意？","sentence":"The singer we heard won a prize.","options":["The singer heard us.","We heard the singer.","We sang with the singer."],"answer":"We heard the singer.","reading":"The singer we heard won a prize.","echo":"We heard the singer.",
      "hint":"先找从句里已经写出来的主语。听的人是谁？","why":"我们听过的那位歌手获了奖。听的人是我们，把歌手放回听到的后面，才是原来的意思。"},
    {"prompt":"哪一句在陈述「我知道」的具体内容？","sentence":"A  The book I know is old.\nB  I know the book is old.","options":["A","B"],"answer":"B","reading":"I know the book is old.",
      "hint":"一本书很旧和我知道一件事，哪个动作在最外面？","why":"我知道这本书很旧。知道后面的一整件事是它的宾语。另一句是在说我熟悉的那本书很旧。"}
  ],
  I03:[
    {"prompt":"圈出让我们担心的整件事，包含引导词。","sentence":"That the store closed early worried us.","kind":"span","answer":"@0-4",
      "hint":"关门的时间也在这件事里，别选到我们的反应。","why":"店早早关门了，这让我们担心。早这个词修饰关门，属于主语从句。"},
    {"prompt":"哪个词表示主句在说整件事产生的结果？","sentence":"That the driver stopped saved a life.","answer":"@4",
      "hint":"停车是谁的动作？救了一条命的又是什么？","why":"司机停了车，这个举动救了一条命。停车是里面的动作，救了人是整件事产生的结果。"},
    {"prompt":"按把迟到当一件事的读法，补出外面的动词。","sentence":"That both trains are late ___ unusual.","options":["are","is","be"],"answer":"is",
      "hint":"两趟车配合里面的动词。外面要说的是不是同一种情况？","why":"两趟车都晚点，这很少见。里面车是复数，外面一个从句作主语，用单数。"},
    {"prompt":"按课堂教的写法，让整个陈述从句在句首作主语。","sentence":"___ the pilot was safe relieved everyone.","options":["省去","That","There"],"answer":"That",
      "hint":"要从开头就让读者知道，接下来的一整件事是主语。","why":"飞行员平安无事，大家都松了口气。这个陈述从句直接放在句首作主语，要写出引导词。"},
    {"prompt":"哪一句把「她来了」这件事当主语？","sentence":"A  That she came surprised us.\nB  We know that she came.","options":["A","B"],"answer":"A","reading":"That she came surprised us.",
      "hint":"先分别找我们知道和让我们吃惊，看看整件事放在哪里。","why":"她来了，这件事让我们意外。在另一句里，她来了是我们知道的内容，作宾语。"}
  ],
  I04:[
    {"prompt":"圈出可能发生的整件事，从引导词开始。","sentence":"It is possible that the train will stop here.","kind":"span","answer":"@3-8",
      "hint":"从可能后面读起，别漏了车会停在哪儿。","why":"列车有可能停在这里。后半段给出可能发生的整件事。"},
    {"prompt":"第二句的 it 指什么？","sentence":"I tried the soup. It was hot.","options":["上汤的时间","前面整件事","那份汤"],"answer":"那份汤",
      "hint":"热可以直接形容哪一样东西？","why":"我尝了汤，汤很烫。把汤放在第二句开头，指代的意思没有变。"},
    {"prompt":"还原后哪一句保留原来的意思？","sentence":"It is clear that she needs help.","options":["That she needs help is clear.","She is clear that help is needed.","It is clear she helps us."],"answer":"That she needs help is clear.","reading":"It is clear that she needs help.","echo":"That she needs help is clear.",
      "hint":"要移回开头的是她需要帮助这一整件事。","why":"很明显，她需要帮助。把整段主语从句放回开头，不要把需要帮助的人改成帮助别人。"},
    {"prompt":"点出句中先占主语位置的词。","sentence":"It was odd that nobody called.","answer":"@0",
      "hint":"真正奇怪的事要到后面才说出来。","why":"奇怪的是没有人打电话。句首这个词先占住了主语位置。"},
    {"prompt":"哪一处开头的 it 先占位，后面才说出整件事？","sentence":"A  Here’s my watch. It is new.\nB  It is good that you came.","options":["A","B"],"answer":"B","reading":"It is good that you came.",
      "hint":"一处可以直接指着手表说，另一处评价的是你来这件事。","why":"你能来真好。好的是你来了这件事。另一个例子里的代词指手表。"}
  ],
  I05:[
    {"prompt":"点出先占宾语位置的词。","sentence":"They find it useful to take notes.","answer":"@2",
      "hint":"在觉得这个动词后面，评价有用之前找。","why":"他们觉得做笔记有用。动词后先占位，后面才说具体是做笔记。"},
    {"prompt":"句中哪个词给活动作了评价？","sentence":"We found it hard to hear the guide.","answer":"@3",
      "hint":"听见向导说话是活动。作者觉得这件事怎么样？","why":"我们觉得很难听清向导说话。难是评价，和后面的具体活动分开看。"},
    {"prompt":"哪条才是会上说清的内容？","sentence":"He made it clear that the fee was optional.","options":["必须付费","他不愿说","费用可以自愿支付"],"answer":"费用可以自愿支付",
      "hint":"读到清楚后面，再看费用的性质。","why":"他明确表示费用可以自愿支付。前面没有直接告诉我们收费情况，要读完后面的从句。"},
    {"prompt":"按「我觉得早起很难」排好句子。","sentence":"我觉得早起很难。","kind":"order","pieces":["hard","to get up early.","it","I find"],"answer":"I find it hard to get up early.","reading":"I find it hard to get up early.",
      "hint":"先占宾语位置，再给评价，最后说活动。","why":"我觉得早起很难。先说我觉得这件事很难，再交代这件事就是早起。"}
  ],
  I06:[
    {"prompt":"从引导词开始，圈出完整表语从句。","sentence":"The trouble is that we lost the key.","kind":"span","answer":"@3-7",
      "hint":"不要把外面用来连接的动词一起选进来。","why":"麻烦在于我们弄丢了钥匙。后面的从句把麻烦的具体内容讲清楚。"},
    {"prompt":"点出连接「事实」和具体内容的那一个词。","sentence":"The fact is that the room is full.","answer":"@2",
      "hint":"里面也有同样的词。先找到紧跟在事实后面的那个。","why":"事实是房间满了。第一个是连接事实和内容，第二个在从句里说明房间的状态。"},
    {"prompt":"句中 that 后面的内容回答什么？","sentence":"They hope that the rain will stop.","options":["他们是谁","他们希望什么","希望这个词的定义"],"answer":"他们希望什么",
      "hint":"前面的动词是表达希望，还是把两个内容直接连接？","why":"他们希望雨停。后面的从句给出他们希望的内容，在这里作宾语。"},
    {"prompt":"这句话能确定什么？","sentence":"The question is where we should meet.","options":["已经定在门口","约见地点仍要商量","大家不会见面"],"answer":"约见地点仍要商量",
      "hint":"后面的内容是一个地点名称，还是还没回答的问题？","why":"问题是我们应该在哪里见面。表语是一个待解的问题，没有提供具体地点。"},
    {"prompt":"用「计划是让我们明天开始」还原句子。","sentence":"明天开始的计划","kind":"order","pieces":["we will start tomorrow.","that","The plan","is"],"answer":"The plan is that we will start tomorrow.","reading":"The plan is that we will start tomorrow.",
      "hint":"先把计划和系动词放好，再放后面的完整内容。","why":"计划是我们明天开始。计划是主语，后面一整句话把计划的内容补全。"}
  ],
  I07:[
    {"prompt":"从句还原成哪一句，能说明是谁拒绝了建议？","sentence":"The suggestion that Mia rejected came from Ben.","options":["Ben rejected the suggestion.","Mia rejected the suggestion.","Mia rejected Ben."],"answer":"Mia rejected the suggestion.","reading":"The suggestion that Mia rejected came from Ben.","echo":"Mia rejected the suggestion.",
      "hint":"把建议放回拒绝后面。来自谁是主句的另一条信息。","why":"米娅拒绝的建议来自本。本提出建议，米娅拒绝建议。还原时不能对调两个人的角色。"},
    {"prompt":"圈出说明事实具体内容的同位语从句，包含连接词。","sentence":"The fact that the door was unlocked worried me.","kind":"span","answer":"@2-6",
      "hint":"问一问，究竟哪个事实让我担心？不要把担心一起圈进来。","why":"门没有上锁，这个事实让我担心。从连接词到没上锁，整段给出了事实内容。"},
    {"prompt":"只凭这句话，还不知道什么？","sentence":"The message that Kim sent arrived at noon.","options":["谁发了消息","何时收到消息","消息的具体内容"],"answer":"消息的具体内容",
      "hint":"把消息放回发送后面。发送的人和收到的时间都说了。","why":"金发来的消息在中午到了。这句话给出了发送者和到达时间，却没有写明消息内容。"},
    {"prompt":"哪一句直接说明传闻的具体内容？","sentence":"A  The rumor that the shop would close spread.\nB  The rumor that we heard spread.","options":["A","B"],"answer":"A","reading":"The rumor that the shop would close spread.",
      "hint":"一条只说我们听过，另一条能说出关于商店的具体说法。","why":"商店将要关门的传闻传开了。传闻的内容是要关门。知道传闻内容，不等于事情已经证实。"},
    {"prompt":"that 在后面的描述里承担什么？","sentence":"The news that shocked us was false.","options":["只引出内容","作震惊这个动作的主语","作宾语"],"answer":"作震惊这个动作的主语",
      "hint":"把消息放在让我们震惊之前，看看谁带来了震惊。","why":"那条让我们震惊的消息是假的。消息是让我们震惊这个动作的主语，这一段在说明哪一条消息。"}
  ],
  I08:[
    {"prompt":"我保存了什么？","sentence":"I saved what you wrote.","options":["关于写作的问题","你写下的内容","自己的名字"],"answer":"你写下的内容",
      "hint":"能存下来的是已经写成的东西。","why":"我保存了你写的内容。后面一整段说的是保存的对象。"},
    {"prompt":"哪一种理解符合说话人的意思？","sentence":"We wonder what happened.","options":["我们保留了结果","我们宣布了结果","我们想知道发生了什么"],"answer":"我们想知道发生了什么",
      "hint":"先看开头表示的态度，再读后面的事情。","why":"我们想知道发生了什么。这里表达一个有待回答的问题。"},
    {"prompt":"圈出主句里使我感到开心的整个主语。","sentence":"What you said made me happy.","kind":"span","answer":"@0-2",
      "hint":"问题是究竟什么让我高兴，把说话的人和动作带全。","why":"你说的话让我很高兴。前面三个词合起来作主语，后面是它带来的感受。"},
    {"prompt":"从句里 what 在哪个动词后面能还原成被选中的东西？点出动词。","sentence":"I like what she chose.","answer":"@4",
      "hint":"外面是我喜欢。里面要找的是她做的动作。","why":"我喜欢她选的东西。在里面，她选择了某样东西，关系词是选择的对象。"},
    {"prompt":"谁在动还不知道。指出从句里作主语的那个词。","sentence":"I wonder what moved.","answer":"@2",
      "hint":"从想知道后面开始读。什么东西动了？","why":"我想知道什么东西动了。后面的动词前面没有另一个主语，疑问词自己作主语。"}
  ],
  I09:[
    {"prompt":"把「你知道出口在哪儿吗」排成完整的问句。","sentence":"出口在哪里？","kind":"order","pieces":["the exit","Do you know","is?","where"],"answer":"Do you know where the exit is?","reading":"Do you know where the exit is?",
      "hint":"外面负责提问，里面先说地点词，接着是出口这个主语。","why":"你知道出口在哪儿吗？把地点词留在最前，出口放在系动词前面。"},
    {"prompt":"改写成完整陈述句，保留原来的时间和动作。","sentence":"Where does Mia live?\nI know ___.","options":["where does Mia live","where Mia lives","where Mia live"],"answer":"where Mia lives","reading":"Where does Mia live?","echo":"I know where Mia lives.",
      "hint":"住在哪里的提问变成陈述语序时，谁来表示第三人称单数？","why":"我知道米娅住在哪儿。去掉提问用的助动词，住这个动词要带上单数变化。"},
    {"prompt":"指出里面小句的主语。","sentence":"Please tell me who called.","answer":"@3",
      "hint":"要告诉我的是谁打了电话。找打电话的人。","why":"请告诉我是谁来过电话。疑问词本身就作主语，动词直接跟在后面。"},
    {"prompt":"圈出整句里嵌入的疑问内容。","sentence":"Can you tell me how old the bridge is?","kind":"span","answer":"@4-8",
      "hint":"从问年龄的两个词开始，一直读到桥的系动词。","why":"你能告诉我这座桥有多少年了吗？后半句保留问年龄的部分，桥在动词前面。"},
    {"prompt":"把这句话写成普通陈述，选合适的标点。","sentence":"I'm not sure when she arrives___","options":["问号","感叹号","句号"],"answer":"句号","reading":"I'm not sure when she arrives.",
      "hint":"整句是在问对方，还是说自己没把握？","why":"我不确定她什么时候到。里面有疑问内容，外面在陈述情况，所以用句号。"}
  ],
  I10:[
    {"prompt":"发信人想请你确认什么？","sentence":"Please check if the window is closed.","options":["如果关窗就检查","窗户是否关好了","窗户是谁关的"],"answer":"窗户是否关好了",
      "hint":"后半句能不能用是或不是来回答？","why":"请检查窗户是否关好了。要核实的是一件还不清楚的事。"},
    {"prompt":"圈出整个行动条件。","sentence":"We'll walk home if the rain stops.","kind":"span","answer":"@3-6",
      "hint":"走路回家是计划。什么时候才会这么做？","why":"如果雨停了，我们就走回家。最后这一小句给动作设了条件。"},
    {"prompt":"正式通知中，哪一个能接在介词后表示是否？","sentence":"They talked about ___ the room was free.","options":["if","whether","that"],"answer":"whether",
      "hint":"看空前面谈论这个短语里的介词。","why":"他们讨论了房间是否空着。在介词后面引出两种可能，这里用表示是否的连接词。"},
    {"prompt":"补全这句询问，保留 or not 的位置。","sentence":"I don't know ___ or not we need tickets.","options":["whether","if","that"],"answer":"whether",
      "hint":"如果把或不直接放在连接词旁边，应该选哪一种？","why":"我不知道我们到底需不需要票。或不紧跟在连接词后面，不能直接用表示如果的那个词。"},
    {"prompt":"请把「我不能决定要不要参加」排好。","sentence":"考虑参加活动","kind":"order","pieces":["to join.","whether","I can't","decide"],"answer":"I can't decide whether to join.","reading":"I can't decide whether to join.",
      "hint":"最后两个词表示参加，前面要有一个表示是否的词。","why":"我决定不了要不要参加。直接接不定式表示是否做某事，前面要用刚才学的专用形式。"}
  ],
  U08:[
    {"prompt":"圈出整段主语，说明谁来带队。","sentence":"Whoever knows the way can lead us.","kind":"span","answer":"@0-3",
      "hint":"带队是后面的事，前面要说明这个人了解什么。","why":"谁认识路谁就可以带队。前面一整段指认识路的人，作主语。"},
    {"prompt":"允许对方从材料中挑自己喜欢的东西，补全留言。","sentence":"Choose ___ you like.","options":["whoever","whatever","that"],"answer":"whatever",
      "hint":"要选择的是材料。空里还要能代表喜欢的对象。","why":"喜欢什么就选什么。后面这整段是选择的对象，指东西。"},
    {"prompt":"在从句内部，whatever 表示哪一个动作的对象？请点动词。","sentence":"We keep whatever they send.","answer":"@4",
      "hint":"从他们做了什么读起。外面的保管说的是我们。","why":"他们送来什么，我们就留下什么。在里面，他们送来某样东西，关系词是送来这个动作的宾语。"}
  ]
};
