import type {PairStep} from "./practice";
import type {Scene} from "./relative";

// Topic order follows the exercises. Each link returns to an actual demonstration.
export const sixthLessons={
  R05:{
    title:"人称代词的主格与宾格",steps:4,cover:["Subject and object pronouns","换个人帮忙，","代词怎么换？"],
    goal:"先认出代词指谁，再根据它在句中作主语还是宾语，选对形式。",
    topics:[["代词作主语",0,"job"],["动词后的宾语",0,"case"],["我们作宾语",2,"us"],["介词后的代词",2,"with"],["我作介词的宾语",2,"prep"],["主格和宾格一起用",1,"keep"]],
    summary:[
      {heading:"先认人，再看代词的位置",rule:"人称代词作主语时用主格，作动词或介词的宾语时用宾格。换了说话的人，I 和 you 所指的人也会跟着变。",
        examples:[["*She* helps him.","她帮他。"],["He helps *her*.","他帮她。"],["Come with *me*.","跟我来。"]]},
      {heading:"从主格找到宾格",rule:"I → me，he → him，she → her，we → us，they → them。you 和 it 作主语或宾语时写法相同。",
        examples:[["*We* help Ben.","我们帮本。"],["Ben helps *us*.","本帮我们。"]]}
    ]
  },
  R06:{
    title:"物主限定词与物主代词",steps:4,cover:["Possession","你的包，","还是我的？"],
    goal:"认清东西属于谁，再看名词是否保留，选出合适的物主形式。",
    topics:[["名词前的所属",0,"bag"],["单独表示所属",1,"whole"],["her 表示谁的",1,"call"],["用一个词代替整组",1,"hers"],["换人回答",2,"question"],["两种 his",2,"table"]],
    summary:[
      {heading:"先看物主，再看名词还在不在",rule:"物主限定词放在名词前。物主代词可以代替「物主限定词加名词」这一整组。her 也可以指她本人，作宾语时结合上下文判断。",
        examples:[["It’s *her bag*.","这是她的包。"],["It’s *hers*.","这是她的。"],["I called *her*.","我给她打了电话。"]]},
      {heading:"问的人说你的，回答的人可能说我的",rule:"先确定当前说话人。常用对应有 my → mine、your → yours、his → his、her → hers、our → ours、their → theirs。别只看词尾。its 常放在名词前，如 its tail。",
        examples:[["Is this *your* umbrella?","这是你的伞吗？"],["Yes, it’s *mine*.","对，是我的。"]]}
    ]
  },
  R07:{
    title:"指示词",steps:4,cover:["This, that, these and those","同一个盒子，","为什么说法变了？"],
    goal:"站在说话人的位置，结合远近和单复数判断指的是谁或什么。",
    topics:[["近处的一个",0,"near"],["远处的一个",0,"far"],["近处的多个",1,"stay"],["远处的多个",1,"other"],["单独使用",2,"long"]],
    summary:[
      {heading:"现场指物，先认准谁在说话",rule:"通常从说话人的位置看。近处一个用 this，多个用 these。远处一个用 that，多个用 those。换人说话，同一个东西也可能从那个变成这个。",
        examples:[["*This* box is light.","这个盒子很轻。"],["*Those* boxes are heavy.","那些盒子很重。"]]},
      {heading:"指示词可以和名词一起用，也可以单独用",rule:"名词保留时注意单复数搭配。对象清楚时，指示词可以自己代表所指的人或东西。",
        examples:[["I can carry *these boxes*.","这些盒子我能搬。"],["Can you carry *those*?","你能搬那些吗？"]]}
    ]
  },
  R08:{
    title:"不定代词与 some、any",steps:4,cover:["Some and any","问有没有，","还是请你喝一杯？"],
    goal:"根据说话的目的理解 some 和 any，再用词的后半部分分清人和物。",
    topics:[["否定中的量",0,"no"],["招待客人",0,"serve"],["指不确定的人",1,"someone"],["问有没有东西",1,"question"],["允许任选",2,"free"],["指任何人",2,"join"]],
    summary:[
      {heading:"看说话目的，不只看问号",rule:"说有一些、主动招待时常用 some。中性地问有没有，或在否定中表示一点也没有，常用 any。这些是常见用法，语境会改变选择。",
        examples:[["Do we have *any* tea?","我们有茶吗？"],["Would you like *some* tea?","要喝点茶吗？"],["We don’t have *any* tea.","我们一点茶也没有。"]]},
      {heading:"看范围，再分人和物",rule:"any 也能表示任意。someone、anyone 指人，something、anything 指物，都能单独使用。和否定搭配时，注意整个句子的意思。",
        examples:[["Choose *any* cup.","随便选一个杯子。"],["*Anyone* can join.","谁都能参加。"],["I didn’t buy *anything*.","我什么也没买。"]]}
    ]
  },
  R09:{
    title:"个体与整体限定",steps:4,cover:["Each, every, all and both","每人发一份，","有没有漏掉谁？"],
    goal:"看清是在说每一位还是全体，再给限定词配上合适的名词形式。",
    topics:[["每一个与单数",0,"single"],["指定一组人",1,"of"],["every one of 的结构",1,"everyOne"],["全部包括在内",2,"all"],["两个都包括",2,"both"],["两者与复数",2,"bothZh"]],
    summary:[
      {heading:"说每一位，直接接单数可数名词",rule:"each 侧重逐个看，every 侧重无一遗漏。两种说法常有重叠。指定一群人中的每一位，可以说 each of them 或 every one of them。",
        examples:[["*Each student* gets a card.","每位同学领一张卡。"],["*Every student* gets a card.","每位同学都领一张卡。"],["*Every one of them* gets a card.","他们每个人都领一张卡。"]]},
      {heading:"说全部，先确认有几个",rule:"all 可以包括一整组。both 专指两者都。像这里说多个可数的人或物，名词用复数。",examples:[["*All three students* have a card.","三位同学全都有卡。"],["*Both rooms* are open.","两个房间都开着。"]]}
    ]
  },
  R10:{
    title:"两者间的选择与否定",steps:4,cover:["Both, either and neither","桌上两支笔，","要挑几支？"],
    goal:"听清两者都包括、任选一个和两个都不，分清直接跟在后面的名词形式。",
    topics:[["两个都要",0,"both"],["两者任选其一",1,"eitherZh"],["否定两个",2,"neitherZh"],["任选与单数",1,"fine"],["两者都不与名词形式",2,"keys"]],
    summary:[
      {heading:"先把范围定在两个",rule:"both 把双方都包括进来。either 在选择中表示两者任一。neither 表示两者都不，本身已经带有否定意思。",examples:[["Take *both* pens.","两支笔都拿。"],["Take *either* pen.","随便拿一支笔。"],["*Neither* pen works.","两支笔都写不出字。"]]},
      {heading:"看后面直接相连的名词",rule:"在这里，both 后直接接复数名词，either 和 neither 后直接接单数可数名词。",examples:[["*Both rooms* are open.","两间房都开着。"],["*Either room* is fine.","两间房哪一间都行。"],["*Neither room* is open.","两间房都没开。"]]}
    ]
  },
  R11:{
    title:"另一个与其余",steps:4,cover:["Another and the others","再拿一个，","还是把剩下的都拿走？"],
    goal:"先确定是哪一组、还剩几个，再看后面有没有名词。",
    topics:[["再要一个",0,"another"],["确定的另一个",0,"pair"],["剩下全部",1,"four"],["other 接名词",2,"moreZh"],["others 单独用",2,"few"],["明确指其余全部",1,"shortZh"]],
    summary:[
      {heading:"再来一个，还是剩下的那个",rule:"another 加单数可数名词常表示再一个或另一个。已知两者、其中一个已经提到，用 the other 指剩下的那一个。",examples:[["*another sticker*","再一枚贴纸"],["*the other sticker*","剩下那枚贴纸"]]},
      {heading:"说多个，先看名词还在不在",rule:"other 可以放在复数名词前。others 独立代指其他人或物。要明确指已知范围里的其余全部，就用 the other 加复数名词，或直接说 the others。",
        examples:[["*other books*","其他书"],["*Others* are old.","另一些是旧的。"],["Take *the others*.","把其余的都拿走。"]]}
    ]
  },
  C09:{
    title:"替代词的单复数与指代",steps:4,cover:["One and ones","都叫绿包，","到底拿哪一个？"],
    goal:"把 one 和 ones 还原成名词，保留颜色、位置和数量，分清何时直接用 it。",
    topics:[["还原具体名词",0,"chairZh"],["替代多个",1,"green"],["保留位置",0,"back"],["指回原物",2,"lostZh"],["同类中的一个",2,"borrow"]],
    summary:[
      {heading:"替代重复的名称，保留辨认线索",rule:"one 可以替代一个可数名词的单数形式，ones 替代复数形式。看这次选的是一个还是多个，保留需要的颜色、位置等信息。",examples:[["the *one* by the door","门边那个"],["the green *ones*","绿色的那些"]]},
      {heading:"区分替代名称与直接指回",rule:"it 可以直接指回前面说的那件东西。one 代替名称，能指同类中的一个，也能配合其他词指定某一个。",examples:[["I lost *it*.","我把它弄丢了。"],["Can I borrow *one*?","能借我一个吗？"]]}
    ]
  },
  C10:{
    title:"反身与强调代词",steps:4,cover:["Reflexive pronouns","她看着自己，","还是她亲自动手？"],
    goal:"看清动作是否回到本人，配对人称和单复数，再辨认强调用法。",
    topics:[["动作回到本人",0,"herself"],["我自己",1,"me"],["你和你们",1,"plural"],["复数形式",1,"weZh"],["强调亲自",2,"plain"]],
    summary:[
      {heading:"动作回到主语本人",rule:"在这里，动词或介词的宾语和主语指同一个人，用反身代词。按所指选形式。单数有 myself、yourself、himself、herself、itself，复数有 ourselves、yourselves、themselves。",
        examples:[["Mia looked at *herself*.","米娅看着自己。"],["Take care of *yourselves*.","照顾好你们自己。"]]},
      {heading:"同样的形式也能强调本人",rule:"先找动作对象。若这个词只突出本人，暂时拿掉它，谁做了什么依然说得通。判断时还要看原意。",examples:[["Mia made the poster *herself*.","海报是米娅亲手做的。"]]}
    ]
  },
  R12:{
    title:"相互代词",steps:4,cover:["Each other and one another","镜头朝着自己，","还是对方？"],
    goal:"还原动作的两个方向，区分彼此和自己，听懂两种表达相互关系的说法。",
    topics:[["相互的方向",0,"secondZh"],["动作回到自己",1,"selvesZh"],["还原另一个方向",0,"both"],["彼此的两种说法",2,"thanks"],["相互代词的位置",2,"help"]],
    summary:[
      {heading:"看动作指向谁",rule:"两个人互相做一件事，可以还原成甲对乙、乙对甲。说动作回到本人，用反身代词。人数相同，指向也可能不同。",examples:[["They drew *each other*.","他们互相给对方画像。"],["They drew *themselves*.","他们画的是自己。"]]},
      {heading:"把表示彼此的两个词放在一起",rule:"each other 和 one another 都能表示彼此，常可互换。可以作动词或介词的宾语，不用按人数硬分。",examples:[["They help *one another*.","他们相互帮助。"],["They took photos of *each other*.","他们互相拍了照。"]]}
    ]
  },
  R13:{
    title:"表达时间、天气和距离时的主语",steps:4,cover:["It as a subject","六点了，","这里的它指谁？"],
    goal:"结合上下文判断 it 是在指东西，还是在天气、时间和距离的表达中作主语。",
    topics:[["指回前面说的物品",0,"placeZh"],["报告时间",0,"clockZh"],["描述天气",1,"rain"],["理解距离",2,"far"],["距离句的结构",2,"park"]],
    summary:[
      {heading:"能否找回具体的东西",rule:"先看这句话在说什么。it 指回某件东西时，可以用它的名字换回去试读。只看到前面有名词，还不能判定 it 就指那个名词。",examples:[["My bag is wet. *It’s* still wet.","我的包湿了。它还是湿的。"]]},
      {heading:"说时间、天气或距离",rule:"在这些表达里，it 常作虚主语，没有具体所指，中文通常不用翻成“它”。这里的 it’s 是 it is 的缩写。",examples:[["*It’s* six o’clock.","六点了。"],["*It’s* raining.","下雨了。"],["*It is* one kilometer to the park.","到公园有一公里。"]]}
    ]
  },
} as const;
export type SixthUnit=keyof typeof sixthLessons;
type Practice={
  aids:Record<number,Pick<Scene,"gloss"|"wordHints">>;
  pairs?:Record<number,PairStep>;
  special?:Record<number,"neutralOrder">;
};
export const sixthPractice:Record<SixthUnit,Practice>={
  R05:{pairs:{5:{choices:["Them","They"],correct:"They",label:"先说谁看见了我",nextLabel:"再说他们看见了谁",hint:"表示同学们的代词在这里作主语。"}},
    special:{4:"neutralOrder"},
    aids:{0:{gloss:"sing 唱歌 · well 好"},1:{gloss:"saw 看到了"},2:{gloss:"help 帮助"},3:{gloss:"gift 礼物 · for 给"},4:{gloss:"wait for 等候"},5:{gloss:"saw 看见了"}}},
  R06:{pairs:{3:{choices:["their","theirs"],correct:"their",label:"先填车前面的词",nextLabel:"再替代整组",hint:"第一句的空格后面还跟着车这个名词。"}},
    aids:{0:{gloss:"found 找到了 · ticket 票"},1:{gloss:"book 书"},2:{gloss:"key 钥匙"},3:{gloss:"car 汽车"},4:{gloss:"coat 大衣",wordHints:{"Yes, it’s yours.":"这等于说是对方的。轮到你自己认领时，换一下角度。"}},5:{gloss:"guitar 吉他"}}},
  R07:{pairs:{2:{choices:["These","This","Those"],correct:"These",label:"先说这几把钥匙",nextLabel:"再选搭配的动词",hint:"注意你手里的钥匙有好几把。"}},
    special:{3:"neutralOrder"},
    aids:{0:{gloss:"photo 照片 · old 旧的"},1:{gloss:"house 房子 · tiny 很小的"},2:{gloss:"key 钥匙 · mine 我的"},3:{gloss:"tree 树 · tall 高的"},4:{gloss:"like 喜欢"}}},
  R08:{aids:{0:{gloss:"soup 汤 · left 剩下的"},1:{gloss:"coffee 咖啡"},2:{gloss:"at the door 在门口"},3:{gloss:"hear 听到"},4:{gloss:"sit 坐 · seat 座位"},5:{gloss:"ask questions 提问"}}},
  R09:{pairs:{5:{choices:["teams","team"],correct:"teams",label:"先说两个小组",nextLabel:"再配动词",hint:"主语包括两组，名词要用复数。"}},
    aids:{0:{gloss:"team 小组 · name 名字"},1:{gloss:"key 钥匙"},2:{gloss:"ticket 票"},3:{gloss:"team 小组 · sent 发了 · photos 照片"},4:{gloss:"room 房间 · open 开着的"},5:{gloss:"ready 准备好的"}}},
  R10:{pairs:{4:{choices:["Both","Neither","Either"],correct:"Neither",label:"先判断能用的范围",nextLabel:"再补上名词",hint:"要同时说出两只钟都不走，谁能把否定表达出来？"}},
    aids:{0:{gloss:"pencil 铅笔"},1:{gloss:"pick 挑选 · card 卡片"},2:{gloss:"gate 入口 · open 开着的"},3:{gloss:"road 路 · fine 合适的"},4:{gloss:"clock 钟 · work 正常运转"}}},
  R11:{aids:{0:{gloss:"cookie 饼干"},1:{gloss:"chair 椅子 · outside 在外面"},2:{gloss:"borrowed 借了 · Sam 萨姆"},3:{gloss:"colors 颜色"},4:{gloss:"tea 茶 · coffee 咖啡"},5:{gloss:"take 拿走",wordHints:{others:"这个说法指另外一些。要明确指剩下的全部，还差什么？"}}}},
  C09:{special:{2:"neutralOrder"},aids:{0:{gloss:"coat 外套 · red 红色的"},1:{gloss:"silver 银色的"},2:{gloss:"by the window 在窗边"},3:{gloss:"give back 归还"},4:{gloss:"lend me 借给我"}}},
  C10:{aids:{0:{gloss:"looked at 看了"},1:{gloss:"saw 看到 · photo 照片"},2:{gloss:"take care of 照顾"},3:{gloss:"children 孩子们 · saw 看到"},4:{gloss:"painted 给……刷了漆"}}},
  R12:{special:{4:"neutralOrder"},
    aids:{0:{gloss:"drew 画了"},1:{gloss:"drew 画了"},2:{gloss:"called 打了电话"},3:{gloss:"trust 信任"},4:{gloss:"neighbors 邻居 · help 帮助"}}},
  R13:{special:{4:"neutralOrder"},
    aids:{0:{gloss:"desk 桌子"},1:{gloss:"nine 九"},2:{gloss:"snowing 正在下雪"},3:{gloss:"kilometers 公里 · beach 海滩"},4:{gloss:"school 学校 · kilometer 公里"}}},
};
