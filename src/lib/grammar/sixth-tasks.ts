import type {Exercise} from "./recorded-lesson";

// Scored answers live on the server. Word selection and word order use the
// same stable option indices as earlier chapters.

export const exercisesR05:Exercise[]=[
  {prompt:"莉莉会唱歌。用代词代替莉莉作主语。",sentence:"___ sings well.",options:["Her","She"],answer:"She",
    hint:"要先说谁唱得好。这个词在句中作什么成分？",why:"她唱得好。代替莉莉的词作主语，所以用主格。"},
  {prompt:"汤姆看到了安娜。用代词说出他看到了谁。",sentence:"Tom saw ___.",options:["she","her"],answer:"her",
    hint:"安娜是看到别人的人，还是被看到的人？",why:"汤姆看到了她。这里的她作动词的宾语，用宾格。"},
  {prompt:"你和同学需要帮忙，想问朋友能不能帮你们。",sentence:"Can you help ___?",options:["we","us","they"],answer:"us",
    hint:"你已经包括在我们里面。我们在这个问句里作宾语。",why:"你能帮我们吗？我们是得到帮助的人，放在动词后，选宾格。"},
  {prompt:"这份礼物是送给杰克的。点出介词的宾语。",sentence:"This gift is for him.",answer:"him",
    hint:"先找到表示送给的词，再看它后面指人的词。",why:"这份礼物是给他的。介词后面的人称代词用宾格。"},
  {prompt:"请朋友等一等你。把词块连成一句。",sentence:"请等我。",kind:"order",pieces:["me.","Please","wait","for"],answer:"Please wait for me.",reading:"Please wait for me.",
    hint:"先说请等，再用介词带出等的人。",why:"请等我。这里的我跟在介词后面，所以用宾格。"},
  {prompt:"同学们看见了我。先填他们，再填我。",sentence:"___ saw ___.",options:["I","me"],answer:"They / me",
    hint:"先找谁看见了别人，再找谁被看见。",why:"他们看见了我。开头的他们作主语，后面的我作宾语。"}
];

export const exercisesR06:Exercise[]=[
  {prompt:"旅行途中，你找到了自己的票。填入表示我的词。",sentence:"I found ___ ticket.",options:["mine","my","me"],answer:"my",
    hint:"看看空格后面，票这个名词还在吗？",why:"我找到了我的票。后面还接着票这个名词，用放在名词前的形式。"},
  {prompt:"这些书是你的。用一个词补完整。",sentence:"These books are ___.",options:["your","you","yours"],answer:"yours",
    hint:"前面已经点明是哪些东西。试着把你的书整组换成一个词。",why:"这些书是你的。空格后不再说书，要用能独立使用的物主代词。"},
  {prompt:"点出说明钥匙归谁的那个词。",sentence:"I found her keys.",answer:"her",
    hint:"这次要找钥匙的主人，别选捡到钥匙的人。",why:"我找到了她的钥匙。在钥匙前面，这个词表明了钥匙属于她。"},
  {prompt:"两处都说他们的。先说他们的车，再把整组换成一个词。",sentence:"It’s ___ car.\nIt’s ___.",options:["theirs","their"],answer:"their / theirs",reading:"It’s their car.",echo:"It’s theirs.",
    hint:"第二句末尾有车这个词吗？",why:"第一句是他们的车。第二句只说是他们的，最后一个词就能表示他们的车。"},
  {prompt:"工作人员问这件大衣是不是你的。大衣就是你的，怎么回应？",sentence:"Is this your coat?",options:["Yes, it’s yours.","Yes, it’s mine.","Yes, it’s my."],answer:"Yes, it’s mine.",reading:"Yes, it’s mine.",
    hint:"换成你来回答。你要说自己拥有它，而且不用再重复大衣。",why:"对，是我的。别人问你的，轮到你说，就要从自己的角度说我的。"},
  {prompt:"用物主代词说这把吉他归他。",sentence:"The guitar is ___.",options:["him","he","his"],answer:"his",
    hint:"先想他的吉他怎么说。这一组的两种形式写法一样。",why:"这把吉他是他的。表示他的这个词，后面有名词和没有名词时写法相同。"}
];

export const exercisesR07:Exercise[]=[
  {prompt:"拿起手里这张照片介绍给朋友。填入表示这张的词。",sentence:"___ photo is old.",options:["These","That","This"],answer:"This",
    hint:"说话人手里有几张？这张离说话人近吗？",why:"这张照片很旧。一张，就在手里，选指近处单个物品的词。"},
  {prompt:"小林在山下，指着远处山顶的那座小屋。",sentence:"___ house is tiny.",options:["That","This","Those"],answer:"That",
    hint:"小屋只有一座，离现在说话的人很远。",why:"那座小屋很小。现场指远处的一个东西，用单数形式。"},
  {prompt:"你捧着这几把钥匙。补好指示词和动词。",sentence:"___ keys ___ mine.",options:["is","are"],answer:"These / are",
    hint:"后面的动词也要和几把钥匙搭配。",why:"这些钥匙是我的。东西在手边，又有好几把，指示词和动词都用复数形式。"},
  {prompt:"你指着河对岸的那几棵树。排好句子。",sentence:"那些树很高。",kind:"order",pieces:["are","tall.","trees","Those"],answer:"Those trees are tall.",reading:"Those trees are tall.",
    hint:"先说那些树，再接着说树怎么样。",why:"那些树很高。河对岸，指的是远处。好几棵树，就用复数。"},
  {prompt:"店员拿着一双蓝鞋问你。点出单独使用、能指代鞋的那个词。",sentence:"Do you like these?",answer:"these",
    hint:"找出表示这些的词。这里没有再说鞋这个名词。",why:"你喜欢这些吗？双方都知道说的是哪几样东西，指示词可以单独用。"}
];

export const exercisesR08:Exercise[]=[
  {prompt:"保温壶里的汤已经分完了。告诉朋友一点也没剩。",sentence:"We don’t have ___ soup left.",options:["some","any","anything"],answer:"any",
    hint:"句子已经否定了。后面还有汤这个名词，空格里只表示数量。",why:"我们一点汤都不剩了。否定词和表示数量的词配在一起，才说出一点也没剩。"},
  {prompt:"店员对你说这句话，接下来最可能做什么？",sentence:"Would you like some coffee?",options:["给你倒咖啡","问仓库有没有咖啡"],answer:"给你倒咖啡",
    hint:"店员正在问你的意愿，还是在核对库存？",why:"要来点咖啡吗？这是在招待你。问句中也可以用表示一些的词。"},
  {prompt:"门外有人。你知道是个人，还没看清是谁。",sentence:"___ is at the door.",options:["Something","Someone","Some"],answer:"Someone",
    hint:"空格里这个词要能单独表示某个人。",why:"有人在门口。知道是人，没说明具体是谁，后半截选指人的形式。"},
  {prompt:"问同伴有没有听见什么声音。",sentence:"Did you hear ___?",options:["anyone","any","anything"],answer:"anything",
    hint:"这里问的是有没有听到什么东西，空格后面没有名词。",why:"你听到什么了吗？没有指定哪一种声音。这里用一个能指东西的完整代词。"},
  {prompt:"对方允许你坐在哪里？",sentence:"You can sit in any seat.",options:["只能坐第一排","哪个座位都可以","一个座位都不能坐"],answer:"哪个座位都可以",
    hint:"说的是你可以坐，后面有没有限定座位？",why:"你坐哪个座位都行。这里表达的是选择自由，和询问有没有的意思不同。"},
  {prompt:"群里的新成员也能提问吗？点出表示谁都可以的词。",sentence:"Anyone can ask questions.",answer:"Anyone",
    hint:"找出指人的词，再想一想它有没有排除某些人。",why:"谁都可以提问。这里没有限制参加的人，所以新成员也可以。"}
];

export const exercisesR09:Exercise[]=[
  {prompt:"规定每个小组都有一个名字。选恰当的名词形式。",sentence:"Every ___ has a name.",options:["team","teams"],answer:"team",
    hint:"看紧挨着名词前面的那个词，想想它后面跟单数还是复数。",why:"每个小组都有名字。这里按一个小组来说，名词用单数。"},
  {prompt:"他们每个人都有一把钥匙。开头只填一个词。",sentence:"___ of them has a key.",options:["Every","Each"],answer:"Each",
    hint:"哪个词能直接接上表示他们当中的这一段？",why:"他们每人都有一把钥匙。这个词能直接放在表示他们当中的短语前面。"},
  {prompt:"补全另一种说法，强调四个人无一例外都有票。",sentence:"Every ___ of them has a ticket.",options:["ones","one","each"],answer:"one",
    hint:"要在每一个和他们当中之间补出表示一个的词。",why:"他们每个人都有一张票。这里要把表示一个的词单独写出来，再接上表示他们当中的那一段。"},
  {prompt:"班里有四个小组。读完消息，还有几组没交照片？",sentence:"All the teams sent photos.",options:["还有一组","一组也没有","还有四组"],answer:"一组也没有",
    hint:"先想想，句首的 All 包括哪些组。题目问的是没交的。",why:"所有小组都发来了照片。四组全都交了，所以没有哪一组还要补交。"},
  {prompt:"这条通知能让你确定什么？",sentence:"Both rooms are open.",options:["两间都开着","只有一间开着","不知道有几间开着"],answer:"两间都开着",
    hint:"开头的词已经告诉你，范围有多大，有没有遗漏。",why:"两间房都开着。开头这个词同时告诉我们，有两间，而且两间都包括在内。"},
  {prompt:"两个小组都准备好了。先选名词，再配上动词。",sentence:"Both ___ ___ ready.",options:["is","are"],answer:"teams / are",
    hint:"这里说的是两个小组，动词要和主语的数配合。",why:"两个小组都准备好了。两组都在内，用复数名词，后面的动词也用复数形式。"}
];

export const exercisesR10:Exercise[]=[
  {prompt:"请照指令拿彩色铅笔，一共要拿几支？",sentence:"Take both pencils.",options:["一支","两支","不拿"],answer:"两支",
    hint:"想一想两种颜色里有没有哪一种可以留下。",why:"把两支铅笔都拿上。这条指令把两支全包括在内。"},
  {prompt:"桌上两张明信片，你该怎么拿？",sentence:"Pick either card.",options:["两张一起拿","挑其中任意一张","两张都留下"],answer:"挑其中任意一张",
    hint:"可选的有两张，选好以后要带走几张？",why:"任选一张卡片。你可以决定拿哪张，拿一张就够了。"},
  {prompt:"按照消息，两个入口中有几个开着？",sentence:"Neither gate is open.",options:["两个","一个","零个"],answer:"零个",
    hint:"句里没有单独写不，换到开头看看有没有否定意思。",why:"两个入口都没开。否定意思在句首，所以一个开着的都没有。"},
  {prompt:"这两条路，走哪一条都行。填入名词。",sentence:"Either ___ is fine.",options:["roads","road"],answer:"road",
    hint:"虽然有两条路，说的是在里面任选一条。",why:"两条路中任意一条都行。直接接在这个词后面的可数名词用单数。"},
  {prompt:"两只钟都不走了。先选限定词，再选名词。",sentence:"___ ___ works.",options:["clocks","clock"],answer:"Neither / clock",
    hint:"这句话肯定了哪只钟能正常工作吗？再留意限定词后面的名词形式。",why:"两只钟都坏了。开头的词表示两者都不，后面直接接单数名词。"}
];

export const exercisesR11:Exercise[]=[
  {prompt:"你吃完一块饼干，想再要一块，没指定哪块。",sentence:"Can I have ___ cookie?",options:["others","another","other"],answer:"another",
    hint:"想再要一个，后面是单数可数名词。",why:"能再给我一块饼干吗？这里问的是再来一块，没有特指剩下的哪一块。"},
  {prompt:"两把椅子，一把在厨房。明确说剩下那把在外面。",sentence:"___ chair is outside.",options:["The others","The other","Others"],answer:"The other",
    hint:"两把里面说过一把，剩下的那把能不能确定？名词还在吗？",why:"另一把椅子在外面。一共两把，剩下的那一把已经确定，而且椅子这个名词还在。"},
  {prompt:"一共五本书。你借了两本，萨姆借了几本？",sentence:"I borrowed two books.\nSam borrowed the others.",options:["一本","两本","三本"],answer:"三本",reading:"I borrowed two books.",echo:"Sam borrowed the others.",
    hint:"先看第一句拿走几本。第二句最后说的是剩下的一部分还是全部？",why:"我借了两本，萨姆借了其余全部。五本中拿走两本，还剩三本。"},
  {prompt:"问店员有没有别的颜色。",sentence:"Do you have ___ colors?",options:["others","another","other"],answer:"other",
    hint:"空格后面已经有一个复数名词。",why:"有别的颜色吗？复数标记已经在颜色这个名词上，前面的词不跟着变。"},
  {prompt:"有些人喜欢茶，另一些人喜欢咖啡。第二句不再写人。",sentence:"Some people like tea.\n___ like coffee.",options:["Another","Other","Others"],answer:"Others",reading:"Some people like tea.",echo:"Others like coffee.",
    hint:"这一个词要能独立表示另一些人。",why:"有人喜欢茶，另一些人喜欢咖啡。后面没有名词，这个词要自己担起复数的意思。"},
  {prompt:"一盒六支笔，我留下两支。请你明确说出其余的全部，不重复笔。",sentence:"Take ___.",options:["others","another","the others"],answer:"the others",
    hint:"你要说的是在这盒笔里，除去前两支的所有笔。",why:"把剩下的都拿走。范围已经确定，要指全部余下的笔，保留表示特指的词。"}
];

export const exercisesC09:Exercise[]=[
  {prompt:"你在选外套。把红色那件还原成完整的名词短语。",sentence:"I like the red one.",options:["the red coat","the red coats","the red color"],answer:"the red coat",
    hint:"在挑哪类衣物？最后那个替代词表示一件还是几件？",why:"我喜欢红色那件。把替代词还原成一件外套，颜色仍然留在原来的位置。"},
  {prompt:"这些是我的钥匙。银色的那几把是你的。填入替代词。",sentence:"The silver ___ are yours.",options:["one","ones","it"],answer:"ones",
    hint:"银色的有不止一把，替代词也要体现数量。",why:"银色的那几把是你的。要替代复数的钥匙，替代词也要用复数。"},
  {prompt:"朋友递来一把伞。你说想要靠窗那把。把词块排成一句。",sentence:"我想要窗边的那把。",kind:"order",pieces:["the one","I want","by the window."],answer:"I want the one by the window.",reading:"I want the one by the window.",
    hint:"先说想要哪个，再把位置接在它后面。",why:"我想要靠窗的那把。替代词代替伞，后面的位置不能丢，否则对方不知道是哪一把。"},
  {prompt:"你把一本具体的书放到桌上，现在要拿回同一本书。",sentence:"Please give ___ back to me.",options:["one","it","ones"],answer:"it",
    hint:"还给你的可以是任意一本吗？",why:"请把它还给我。双方说的是刚才放下的同一本书，直接指回那件东西。"},
  {prompt:"同桌指了指桌上那支铅笔，又打开了一盒铅笔。你这样问，想借哪支？",sentence:"Can you lend me one?",options:["就借他指的那支","把一整盒都借走","从盒里借一支，哪支都行"],answer:"从盒里借一支，哪支都行",
    hint:"借的是刚才指的那支，还是同一类东西里的一支？",why:"你能借我一支吗？从盒里拿一支就行。要是想借他刚才指的那支，你会问，能把它借给我吗？"}
];

export const exercisesC10:Exercise[]=[
  {prompt:"莉莉在镜子里看着自己。",sentence:"Lily looked at ___.",options:["her","herself","she"],answer:"herself",
    hint:"谁在看？被看到的人和她是同一个人吗？",why:"莉莉看着自己。动作指回了句子的主语，所以用她自己的形式。"},
  {prompt:"我在照片里认出了我自己。",sentence:"I saw ___ in the photo.",options:["my","me","myself"],answer:"myself",
    hint:"从句首的我出发，看到的还是我。",why:"我在照片里看到了自己。句首说的是我，反身代词也要配第一人称单数。"},
  {prompt:"对一个朋友说，请照顾好你自己。",sentence:"Please take care of ___.",options:["yourselves","yourself","yours"],answer:"yourself",
    hint:"听的人有几位？想想单数和复数的词尾。",why:"请照顾好你自己。这里只对一位朋友说话，所以用单数。"},
  {prompt:"这几个孩子在照片里看到了他们自己。",sentence:"The children saw ___ in the photo.",options:["themselves","himself","ourselves"],answer:"themselves",
    hint:"孩子们是他们。选能和第三人称复数相配的形式。",why:"孩子们看到了自己。表示他们自己，用能指多个人的复数形式。"},
  {prompt:"如果去掉最后一个词，这句话少了哪层意思？",sentence:"Anna painted the door herself.",options:["刷的是门","安娜亲自动手","这件事发生在过去"],answer:"安娜亲自动手",
    hint:"先看谁刷了什么，最后一个词又多告诉了你什么？",why:"门是安娜亲手刷的。拿掉最后一个词，还是安娜刷了门，少的是强调她亲自动手的意思。"}
];

export const exercisesR12:Exercise[]=[
  {prompt:"小雨和萨姆在画单人头像。小雨画了萨姆，萨姆画了小雨。",sentence:"They drew ___.",options:["themselves","each other"],answer:"each other",
    hint:"先看每个人画的是自己，还是对方。",why:"他们给彼此画了像。每个人画的都是另一个人，用表示彼此的说法。"},
  {prompt:"两位学生各画了一幅自画像，画的都是自己。",sentence:"They drew ___.",options:["themselves","one another"],answer:"themselves",
    hint:"两个人都在画，不代表他们互相画。看看画里的人是谁。",why:"他们画的是自己。动作分别回到本人，用复数的反身代词。"},
  {prompt:"安娜给杰克打了电话。根据这句话，还能确定什么？",sentence:"They called each other.",options:["杰克也给安娜打了电话","只有安娜打了电话","两个人都给我打了电话"],answer:"杰克也给安娜打了电话",
    hint:"先把已经知道的方向画出来。句尾还告诉你另一个方向是什么？",why:"他们互相打过电话。既然安娜给杰克打过，杰克也给安娜打过。"},
  {prompt:"保留队员之间相互信任的意思，换一种说法。",sentence:"They trust each other.",options:["They trust themselves.","They trust one another.","They trust him."],answer:"They trust one another.",reading:"They trust one another.",
    hint:"信任是给自己的，给另一个人的，还是队员之间相互的？",why:"他们互相信任。这句话把表示彼此的一组词换成了另一组，关系没变。"},
  {prompt:"用词块组成一句话，表示邻居们相互帮助。",sentence:"邻居们互相帮助。",kind:"order",pieces:["help","each","The neighbors","other."],answer:"The neighbors help each other.",reading:"The neighbors help each other.",
    hint:"先说谁在帮忙，再按顺序放好表示彼此的两个词。",why:"邻居们互相帮助。最后这两个词一起说出彼此，作帮助的对象。"}
];

export const exercisesR13:Exercise[]=[
  {prompt:"朋友刚找到了你的手机，指着它说这句话。句首指什么？",sentence:"It’s on the desk.",options:["你的手机","桌子","没有具体所指"],answer:"你的手机",
    hint:"在桌子上的是什么？把它的名字放回句首看看。",why:"它在桌上。刚才找到的是你的手机，所以开头的词就指那部手机。"},
  {prompt:"这句话里的主语起什么作用？",sentence:"It’s nine o’clock.",options:["指一只钟","占主语位置，说明时间","指九个人"],answer:"占主语位置，说明时间",
    hint:"报几点的时候，需要找出哪一件东西是九点吗？",why:"九点了。这句话报告时间，开头的词不指某一只钟。"},
  {prompt:"告诉朋友外面在下雪。选出适合放在句首的词。",sentence:"___ is snowing.",options:["She","They","It"],answer:"It",
    hint:"说的是天气。完整的英文陈述句在这里需要一个主语。",why:"正在下雪。英文里用这个词占住主语的位置，中文不用把它翻出来。"},
  {prompt:"哪种理解最贴合这句话？",sentence:"It’s five kilometers to the beach.",options:["海滩长五公里","到海滩有五公里","海滩在五点开放"],answer:"到海滩有五公里",
    hint:"先找长度单位，再看表示到哪里的部分。",why:"到海滩有五公里。这里报告的是距离，句首的词没有代替海滩。"},
  {prompt:"把到学校有三公里说成完整的英语句子。",sentence:"到学校有三公里。",kind:"order",pieces:["three kilometers","It","to the school.","is"],answer:"It is three kilometers to the school.",reading:"It is three kilometers to the school.",
    hint:"先放好主语和动词，再说距离和目的地。",why:"到学校有三公里。先用一个词占住主语位置，再报出距离和目的地。"}
];
