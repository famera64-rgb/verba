import type {PairStep} from "./practice";
import type {Scene} from "./relative";

// Only learner-facing material here. Correct options are resolved in fifth-tasks.
export const fifthLessons={
  C01:{
    title:"可数与不可数",steps:4,cover:["Countable and uncountable nouns","再多加一点，","名词也要变吗？"],
    goal:"从句子里的意思判断数的是什么，再决定名词要不要用复数。",
    topics:[["数一件件东西",0,"two"],["说食物的量",1,"riceLine"],["辨认材料的意思",2,"material"],["同一个词按份数",2,"dictionary"],["说材料的用量",2,"dictionary"]],
    summary:[
      {heading:"先问这个意思能不能直接数",rule:"英语里，可数名词能直接和数词搭配。一个用单数，两个或更多用复数。不可数名词表示材料、食物等的量时，通常不直接和数字连用，也不因量多变复数。",
        examples:[["I packed *two apples*.","我装了两个苹果。"],["I need some *water*.","我需要一些水。"]]},
      {heading:"同一个词换了意思，可数性也可能变",rule:"glass 指玻璃这种材料时通常不可数，指玻璃杯时可数。遇到新词，查当前意思旁的可数或不可数标注。需要精确说量时，可以数单位。",
        examples:[["We recycle *glass*.","我们回收玻璃。"],["We need *two glasses*.","我们需要两个玻璃杯。"],["I packed two *bottles* of water.","我装了两瓶水。"]]}
    ]
  },
  R01:{
    title:"单复数变化",steps:4,cover:["Plural nouns","从一个到两个，","词尾怎么写？"],
    goal:"能写出常见复数形式，也能从句子里看出单复数同形的词指几个。",
    topics:[["一般复数",0,"bags"],["常见的 -es 结尾",0,"extra"],["辅音字母加 y",1,"consonant"],["元音字母加 y",1,"vowel"],["不规则复数",2,"irregular"],["单复数同形",2,"flock"]],
    summary:[
      {heading:"先看词尾，再决定加什么",rule:"一般在可数名词后加 -s。以 s、x、sh 或读 /tʃ/ 的 ch 结尾，通常加 -es。词干本来的字母留着。",
        examples:[["bag → bag*s*","袋子"],["box → box*es*　glass → glass*es*","盒子、玻璃杯"]]},
      {heading:"以 y 结尾时，往前看一位",rule:"普通名词以辅音字母加 y 结尾，通常把 y 换成 i，再加 -es。前面是元音字母，通常保留 y，直接加 -s。",
        examples:[["berry → berr*ies*","莓果，前面是 r。"],["toy → toy*s*","玩具，前面是 o。"]]},
      {heading:"不规则形式和原词一起记",rule:"不规则复数可以查词典，别再多加一个 s。单复数同形时，看数量或与它搭配的动词。",
        examples:[["one child → two *children*","一个孩子，两个孩子。"],["The sheep *are* eating.","这些羊在吃东西。sheep 本身没变形。"]]}
    ]
  },
  R02:{
    title:"单位与量词",steps:4,cover:["Units and measures","从一杯水到两杯水，","变的是哪个词？"],
    goal:"为不可数名词选合适的单位，说清需要几份，听懂接着上文补说的数量。",
    topics:[["找到计量单位",0,"change"],["给食物选单位",1,"slice"],["数几条建议",1,"advice"],["把数量和内容接起来",0,"unit"],["听出省略的单位",2,"back"]],
    summary:[
      {heading:"先说几份，再用 of 接上内容",rule:"不可数名词也能说清数量。选合适的计量单位，用数量加单位，再用 of 接内容。超过一个单位，单位用复数，后面的不可数名词保持原样。",
        examples:[["a *glass* of water → two *glasses* of water","一杯水，两杯水。"],["two *slices* of bread","两片面包。"],["a *piece* of advice","一条建议。"]]},
      {heading:"接着说还要多少，可以省去重复部分",rule:"双方都知道在数什么时，数字加 more 可以表示再加几份。单位从上文找，别把新增的数当成总数。",
        examples:[["You have two slices of bread. — Can I have *one more*?","你已经有两片面包了。—— 我能再要一片吗？"]]}
    ]
  },
  C02:{
    title:"不定冠词",steps:4,cover:["A or an","借一支笔，","哪支都行。"],
    goal:"知道什么时候用 a 或 an，再根据紧跟着的第一个音作选择。",
    topics:[["说不指定的一个",0,"open"],["判断元音开头",1,"sounds"],["看似元音的开头",1,"glide"],["不发音的 h",1,"anHour"],["冠词与修饰语",2,"old"]],
    summary:[
      {heading:"要一个，没有指定哪一个",rule:"普通可数名词用单数时，一般需要冠词或其他限定词。说某一个，没指定哪一个，常用不定冠词 a 或 an 加单数可数名词。",
        examples:[["Can I borrow *a* pen?","我能借支笔吗？哪支都可以。"],["I need *two bags*.","我需要两个袋子。"]]},
      {heading:"听紧挨冠词的第一个音",rule:"元音前用 an，辅音前用 a。先按读音判断。hour 的 h 不发音，university 开头读 /j/，和 you 开头一样，属于辅音。",
        examples:[["*an* hour","一小时"],["*a* university","一所大学"]]},
      {heading:"加了修饰语，换一个词来听",rule:"名词前放了形容词，就先听那个形容词的开头。old 以元音开头，green 以辅音开头。",
        examples:[["a book → *an old* book","一本书，一本旧书。"],["an apple → *a green* apple","一个苹果，一个青苹果。"]]}
    ]
  },
  C03:{
    title:"定冠词与零冠词",steps:5,cover:["The or no article","刚开口就说那扇门，","对方知道是哪扇吗？"],
    goal:"根据共同背景分清某一个、能认出的那一个和整个类别。",
    topics:[["再次提到同一个",0,"heavy"],["共同看见的对象",1,"room"],["泛指整类",2,"all"],["特指某份东西",2,"cupLine"],["泛指不可数名词",2,"general"],["用单数举一类",3,"typical"]],
    summary:[
      {heading:"对方认得出来，就可以用 the",rule:"the 是定冠词，能指明说的是哪一个、哪一组或哪一份。对方可以凭前文认出来，也可能凭眼前的情境就知道。",
        examples:[["I picked up a bag. *The bag* was heavy.","我拿起一个袋子。那个袋子很重。"],["Could you close *the door*?","能把门关上吗？屋里只有一扇门。"]]},
      {heading:"泛指时常常不用冠词",rule:"泛指一类事物，常用复数或不可数名词，前面不带冠词，叫零冠词。限定到听者能认出的那一组或那一份，就可以加 the。",
        examples:[["*Dogs* need exercise.","狗需要运动。"],["*Water* is important.","水很重要。"],["*The water* in this glass is cold.","这杯里的水很凉。"]]},
      {heading:"也能用一个代表一类",rule:"讲一般规律时，a 或 an 加单数可数名词可以拿普通的一员作代表。要看说话目的，不能一见冠词就认为在说某个特定对象。",
        examples:[["*A dog needs* exercise.","一只狗需要运动。这里说的是狗的一般需要。"]]}
    ]
  },
  C04:{
    title:"数量限定词",steps:4,cover:["Much and many","去买水，","问水量还是瓶数？"],
    goal:"分清在问东西的量还是在数单位，能用英语问多少、说很多和不多。",
    topics:[["问可数的个数",0,"choose"],["问不可数的量",0,"what"],["改问几个单位",1,"unit"],["用词组表达很多",2,"food"],["说所剩不多",2,"negative"],["给复数名词加上数量",2,"cups"]],
    summary:[
      {heading:"问个数用 how many，问量用 how much",rule:"how many 后面接可数名词复数，how much 问数量时接不可数名词。先看这一次直接数的是什么。加了表示容器的词，问的就可以是容器的个数。",
        examples:[["How *much milk* do we need?","我们需要多少牛奶？"],["How *many bottles* of milk do we need?","我们需要几瓶牛奶？"]]},
      {heading:"日常说很多，两类名词前都能用 a lot of",rule:"a lot of 要连在一起用。后面可以是可数名词复数，也可以是不可数名词。用在肯定句里很自然。",
        examples:[["We have *a lot of food*.","我们有很多吃的。"],["We have *a lot of cups*.","我们有很多杯子。"]]},
      {heading:"说不多，仍要分清个数和量",rule:"much 和 many 在疑问句和否定句中很常用。放进否定句，not much 表示量不大，not many 表示个数不多。",
        examples:[["We don’t have *much water*.","我们没有多少水。"],["We don’t have *many plates*.","我们没几个盘子。"]]}
    ]
  },
  C05:{
    title:"少量与几乎没有",steps:3,cover:["A few or few","同样三个杯子，","怎么换了种说法？"],
    goal:"先判断名词能不能直接数，再根据想强调还有一些还是所剩无几选择表达。",
    topics:[["表示还有几个",0,"yes"],["强调来的人少",0,"point"],["表示还有一点",1,"photo"],["强调时间紧",1,"hurry"],["判断一句话能说明什么",2,"bound"]],
    summary:[
      {heading:"能逐个数，用 a few 或 few 加复数",rule:"a few 强调有几个。few 表示很少，常暗含比预期少。同样的数量，换一个说话目的，就能换一种说法。",
        examples:[["We have *a few cups* left.","我们还剩几个杯子。"],["We have *few cups* left.","我们没剩几个杯子了。"]]},
      {heading:"直接说量，用 a little 或 little",rule:"接不可数名词时，a little 强调还有一些，little 强调很少。不加 a 的 few 和 little 语气略正式。日常说个数不多也常用 not many，说量不大常用 not much。",
        examples:[["We have *a little time* left.","我们还有一点时间。"],["We have *little time* left.","我们几乎没时间了。"]]},
      {heading:"还有一些，未必够用",rule:"这些表达都不告诉你精确的数量。a few 没有保证数量足够，few 也不能直接理解为零。",
        examples:[["We have *a few* cups left. We need ten.","我们还剩几个杯子。我们需要十个。"]]}
    ]
  },
  C06:{
    title:"所有格与所属关系",steps:5,cover:["Possessives","是几个女孩的包，","还是一个女孩的几个包？"],
    goal:"能分清主人和物品的单复数，选对所有格的写法，也能从 of 短语中找出部分和整体。",
    topics:[["人名后的所有格",0,"belong"],["复数以 s 结尾",1,"plural"],["主人和物品各有几个",1,"owned"],["复数不以 s 结尾",2,"add"],["从部分找到整体",3,"part"],["说出名称和事物的关系",3,"school"]],
    summary:[
      {heading:"先看是谁的，再决定撇号的位置",rule:"名词所有格可以放在另一个名词前，表示所属关系。普通单数名词通常加 ’s。复数名词若已用 s 结尾，只在 s 后加撇号。",
        examples:[["the *girl’s* bag","一个女孩的包。"],["the *girls’* bag","几个女孩共用的包。"]]},
      {heading:"分开看主人和物品",rule:"看撇号前的名词，分清一位主人还是多位。看后面的名词，分清一件东西还是多件。children 已是复数，但末尾没有 s，所有格要加 ’s。girl’s 和 girls’ 通常同音，听时还要看情境。",
        examples:[["the *girl’s bags*","一个女孩的几个包。"],["the *children’s* toys","孩子们的玩具。"]]},
      {heading:"用 of 从部分说到整体",rule:"把部分放在前面，of 后面接整体。of 还可以连接事物和名称等关系。有些关系也能用 ’s 来说。",
        examples:[["the bottom *of the bag*","包的底部。"],["the name *of the school*","学校的名字。也可以说 the school’s name。"]]}
    ]
  },
  R03:{
    title:"基数词与序数词",steps:4,cover:["Cardinal and ordinal numbers","桌上有三个包，","朋友要拿几个？"],
    goal:"分清一共有几个和排在第几，读懂序号和日期中的数字。",
    topics:[["数一共几个",0,"count"],["从一端找位置",0,"place"],["两位数的序数词",1,"ticket"],["十一到十三的缩写",1,"teens"],["把日期读出来",2,"day"],["同一句里的数量和次序",0,"single"]],
    summary:[
      {heading:"问几个用基数词，问第几个用序数词",rule:"基数词说数量，序数词说在一组里的位置。指明其中一个，常用 the 加序数词和单数名词。前面有 Mia’s 这类限定词，就不再加 the。",
        examples:[["We have *three bags*.","我们有三个包。"],["Take *the third bag*.","拿第三个包。"]]},
      {heading:"先读出完整的序数词，再看缩写",rule:"第一到第三是 first、second、third。多数基数词变序数词加 th，有的还要改拼写。twenty-one 这样的数只把最后一部分变成序数词。缩写用数字加上序数词的最后两个字母。末两位数字是 11、12、13，结尾都用 th。",
        examples:[["four → *fourth* (4th)　five → *fifth* (5th)","第四、第五。注意 five 末尾的 ve 变成 f，再加 th。"],["*12th* · twelfth　*22nd* · twenty-second","第十二和第二十二，缩写结尾不同。"]]},
      {heading:"看到日期，想这个月的第几天",rule:"月份在前时，日期常读成序数词。写日期可以只写数字。说一共有几天则用基数词。",
        examples:[["May 3 → *May third*","五月三日。"],["We have *three days* left.","我们还剩三天。"]]}
    ]
  },
  R04:{
    title:"分数、百分数与小数",steps:4,cover:["Fractions and percentages","都拿了四分之一，","拿走的一样多吗？"],
    goal:"能读出分数、小数和百分数，并在句子里找到比例所指的整体。",
    topics:[["分母的复数",0,"use"],["常见的分数",0,"learn"],["逐位读小数",1,"digits"],["读出百分号",1,"percent"],["找比例的整体",2,"eightZh"],["区分比例和实际数量",2,"diff"]],
    summary:[
      {heading:"分数先读分子，再读分母",rule:"英语里常见的分数，分子用基数词，分母用序数词。分子大于一时，分母通常用复数。二分之一常说 one half，四分之一常说 one quarter。",
        examples:[["1/3 · *one third*　2/3 · *two thirds*","三分之一、三分之二。"],["3/4 · *three quarters*","四分之三。"]]},
      {heading:"小数点后逐位读，百分号放在数后读",rule:"小数点读 point，右边的数字依次读出。百分数先按数值读，再读 percent。同一个比例有不同写法，要听清读的是哪一种。",
        examples:[["0.25 · zero point *two five*","零点二五。"],["25% · *twenty-five percent*","百分之二十五。"]]},
      {heading:"沿着 of 找到比例所指的整体",rule:"知道比例，还要知道总数，才能确定实际数量。两个比例相同，整体的大小可能不同。",
        examples:[["one quarter of *the eight apples*","八个苹果的四分之一，是两个。"],["one quarter of *the twelve apples*","十二个苹果的四分之一，是三个。"]]}
    ]
  }
} as const;

export type FifthUnit=keyof typeof fifthLessons;
type Practice={
  aids:Record<number,Pick<Scene,"gloss"|"wordHints"|"aside">>;
  pairs?:Record<number,PairStep>;
  special?:Record<number,"neutralOrder">;
};

export const fifthPractice:Record<FifthUnit,Practice>={
  C01:{aids:{
    0:{gloss:"pack 装好 · book 书"},1:{gloss:"left 剩下的 · rice 米饭"},2:{gloss:"window 窗户 · be made of 由…制成"},
    3:{gloss:"mark 批改 · paper 纸、试卷",wordHints:{paper:"现在说的是两份试卷，可以分开数。"}},
    4:{gloss:"printer 打印机 · more 更多的",wordHints:{papers:"试卷、文件可以用复数。打印用的纸是材料。"}}
  }},
  R01:{aids:{
    0:{gloss:"both 两者都 · on 开着的"},1:{gloss:"pack 装好 · brush 刷子"},
    2:{gloss:"beautiful 美丽的",wordHints:{citys:"y 前面是辅音字母 t。先处理 y，再加词尾。",cityes:"已经加了 es，前面的 y 也要变。"}},
    3:{gloss:"find 找到 · key 钥匙",wordHints:{keies:"key 中的 e 是元音字母，y 要保留。"}},
    4:{gloss:"child 孩子 · school 学校"},5:{gloss:"sheep 羊 · sleep 睡觉"}
  }},
  R02:{
    pairs:{2:{choices:["pieces","piece"],correct:"pieces",label:"先写合适的单位形式",nextLabel:"接上表示内容的名词",hint:"两条建议，直接数的是前面的单位。"}},
    special:{3:"neutralOrder"},
    aids:{0:{gloss:"bottle 瓶 · milk 牛奶"},1:{gloss:"cheese 奶酪 · slice 片",wordHints:{"two slice":"已经找对了单位。两片要用复数。"}},
      2:{gloss:"give 给 · advice 建议"},3:{gloss:"milk 牛奶 · glass 玻璃杯"},4:{gloss:"cup 杯 · tea 茶"}}
  },
  C02:{aids:{
    0:{gloss:"notebook 笔记本"},1:{gloss:"umbrella 雨伞"},
    2:{gloss:"wear 穿 · uniform 制服",wordHints:{an:"先读 you，再读 uniform。开头有 /j/，属于辅音。"}},
    3:{gloss:"honest 诚实的 · boy 男孩"},4:{gloss:"big 大的 · orange 橙子",wordHints:{an:"直接说 an orange 没问题，但空格后现在是 big。"}}
  }},
  C03:{aids:{
    0:{gloss:"outside 外面 · hungry 饿的"},1:{gloss:"elevator 电梯"},
    2:{gloss:"bird 鸟 · clean 干净的",wordHints:{"A bird":"用一只代表一类的想法可以。但那样后面的动词还得变成 needs。"}},
    3:{gloss:"try 尝一尝 · soup 汤 · bowl 碗"},4:{gloss:"music 音乐 · relax 放松"},
    5:{gloss:"place 地方 · hide 躲藏"}
  }},
  C04:{
    pairs:{2:{choices:["much","many"],correct:"many",label:"先填提问的词",nextLabel:"再填单位的形式",hint:"要问几杯，直接数的是容器。"}},
    special:{5:"neutralOrder"},
    aids:{0:{gloss:"apple 苹果"},1:{gloss:"bread 面包 · left 剩下的"},2:{gloss:"cup 杯 · tea 茶"},
      3:{gloss:"bring 带来 · fruit 水果",wordHints:{"a lot":"说很多后面还要接名词，词组里少了一个词。"}},
      4:{gloss:"time 时间 · left 剩下的"},5:{gloss:"box 盒子"}}
  },
  C05:{aids:{
    0:{gloss:"seat 座位 · left 剩下的"},1:{gloss:"meeting 会议",wordHints:{"A few":"这更像是在说好在还有几个人来了。这里要强调来的人很少。"}},
    2:{gloss:"milk 牛奶"},3:{gloss:"hurry 快点",wordHints:{"a little":"这样说会让对方注意到还剩一点时间。试着换成催促的口气。"}},
    4:{gloss:"ticket 票"}
  }},
  C06:{special:{5:"neutralOrder"},aids:{
    0:{gloss:"Ben 本 · bike 自行车"},1:{gloss:"teacher 老师 · office 办公室",wordHints:{"teachers’s":"你找对了复数形式。s 后只要加撇号。"}},
    2:{gloss:"boy 男孩 · desk 书桌"},3:{gloss:"women 女性 · team 队"},
    4:{gloss:"top 顶部 · wet 湿的"},5:{gloss:"name 名字 · book 书"}
  }},
  R03:{aids:{
    0:{gloss:"box 盒子"},1:{gloss:"door 门 · from the left 从左边数"},
    2:{gloss:"race 比赛",wordHints:{"23th":"这里的结尾跟第三相同。想想第三最后两个字母。"}},
    3:{gloss:"seat 座位 · row 排"},4:{gloss:"June 六月 · party 聚会",wordHints:{fiveth:"想到了加 th。前面 five 的末尾也要改。"}},
    5:{gloss:"bus 公共汽车 · seat 座位 · left 剩下的"}
  }},
  R04:{aids:{
    0:{gloss:"3 在上，5 在下",wordHints:{"three fifth":"先读三对了。三份，后面的词要不要变成复数？"}},
    1:{gloss:"pizza 比萨 · left 剩下的"},2:{gloss:"小数点写作 ."},
    3:{gloss:"按标签原来的写法读",wordHints:{"zero point six":"这个小数的值相同。这里要读出标签上的百分号。"}},
    4:{gloss:"packed 打包了 · box 箱子 · book 书"},5:{gloss:"class 班级 · lent out 借出 · its 各班自己的"}
  }}
};
