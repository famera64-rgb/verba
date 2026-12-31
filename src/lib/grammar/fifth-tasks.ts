import type {Exercise} from "./recorded-lesson";

// Graded keys stay on the server and in the offline recording tools.
export const exercisesC01:Exercise[]=[
  {prompt:"书包里放了三本书。补全句子。",sentence:"I packed three ___.",options:["book","books"],answer:"books",
    hint:"和苹果一样，一本一本数。再看数字。",why:"我装了三本书。这里能直接数书，三本就用复数。"},
  {prompt:"说的是锅里的米饭，不分品种。怎么问还有没有剩饭？",sentence:"Is there any ___ left?",options:["rice","rices"],answer:"rice",
    hint:"锅里剩的是一种食物。想想加一点米饭时，名词本身要不要变。",why:"还有米饭吗？这里说米饭的量，不数饭粒。米饭这个词保持原样。"},
  {prompt:"同学在介绍这扇窗。这里的 glass 指什么？",sentence:"This window is made of glass.",options:["一只玻璃杯","一扇窗","玻璃这种材料"],answer:"玻璃这种材料",
    hint:"想想回收箱上的那句话。这里在说窗户用什么做成。",why:"这扇窗是玻璃做的。这里的玻璃是材料，按不可数的用法来理解。"},
  {prompt:"老师在批改两份试卷。选择合适的词形。",sentence:"The teacher is marking two ___.",options:["papers","paper"],answer:"papers",
    hint:"老师能把两份试卷分开放在桌上。这里要数的是试卷。",why:"老师正在批改两份试卷。这里说的是一份一份的试卷，所以名词用复数。"},
  {prompt:"打印机快没纸了，要再添些打印纸。",sentence:"We need more ___ for the printer.",options:["papers","paper"],answer:"paper",
    hint:"比较老师批改的试卷和打印用的材料。这里要往机器里放什么？",why:"打印机还需要一些纸。作为打印材料，纸这个词按不可数的用法说。想数张数，可以另外说几张。"}
];

export const exercisesR01:Exercise[]=[
  {prompt:"两台电脑都开着。选择正确的复数。",sentence:"Both ___ are on.",options:["computer","computeres","computers"],answer:"computers",
    hint:"看 computer 的结尾，通常的加法就可以。",why:"两台电脑都开着。电脑这个词变复数，直接在末尾加一个字母。"},
  {prompt:"妈妈装了三把刷子。brush 该怎么变？",sentence:"Mum packed three ___.",options:["brushes","brushs","brush"],answer:"brushes",
    hint:"再看 brush 的最后两个字母。想想装水果的盘子。",why:"妈妈装了三把刷子。刷子和盘子的结尾一样，变复数时都要添两个字母。"},
  {prompt:"两个城市都很美。把 city 变成复数。",sentence:"Both ___ are beautiful.",options:["citys","cities","cityes"],answer:"cities",
    hint:"看 y 的前一位。它跟 berry 更像，还是跟 toy 更像？",why:"两座城市都很美。城市这个词的最后一个字母前面是辅音字母。先换掉末尾，再加两个字母。"},
  {prompt:"我找到了两把钥匙。选择 key 的复数。",sentence:"I found two ___.",options:["keies","keyes","keys"],answer:"keys",
    hint:"先找 y 前面的元音字母。它和玩具的变法一样。",why:"我找到了两把钥匙。这里前面是元音字母，保留原来的结尾，直接加一个字母。"},
  {prompt:"学校来了六个孩子。选出正确的名词形式。",sentence:"Six ___ came to the school.",options:["childs","children","childrens"],answer:"children",
    hint:"这个名词有自己的复数形式，写完不用再加词尾。",why:"六个孩子来到了学校。孩子的复数要单独记，写出复数之后不用再添字母。"},
  {prompt:"只根据这句话，睡着的羊有几只？",sentence:"The sheep is sleeping.",options:["一只","不止一只","无法确定"],answer:"一只",
    hint:"羊的单复数长得一样，再看 sleeping 前面。",why:"这只羊正在睡觉。名词的写法相同，后面的动词告诉了我们，睡觉的是一只羊。"}
];

export const exercisesR02:Exercise[]=[
  {prompt:"我们买了三瓶牛奶。点出表示计量单位的名词。",sentence:"We bought three bottles of milk.",answer:"bottles",
    hint:"把三瓶换成一瓶，哪个名词要跟着变？",why:"我们买了三瓶牛奶。牛奶是里面装的东西，瓶子才是这里用来数的单位。"},
  {prompt:"你要的是两片奶酪，选择合适的说法。",sentence:"I need ___ of cheese.",options:["two bottles","two slice","two slices"],answer:"two slices",
    hint:"想想切面包的动作。单位选对后别忘了数量。",why:"我需要两片奶酪。像切面包一样，切下来的薄片可以数。两片，单位就用复数。"},
  {prompt:"朋友给了我两条建议。按顺序补好两个名词。",sentence:"My friend gave me two ___ of ___.",options:["advices","advice"],answer:"pieces / advice",
    hint:"数量已经写在单位上了，表示建议的那个词在英语里通常不可数。",why:"朋友给了我两条建议。两条说的是单位的数量。建议这个词本身不用加复数词尾。"},
  {prompt:"用给出的词块，说清需要的东西。",sentence:"我们需要三杯牛奶。",kind:"order",pieces:["milk.","three glasses","We need","of"],answer:"We need three glasses of milk.",reading:"We need three glasses of milk.",
    hint:"先说我们需要，再放数量和单位。最后用一个短词接上装的东西。",why:"我们需要三杯牛奶。先说三只杯子，再接上里面的牛奶，就成了三杯牛奶。"},
  {prompt:"桌上还有两杯茶。客人这次想再要什么？",sentence:"We have two cups of tea.\nCan we have two more?",options:["再来两杯茶","总共只要两杯茶","再来两壶茶"],answer:"再来两杯茶",reading:"We have two cups of tea.",echo:"Can we have two more?",
    hint:"看前面在用什么单位。后一句里的 more 表示还想增加。",why:"我们已经有两杯茶了，能再来两杯吗？前一句在数杯，后面接着用同一个单位。说的是再加两杯。"}
];

export const exercisesC02:Exercise[]=[
  {prompt:"新同学需要一本笔记本，哪本空白的都可以。补全这句话。",sentence:"I need ___.",options:["notebook","notebooks","a notebook"],answer:"a notebook",
    hint:"只要一本，也没有指定哪一本。单数可数名词前要有合适的词。",why:"我需要一本笔记本。这里是一本，哪一本都可以。笔记本这个词以辅音开头，前面用不定冠词的短形式。"},
  {prompt:"你想要一把伞。umbrella 的开头读 /ʌ/，和 up 开头一样。",sentence:"I need ___ umbrella.",options:["an","a"],answer:"an",
    hint:"想想 up 开头是不是一张嘴就能听到元音。",why:"我需要一把伞。伞这个词的第一个音是元音，所以用和苹果前面一样的形式。"},
  {prompt:"这里说一套制服。uniform 和 you 的开头读音相同。",sentence:"She wears ___ uniform.",options:["an","a"],answer:"a",
    hint:"和大学的开头一样，开头有一个很轻的辅音。",why:"她穿着一套制服。制服这个词虽然以元音字母开头，读的时候，先出来的是辅音。"},
  {prompt:"说一个诚实的孩子。honest 的 h 不发音，开头直接读元音。",sentence:"He is ___ honest boy.",options:["a","an"],answer:"an",
    hint:"先找到紧挨着空格的那个词，再听它开头的声音。",why:"他是个诚实的男孩。紧跟在冠词后面的是诚实这个词。它开头的字母不发音，听到的是元音。"},
  {prompt:"你想给朋友买一个大橙子。选合适的冠词。",sentence:"I want to buy ___ big orange.",options:["a","an"],answer:"a",
    hint:"橙子前还有一个词。先读 big，看看发出的第一个音。",why:"我想买一个大橙子。离冠词最近的是表示大的词，开头是辅音，所以这里用短的那一种。"}
];

export const exercisesC03:Exercise[]=[
  {prompt:"我在门外看到一只猫。下一句仍在说同一只猫。",sentence:"I saw a cat outside.\n___ cat was hungry.",options:["The","A"],answer:"The",
    hint:"上一句已经把这只猫介绍给听的人了。",why:"我在外面看到一只猫。那只猫饿了。第二句接着说刚才那一只，所以用定冠词。"},
  {prompt:"大厅里只有一部电梯。你和朋友都看得见，第一次提到它时，怎么明确指这部电梯？",sentence:"Let’s take ___ elevator.",options:["a","an","the"],answer:"the",
    hint:"即使刚开口，你们能认出要坐的是哪一部吗？",why:"咱们坐电梯吧。大厅里就这一部，两个人都能认出来。就算是第一次提，也可以用定冠词。"},
  {prompt:"文章开头在说一般常识，不限于某一群。选出自然的开头。",sentence:"___ need clean water.",options:["The birds","Birds","A bird"],answer:"Birds",
    hint:"说的是鸟这一类。看看哪一项既能说一类，又和后面的 need 搭配。",why:"鸟需要干净的水。泛指鸟这一类，直接用复数就可以。这里没有限定是哪一群鸟。"},
  {prompt:"你指着桌上那只碗，想让对方尝尝里面那份汤。哪个说法明确指向它？",sentence:"Try ___ in this bowl.",options:["a soup","the soup","some soups"],answer:"the soup",
    hint:"这只碗让对方知道你指的是哪一份汤。",why:"尝尝这个碗里的汤。朋友能认出你说的是哪一份，所以用定冠词。这里的汤仍是不可数用法。"},
  {prompt:"朋友问你平常靠什么放松。你说的是音乐这种东西，没指定哪段。",sentence:"___ helps me relax.",options:["The music","A music","Music"],answer:"Music",
    hint:"像说水这种东西一样，想想泛指时能不能直接用这个不可数名词。",why:"音乐能让我放松。泛指音乐，直接用不可数名词就行。换成刚才听的那段音乐，就可以用定冠词。"},
  {prompt:"这句话出现在给新手的养宠指南里。它说的是什么？",sentence:"A cat needs a place to hide.",options:["只说作者养的那只猫","猫一般需要躲藏的地方","特指门外的猫"],answer:"猫一般需要躲藏的地方",
    hint:"这里在给养猫的人讲常识。想想一只普通的猫可以代表什么。",why:"猫需要一个能躲起来的地方。在这篇指南里，用一只普通的猫来说明一类动物的需要。"}
];

export const exercisesC04:Exercise[]=[
  {prompt:"你在数野餐垫上的苹果。补全问句。",sentence:"How ___ apples do we have?",options:["many","much"],answer:"many",
    hint:"苹果可以直接数。这次要问有几个。",why:"我们有多少个苹果？前面问个数，后面用苹果的复数形式。"},
  {prompt:"想知道还剩多少面包，没在数片数。",sentence:"How ___ bread is left?",options:["many","much"],answer:"much",
    hint:"要问的是面包的量。句子里没有另加一个计量单位。",why:"还剩多少面包？这里直接问面包的量，和问水量一样。"},
  {prompt:"你要问还需要几杯茶。分两步补全问法和单位。",sentence:"How ___ ___ of tea do we need?",options:["cups","cup"],answer:"many / cups",
    hint:"问几个单位，后面跟复数形式。",why:"我们需要几杯茶？茶按不可数来用，但这里直接数的是杯子，所以用问个数的词，后面接复数。"},
  {prompt:"日常聊天里说我们带了很多水果。补全这组词。",sentence:"We brought ___ fruit.",options:["a lot","a lot of","many"],answer:"a lot of",
    hint:"回想一下讲吃的和杯子的两句。那组三个词少了最后一个还能直接接名词吗？",why:"我们带了很多水果。这里把水果当作一类食物来说。表示很多的这三个词要一起用，再接上名词。"},
  {prompt:"我们没有多少时间了。选择适合的词。",sentence:"We don’t have ___ time left.",options:["much","many"],answer:"much",
    hint:"这里说时间的长短，没在数次数。",why:"我们没剩多少时间了。这里的时间按不可数的用法说。跟问还有多少时间一样，选表示量的词。"},
  {prompt:"把这句采购留言排好。",sentence:"我们有很多盒子。",kind:"order",pieces:["boxes.","have","We","a lot of"],answer:"We have a lot of boxes.",reading:"We have a lot of boxes.",
    hint:"先说谁有什么。把表示很多的词组放在盒子前面。",why:"我们有很多盒子。这个词组也能用在可数名词前。这种时候，盒子要写成复数。"}
];

export const exercisesC05:Exercise[]=[
  {prompt:"你想告诉大家还有几个空位，可以再请朋友来。",sentence:"We have ___ seats left.",options:["a few","little","few"],answer:"a few",
    hint:"座位可以数。你希望大家注意的是还有空位。",why:"我们还剩几个空位。座位可以数，想说还有几个，就保留开头的小词。"},
  {prompt:"大部分人都没来。想强调来参加的人少得出乎意料。",sentence:"___ students came to the meeting.",options:["A few","Few","A little"],answer:"Few",
    hint:"看 students 的复数，再想你是期待更多人来，还是在为来了几个人而高兴。",why:"来开会的学生寥寥无几。学生可以一个一个数。这里想强调人少，所以不用前面那个小词。"},
  {prompt:"还有点儿牛奶，可以加进咖啡。强调还有一些。",sentence:"We have ___ milk left.",options:["few","little","a little"],answer:"a little",
    hint:"直接说牛奶的量，跟时间用同一组。还想强调能用上一点。",why:"还剩一点牛奶。牛奶在这里按不可数来用。强调还有一些，前面的小词要带上。"},
  {prompt:"快迟到了，提醒同伴几乎没时间了。",sentence:"Hurry! We have ___ time.",options:["a few","a little","little"],answer:"little",
    hint:"先看时间能不能直接数。再看你想催人快走，还是让人放心。",why:"快点儿！我们几乎没时间了。这里强调剩下的时间很少，用表示量的这一组，前面不带那个小词。"},
  {prompt:"只凭这条消息，能确定什么？",sentence:"I have a few tickets.",options:["票够所有人用","我有几张票","我恰好有三张票"],answer:"我有几张票",
    hint:"消息有没有给出精确的张数，或者告诉你一共有多少人？",why:"我有几张票。你知道我有一些票，但还不知道具体几张，更不知道够不够分。"}
];

export const exercisesC06:Exercise[]=[
  {prompt:"这是本的自行车。把人名写成表示所属的形式。",sentence:"This is ___ bike.",options:["Bens","Ben’s","Bens’"],answer:"Ben’s",
    hint:"名字是 Ben。先写完整名字，接着写表示所属的部分。",why:"这是本的自行车。一个人的名字后面，加上撇号和字母，就能表示东西属于他。"},
  {prompt:"几位老师共用一个办公室。看清是谁的办公室。",sentence:"This is the ___ office.",options:["teachers’","teacher’s","teachers’s"],answer:"teachers’",
    hint:"老师先写成复数。复数已经有了 s，还要再加一个吗？",why:"这是老师们的办公室。先写老师的复数，末尾已经有了表示复数的字母，只加撇号。"},
  {prompt:"只根据这句话，哪一种理解正确？",sentence:"The boy’s books are on the desk.",options:["几个男孩共用一本书","一个男孩的一本书","一个男孩的几本书"],answer:"一个男孩的几本书",
    hint:"分开看。撇号前面是一个男孩还是几个？最后的 books 呢？",why:"这个男孩的几本书在桌上。撇号前面是男孩的单数，表示书的那个词才是复数。"},
  {prompt:"women 已是复数。要说女子足球队，选哪一种写法？",sentence:"This is the ___ football team.",options:["women’s","womens’","woman’s"],answer:"women’s",
    hint:"和 children 一样，先保留复数原来的写法，再看看词尾。",why:"这是女子足球队。表示女性的名词已经是复数，末尾没有 s。跟孩子们一样，所有格要加撇号和 s。"},
  {prompt:"点出表示整体的名词。",sentence:"The top of the box is wet.",answer:"box",
    hint:"想想包和包底的关系。这里的顶部，属于哪样东西？",why:"盒子的顶部湿了。先说顶部，再说明是哪个东西的顶部。盒子就是这里的整体。"},
  {prompt:"你在问这本书的名字。把词块排好。",sentence:"这本书叫什么名字？",kind:"order",pieces:["the name","the book?","What is","of"],answer:"What is the name of the book?",reading:"What is the name of the book?",
    hint:"问名称，先放提问的开头和名称，再说是谁的名称。",why:"这本书叫什么名字？先说名称，再接上这本书。这里说的是书和书名的关系。"}
];

export const exercisesR03:Exercise[]=[
  {prompt:"同学刚好需要四个盒子。填入表示数量的词。",sentence:"We need ___ boxes.",options:["fourth","four","the fourth"],answer:"four",
    hint:"看看后面的名词是单数还是复数。要拿几个盒子？",why:"我们需要四个盒子。在数一共有几个，用基数词四。后面的盒子也用复数。"},
  {prompt:"从左往右数，请朋友打开第二扇门。",sentence:"Open ___ door from the left.",options:["two","the two","the second"],answer:"the second",
    hint:"只开其中一扇。想想指明一个位置时怎么说。",why:"请打开从左数第二扇门。要指出其中的一个位置，用定冠词和序数词，后面接单数的门。"},
  {prompt:"这是米娅的第二十三次比赛。选出序号的正确写法。",sentence:"This is Mia’s ___ race.",options:["23th","23rd","23st"],answer:"23rd",reading:"This is Mia’s twenty-third race.",
    hint:"二十不变。把最后的三读成第三，再看这个词的最后两个字母。",why:"这是米娅的第二十三次比赛。这里的结尾跟第三相同。前面已经说了是米娅的，直接接序数词就好。"},
  {prompt:"入场券上写的是第十三排。",sentence:"Our seats are in the ___ row.",options:["13th","13rd","13nd"],answer:"13th",reading:"Our seats are in the thirteenth row.",
    hint:"十一、十二、十三是一组。不能只看个位。",why:"我们的座位在第十三排。第十三的缩写跟第十二一样，和第二十三的结尾不同。"},
  {prompt:"看邀请函上的 June 5。按课上的读法，选出日期里的最后一个词。",sentence:"The party is on June ___.",options:["five","fifth","fiveth"],answer:"fifth",
    hint:"这里指六月的第五天。再想想第五的拼写变化。",why:"聚会在六月五号。五号表示这个月的第五天，用序数词。第五的拼写有变化，不能直接在五后面加词尾。"},
  {prompt:"点出表示剩余数量的词。",sentence:"The first bus has six seats left.",answer:"six",
    hint:"有一个数说的是哪辆车，另一个说的是还剩几个座位。",why:"第一辆车还剩六个座位。第一个数告诉我们是哪辆车。六才是剩下的座位数，用的是基数词。"}
];

export const exercisesR04:Exercise[]=[
  {prompt:"把 3/5 读成英文。",sentence:"3/5",options:["three fifth","three fifths","five thirds"],answer:"three fifths",reading:"Three fifths.",
    hint:"先看上面的三。下面的五用序数词表示，要不要变复数？",why:"五分之三。先读三，再读表示五等份的词。取了三份，后面要用复数。"},
  {prompt:"一块比萨平均分成四份，剩一份。补出表示这个比例的词。",sentence:"One ___ of the pizza is left.",options:["third","half","quarter"],answer:"quarter",
    hint:"原来完整的一块平均分成了几份？",why:"还剩四分之一的比萨。把整体平均分成四份，剩下其中的一份。这里表示份的词用单数。"},
  {prompt:"这段路长 0.42 公里。按刚学的读法，数字部分怎么读？",sentence:"0.42",options:["zero point forty-two","zero point two four","zero point four two"],answer:"zero point four two",reading:"Zero point four two.",
    hint:"找到小数点，先读它右边紧挨着的那一位。",why:"零点四二。小数点右边的四和二要顺着逐个读出来。"},
  {prompt:"标签上写着果汁含量。选择 60% 的读法。",sentence:"60%",options:["sixty percent","six percent","zero point six"],answer:"sixty percent",reading:"Sixty percent.",
    hint:"照着标签的写法读。哪个词读出了百分号？数字部分是六还是六十？",why:"百分之六十。先读六十，最后把百分号读出来。零点六表示同一个比例，读的是小数的写法。"},
  {prompt:"同学记下了“已打包 30%”。这条进度应该填在哪一栏？",sentence:"We packed 60% of the boxes and 30% of the books.",options:["箱子","书","书和箱子合计"],answer:"书",reading:"We packed sixty percent of the boxes and thirty percent of the books.",
    hint:"找到 30%，顺着它后面的 of 往下读。这次是从哪一批里取出一部分？",why:"箱子打包了百分之六十，书打包了百分之三十。顺着第二个百分数往后读，就知道这条进度要记在书那一栏。"},
  {prompt:"两个班借出的书一样多吗？请根据这两句判断。",sentence:"Class A lent out 25% of its books.\nClass B lent out 25% of its books.",options:["一样多","甲班一定更多","还不能确定"],answer:"还不能确定",reading:"Class A lent out twenty-five percent of its books.",echo:"Class B lent out twenty-five percent of its books.",
    hint:"把两个班想成两篮数量可能不同的苹果。比例相同能说明实际个数相同吗？",why:"两个班都借出了各自图书的百分之二十五。两个整体的大小还不知道，单看比例，不能断定借出的本数相同。"}
];
