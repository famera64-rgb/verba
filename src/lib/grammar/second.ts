import {lessonA08,practiceA08} from "./a08";
import {lessonQ07,practiceQ07} from "./q07";
import {lessonQ08,practiceQ08} from "./q08";
import type {SecondUnit} from "./second-tasks";
import type {WordTask} from "./selection";
import type {PairStep} from "./practice";

export const secondUnits=["A02","A03","A04","A05","Q07","Q08","A06","A07","A08"] as const satisfies readonly SecondUnit[];
export const secondPairs:Partial<Record<SecondUnit,Record<number,PairStep>>>={
  A02:{0:{choices:["clearly","clear"],correct:"clear",label:"先补全第一句",nextLabel:"再补全第二句",
    hint:"voice 是声音。第一句在描述什么样的声音？"}}
};
export const practiceSelection:Partial<Record<SecondUnit,Record<number,WordTask>>>={
  A08:practiceA08,Q07:practiceQ07,Q08:practiceQ08,
  A05:{1:{},2:{},3:{scope:[2,5]}},
  A07:{1:{},3:{}},
  A04:{1:{},2:{},4:{}},
  A03:{2:{scope:[0,6],linkFrom:9,breakBefore:7}}
};
export const second={
  A08:lessonA08,Q07:lessonQ07,Q08:lessonQ08,
  A02:{steps:4,title:"形容词与副词",cover:["Adjectives & adverbs","开车小心，","怎么夸她？"],
    goal:"描述人和事物、表达动作方式或程度时，能自己选用形容词和副词。",
    topics:[["描述特点和动作方式",0,"driver"],["说明事物的状态",0,"room"],["跨过名词找动作",1,"asleep"],
      ["看程度落在哪个词上",2,"degree"],["不靠词尾猜词类",3,"ending"]],
    summary:[
      {heading:"形容词",term:"Adjective",rule:"描述人或事物的特点、状态。常放在名词前，或跟在 be 等系动词后。",
        examples:[["a *quiet* room","一间安静的房间"],["The room is *quiet*.","房间很安静。"]]},
      {heading:"副词",term:"Adverb",rule:"方式副词说明动作怎么做，常放在动词或它的宾语后面。程度副词可以修饰形容词或另一个副词。",
        examples:[["drive *carefully*","小心地开车"],["close the door *quietly*","轻轻地关门"],["The room is *very* quiet.","房间非常安静。"],["The baby sleeps *very* quietly.","宝宝睡得非常安静。"]]},
      {heading:"从形容词变成方式副词",rule:"许多形容词可以直接加 -ly。双音节形容词以辅音字母加 y 结尾时，通常先把 y 换成 i，再加 -ly。",
        examples:[["slow → slow*ly*","慢的 → 缓慢地"],["happy → happ*ily*","开心的 → 开心地"],["easy → eas*ily*","容易的 → 轻松地"]]},
      {heading:"词尾只能提供线索",rule:"friendly（友好的）虽然以 -ly 结尾，却是形容词。fast 作形容词和副词时拼法一样。",
        examples:[["a *fast* runner","形容词，描述跑步的人"],["run *fast*","副词，说明跑得快"]]},
      {heading:"自己选词时",rule:"先找这个词在说明什么。问「什么样的人或事物」时想形容词，问「怎么做」或「到什么程度」时想副词。"}
    ]},
  A03:{steps:4,title:"代词与指代",cover:["Pronoun reference","谁拿到了","钥匙？"],
    goal:"从两个人的对话开始，学会判断代词指谁、指什么，什么时候还不能确定。",
    topics:[["找到说话人",0,"handover"],["认清听话人",0,"key"],["找出前文的事物",1,"bike"],
      ["分清谁在做事",1,"boys"],["判断线索够不够",2,"mia"]],
    summary:[
      {heading:"对话里的人称代词",rule:"I 指说话的人，you 指听话的人。换人说话时，先重新确认谁在对谁说。",
        examples:[["Ben → Anna: *I* have your book.","Ben 说，书在他手里。"],["Anna → Ben: Can *you* bring it to class?","Anna 请 Ben 把书带到课堂上。"]]},
      {heading:"找出代词指谁、指什么",rule:"代词可以代替前面提过的人或物。先看是一个还是多个，再把可能的人或物放回原句，检查意思是否合理。",
        examples:[["Mia has a bike. She rides *it* to school.","骑的是自行车，it 指那辆车。"],["Two boys find a box. *They* open it.","打开盒子的是两个男孩，They 指这两个人。"]]},
      {heading:"线索不够时",rule:"代词不一定指离它最近的名词。如果有两种合理的理解，需要更多上下文才能判断。",
        examples:[["Anna called Mia. *She* was upset.","两个人都有可能心情不好。"],["Anna called her dad. *She* was upset.","在 Anna 和爸爸之间，She 指 Anna。"]]}
    ]},
  A04:{steps:5,title:"介词和它的宾语",cover:["Prepositions & their objects","钥匙","到底在哪里？"],
    goal:"看懂介词表示的关系，分清它带着的对象和整个介词短语。",
    topics:[["找出表示关系的词",0,"on"],["找全介词的宾语",1,"bag"],["读完整个介词短语",1,"bag"],
      ["代词也能作宾语",2,"ben"],["判断短语在哪里结束",3,"lunch"]],
    summary:[
      {heading:"介词",term:"Preposition",rule:"介词可以表示位置、时间、和谁一起等关系。换一个介词，关系也可能改变。",
        examples:[["*on* the table","在桌面上"],["*under* the table","在桌子下面"],["*after* lunch","午饭后"]]},
      {heading:"介词的宾语",rule:"介词带着的对象叫介词的宾语。它可以是一整组表示人或事物的词，也可以是代词。",
        examples:[["in *the blue bag*","那个蓝色的包，三个词一起作宾语。"],["with *him*","和他一起，宾语是代词 him。"]]},
      {heading:"人称代词作介词的宾语",rule:"人称代词作主语时用主格，作介词的宾语时用宾格。即使指同一个人，形式也可能不同。",
        examples:[["*He* walks with *me*.","他和我一起走。he 作主语，me 作 with 的宾语。"],["*I* walk with *him*.","我和他一起走。I 作主语，him 作 with 的宾语。"],["she → with *her*","说「和她一起」用 with her。"]]},
      {heading:"介词短语",rule:"把介词和它的宾语连起来读。先看是什么关系，再问「和谁」「在什么里面」或「在什么之后」。读到意思完整时，再判断后面的词是不是另一个信息。",
        examples:[["The keys are *in the blue bag*.","钥匙在那个蓝色的包里。"],["We meet *after class* every Friday.","每周五下课后见面。every Friday 另说每周哪一天。"]]}
    ]},
  A05:{steps:5,title:"名词短语中心词",cover:["Head nouns","我到底想借","什么？"],
    goal:"在一组词里找出中心词，看懂其他词补充了哪些信息。",
    topics:[["分清数量、特点和事物",3,"boxes"],["分清画面和内容",1,"photo"],["找出画面里的对象",1,"school"],
      ["在句子里找中心词",2,"office"],["两个名词放在一起",3,"cup"]],
    summary:[
      {heading:"名词短语和中心词",term:"Head noun",rule:"名词可以表示人或事物的名称。围绕一个名词组成的一组词，叫名词短语。判断中心词时，先问整组说的是谁或什么。",
        examples:[["a small *map* of the city","一张小小的城市地图。大小和内容变了，说的仍是地图。"]]},
      {heading:"分清对象和补充信息",rule:"可以先把说明大小、用途、位置等细节放在一边，看看剩下的词说的是什么。再把细节读回去，确认具体指哪一个。",
        examples:[["a *photo* of the school","学校的照片。学校是拍摄的内容。"],["the *school* in the photo","照片里的学校。照片告诉我们在哪里看。"]]},
      {heading:"别按位置猜",rule:"中心词不一定在中间，也不一定是第一个名词。两个名词连用时，前一个名词可以说明后一个名词的用途或种类。",
        examples:[["a coffee *cup*","咖啡杯，是一种杯子。"],["the red *bag* on the chair","椅子上的那个红色的包。颜色在前，位置在后。"]]}
    ]},
  A06:{steps:7,title:"动词的基本形式",cover:["Verb forms","一个动词，","几种写法？"],
    goal:"学会给动词加词尾、查不规则变化，再回到句子里判断用法。",
    topics:[["沿同一行查原形",3,"lookup"],["认出正在做的动作",0,"taking"],["区分过去式和过去分词两栏",4,"compare"],
      ["判断一个词能提供多少线索",4,"twins"],["把动词放回句子里看",4,"pastLine"],["认出 be 的现在时形式",5,"i"],
      ["看 y 前面的字母",2,"study"],["判断末尾辅音是否双写",2,"stop"]],
    summary:[
      {heading:"同一个动词，几种形式",term:"Verb forms",rule:"在表里找到句中的写法，沿同一行查原形。查到原形后，原句仍要保留符合语境的形式。",
        examples:[["Mia *takes* photos.","她平时拍照。takes 是 take 的第三人称单数形式。"],["Mia *took* photos yesterday.","她昨天拍了照。took 是 take 的过去式。"]]},
      {heading:"先选形式，再看词尾",rule:"第三人称单数常加 -s。规则动词的过去式和过去分词通常加 -ed，已有 e 时只加 -d。加 -ing 时，末尾单个不发音的 e 通常要去掉。",
        examples:[["play → play*s* / play*ed* / play*ing*","play 的词尾可以直接接上去。"],["like → like*d* / lik*ing*","加 -d 保留 e，加 -ing 先去 e。"]]},
      {heading:"以 y 结尾，看前一个字母",rule:"辅音字母加 y，变三单或规则过去式时，通常把 y 换成 i，再加 -es 或 -ed。元音字母加 y 时保留 y。加 -ing 时两种都保留 y。",
        examples:[["study → stud*ies* / stud*ied* / study*ing*","y 前是辅音字母 d。"],["play → play*s* / play*ed* / play*ing*","y 前是元音字母 a。"]]},
      {heading:"什么时候双写末尾字母",rule:"本课只看单音节词。结尾是单个元音字母读短音，后接一个辅音字母，加 -ed 或 -ing 时通常双写末尾的辅音字母。w、x、y 不双写。",
        examples:[["stop → stop*ped* / stop*ping*","短元音后只有一个 p。"],["rain → rain*ed* / rain*ing*","n 前面是两个元音字母 ai。"]]},
      {heading:"不规则动词要分栏查",rule:"过去式或过去分词不按常规加 -ed 时，把原形和这两种形式一起记。它们有时相同，有时不同。",
        examples:[["make → *made* → *made*","两格同形。"],["take → *took* → *taken*","过去式和过去分词不同。"]]},
      {heading:"看清一起使用的词",rule:"有的动词过去式和过去分词写法相同。只看词尾，分不清它在句中用的是哪一种形式。",
        examples:[["We *played* tennis yesterday.","这里 played 独立表示昨天的动作，是过去式。"],["We *have played* tennis before.","这里 have played 表示以前打过，played 是过去分词。"]]},
      {heading:"回到具体的动作",rule:"同一个动作，说已经做了还是正在做，动词组合会变。要连着读，也要认得其中每个词。",
        examples:[["Mia *has taken* ten photos.","已经拍了十张。taken 是过去分词。"],["Mia *is taking* a photo.","正在拍照。taking 是 -ing 形式。"]]},
      {heading:"be 的现在时",rule:"am、is、are 都来自 be。说现在的情况时，根据主语选择相应的形式。",
        examples:[["I *am* ready. She *is* ready. They *are* ready.","我、她、他们都准备好了。"]]}
    ]},
  A07:{steps:5,title:"助动词与实义动词",cover:["Main & auxiliary verbs","两个动词，","谁在帮谁？"],
    goal:"读懂整句，分清 be、do、have 在句中各自的作用。",
    topics:[["看懂身份和状态",0,"cook"],["找出帮助表达进行的词",1,"tired"],["认出表达动作的 do",2,"homework"],
      ["在问句里找到主要动作",2,"chess"],["区分拥有和助动词的用法",3,"camera"]],
    summary:[
      {heading:"系动词连接主语和说明它的信息",term:"Linking verb",rule:"先读整句话。如果 be 把主语和说明身份、状态等的信息连起来，它在这里作系动词。",
        examples:[["Ben *is* a cook.","本是一名厨师。a cook 说明他的身份。"],["Ben *is* happy.","本很开心。is 把本和他的状态连起来。"]]},
      {heading:"实义动词表达主要意思",term:"Main verb",rule:"问问自己，句子说的是做什么、发生了什么，还是拥有什么。实义动词也可以表示状态。",
        examples:[["I *do* my homework after dinner.","我晚饭后做作业。do 表示做。"],["Ben *has* a recipe.","本有一份菜谱。has 自己表达拥有。"]]},
      {heading:"助动词帮助另一个动词",term:"Auxiliary verb",rule:"把相关的词放在一起读。助动词可以帮助表达正在做、已经做了等意思，也可以帮助提问。要看具体用法，不能单凭拼写判断。",
        examples:[["Ben *is* cooking.","本正在做饭。is 帮助 cooking 表达动作正在进行。"],["Ben *has* made soup.","本已经做好了汤。has 和过去分词 made 一起使用。"]]},
      {heading:"同一句里也能分工",rule:"读问句时，可以先找问的是什么动作，再找哪个词帮忙提问。助动词和实义动词之间可以隔着主语。",
        examples:[["*Do* you *do* your homework after dinner?","你晚饭后做作业吗？句首的 Do 帮助提问，后面的 do 表示做。"]]}
    ]}
} as const;
