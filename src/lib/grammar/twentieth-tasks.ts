import type {Exercise} from "./recorded-lesson";
import type {TwentiethUnit} from "./twentieth";

// The order of options is part of the saved lesson version.
export const twentiethTasks:Record<TwentiethUnit,Exercise[]>={
  V05:[
    {"prompt":"点出表明这是日常做法的频率词。","sentence":"If the bus is full, we usually walk.","answer":"@6",
      "hint":"找一个表示这件事出现多频繁的词。","why":"如果公交车满了，我们通常就走路。通常这个词让你知道，这是反复采用的做法。"},
    {"prompt":"明晚可能下雪。按一般的将来条件句补好两处。","sentence":"If it ___ tomorrow night, we ___ at home.","options":["will stay","stayed"],"answer":"snows / will stay","reading":"If it snows tomorrow night, we will stay at home.",
      "hint":"这是明晚才可能执行的安排，结果应当指向将来。","why":"明晚要是下雪，我们就待在家里。下雪用现在时，留在家里的安排用将来表达。"},
    {"prompt":"哪一条更适合放进咖啡馆的长期服务说明？","sentence":"A  If you bring a cup, you get a discount.\nB  If you bring a cup tomorrow, you'll get a discount.","options":["A","B"],"answer":"A","reading":"If you bring a cup, you get a discount.",
      "hint":"哪一条没有把优惠限在某一天？","why":"顾客自带杯子就能享受优惠。另一条只提到明天，即使明天有优惠，也不能据此当成长久规定。"},
    {"prompt":"同事要转发通知，哪种说法既准确又完整？","sentence":"We'll cancel the walk if the bridge is closed.","options":["徒步已经取消","桥关闭的话，就取消徒步","桥一定会关闭"],"answer":"桥关闭的话，就取消徒步",
      "hint":"这一次，限制通知范围的条件写在了后面。","why":"桥要是关闭，我们就取消徒步。后半句的条件不能漏，原文还没有宣布取消。"}
  ],
  L05:[
    {"prompt":"说话人刚说自己不懂法语。这句话在设想什么？","sentence":"If I spoke French, I could help you now.","options":["过去曾经帮过忙","明天开始学法语","现在会法语就能帮忙"],"answer":"现在会法语就能帮忙",
      "hint":"看现在已经知道的事实，再找结果的时间。","why":"要是我会法语，我现在就能帮你。这里说的是与眼前事实相反的条件。"},
    {"prompt":"圈出能直接说明来访时间的两个词。","sentence":"If Dad visited next weekend, we would take him to the lake.","kind":"span","answer":"@3-4",
      "hint":"别只看动词形式。找表示具体时间的词组。","why":"爸爸下周末要是来看我们，我们就带他去湖边。过去式和表示将来的时间能放在一起。"},
    {"prompt":"替朋友设想，按正式语体补完整句。","sentence":"If I ___ you, I would wait.","options":["were","am","will be"],"answer":"were",
      "hint":"这里是把自己放到对方的位置。","why":"如果我是你，我会等一等。这个常见的建议说法里，即使主语是我，也能用表示假设的形式。"},
    {"prompt":"两人都在说周五的比赛。谁把获胜说得更像一个遥远的设想？","sentence":"A  If we win on Friday, we'll celebrate.\nB  If we won on Friday, we'd celebrate.","options":["A","B"],"answer":"B","reading":"If we won on Friday, we'd celebrate.",
      "hint":"两句的时间相同，看条件里的动词有何不同。","why":"我们周五要是能赢，就庆祝一下。第二个人把赢球说得更像设想，不能据此断言他们会输。"}
  ],
  L06:[
    {"prompt":"圈出完整的假设条件，包括引导词。","sentence":"We would have arrived on time if we had taken a taxi.","kind":"span","answer":"@6-11",
      "hint":"先找哪一段说的是出行方式，连同引导词一起圈。","why":"要是当时打了车，我们就准时到了。改变的是当时的出行方式。"},
    {"prompt":"昨晚没带钥匙。补出当时没能实现的条件。","sentence":"If I ___ my key, I would have opened the door.","options":["brought","had brought","would have brought"],"answer":"had brought",
      "hint":"在条件部分，把带钥匙放回已经过去的那次经历。","why":"要是当时带了钥匙，我就把门打开了。条件里用过去完成时，带这个动作要用过去分词。"},
    {"prompt":"昨晚错过了演出。补出「早点订票，我们就能看到那场演出了」。","sentence":"If we had booked earlier, we ___ the show.","options":["would see","had seen","would have seen"],"answer":"would have seen",
      "hint":"这场演出已经结束，结果也指过去。","why":"要是早些订票，我们就看到那场演出了。结果里两个助动词后面接看的过去分词。"},
    {"prompt":"哪种转述保留了作者的语气？","sentence":"The plant might have survived if we had watered it.","options":["浇了水，植物活了","当时浇水也许能救活它","当时浇水肯定能救活它"],"answer":"当时浇水也许能救活它",
      "hint":"留意结果中表示可能性的词。","why":"当时要是浇了水，这株植物也许能活下来。作者给出了一种可能，没有打包票。"},
    {"prompt":"值班员在复盘。根据这段话，哪一项可以直接写进当晚的记录？","sentence":"The alarm failed. If I had seen the fire, I would have called the guard.","options":["值班员看见了火情","值班员通知了保安","警报器出了故障"],"answer":"警报器出了故障","reading":"The alarm failed.","echo":"If I had seen the fire, I would have called the guard.",
      "hint":"把第一句的经过，与换个条件才会有的结果分开。","why":"警报器出了故障。要是我当时看见火情，我就通知保安了。故障是事实，后面是值班员的设想。"}
  ],
  L09:[
    {"prompt":"这句话最自然地说明了什么？","sentence":"I wish I lived closer to work.","options":["以前住得近","觉得现在住得远","已经决定搬家"],"answer":"觉得现在住得远",
      "hint":"愿望指向现在的住处，句中有没有搬家的行动？","why":"真希望我住得离上班的地方近一些。用过去式说的是对眼前情况的不满。"},
    {"prompt":"昨天发错了邮件，到今天还在后悔。补完整句话。","sentence":"If only I ___ that email yesterday!","options":["wouldn't send","don't send","hadn't sent"],"answer":"hadn't sent",
      "hint":"邮件已经发出，设想的是当时没发。","why":"我要是昨天没发那封邮件就好了。对过去做过的事感到后悔，用过去完成时的否定形式。"},
    {"prompt":"圈出能确认遗憾指向过去的两个动词，只圈动词。","sentence":"I wish I had booked a seat.","kind":"span","answer":"@3-4",
      "hint":"表示预订的过去分词，还需要前面的助动词。","why":"我要是当时订了座位就好了。两个词连起来，表示对已经错过的机会感到遗憾。"},
    {"prompt":"隔壁的狗已经叫了半小时。你现在希望它停下来。","sentence":"I wish the dog ___ barking.","options":["would stop","had stopped"],"answer":"would stop",
      "hint":"你在等一个变化，并非回顾它之前停没停。","why":"真希望这只狗能停止吠叫。这里的愿望是让一个还在持续的情况发生改变。"},
    {"prompt":"朋友明天要面试。单纯祝愿他一切顺利，怎么说最自然？","sentence":"I ___ everything goes well tomorrow.","options":["wish","hope"],"answer":"hope",
      "hint":"还没到面试的时间，你只是在表达好的期待。","why":"希望明天一切顺利。对于尚未确定的结果，直接说希望就好。"}
  ],
  L10:[
    {"prompt":"圈出相当于「要不是突如其来的雨」的整组词。","sentence":"But for the sudden rain, we would have played outside.","kind":"span","answer":"@0-4",
      "hint":"从头找出阻碍活动的因素，保留它前面的固定搭配。","why":"要不是突然下雨，我们就到外面玩了。开头这两个词连起来，带出改变结果的因素。"},
    {"prompt":"朋友帮你修好了自行车。哪一种条件与原话等义？","sentence":"Without your help, I would have given up.","options":["If you hadn't helped me","If you helped me now","If you had helped me"],"answer":"If you hadn't helped me","reading":"If you hadn't helped me, I would have given up.",
      "hint":"原话设想的是从已经发生的事情中拿掉帮助。别忘了时间和否定。","why":"要是你当时没帮我，我就放弃了。把帮助还原成当时没有帮这个动作，用过去完成时的否定。"},
    {"prompt":"设备正在运转。工程师这句话里的设想指向什么时候？","sentence":"Without this pump, the room would be under water now.","options":["明年换设备以后","眼下","上周停电时"],"answer":"眼下",
      "hint":"看结果部分的时间，别把开头的短语看作过去时。","why":"要是没有这台水泵，房间现在就被水淹了。这是对眼前情况的设想。"},
    {"prompt":"哪项可以直接写进实际的行程记录？","sentence":"We left without eating lunch. Without Jo's car, we would have been late.","options":["我们迟到了","我们出发前没吃午饭","乔当时没有车"],"answer":"我们出发前没吃午饭","reading":"We left without eating lunch.","echo":"Without Jo's car, we would have been late.",
      "hint":"两个表示没有的词，跟着的动词结构一样吗？","why":"我们没吃午饭就出发了。要是没有乔的车，我们就迟到了。第一句记录事实，第二句换了条件作设想。"}
  ],
  L08:[
    {"prompt":"请圈出护士的建议，保留做事的人，不含引导词。","sentence":"The nurse recommended that Sam get more rest.","kind":"span","answer":"@4-7",
      "hint":"从该休息的人开始，到休息这个内容结束。","why":"护士建议萨姆多休息。是萨姆需要休息，护士提出了这个建议。"},
    {"prompt":"按正式的动词原形写法填空，不加 should。","sentence":"The school requires that every visitor ___ on the list.","options":["is","was","be"],"answer":"be",
      "hint":"这个位置表示要求达到的状态，系动词也能用原形。","why":"学校要求每位访客都在名单上。用原形写要求，系动词不随访客这个单数主语变化。"},
    {"prompt":"从 They 开始，用 should 转述同一项建议。","sentence":"They suggested that Jo leave early.","kind":"order","pieces":["should","They suggested","leave early.","that Jo"],"answer":"They suggested that Jo should leave early.","reading":"They suggested that Jo should leave early.",
      "hint":"先保留提建议的人，再说谁应该做什么。","why":"他们建议乔早点离开。换个写法，原形前加助动词，语序和意思都保留。"},
    {"prompt":"这句话中的 suggest 表达了什么？","sentence":"The footprints suggest that someone was here.","options":["要求有人来这里","有迹象表明有人来过","建议检查脚印"],"answer":"有迹象表明有人来过",
      "hint":"脚印是一项证据，能提出要求吗？","why":"脚印表明有人来过。这里是根据迹象推测情况，后面用过去式说之前的事。"},
    {"prompt":"编辑要写出会议上已经可以确认的事。哪句不过度推断？","sentence":"Jo suggested that the team test the lights. No decision was made.","options":["乔建议测试灯光，会议还没作决定","乔已经测完了灯光，结果还没出来","团队已经决定测试，只是没选时间"],"answer":"乔建议测试灯光，会议还没作决定","reading":"Jo suggested that the team test the lights.","echo":"No decision was made.",
      "hint":"提议、作决定、实际测试，这是三步。记录写到了哪一步？","why":"乔建议团队测试灯光。会议还没作决定。提过建议，不等于团队已经采纳了。"}
  ],
  L07:[
    {"prompt":"昨天没有充电。设想中的结果指向什么时候？","sentence":"If I had charged my phone, it would work now.","options":["昨天充电的时候","现在","明天"],"answer":"现在",
      "hint":"问手机什么时候能用，把这个时间和充电时间分开。","why":"要是我给手机充了电，它现在就能用。过去的条件可以影响眼下的结果。"},
    {"prompt":"上周没存钱，现在买不了票。保留两个时间。","sentence":"If I ___ some money last week, I ___ a ticket now.","options":["could have bought","could buy"],"answer":"had saved / could buy","reading":"If I had saved some money last week, I could buy a ticket now.",
      "hint":"买票的机会在眼下，别把这个结果也推回上周。","why":"要是上周存了点钱，我现在就能买票了。过去的条件用过去完成时，眼下能买，直接接动词原形。"},
    {"prompt":"这句话里，分别表示长期情况和昨天结果的，是哪两件事？","sentence":"If I spoke Italian, I would have understood the guide yesterday.","options":["平时听不懂向导，昨天学了意大利语","一直会意大利语，昨天听懂了向导","一直不会意大利语，昨天没听懂向导"],"answer":"一直不会意大利语，昨天没听懂向导",
      "hint":"昨天没能听懂向导，原因要到条件里去找。","why":"如果我会意大利语，昨天就听懂向导了。用一直缺少的语言能力，解释过去一次没听懂的经历。"},
    {"prompt":"他一直怕水，去年没参加比赛。补出「他去年就会参赛了」。","sentence":"If he weren't afraid of water, he ___ the race last year.","options":["would enter","would have entered"],"answer":"would have entered",
      "hint":"他的特点一直存在，但比赛已经结束。","why":"如果他不怕水，去年就参赛了。长期特点放在条件里，过去未发生的比赛经历放在结果里。"}
  ],
  V06:[
    {"prompt":"保留说话人对天气的把握，哪句合适？","sentence":"It looks as if it's going to rain.","options":["已经下过雨了","有下雨的迹象","接下来肯定会下雨"],"answer":"有下雨的迹象",
      "hint":"说话人看到了迹象，实际的天气变化还要等一等。","why":"看样子要下雨了。说话人是在根据眼前的情况作判断，还不能把下雨当成事实。"},
    {"prompt":"这只小猫只有三周大。这里的过去式起什么作用？","sentence":"The kitten walks as if it were a lion.","options":["回忆它过去是狮子","预测将来会变成狮子","把它现在的步态比作狮子"],"answer":"把它现在的步态比作狮子",
      "hint":"先看它现在是什么动物，再想哪部分只是比拟。","why":"小猫走起路来好像一头狮子。用过去式刻画它现在的样子，这里明显是比喻。"},
    {"prompt":"连同表示「好像」的两个词，圈出说话人想象的完整情形。","sentence":"He smiled as though he knew my secret.","kind":"span","answer":"@2-7",
      "hint":"把真实看到的笑容留在外面。","why":"他笑了笑，好像知道我的秘密。这里的两个引导词也表示好像。眼前的笑不能证明他真的知情。"},
    {"prompt":"仅根据这句话，哪一项判断有依据？","sentence":"Jo sounded as if she had been crying.","options":["乔说话前可能哭过","乔说完话一定会哭","听话人亲眼见乔哭了"],"answer":"乔说话前可能哭过",
      "hint":"声音是线索。注意哭这个动作相对被听到的时刻，落在什么时候。","why":"乔的声音听起来像是刚哭过。哭被放在听到声音之前，至于是否真的哭了，还不能确定。"}
  ],
  V07:[
    {"prompt":"圈出说明判断者和判断时刻的开头部分，不包括预期的内容。","sentence":"In May, we thought we would have moved by July.","kind":"span","answer":"@0-3",
      "hint":"把时间和谁当时怎么想的连起来。","why":"五月时，我们以为到七月已经搬好家了。这是从五月向后看的预期。"},
    {"prompt":"哪一项符合原句的读法？","sentence":"But for the storm, the ship would have arrived by noon.","options":["船员早先预测风暴会来","设想没有风暴就能按时到","记录船已经准时到达"],"answer":"设想没有风暴就能按时到",
      "hint":"句首的短语能不能换成「要是没遇到风暴」？","why":"要不是遇上风暴，船中午前就到了。这里给了一个与经过不同的前提。"},
    {"prompt":"只摘到这一段，能确定是在预测还是在设想另一种结果吗？","sentence":"… they would have left by six.","options":["一定在转述预计","一定没离开","还需要上文"],"answer":"还需要上文","reading":"They would have left by six.",
      "hint":"看得到当时的判断者吗？看得到没有实现的条件吗？","why":"这半句谈到六点之前离开。只有后半句，需要补回当时的判断或另一个前提，才能确定读法。"},
    {"prompt":"把两个时间对照一下，这次预计准了吗？","sentence":"At eight I thought I'd have finished by ten. I finished at eleven.","options":["准了，提前完成","没准，晚了一小时","只给了预计，不知道结果"],"answer":"没准，晚了一小时","reading":"At eight I thought I'd have finished by ten.","echo":"I finished at eleven.",
      "hint":"把预计的截止时间和实际完成时间分别找出来。","why":"八点时我以为十点前就能做完，实际十一点才做完。所以比当时的预计晚了一小时。"}
  ]
};
