import type {Exercise} from "./recorded-lesson";
import type {SeventhUnit} from "./seventh";

// Scored answers stay on the server. Keep choice indices stable within a lesson version.
export const seventhTasks:Record<SeventhUnit,Exercise[]>={
  S01:[
    {prompt:"要一顶黑帽子。按一般的名词短语补全。",sentence:"I need ___.",options:["a black hat","a hat is black","black a hat"],answer:"a black hat",
      hint:"想想哪个词要留在帽子这个名词前。",why:"我需要一顶黑帽子。说颜色的词放在帽子前，两者一起作宾语。"},
    {prompt:"点出说明汤闻起来怎么样的词。",sentence:"The soup smells great.",answer:"great",
      hint:"看哪个词是在评价汤的气味。",why:"汤闻起来很香。最后一个词说的是汤的特点。"},
    {prompt:"点出新的是哪一样东西。",sentence:"Her bike looks new.",answer:"bike",
      hint:"看看什么东西看起来很新。",why:"她的自行车看起来很新。系动词后面的特点指向前面的自行车。"},
    {prompt:"按常见顺序，把描述放在物品前。",sentence:"一个小绿盒子",kind:"order",pieces:["green","box","a","small"],answer:"a small green box",reading:"a small green box",
      hint:"先放冠词。颜色通常比大小更靠近名词。",why:"一个小绿盒子。先说大小再说颜色，最后是盒子。"},
    {prompt:"买到一条漂亮的蓝裙子，选日常最常见的顺序。",sentence:"She bought a ___ dress.",options:["beautiful blue","blue beautiful"],answer:"beautiful blue",
      hint:"先说看法，再说颜色。",why:"她买了条漂亮的蓝裙子。漂亮是评价，通常放在颜色前。"}
  ],
  S02:[
    {prompt:"这场演讲让人昏昏欲睡。选出对演讲的评价。",sentence:"The talk was ___.",options:["bored","boring"],answer:"boring",
      hint:"演讲让听众产生了感受。",why:"这场演讲很无聊。形容引发感受的演讲，用表示令人无聊的形式。"},
    {prompt:"朋友谈起他的表弟。他是什么意思？",sentence:"My cousin is boring.",options:["表弟觉得无聊","表弟有点紧张","表弟让人觉得无聊"],answer:"表弟让人觉得无聊",
      hint:"想想米娅在台上讲同一个笑话的场景。",why:"我表弟这人很没趣。这里说他引起了别人的感受。"},
    {prompt:"惊险的决赛让观众很激动。先说比赛，再说观众。",sentence:"The final was ___.\nThe fans were ___.",options:["exciting","excited"],answer:"exciting / excited",reading:"The final was exciting.",echo:"The fans were excited.",
      hint:"比赛带来感受，观众体会到这种感受。",why:"决赛很刺激，观众很激动。先说引起兴奋的比赛，再说感到兴奋的人。"},
    {prompt:"按顺序排好，注意怎样引出感兴趣的内容。",sentence:"我们对科学感兴趣。",kind:"order",pieces:["science.","interested","We’re","in"],answer:"We’re interested in science.",reading:"We’re interested in science.",
      hint:"先说我们感兴趣，再引出感兴趣的内容。",why:"我们对科学感兴趣。表示感兴趣的形容词后，常用介词引出对象。"},
    {prompt:"这个节目让孩子觉得无聊。选出拼写和意思都合适的词。",sentence:"The show is ___.",options:["boring","boreing","bored"],answer:"boring",
      hint:"说节目让人无聊。原词末尾有一个不发音的字母。",why:"节目很无聊。原词末尾不发音的字母先去掉，再接表示引发感受的词尾。"}
  ],
  S03:[
    {prompt:"按课上示范的常见说法组句，把 often 放在句中。",sentence:"我们常常一起吃饭。",kind:"order",pieces:["together.","often","We","eat"],answer:"We often eat together.",reading:"We often eat together.",
      hint:"先说谁，再说多常做，最后说做什么。",why:"我们常常一起吃饭。这里说吃饭的频率，常放在动作动词前。"},
    {prompt:"午休时商店通常开着。选最常见的中位语序。",sentence:"The shop ___ open at noon.",options:["usually is","is usually"],answer:"is usually",
      hint:"这句说的是商店的状态，先找到系动词。",why:"这家店中午通常开着。在这种不带特别强调的说法里，通常放在系动词后。"},
    {prompt:"点出表示动作发生频率的词。",sentence:"We can often see birds here.",answer:"often",
      hint:"哪个词在回答多常看得到？",why:"我们在这里经常能看到鸟。经常放在情态动词和主要动词之间。"},
    {prompt:"比较两句。哪种说法更准确？",sentence:"Sometimes I cook.\nI sometimes cook.",options:["只有第一句自然","只有第二句自然","两句都可以"],answer:"两句都可以",reading:"Sometimes I cook.",echo:"I sometimes cook.",
      hint:"表示有时的词不只出现在一个位置。",why:"两句都表示有时我做饭。有时可以在句首，也可以在动作动词前。"},
    {prompt:"朋友说自己一次也不缺课，补上符合意思的词。",sentence:"I ___ miss class.",options:["never","usually","sometimes"],answer:"never",
      hint:"每次都去上课，缺课的次数是多少？",why:"我从不缺课。这个词已经表示一次也不，不用再加一个否定词。"}
  ],
  S04:[
    {prompt:"先点开头，再点结尾，圈出“检查了清单”这一组词。",sentence:"She checked the list carefully.",kind:"span",answer:"checked the list",
      hint:"从检查这个动作起，到被检查的东西为止。",why:"她仔细检查了清单。先读出动作和宾语，再补上方式。"},
    {prompt:"他轻松地赢了。选出合适的写法。",sentence:"He won ___.",options:["easyly","easily","easy"],answer:"easily",
      hint:"回忆开心变成开心地时，最后一个字母怎么变化。",why:"他轻松地赢了。这里修饰赢的动作。把原词末尾的字母换成 I，再加副词词尾。"},
    {prompt:"她弹钢琴弹得好。用本课教过的方式副词。",sentence:"She plays the piano ___.",options:["well","good","goodly"],answer:"well",
      hint:"形容表现好和夸人做得好，通常用不同的词。",why:"她钢琴弹得好。这里修饰弹钢琴这个动作，要用不规则的副词。"},
    {prompt:"点出回答“在哪里等”的词。",sentence:"We waited outside yesterday.",answer:"outside",
      hint:"先把说哪一天的词放在一边。",why:"昨天我们在外面等。外面说的是地点，昨天说的是时间。"},
    {prompt:"按课堂示范组句。紧跟动作说清怎么学，最后交代什么时候学。",sentence:"我们昨晚在家安静地学习。",kind:"order",pieces:["at home","last night.","We studied","quietly"],answer:"We studied quietly at home last night.",reading:"We studied quietly at home last night.",
      hint:"语序可以变化。这次先把 studied 和表示方式的词放在一起，地点放在时间前。",why:"我们昨晚在家安静地学习。这是一种常见的排法。先说怎么学，接着说在哪儿学，最后交代时间。"},
    {prompt:"非常直接修饰哪个词？点出来。",sentence:"He speaks very clearly.",answer:"clearly",
      hint:"非常说的是清楚到什么程度。",why:"他说得非常清楚。非常直接修饰清楚地，合起来说明说话的方式。"}
  ],
  S05:[
    {prompt:"旅行箱太重了，你一个人提不动。选择明确说出超出限度的词。",sentence:"The case is ___ heavy for me to lift.",options:["too","such","enough"],answer:"too",
      hint:"提不起来，已经超过了能拿得动的重量。",why:"这个箱子太重了，我提不动。这里的重量超出了我的能力。"},
    {prompt:"绳子有五米，只需要四米。选出合适的说法。",sentence:"The rope is ___.",options:["too short","enough long","long enough"],answer:"long enough",
      hint:"实际长度超过需要的长度，足够这个词应该放在形容词哪一边？",why:"绳子够长了。五米满足四米的需要。表示够的词用在形容词后面。"},
    {prompt:"按日常最常用的说法，排好这句话。",sentence:"我们有足够的水。",kind:"order",pieces:["water.","have","We","enough"],answer:"We have enough water.",reading:"We have enough water.",
      hint:"这里说水的量够。回想“足够的座位”，enough 放在名词的哪一边？",why:"我们有足够的水。说数量足够，把表示足够的词放在水前面。"},
    {prompt:"看到风景，你想说这里真美呀。选最合适的词。",sentence:"It’s ___ beautiful here!",options:["such","so","enough"],answer:"so",
      hint:"后面直接是美这个特点，没有接名词。",why:"这里真美呀！这里直接强调形容词表达的特点。"},
    {prompt:"用学过的程度词修饰整个名词短语。",sentence:"今天真是个好日子！",kind:"order",pieces:["a nice","day!","It’s","such"],answer:"It’s such a nice day!",reading:"It’s such a nice day!",
      hint:"表示强调的词放在冠词前。",why:"今天真是个好日子！这里强调的是带冠词的整个名词短语。"}
  ],
  K01:[
    {prompt:"你在比较两辆自行车。点出作为比较基准的颜色。",sentence:"The red bike is lighter than the black one.",answer:"black",
      hint:"从表示比的词往后看，哪辆车作参照？",why:"红车比黑车轻。用来作比较的是黑车。"},
    {prompt:"排出完整的句子，最后说出比较范围。",sentence:"这是三座塔中最高的一座。",kind:"order",pieces:["of the three.","tower","This is","the tallest"],answer:"This is the tallest tower of the three.",reading:"This is the tallest tower of the three.",
      hint:"开头先说这是，再放最高的塔，最后交代范围。",why:"这是三座塔中最高的。说三者里最高，形容词用最高级。"},
    {prompt:"这个箱子比那个大。用 big 的比较级。",sentence:"This box is ___ than that one.",options:["biger","biggest","bigger"],answer:"bigger",
      hint:"先看比较的范围，再看看末尾的辅音字母。",why:"这个箱子比那个大。两者比较，先双写最后的字母，再加比较级词尾。"},
    {prompt:"先说这条路宽，再说那条路更宽。",sentence:"This road is ___.\nThat road is even ___.",options:["wideer","wider","widest"],answer:"wide / wider",reading:"This road is wide.",echo:"That road is even wider.",
      hint:"第一句说宽，第二句才说更宽。原词最后已有一个不发音的字母。",why:"这条路宽，那条路更宽。原词已经有不发音的字母，只需补上最后一个字母。"},
    {prompt:"三只动物中，这只小猫最开心。用 happy 的最高级。",sentence:"This kitten is the ___ of the three.",options:["happiest","happyest","happier"],answer:"happiest",
      hint:"先看末尾两个字母，再选表示最的词尾。",why:"这只小猫是三只中最开心的。末尾先换字母，再加最高级词尾。"},
    {prompt:"这把椅子比那把更舒服。补上缺的部分。",sentence:"This chair is ___ comfortable than that one.",options:["most","more","very"],answer:"more",
      hint:"这是两把椅子的比较，较长的形容词本身不用变。",why:"这把椅子比那把舒服。比较的是舒适程度，在长形容词前加一个表示更的词。"},
    {prompt:"这是队里最好的成绩。补上 good 的正确形式。",sentence:"This is the ___ result on the team.",options:["better","good","best"],answer:"best",
      hint:"全队中最好，回想好、更好、最好这三个不同形式。",why:"这是全队最好的成绩。这里的形容词用不规则的最高级。"}
  ],
  K02:[
    {prompt:"点出直接说明两间屋子在哪个方面一样的词。",sentence:"This room is as bright as mine.",answer:"@4",
      hint:"找两个相同的小词中间的特点。",why:"这间屋子和我的一样明亮。这里只比较明亮程度。"},
    {prompt:"说两棵树一样高，排好词组。",sentence:"这棵树和那棵树一样高。",kind:"order",pieces:["as that one.","This tree","as tall","is"],answer:"This tree is as tall as that one.",reading:"This tree is as tall as that one.",
      hint:"先说这棵树，再说一样高，最后放比较的另一端。",why:"这棵树和那棵树一样高。表示高的形容词保持原形。"},
    {prompt:"你想买便宜一点的，应该选哪件？",sentence:"The coat is not as expensive as the jacket.",options:["外套","夹克","价格相同"],answer:"外套",
      hint:"排在前面的东西没那么贵。",why:"外套没有夹克贵。这里价格更低的是外套。"},
    {prompt:"我的公寓和安娜的公寓一样大。空格里怎样指明比较对象？",sentence:"My apartment is as big as ___.",options:["Anna’s","Anna"],answer:"Anna’s",
      hint:"要比较两个住处。第二个住处的名称可以省掉，所属关系要留下。",why:"我的公寓和安娜的一样大。末尾表示安娜的公寓，比较的两端都是住处。"},
    {prompt:"两次考试一样容易。选出恰当的形式。",sentence:"This test is as ___ as the last one.",options:["easier","easiest","easy"],answer:"easy",
      hint:"表达一样的程度时，看中间的词要不要变化。",why:"这次考试和上次一样容易。这里用原形。"}
  ],
  K04:[
    {prompt:"哪一种颜色的绳子被当成一份？",sentence:"The yellow rope is twice as long as the red one.",options:["红色","黄色"],answer:"红色",
      hint:"谁的长度乘二，才得到另一根的长度？",why:"黄绳长度是红绳的两倍。基准是后面说到的红绳。"},
    {prompt:"两米说的是什么？",sentence:"The new shelf is two meters longer than the old one.",options:["旧架子的长度","新架子的全长","增加的长度"],answer:"增加的长度",
      hint:"看两米后面是不是直接跟着比较级。",why:"新架子比旧架子长两米。这里的两米只是多出的长度。"},
    {prompt:"旧隧道长两公里。新隧道有多长？",sentence:"The new tunnel is three times as long as the old one.",options:["五公里","六公里","三公里"],answer:"六公里",
      hint:"两公里是一份，三份一共是多少？",why:"新隧道长度是旧隧道的三倍。三份两公里，合起来是六公里。"},
    {prompt:"把长度的差值放在合适的位置。",sentence:"这根杆子比我的长一米。",kind:"order",pieces:["one meter","than mine.","This pole is","longer"],answer:"This pole is one meter longer than mine.",reading:"This pole is one meter longer than mine.",
      hint:"说出这根杆子，再把多出的长度放在比较级前面。",why:"这根杆子比我的长一米。一米说明差值。"}
  ],
  K06:[
    {prompt:"这句话把今年的比赛和什么比较？",sentence:"This race was more exciting than the last one.",options:["今年的训练","上一次比赛","另一种心情"],answer:"上一次比赛",
      hint:"看看最后那个代词代替什么。",why:"这场比赛比上一场更精彩。两边是两次比赛，比较的标准相同。"},
    {prompt:"同学听完一场报告，给了这样的评价。他更想表达什么？",sentence:"The talk was more boring than useful.",options:["与其说有用，不如说无聊","与其说无聊，不如说有用","比昨天的报告更有用"],answer:"与其说有用，不如说无聊",
      hint:"只有一场报告，前面放了说话人更想强调的评价。",why:"与其说这场报告有用，不如说无聊。无聊才是他更想表达的感受。"},
    {prompt:"点出说话人认为更贴切的那个特点。",sentence:"The film was more moving than sad.",answer:"moving",
      hint:"他用哪一个词替换了单纯的悲伤？",why:"这部电影与其说悲伤，不如说感人。更突出的是感人。"},
    {prompt:"哪一句在比两次考试？",sentence:"The test was more surprising than difficult.\nThe test was more difficult than the last one.",options:["第一句","第二句"],answer:"第二句",reading:"The test was more surprising than difficult.",echo:"The test was more difficult than the last one.",
      hint:"找后面明确提到上一次考试的句子。",why:"第一句说考试与其说难，不如说出人意料。第二句才是在说这次比上次难。"}
  ]
};
