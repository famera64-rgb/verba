import type {Exercise} from "./recorded-lesson";
import type {SixteenthUnit} from "./sixteenth";

// The order of options is part of the saved lesson version.
export const sixteenthTasks:Record<SixteenthUnit,Exercise[]>={
  J01:[
    {"prompt":"值班记录里谁先到？","sentence":"Ben arrived before Mia got there.","options":["米娅","本","两人同时"],"answer":"本",
      "hint":"先把米娅到场当作参照点。","why":"米娅到场之前，本就到了。本在时间线上更靠前。"},
    {"prompt":"要把两张照片按时间排列，哪一张在前？","sentence":"We ate after we took a walk.","options":["散步","吃饭","看不出来"],"answer":"散步",
      "hint":"从吃饭往回看，前面还做过什么？","why":"我们散步之后才吃饭。先散步，再吃饭。"},
    {"prompt":"圈出给出时间参照的整个从句。","sentence":"Before the lights went out, I saw Jo.","kind":"span","answer":"@0-4",
      "hint":"包括开头的连接词，读到这件事说完为止。","why":"灯灭之前，我看见了乔。前面从句给出灯灭这个时间点。"},
    {"prompt":"指出把响铃放进上课期间的连接词。","sentence":"My phone rang while the teacher was talking.","answer":"@3",
      "hint":"先把老师说话看成一段持续的背景。","why":"老师说话的时候，我的手机响了。响铃这件事落在老师说话期间。"},
    {"prompt":"要明确说「我们一直等到末班车来了」，选哪一个？","sentence":"We waited ___ the last bus came.","options":["after","while","until"],"answer":"until",
      "hint":"这里要标出等待持续到的时间边界。","why":"我们一直等到末班车来。末班车的到来给等待划出了边界。"}
  ],
  J02:[
    {"prompt":"哪件事导致了改道？","sentence":"We took another road because the bridge was closed.","options":["桥封了","我们迷路了","天气变了"],"answer":"桥封了",
      "hint":"从改走另一条路往后读原因。","why":"桥封了，所以我们改走另一条路。这里讲的是行动的原因。"},
    {"prompt":"选出整个原因从句。","sentence":"Because the floor was wet, we walked slowly.","kind":"span","answer":"@0-4",
      "hint":"为什么走得慢？把引出地面情况的词也包括进来。","why":"因为地上湿，我们走得很慢。句首先交代了走得慢的原因。"},
    {"prompt":"隔壁的人只能听到声音。后半句支持什么？","sentence":"I think the baby is awake because I hear her crying.","options":["我弄醒了孩子","哭是醒来的原因","我猜孩子醒着"],"answer":"我猜孩子醒着",
      "hint":"说话的人听见了什么？能知道是什么弄醒了孩子吗？","why":"我觉得孩子醒着，因为我听见她在哭。听到哭声是判断的依据。"},
    {"prompt":"我在门外猜他们在开会。圈出给出线索的整个从句。","sentence":"I think they're meeting because I can hear several voices.","kind":"span","answer":"@4-9",
      "hint":"从引出理由的词开始，找能听见的部分。","why":"我觉得他们在开会，因为我能听见好几个人的声音。能听见说话声，不等于看见了会议。"},
    {"prompt":"我说本应该到了。朋友追问了一句，我这样回答。他最可能问了什么？","sentence":"Because I saw his bike outside.","options":["他为什么骑车来","你怎么知道他到了","他为什么把车停在外面"],"answer":"你怎么知道他到了",
      "hint":"想想看见自行车能帮助判断什么。能知道本为什么骑车吗？","why":"因为我看见他的自行车在外面。这个理由说明我是怎么作出判断的。"}
  ],
  J03:[
    {"prompt":"你到了入口，队伍很长。按通知该去哪里？","sentence":"Use the side door if the line is long.","options":["等在原地","侧门","前台"],"answer":"侧门",
      "hint":"从队伍很长这个条件去找指令。","why":"如果队伍很长，就走侧门。现在条件符合，去侧门。"},
    {"prompt":"把触发改期的条件完整选出来。","sentence":"We'll change the date if the field floods.","kind":"span","answer":"@4-7",
      "hint":"改期是结果。找会让我们这样做的那一件事。","why":"如果场地被淹，我们就改期。条件跟在主句后面。"},
    {"prompt":"换成 if 开头的条件，保留同一个意思。","sentence":"I'll ride my bike unless it snows.","options":["if it doesn't snow","if it snows","if it stops snowing"],"answer":"if it doesn't snow","reading":"I'll ride my bike unless it snows.","echo":"I'll ride my bike if it doesn't snow.",
      "hint":"要让骑车的安排适用于没有下雪的时候。","why":"除非下雪，我就骑车。换句话说，如果不下雪，我就骑车。"},
    {"prompt":"你无法出示任何身份证件，按通知可以入场吗？","sentence":"You can't enter unless you show your ID.","options":["出示球票就能进","一定能进","不能进"],"answer":"不能进",
      "hint":"留住前面的不能进入，再看需要满足的要求。","why":"不出示身份证件就不能入场。这里主句的否定仍然有效。"},
    {"prompt":"今天刮大风。只根据这一句，能确定改到哪里吗？","sentence":"We'll train outside unless it's windy.","options":["一定进体育馆","需要另查安排","肯定取消"],"answer":"需要另查安排",
      "hint":"大风是例外。句子有没有给出例外时的去处？","why":"除非刮风，我们在户外训练。今天碰上例外，通知没有给出替代地点。"}
  ],
  J04:[
    {"prompt":"说话人对这本书怎么看？","sentence":"Although it's expensive, it's worth buying.","options":["值得买","已经买过","没必要买"],"answer":"值得买",
      "hint":"价格是先承认的顾虑，结论在哪里？","why":"虽然这本书贵，但值得买。表达了看法，没有说已经购买。"},
    {"prompt":"把后面的让步从句圈出来。","sentence":"They kept playing although it was cold.","kind":"span","answer":"@3-6",
      "hint":"找通常会使人停下来的不利情况，也要带上连接词。","why":"天气虽然冷，他们还是继续玩。冷是他们承认的背景。"},
    {"prompt":"光看这条承诺，哪一项已经说清了？","sentence":"Even if I lose, I'll try again.","options":["已经输了","已经赢了","输了也愿意再试"],"answer":"输了也愿意再试",
      "hint":"哪件事是设想的情形，哪件事是表态？","why":"即使输了，我也会再试。比赛结果还不能确定。"},
    {"prompt":"你亲眼看见门开着。想明确承认这一事实再说屋里很暖，怎么开头？","sentence":"___ the door is open, the room is warm.","options":["Even if","Although","Unless"],"answer":"Although",
      "hint":"门开着是你已经承认的情况。","why":"虽然门开着，房间里却很暖。这里并没有假设门可能打开。"},
    {"prompt":"用 although 开头，排成「路虽远，她还是走回了家」。","sentence":"路远，她却步行回家。","kind":"order","pieces":["she","Although","it was a long way,","walked home."],"answer":"Although it was a long way, she walked home.","reading":"Although it was a long way, she walked home.",
      "hint":"前半段完整说出路远，逗号后直接接她做的事。","why":"虽然路很远，她还是走回了家。连接词已经引出让步背景，逗号后直接读主句。"}
  ],
  J05:[
    {"prompt":"选出整段说明留言目的的从句。","sentence":"I left a note so that Ben could find us.","kind":"span","answer":"@4-9",
      "hint":"从连在一起的两个词开始，读到希望发生的动作说完。","why":"我留了张便条，好让本找到我们。后半段说的是留便条的目的。"},
    {"prompt":"点出说明天气有多冷的程度副词。","sentence":"It was so cold that the lake froze.","answer":"@2",
      "hint":"找修饰冷的那个词。后半句给出湖面发生的变化。","why":"天气冷得湖面都结了冰。冷前面的词表示程度，后面说实际结果。"},
    {"prompt":"只看这条消息，能肯定大家已经到了吗？","sentence":"We left early so that we could arrive by noon.","options":["能，大家都到了","能，有人迟到了","不能，只说了出发和目标"],"answer":"不能，只说了出发和目标",
      "hint":"把已经做的事和想赶上的时间分开。","why":"我们提早出发，为的是中午前能到。没有交代最后的到达时间。"},
    {"prompt":"你想写「箱子太重了，我搬不动」。哪个词放在 heavy 前面？","sentence":"The box was ___ heavy that I couldn't lift it.","options":["so","very","too"],"answer":"so",
      "hint":"句尾已经有一个说明结果的从句，需要和前面表示程度的词搭配。","why":"箱子太重了，我抬不起来。前面是程度，后面是实际困难。"},
    {"prompt":"你在核对昨夜的路况。这条记录能确认什么？","sentence":"It snowed all night, so that the road was blocked.","options":["道路始终畅通","结果道路被堵","只预计道路可能被堵"],"answer":"结果道路被堵",
      "hint":"后半句在预告一种可能，还是在交代实际发生的事？","why":"雪下了一整夜，结果路被堵住了。这里连在一起的两个词也能说明后果。"}
  ],
  J06:[
    {"prompt":"有人问什么时候停电。圈出回答这个问题的从句。","sentence":"The lights went out while we were eating.","kind":"span","answer":"@4-7",
      "hint":"从连接时间的词开始，再找到正在进行的活动。","why":"我们吃饭时，灯灭了。停电发生在吃饭期间。"},
    {"prompt":"一份住宿指南在介绍两种房型。这里强调什么？","sentence":"Room A has a bath, while Room B has a shower.","options":["洗澡顺序","房型差别","两个时间"],"answer":"房型差别",
      "hint":"房间的设施在这里是用来帮助挑选的。","why":"甲房有浴缸，乙房有淋浴。这里在对照两间房的设施。"},
    {"prompt":"按这条意见，能直接开始吗？","sentence":"While your idea is promising, we need more tests first.","options":["可以直接做","想法已被否定","得先做更多测试"],"answer":"得先做更多测试",
      "hint":"前面肯定前景，决定下一步的是后面那件事。","why":"你的想法虽然很有前景，但我们得先多做些测试。肯定想法不等于立刻接受方案。"},
    {"prompt":"上句在问两个人分别做了什么。回答主要突出了哪一点？","sentence":"I packed while Jo checked the tickets.","options":["各自的分工","谁先离开","谁没来"],"answer":"各自的分工",
      "hint":"上句想听的是每个人负责的事。同时进行依然有可能。","why":"我打包，乔核对车票。这里的提问让分工成了重点，两个动作也可能同时进行。"}
  ],
  J07:[
    {"prompt":"气温记录写了两条曲线。这里最想展示什么？","sentence":"As the day grew warmer, the ice grew thinner.","options":["操作步骤","同时发生的变化","明确的行动指令"],"answer":"同时发生的变化",
      "hint":"看两个描述变化的词，想一想图上可以沿着时间读到什么。","why":"随着天气变暖，冰层越来越薄。这里用时间把两种变化放在一起，也不排除它们有因果关系。"},
    {"prompt":"圈出说明要按什么方法做的部分。","sentence":"Mix the colors as the artist showed you.","kind":"span","answer":"@3-7",
      "hint":"把动作混合颜色留在主句，找画家给的示范。","why":"按画家示范的方法调颜色。后面一段讲的是怎么调。"},
    {"prompt":"朋友问为什么没开车。下面哪种译法最贴近回答？","sentence":"As my car was in the shop, I took a taxi.","options":["等车修好再走","照出租车的样子","因为车在维修"],"answer":"因为车在维修",
      "hint":"前面的问题是为什么选别的交通工具。","why":"因为车在维修，我就坐了出租车。前半句解释选择出租车的理由。"},
    {"prompt":"有人问你拍照时孩子在做什么，点出连接时间背景的词。","sentence":"I took the photo as the children ran past.","answer":"@4",
      "hint":"找把拍照和跑过两个动作连到一起的词。","why":"孩子们跑过时我拍了照片。前面问的是时间，后面的动作就是背景。"}
  ],
  J08:[
    {"prompt":"你今天提交了表格。按这条承诺，明天会怎样？","sentence":"We'll reply tomorrow if you send the form today.","options":["收到回复","仍然不保证回复","必须重新申请"],"answer":"收到回复",
      "hint":"今天提交这件事符合哪一项写明的条件？","why":"今天发来表格，我们明天就回复。你已经符合承诺里的条件。"},
    {"prompt":"丽莎没有带杯子。凭这句话能确认什么？","sentence":"You'll get a discount if you bring a cup.","options":["她一定没有折扣","她一定有折扣","其他优惠途径未说明"],"answer":"其他优惠途径未说明",
      "hint":"是不是写了只对带杯子的人优惠？","why":"自带杯子就能享受折扣。没带杯子还能不能通过别的方式优惠，这条没有说。"},
    {"prompt":"圈出整段不能缺少的条件，带上表示限制的两个词。","sentence":"You can vote only if you are a member.","kind":"span","answer":"@3-8",
      "hint":"投票是要进行的事。找限制投票资格的完整部分。","why":"只有会员才能投票。按规则，能投票的人一定是会员。"},
    {"prompt":"桌上有一张签好字的表。就这句而言，它一定会获批吗？","sentence":"We'll approve the form only if it's signed.","options":["一定会","不一定","签字反而不行"],"answer":"不一定",
      "hint":"如果还要求资料齐全，原句是否依然成立？","why":"只有签过字的表我们才会批准。签字是必要条件，可能还有其他要求。"},
    {"prompt":"写出「只有在场才可以投票」，哪种连接方式准确表达这个限制？","sentence":"You can vote ___ you're present.","options":["only if","even if","if"],"answer":"only if",
      "hint":"要求在场这件事不能缺少，不能只承诺在场的人可以投票。","why":"只有在场才可以投票。缺少这个条件就没有投票资格。"}
  ],
  J09:[
    {"prompt":"什么可能发生变化？","sentence":"No matter where we play, Ben will come.","options":["本来不来","比赛地点","比赛结果"],"answer":"比赛地点",
      "hint":"注意表示地点的词，后面说了谁会来。","why":"无论在哪儿比赛，本都会来。这里变化的是比赛地点。"},
    {"prompt":"圈出无论发生什么都要做的事，包含做事的人。","sentence":"Whatever happens, we'll stay together.","kind":"span","answer":"@2-4",
      "hint":"哪段能直接说清我们的决定？","why":"不管发生什么，我们都会待在一起。主句表达不变的决定。"},
    {"prompt":"谁先完成谁就离开。请选择能直接作主语的开头。","sentence":"___ finishes first can leave.","options":["No matter who","Although","Whoever"],"answer":"Whoever",
      "hint":"后面没有另一个离开的人。开头要能代表先完成的人。","why":"最先完成的人可以离开。前半段作离开这个动作的主语。"},
    {"prompt":"换成意思相同的较短开头。","sentence":"No matter what you choose, I'll support you.","options":["Whatever you choose","However you travel","Whoever you meet"],"answer":"Whatever you choose","reading":"Whatever you choose, I'll support you.",
      "hint":"保留选择这个动作和不管选择什么的意思。","why":"不管你选什么，我都会支持你。后面主句完整，开头可以换成表示不论什么的结构。"}
  ],
  U09:[
    {"prompt":"圈出说明坐在哪里的整个从句。","sentence":"Sit where you can see the screen.","kind":"span","answer":"@1-6",
      "hint":"先留下坐这个动作，后面一起说明位置。","why":"坐在你能看见屏幕的地方。这里从句直接告诉我们坐在哪里。"},
    {"prompt":"对方想确认的是哪一处？点出 where 从句修饰的名词。","sentence":"Is this the studio where Mia records her songs?","answer":"@3",
      "hint":"她录歌这件事帮你认出的是哪一个地方？","why":"这是米娅录歌的那间录音室吗？录歌这件事帮我们确定，问的是哪间录音室。"},
    {"prompt":"前面的包是要放的物品。后面的小句说明什么？","sentence":"Leave the bag where I can see it.","options":["哪一个包","把包放在哪里","包是谁的"],"answer":"把包放在哪里",
      "hint":"试着把那一段换成在那儿，再读一遍指令。","why":"把包放在我能看见的地方。从句前面虽然紧跟一个名词，后面说的却是放置地点。"}
  ],
  U10:[
    {"prompt":"天色很暗。只看这句，作者说了什么？","sentence":"It looks as if it's going to rain.","options":["已经下过雨","看样子要下雨","保证不会下雨"],"answer":"看样子要下雨",
      "hint":"哪一个选项保留了看起来的意思？","why":"看起来好像要下雨了。是从迹象作判断，还没有说雨已经落下。"},
    {"prompt":"圈出形容他跑得多急的整个比拟从句。","sentence":"He ran as though a bear was chasing him.","kind":"span","answer":"@2-8",
      "hint":"真正的动作是跑，后面借用了什么画面？别漏掉开头两个词。","why":"他跑起来就像有头熊在追他。这个画面用来形容跑的样子。"},
    {"prompt":"老师说听起来好像机器又正常了。可以据此写进检查记录的是什么？","sentence":"It sounds as though the machine is working again.","options":["机器已通过检查","机器一定还坏着","声音听起来恢复正常"],"answer":"声音听起来恢复正常",
      "hint":"他是做完了测试，还是只说听到了什么？","why":"听起来机器好像又运转了。声音给了线索，完整的检查结果还需要另外核实。"}
  ],
  U11:[
    {"prompt":"车一停稳我们就下车。按通常的时间从句写法填空。","sentence":"We'll get off when the bus ___.","options":["stops","stop","will stop"],"answer":"stops",
      "hint":"先看这是时间安排，再看一辆车的单数变化。","why":"公交车停下时，我们就下车。表示时间的从句用一般现在时，车是单数。"},
    {"prompt":"按普通的天气条件填写动词。","sentence":"If the weather ___ better tomorrow, we'll go out.","options":["will get","get","gets"],"answer":"gets",
      "hint":"这里说明出去的条件，天气按单数看。","why":"明天天气好转的话，我们就出去。主句表示将来，条件部分用一般现在时。"},
    {"prompt":"这句话里的 if 表示什么？","sentence":"I don't know if the flight will be late.","options":["只要","是否","如果"],"answer":"是否",
      "hint":"前面是我不知道。后面填的是个能回答是或否的问题吗？","why":"我不知道航班会不会晚点。这里问的是是否会晚点，所以可以直接表示将来。"},
    {"prompt":"把「你知道她什么时候回来吗」排好。","sentence":"问她将来何时回来","kind":"order","pieces":["will return?","Do you know","she","when"],"answer":"Do you know when she will return?","reading":"Do you know when she will return?",
      "hint":"开头是问对方知不知道，里面先放疑问词，然后还原主语和谓语。","why":"你知道她什么时候回来吗？里面的疑问内容可以用将来形式，主语放在助动词前面。"},
    {"prompt":"请圈出安排中表示时间的完整从句。","sentence":"I'll text you when the train leaves.","kind":"span","answer":"@3-6",
      "hint":"这里给出了发消息的时机。注意别圈到发送动作。","why":"列车开出时我会给你发消息。列车开出的时间在将来，动词用一般现在时。"}
  ]
};
