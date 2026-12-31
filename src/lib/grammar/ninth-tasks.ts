import type {Exercise} from "./recorded-lesson";
import type {NinthUnit} from "./ninth";

// Scored answers stay on the server. Keep choice indices stable within a lesson version.
export const ninthTasks:Record<NinthUnit,Exercise[]>={
  S10:[
    {prompt:"比赛已经开始了。这里 started 后面有直接宾语吗？",sentence:"The game started.",options:["有，是 game","没有","有，是 The game"],answer:"没有",
      hint:"这句话从哪件事说起？",why:"比赛开始了。比赛是主语，开始这个动词在这里没有直接带宾语。"},
    {prompt:"点首尾两个词，选出 closed 直接带的整个宾语。",sentence:"The guard closed the side door.",kind:"span",answer:"the side door",
      hint:"门卫关上什么？保留说明是哪一扇的词。",why:"门卫关上了侧门。从门前面的冠词起，一直到门，合在一起作宾语。"},
    {prompt:"哪一个词把 looked 和照片连起来？",sentence:"We looked at the photo.",answer:"at",
      hint:"看表示照片的名词短语前面。",why:"我们看了那张照片。表示照片的这组词，作介词的宾语。"},
    {prompt:"都表示到了旅馆。分别补出两个动词后面的部分。",sentence:"They arrived ___.\nThey reached ___.",options:["to the hotel","the hotel","at the hotel"],answer:"at the hotel / the hotel",reading:"They arrived at the hotel.",echo:"They reached the hotel.",
      hint:"两个动词的意思相近，接法不同。",why:"他们到了旅馆。第一句用介词引出地点，第二句换了动词，地点直接接上。"},
    {prompt:"哪一句里的 changed 直接带了宾语？",sentence:"The coach changed the plan.\nThe plan changed.",options:["第二句","两句都是","第一句"],answer:"第一句",reading:"The coach changed the plan.",echo:"The plan changed.",
      hint:"计划在一句里是主语，在另一句里是动作直接带的对象。",why:"教练更改了计划。第一句直接带了宾语。第二句只说计划变了。"}
  ],
  S11:[
    {prompt:"要把那台收音机打开。下面哪一项判断对？",sentence:"Turn on the radio.\nTurn the radio on.",options:["只有第一句可以","两句都可以","只有第二句可以"],answer:"两句都可以",reading:"Turn on the radio.",echo:"Turn the radio on.",
      hint:"先看宾语是物品的名称，还是代词。",why:"两句都表示打开收音机。这个组合可分，收音机放后面或者中间都行。"},
    {prompt:"说的是一台电视。排出指令。",sentence:"把它关掉。",kind:"order",pieces:["off.","it","Turn"],answer:"Turn it off.",reading:"Turn it off.",
      hint:"回想打开麦克风时，代词在两个词的哪边。",why:"把它关掉。这个组合可以分开，代词放在中间。"},
    {prompt:"妹妹正在找两张票。补全她说的这句话。",sentence:"I’m ___.",options:["looking them for","looking for it","looking for them"],answer:"looking for them",
      hint:"两张票用复数代词。表示寻找的组合要保持完整。",why:"我在找它们。寻找这个组合不能拆开，票有两张，所以代词用复数。"},
    {prompt:"第一句说把地址写下来。照这个意思，补全第二句。",sentence:"Write the address down.\nWrite ___.",options:["it down","down it","them down"],answer:"it down",reading:"Write the address down.",echo:"Write it down.",
      hint:"第一句的地址是一个整体，它能放在两个词之间。",why:"把它写下来。例句里的地址放在中间，说明可以拆开。换成单数代词，留在中间。"},
    {prompt:"两只小猫跑丢了。先去找它们，找到后再照看好它们。",sentence:"Look ___.\nLook ___.",options:["them after","after them","after it"],answer:"for them / after them",reading:"Look for them.",echo:"Look after them.",
      hint:"两个组合都不能分开。先后表达的意思不同。",why:"先找它们，再照看它们。两个介词后面都放同一个复数代词。"}
  ],
  S12:[
    {prompt:"吉他的声音听着有些奇怪。选能说明听感的形式。",sentence:"The guitar sounds ___.",options:["strange","strangely"],answer:"strange",
      hint:"这里是描述音色的特点。",why:"吉他听起来有点奇怪。这里说声音的特点，用形容词作表语。"},
    {prompt:"说她伤心地看着照片，又说她看起来很伤心。",sentence:"She looked ___ at the photo.\nShe looked ___.",options:["sad","sadly"],answer:"sadly / sad",reading:"She looked sadly at the photo.",echo:"She looked sad.",
      hint:"第一句有看的动作，第二句只说她的样子。",why:"她伤心地看着照片。副词修饰看的动作。她看起来很伤心，形容词说的是她。"},
    {prompt:"点出表达“变得”的那个词。",sentence:"The music became louder.",answer:"became",
      hint:"声音更响是新的状态。什么词把变化说出来了？",why:"音乐声变大了。中间的系动词告诉我们发生了变化，后面交代结果。"},
    {prompt:"这句话的意思是什么？",sentence:"The blanket feels soft.",options:["毯子摸起来很软","毯子轻轻动了一下","有人正在轻轻摸毯子"],answer:"毯子摸起来很软",
      hint:"句子从毯子说起。最后一个词说明什么的特点？",why:"毯子摸起来很软。这里借触感说毯子的特点。"},
    {prompt:"仅凭这一句，能确定屋里刚刚从冷变暖了吗？",sentence:"The room was warm.",options:["能，因为是过去的事","能，因为现在很冷","不能，只知道当时暖和"],answer:"不能，只知道当时暖和",
      hint:"说的是过去某个时刻，还是一个变化过程？",why:"当时房间里很暖和。这句话没有交代之前的温度，也没有说现在怎么样。"}
  ],
  D09:[
    {prompt:"对一位演员说，你是下一位。",sentence:"You ___ next.",options:["are","am","is"],answer:"are",
      hint:"只有一位听话人时，想想你和你们用的形式有区别吗？",why:"下一个是你。无论对一人还是多人说你，后面的动词都用这一种形式。"},
    {prompt:"哪个词决定了句子里要用 is？",sentence:"The list of actors is long.",answer:"list",
      hint:"句子是在说演员，还是在说名单？",why:"演员名单很长。演员有好几位，句子说的是一份名单，中心名词是单数。"},
    {prompt:"工作日，一班车停在这里，到了周末有好几班。",sentence:"One bus ___ here on weekdays.\nSeveral buses ___ here on weekends.",options:["stops","stop"],answer:"stops / stop",reading:"One bus stops here on weekdays.",echo:"Several buses stop here on weekends.",
      hint:"先看两句开头。两句都在说经常发生的事。",why:"工作日有一班车在这儿停，周末有好几班。主语变成了复数，动词就换回原形。"},
    {prompt:"这里说商店旁边的树现在都很高。",sentence:"The trees near the shop ___ tall.",options:["am","is","are"],answer:"are",
      hint:"商店是用来交代位置的。",why:"商店旁边的树很高。说的是多棵树，后面要接复数形式。"},
    {prompt:"说的是经常发生的事。请选 study 的合适形式。",sentence:"My brother ___ two languages.",options:["studys","studies","study"],answer:"studies",
      hint:"学习的人是一个人。再看看动词末尾那两个字母。",why:"我哥哥学两门语言。主语是第三人称单数，动词要先把末尾的字母换掉，再加词尾。"},
    {prompt:"两台机器昨天都能用。",sentence:"Both machines ___ yesterday.",options:["worked","work","works"],answer:"worked",
      hint:"先看时间，再想普通动词的过去式要不要跟着复数再变。",why:"两台机器昨天都能用。用一般过去时，普通动词不再按主语的单复数额外变化。"}
  ],
  D10:[
    {prompt:"同一顿晚餐，先说米饭，再说鸡蛋。",sentence:"Half of the rice ___ gone.\nHalf of the eggs ___ gone.",options:["is","are"],answer:"is / are",reading:"Half of the rice is gone.",echo:"Half of the eggs are gone.",
      hint:"米饭按总量说，鸡蛋是分开数的。",why:"米饭吃掉了一半，鸡蛋也吃掉了一半。米饭不可数，鸡蛋这里用的是复数。"},
    {prompt:"说一张地图有四分之三是蓝色的。",sentence:"Three quarters of the map ___ blue.",options:["are","is"],answer:"is",
      hint:"四分之三指向一张图，还是多张图？",why:"这张地图有四分之三是蓝色的。说一张图的一部分，动词用单数。"},
    {prompt:"点出要看哪个名词，才能判断谓语该用什么形式。",sentence:"Thirty percent of our guests are students.",answer:"guests",
      hint:"先找是谁的百分之三十。",why:"我们的客人里有百分之三十是学生。比例针对客人，这里是复数。"},
    {prompt:"这里有好几名司机。补出表示“若干”的开头。",sentence:"___ drivers are here.",options:["A number of","The number of","Half"],answer:"A number of",
      hint:"不是报告一个总数，也没有给出比例。",why:"好几位司机在这里。开头表示好几位，谓语和后面的司机一样用复数。"},
    {prompt:"店里的椅子总数是四十。",sentence:"The number of chairs ___ forty.",options:["am","are","is"],answer:"is",
      hint:"想想句子在报告几把椅子分别怎么样，还是在报告一个数字。",why:"椅子的数量是四十。报告一个总数，谓语用单数。"}
  ],
  S13:[
    {prompt:"大门口有人。用一般现在时的 be 补全。",sentence:"Someone ___ at the gate.",options:["are","am","is"],answer:"is",
      hint:"主语没有说出姓名，语法上用单数。",why:"门口有人。表示某个人的不定代词作主语，动词用单数。"},
    {prompt:"给来宾发地图。两种说法，分别补全动词。",sentence:"Each of the guests ___ a map.\nAll the guests ___ maps.",options:["have","has"],answer:"has / have",reading:"Each of the guests has a map.",echo:"All the guests have maps.",
      hint:"先看逐个还是把复数人群一起说。",why:"每位来宾都有一张地图。换成来宾们都有地图，主语中心变成复数，动词用原形。"},
    {prompt:"每个人都有自己的座位。",sentence:"Everyone ___ their own seat.",options:["have","has","having"],answer:"has",
      hint:"座位前的词表示各人的，决定动词的是句首。",why:"每个人都有自己的座位。虽然说的是各自的座位，主语仍然要求单数动词。"},
    {prompt:"有人说这句话表示每位球员都是十五岁。你怎么理解？",sentence:"The team is fifteen years old.",options:["一定是每位队员都十五岁","队伍成立了十五年","队伍有十五位成员"],answer:"队伍成立了十五年",
      hint:"看看这个年龄说的是谁。",why:"这支队伍成立了十五年。说的是整个队伍的年龄，没说成员的年龄。"},
    {prompt:"英国同学这样说，最合理的理解是什么？",sentence:"My family are packing their bags.",options:["一定有好几个家庭","只可能是一个人在打包","家人们正在各自收拾行李"],answer:"家人们正在各自收拾行李",
      hint:"名词本身没有变成复数。留意是谁在收拾行李。",why:"我的家人正在各自收拾行李。这里用复数动词，突出一家人里的各位成员。"},
    {prompt:"用表示成员的词说清楚谁准备好了。",sentence:"队员们准备就绪。",kind:"order",pieces:["ready.","The team","are","members"],answer:"The team members are ready.",reading:"The team members are ready.",
      hint:"先组成队员们这个名词短语，再接动词和状态。",why:"队员们准备好了。明确说出成员，主语中心是复数，动词也用复数。"}
  ]
};
