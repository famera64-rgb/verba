import { firstLessons } from "./first-lessons";
import { secondLessons } from "./second-lessons";
import { lessonB02,practiceB02 } from "./b02";
import { lessonB03,practiceB03 } from "./b03";
import { lessonB04,practiceB04 } from "./b04";
import { lessonB05,practiceB05 } from "./b05";
import { lessonB06,practiceB06 } from "./b06";
import { lessonB07,practiceB07 } from "./b07";
import { lessonB08,practiceB08 } from "./b08";
import {fifthLessons,fifthPractice,type FifthUnit} from "./fifth";
import * as fifthTasks from "./fifth-tasks";
import {sixthLessons,sixthPractice,type SixthUnit} from "./sixth";
import * as sixthTasks from "./sixth-tasks";
import {seventhLessons,seventhPractice,type SeventhUnit} from "./seventh";
import {seventhTasks} from "./seventh-tasks";
import {eighthLessons,eighthPractice,type EighthUnit} from "./eighth";
import {eighthTasks} from "./eighth-tasks";
import {ninthLessons,ninthPractice,type NinthUnit} from "./ninth";
import {ninthTasks} from "./ninth-tasks";
import {tenthLessons,tenthPractice,type TenthUnit} from "./tenth";
import {tenthTasks} from "./tenth-tasks";
import {busLesson,busPairs,busSelection,viewpointLesson,viewpointPairs} from "./fourth";
import {lessonT03,pairsT03,lessonT04,pairsT04,lessonD01,pairsD01} from "./past-time";
import {lessonT05,pairsT05,selectionT05,lessonD02} from "./process-time";
import {lessonT06,pairsT06,lessonD06} from "./future-time";
import {exercisesT01,exercisesT02,exercisesT03,exercisesT04,exercisesD01,exercisesT05,exercisesD02,exercisesT06,exercisesD06} from "./fourth-tasks";
import { lessonB10,practiceB10 } from "./b10";
import { exercisesB02,exercisesB03,exercisesB04,exercisesB05,exercisesB06,exercisesB07,exercisesB08,exercisesB10 } from "./third-tasks";
import { advancedLessons } from "./advanced-lessons";
import { recordedLesson } from "./recorded-lesson";
import { legacyId, introSteps, selections, unitId, type Interaction } from "./relative";
import { tenseId, tenseTitle, tenseStarts } from "./tense";
import { questionsId, questionsTitle, questionsStarts } from "./questions";
import { subjectId, subjectTitle, subjectStarts } from "./subject";
// Teaching drafts. Revision freezes examples, exercise order and answer keys together.
export type Example = [sentence: string, translation: string, explanation: string, contrast?:string];
export type Question = [prompt: string, sentence: string, choices: string[], answer: number, hint: string, explanation: string, kind?:Interaction, pieces?:string[]];
export type Lesson = {
  id: string; version: number; unit: string; title: string; goal: string; rule: string;
  examples: Example[]; questions: Question[]; intro?:number; practice?:number;
};

function task(kind:Interaction,prompt:string,sentence:string,answer:string,hint:string,note:string,pieces:string[]=[]):Question{
  const options=selections(kind,sentence,pieces);
  if(!options.includes(answer)||new Set(options).size!==options.length)throw Error("请检查题目选项 "+sentence);
  return [prompt,sentence,options,options.indexOf(answer),hint,note,kind,pieces];
}
export const lessons: Lesson[] = [
  {
    id:unitId,version:2,unit:"互动课堂",title:"定语从句",goal:"从合并两句话到独立拆解长句",rule:"",examples:[],
    intro:introSteps,practice:10,questions:[
      task("word","点出 who 指代的名词","The engineer who designed this bridge retired.","engineer","谁设计了桥？","设计桥的是工程师。bridge 是 designed 的宾语。"),
      task("span","选出完整的定语从句","The soup that Dad made tastes great.","that Dad made","哪一段说明汤是谁做的？","爸爸做的汤味道很好。Dad made the soup. 从句到 made 结束，tastes great 是主句的一部分。"),
      task("choice","选出能填入空格的一项","The girl ___ sits next to me is my best friend.","who","谁坐在我旁边？想想 sits 前面需要什么。","坐在我旁边的那个女孩是我最好的朋友。who 作 sits 的主语，不能省，也不用再加 she。这里也可以用 that。",["who","who she","she","不填"]),
      task("order","依次点选词组，把时间放在 met 后面","我昨天见到的那位老师教物理。","The teacher I met yesterday teaches physics.","先找老师，再补充是哪一位，最后说这位老师教什么。","I met the teacher yesterday. 说明是哪位老师。主句是 The teacher teaches physics. 这里省去了作 met 宾语的关系词。",["teaches physics.","yesterday","The teacher","I met"]),
      task("choice","能只删掉 which 吗？","The camera which fell broke.","不能","什么掉了下来？fell 在从句里还需要谁作主语？","掉下来的那台相机坏了。which 是 fell 的主语。只删 which，从句就缺了主语。",["能","不能"]),
      task("word","保留 that，选出重复的宾语后提交","The song that we heard it was lovely.","it","that 已经表示听到的那首歌。","The song that we heard was lovely. 不再需要 it 重复指代 song。"),
      task("span","选出省略了关系词的定语从句","The keys you found belong to Maya.","you found","试着补成 you found the keys。","补上 that，就能看出 that you found 修饰 keys。移开这段，剩下 The keys belong to Maya. 其中 belong 是主句的动词，要留在主句里。"),
      task("choice","从句里的 which 作什么成分？","The report which our team published won an award.","宾语","把这件事还原一下。谁发布了什么？","Our team published the report. 团队发布了报告。which 指报告，作 published 的宾语。报告在主句中获奖。",["主语","宾语"]),
      task("word","点出主句谓语中的实义动词，只选一个词","The number of students who cycle to school has risen.","risen","哪个动词表示人数的变化？","骑车上学的学生人数增加了。has risen 是主句谓语动词组，cycle 在从句里。"),
      task("span","独立拆句，选出完整的定语从句","The findings that researchers presented last week have changed clinical practice.","that researchers presented last week","先找主干，哪些信息说明了研究结果的来源和时间？","The findings have changed clinical practice. 研究人员上周展示的研究结果改变了临床实践。"),
    ]
  },
  {
    id:tenseId,version:3,unit:"互动课堂",title:tenseTitle,goal:"同样是住了三年，为什么有两种说法？",
    rule:"",examples:[],intro:tenseStarts.at(-1),practice:5,questions:[
      task("choice","你去年离开了那家店。朋友问你以前在那里工作了多久。","I ___ there for five years.","worked",
        "这五年的工作经历一直持续到今天了吗？","我以前在那里工作了五年。那段工作已经结束，所以用 worked。for five years 只表示时长，两种时态都可以用。",["worked","have worked"]),
      task("choice","你和萨姆从小学起就认识了，至今仍是好朋友。你想说你们已经认识十年了。","I ___ Sam for ten years.","have known",
        "认识萨姆的这十年，算到哪一天？","我认识萨姆已经十年了。认识他的这段时间一直持续到现在。know 的过去分词是 known，和 have 组成 have known。",["knew","have known"]),
      task("choice","上周的旅行已经结束。朋友问你们那次住在哪里，你想说住在一家小旅馆。","Where did you stay?\nWe ___ in a small hotel.","stayed",
        "朋友问的是哪一次住宿经历？","我们当时住在一家小旅馆。朋友问的是上周旅行期间的住宿，所以用 stayed。回答中不用再说 last week。",["have stayed","stayed"]),
      task("choice","朋友说的这句话是什么意思？","I’ve seen this film three times.","我已经看过这部电影三次了。",
        "小林说自己回过两次成都时，那两趟旅行都结束了吗？","说话人统计的是到目前为止看过这部电影的次数。用现在完成时，并不表示第三次还在进行。",["我已经看过这部电影三次了。","我已经看完两次，现在正在看第三次。"]),
      task("choice","今年到现在你跑了两场比赛，上周六赢了第二场。按英式书面语习惯，哪组最适合依次填入两空？","I ___ two races so far this year.\nI ___ the second one last Saturday.","have run / won",
        "先判断第一句统计到哪一天，再找第二句的具体时间。","第一句统计今年截至现在的参赛次数，用 have run。第二句说的是已经过去的上周六那场比赛，用 won。",["have run / won","ran / won","have run / have won"]),
    ]
  },
  ...firstLessons,
  ...secondLessons,
  {
    id:subjectId,version:2,unit:"互动课堂",title:subjectTitle,goal:"句子变长了，怎么找到主语？",
    rule:"",examples:[],intro:subjectStarts.at(-1),practice:5,questions:[
      task("span","圈出完整主语。","The girl by the window is reading.","The girl by the window","哪一个女孩在看书？","靠窗的那个女孩正在看书。by the window 说明是哪一个女孩，完整主语到 window 结束。"),
      task("word","点击主语中的中心词。","The small dog under the table is sleeping.","dog","哪一种动物正在睡觉？","桌子下面的那只小狗正在睡觉。small 说明大小，under the table 说明位置，中心词是 dog。"),
      task("span","圈出完整主语。","The cat is by the window.","The cat","想想句子从哪里开始介绍它的位置。","那只猫在窗边。is by the window 在说猫在哪里，完整主语是 The cat。"),
      task("word","点击主语中的中心词。","The price of the apples is high.","price","这里说的是苹果的什么很高？","苹果的价格很高。of the apples 说明是什么东西的价格，中心词是 price。"),
      task("word","先圈出完整主语，再点出中心词。","The boys by the door like music.","boys","想想，谁喜欢音乐？","门边的那些男孩喜欢音乐。by the door 说明是哪些男孩，like music 说明他们喜欢什么。完整主语到 door 结束，中心词是 boys。")
    ]
  },
  recordedLesson("B02",1,lessonB02,exercisesB02,practiceB02),
  recordedLesson("B03",1,lessonB03,exercisesB03,practiceB03),
  recordedLesson("B04",1,lessonB04,exercisesB04,practiceB04),
  recordedLesson("B05",1,lessonB05,exercisesB05,practiceB05),
  recordedLesson("B06",1,lessonB06,exercisesB06,practiceB06),
  recordedLesson("B07",1,lessonB07,exercisesB07,practiceB07),
  recordedLesson("B08",1,lessonB08,exercisesB08,practiceB08),
  recordedLesson("B10",1,lessonB10,exercisesB10,practiceB10),
  recordedLesson("T01",1,busLesson,exercisesT01,busSelection,busPairs),
  recordedLesson("T02",1,viewpointLesson,exercisesT02,undefined,viewpointPairs),
  recordedLesson("T03",1,lessonT03,exercisesT03,undefined,pairsT03),
  recordedLesson("T04",1,lessonT04,exercisesT04,undefined,pairsT04),
  recordedLesson("D01",1,lessonD01,exercisesD01,undefined,pairsD01),
  recordedLesson("T05",1,lessonT05,exercisesT05,selectionT05,pairsT05),
  recordedLesson("D02",1,lessonD02,exercisesD02),
  recordedLesson("T06",1,lessonT06,exercisesT06,undefined,pairsT06),
  recordedLesson("D06",1,lessonD06,exercisesD06),
  ...(Object.keys(fifthLessons) as FifthUnit[]).map(id=>recordedLesson(id,id==="R04"?2:1,fifthLessons[id],
    fifthTasks[`exercises${id}`],undefined,fifthPractice[id].pairs)),
  ...(Object.keys(sixthLessons) as SixthUnit[]).map(id=>recordedLesson(id,id==="C09"||id==="R09"?2:1,sixthLessons[id],
    sixthTasks[`exercises${id}`],undefined,sixthPractice[id].pairs)),
  ...(Object.keys(seventhLessons) as SeventhUnit[]).map(id=>recordedLesson(id,1,seventhLessons[id],
    seventhTasks[id],seventhPractice[id].selection,seventhPractice[id].pairs)),
  ...(Object.keys(eighthLessons) as EighthUnit[]).map(id=>recordedLesson(id,id==="B09"?2:1,eighthLessons[id],
    eighthTasks[id],eighthPractice[id].selection,eighthPractice[id].pairs)),
  ...(Object.keys(ninthLessons) as NinthUnit[]).map(id=>recordedLesson(id,1,ninthLessons[id],
    ninthTasks[id],ninthPractice[id].selection,ninthPractice[id].pairs)),
  ...(Object.keys(tenthLessons) as TenthUnit[]).map(id=>recordedLesson(id,1,tenthLessons[id],
    tenthTasks[id],tenthPractice[id].selection,tenthPractice[id].pairs)),
  ...advancedLessons,
  {
    id:questionsId,version:2,unit:"互动课堂",title:questionsTitle,goal:"想问一句“她喜欢茶吗？”，英语怎么说？",
    rule:"",examples:[],intro:questionsStarts.at(-1),practice:5,questions:[
      task("choice","你想知道 Anna 在不在家。把这句话变成一般疑问句。","Anna is at home.","Is Anna at home?",
        "先找一找，原句里有没有 am、is 或 are。","原句有 is，把它放到 Anna 前面，就能问她在不在家。",["Does Anna at home?","Is Anna at home?","Does Anna is at home?"]),
      task("choice","朋友问你饿不饿。你确实饿了，怎么简短回答？","Are you hungry?","Yes, I am.",
        "朋友问的是你。轮到你回答，用哪个词表示自己？","朋友问你饿不饿。说自己的情况，用 I，和它搭配的是 am。",["Yes, I am.","Yes, I are.","Yes, I do.","Yes, you are."]),
      task("choice","Ben 和 Lily 都喜欢苹果。选一组词完成对话。","Ben and Lily like apples.\n— ___ Ben and Lily like apples?\n— Yes, they ___.","Do / do",
        "Ben 和 Lily 是几个人？可以用哪个代词来代替他们？","Ben 和 Lily 是两个人，可以用 they 代替。这里提问和简答都用 do。",["Does / does","Are / are","Do / do","Do / are"]),
      task("choice","Emma 每天步行上学。把这句话变成一般疑问句。","Emma walks to school every day.","Does / walk",
        "Emma 可以用哪个人称代词来代替？","Emma 是第三人称单数，用 does 提问，后面的动词要用原形 walk。",["Does / walks","Does / walk"]),
      task("choice","Tom 不喜欢咖啡。朋友这样问，你怎么简短回答？","Does Tom like coffee?","No, he doesn’t.",
        "先看 Tom 喜不喜欢咖啡，再看问句用哪个词开头。","Tom 不喜欢咖啡。用 he 代替 Tom，否定简答用 doesn’t。",["No, he don’t.","Yes, he does.","No, he isn’t.","No, he doesn’t."])
    ]
  },

{
    id:"F01",version:1,unit:"定语从句",title:"这段话在描述谁",goal:"定位关系从句修饰的对象",
    rule:"名词后面可以跟一小句，帮助我们确认说的是哪个人或哪件事。先读句子的主要陈述，再问这段补充信息回答了“哪一个”还是“什么样的”。这里先看修饰名词的限定性从句。",
    examples:[
      ["The woman [who runs the café] lives upstairs.","经营这家咖啡馆的女士住在楼上。","主干是 The woman lives upstairs. 经营咖啡馆说明是哪位女士。"],
      ["I kept the letter [that you sent me].","我保留了你寄给我的那封信。","从句修饰 letter。它出现在宾语里，修饰对象不一定是主句主语。"],
      ["The price of the tickets [that we bought] went up.","我们买的那些票涨价了。","我们买的是票。主句说的是价格上涨。两个层次要分开看。"]
    ],
    questions:[
      ["who 带出的部分修饰哪个词？","The girl who won the race is my cousin.",["race","girl","cousin"],1,"谁赢了比赛？","who won the race 说明是哪位女孩，修饰 girl。"],
      ["找出修饰 book 的部分","The book that you recommended was sold out.",["that you recommended","was sold out","you recommended was"],0,"哪部分回答“哪本书”？","that you recommended 说明是哪本书，was sold out 是主句对它的陈述。"],
      ["which 引出的从句修饰谁？","I found the keys which had fallen behind the desk.",["desk","I","keys"],2,"什么东西掉到了桌子后面？","掉下去的是钥匙。desk 位于从句内部。"],
      ["从句描述的是哪一个名词？","The owner of the dogs that bark every night has moved.",["dogs","owner"],0,"留意 bark 的单复数形式。","bark 和复数 dogs 呼应。搬走的则是主人。"],
      ["找出限定 train 的完整部分","We missed the train that leaves at six.",["at six","that leaves at six","missed the train"],1,"要包括说明发车时间的整段话。","that leaves at six 限定了具体是哪班车。"]
    ]
  },
  {
    id:"F02",version:1,unit:"定语从句",title:"谁在做这件事",goal:"识别作主语的关系代词",
    rule:"把修饰部分暂时读成一句独立的话。若先行词在这句话里作主语，关系代词就占据了主语位置。不要再加一个同指的人称代词，也不能直接删去这个主语关系词。",
    examples:[
      ["The writer [who called me] lives nearby.","给我打电话的作家住在附近。","还原为 The writer called me. 打电话的人是作家，who 作主语。"],
      ["The bus [that stops here] goes downtown.","在这里停的公交车开往市中心。","The bus stops here. 从句中的 that 对应 the bus。"],
      ["I know the people [who work here].","我认识在这里工作的人。","people 是复数，关系从句的动词用 work。主句的 I 不决定 work 的形式。"]
    ],
    questions:[
      ["谁执行了 called 这个动作？","The doctor who called Anna left a message.",["Anna","the doctor"],1,"把 who 换回它所指的人。","The doctor called Anna. 医生是 called 的主语。"],
      ["哪种写法没有重复主语？","The boy ___ helped me is here.",["who","who he"],0,"who 已经代替了 the boy。","who 已作 helped 的主语，不能再重复 he。"],
      ["that 在从句中作什么成分？","The lamp that broke was new.",["宾语","表语","主语"],2,"把修饰部分还原为 The lamp broke.","broke 前面的主语就是 that，指那盏灯。"],
      ["从句中的动词用哪个形式？","The nurses who ___ here are kind.",["works","work"],1,"who 指向哪个名词？","nurses 是复数，who 作主语时对应 work。"],
      ["哪个词是 explains 的主语？","I need a guide that explains the rules.",["that","I","rules"],0,"只看修饰 guide 的小句。","that 指向 guide，在从句中作主语。"]
    ]
  },
  {
    id:"F03",version:2,unit:"定语从句",title:"动作落在谁身上",goal:"识别作宾语的关系代词",
    rule:"先找出从句内部的主语和动词，再问动作涉及谁或什么。若答案是前面的名词，关系代词在这里作动词宾语。还原成独立短句时，把它指代的对象放回动词后。",
    examples:[
      ["The writer [who I called] lives nearby.","我打过电话给的那位作家住在附近。","还原为 I called the writer. 打电话的人是我，作家是宾语。"],
      ["The film [that we watched] was funny.","我们看的电影很有趣。","we 是 watched 的主语，that 代替 film 作宾语。"],
      ["The artist [whom we met] works here.","我们见过的那位艺术家在这里工作。","whom 是较正式的人称宾格关系词。在这类限定性从句中也可用 who。"]
    ],
    questions:[
      ["还原从句。Ella read 后面应该补回什么？","The book that Ella read was next to a magazine.",["a magazine","the book"],1,"书和杂志都能读。先找到 that，再看这段话在描述什么。","Ella read the book. that 指代 the book，作 read 的宾语。杂志只用来说明书放在哪里。"],
      ["选择意思相同的还原句","The coach who Dan thanked smiled.",["The coach thanked Dan.","Dan thanked the coach."],1,"谁在 thanked 前面？","Dan 是主语，who 对应被感谢的教练。"],
      ["that 是哪个动词的宾语？","The song that I heard made me cry.",["made","cry","heard"],2,"先确定关系从句的边界。","I heard the song. that 在从句里作 heard 的宾语。"],
      ["谁是 invited 的宾语？","The friend whom Leo invited arrived early.",["whom","Leo"],0,"先找谁发出了邀请。","Leo 发出邀请，whom 代表被邀请的朋友。"],
      ["选出正确的从句","The bag ___ is heavy.",["that I packed it","that I packed"],1,"同一个宾语出现了几次？","that 已作 packed 的宾语，不再加 it。"]
    ]
  },
  {
    id:"F04",version:1,unit:"定语从句",title:"关系词能省略吗",goal:"对比限定性从句中的主语和宾语",
    rule:"在本课的限定性定语从句中，关系代词作动词宾语时可以省略，作主语时不能直接删掉。先还原谁做了什么，再决定。逗号隔开的补充性从句和介词前置结构另有规则。",
    examples:[
      ["The writer [who called me] lives nearby.","给我打电话的作家住在附近。","who 是 called 的主语。删去它就没有从句主语了。"],
      ["The writer [who I called] lives nearby.","我打过电话给的那位作家住在附近。","I 已经是主语。who 是宾语，可以保留，也可以省略。"],
      ["The writer [I called] lives nearby.","我打过电话给的那位作家住在附近。","I called 仍然修饰 writer。主句谓语动词是 lives。"]
    ],
    questions:[
      ["可以只删掉 who 吗？","The nurse who helped me smiled.",["可以","不可以"],1,"谁帮助了我？","who 作 helped 的主语，不能直接删。"],
      ["可以只删掉 that 吗？","The photo that I took is blurry.",["可以","不可以"],0,"I took 后面缺的是什么？","I took the photo. that 作动词宾语，可以省略。"],
      ["选出完整且自然的句子","哪一句保留了必要的主语？",["The dog chased us ran away.","The dog that chased us ran away."],1,"chased 和 ran away 分属两个层次。","that 在修饰 dog 的从句中作主语，不能直接删掉。"],
      ["省略的关系代词作什么成分？","The jacket she bought fits well.",["主语","宾语"],1,"把 she bought 后面的对象补回来。","She bought the jacket. 省去的是 bought 的宾语。"],
      ["哪一句可以只删掉 who？","比较两句中谁在打电话。",["The client who we called agreed.","The client who called us agreed."],0,"从句中是否另有一个主语？","第一句 we 是主语，who 作宾语。第二句 who 本身作主语。"]
    ]
  },
];

// Preserve old text-only records for personal backup and restore.
export const legacyBasics:Lesson[]=[
  {
    id:"Q04",version:1,unit:"一般现在时",title:"说说平时的习惯",goal:"根据主语选择动词形式",
    rule:"说习惯或经常发生的事时，可以用一般现在时。先看是谁做这件事。主语是 he、she、it 或单个第三人称对象时，实义动词通常加 -s 或 -es。I、you 和复数主语通常用原形。",
    examples:[
      ["I [walk] to school.","我步行上学。","主语是 I，尽管只指一个人，仍用 walk。","Mia walks to school."],
      ["Mia [walks] to school.","米娅步行上学。","把 I 换成 Mia，动词变成 walks。","I walk to school."],
      ["Leo [studies] at night.","利奥晚上学习。","study 以辅音字母加 y 结尾，变 y 为 i 再加 -es。play 则直接加 -s。","They study at night."],
      ["My sister [has] a piano lesson every Friday.","我妹妹每周五上钢琴课。","have 的第三人称单数形式是 has，需要单独记。","My sisters have a piano lesson every Friday."]
    ],
    questions:[
      ["选出合适的动词","My father ___ the bus to work.",["take","takes"],1,"把 my father 换成一个人称代词。","my father 可以换成 he，因此用 takes。"],
      ["主语变了，动词怎么选？","My friends ___ here on Sundays.",["play","plays"],0,"看 friends 的结尾。","朋友不止一位，复数主语用 play。"],
      ["补全这条日常习惯","Nina ___ English after dinner.",["studys","study","studies"],2,"先看主语，再看 y 前面的字母。","Nina 是第三人称单数。study 需要变 y 为 i 再加 -es。"],
      ["补全句子","Our teacher ___ two cats.",["has","have"],0,"注意主语是 teacher。","our teacher 指一位老师，have 要变成 has。"],
      ["选出正确形式","You ___ tennis every weekend.",["plays","play"],1,"第二人称和第三人称的形式一样吗？","无论 you 指一个人还是多人，这里都用 play。"]
    ]
  },
  {
    id:"Q05",version:1,unit:"一般现在时",title:"怎样表达否定",goal:"分清 be 和实义动词的否定",
    rule:"先找句子里负责陈述的动词。说身份或状态时，直接在 am、is、are 后面加 not。普通实义动词要请 do 或 does 帮忙，后面的动词用原形。",
    examples:[
      ["Sam [isn’t] tired.","萨姆不累。","is 本身就能接 not，isn’t 是 is not 的缩写。","Sam is tired."],
      ["Sam [doesn’t drive] to work.","萨姆不开车上班。","肯定句用 drives。否定句里 does 已经体现人称和数，后面用 drive。","Sam drives to work."],
      ["We [don’t drive] to work.","我们不开车上班。","换成 we，选择 do not，缩写为 don’t。","We drive to work."]
    ],
    questions:[
      ["否定一种状态","The windows ___ open.",["don’t","aren’t"],1,"open 在这里描述窗户的状态。","窗户是复数，are open 的否定是 aren’t open。"],
      ["否定一种习惯","Mia ___ coffee.",["doesn’t drinks","isn’t drink","doesn’t drink"],2,"哪个词已经表示第三人称单数？","doesn’t 后接原形 drink。"],
      ["补全否定句","My parents ___ near the station.",["don’t live","doesn’t live","aren’t live"],0,"先判断 live 是动作动词还是 be。","live 是实义动词，父母是复数，所以用 don’t live。"],
      ["表示她今天没空","She ___ free today.",["doesn’t","isn’t"],1,"free 在这里表示有空。","free 是形容词，用 isn’t 表达否定。"],
      ["选出符合语法的表达","The shop ___ cash.",["doesn’t accept","don’t accept","doesn’t accepts"],0,"找出主语和实义动词。","shop 是单数，doesn’t 后面使用 accept。"]
    ]
  },
];

// Keep the original Q06 records available to backup/restore, never regrade them.
export const legacyQuestions:Lesson={
    id:"Q06",version:1,unit:"一般现在时",title:"把陈述变成提问",goal:"用 be 或 do、does 提问和简答",
    rule:"原句有 be 表示身份或状态时，把它放到主语前。原句用普通实义动词时，把 Do 或 Does 放在开头，主语后用动词原形。简答要呼应问句中的动词。",
    examples:[
      ["[Is] Leo ready?","利奥准备好了吗？","Leo is ready. 把 is 放在 Leo 前面。肯定简答为 Yes, he is.","Leo is ready."],
      ["[Does] Leo play chess?","利奥下国际象棋吗？","Leo plays chess. 提问后变成 Does Leo play…，否定简答为 No, he doesn’t.","Leo plays chess."],
      ["[Do] they play chess?","他们下国际象棋吗？","主语换成 they，用 Do。肯定简答为 Yes, they do.","They play chess."]
    ],
    questions:[
      ["补全问句","___ the children hungry?",["Are","Do"],0,"hungry 描述一种状态。","原句为 The children are hungry. 把 are 提到句首。"],
      ["给问句选择动词","Does Eva ___ here?",["works","work"],1,"句首已经有 Does。","第三人称单数由 Does 表示，后面用 work。"],
      ["选出肯定简答","Does your brother cook?",["Yes, he is.","Yes, he do.","Yes, he does."],2,"用开头的助动词回答。","your brother 换成 he，简答保留 does。"],
      ["询问他们是否住在附近","___ they live nearby?",["Do","Are","Does"],0,"看主语和 live。","they 搭配实义动词 live，借助 Do 提问。"],
      ["选出否定简答","Is the library open?",["No, it doesn’t.","No, it isn’t."],1,"问句用哪个词表示状态？","用 it 代替图书馆，回答保留 be 的否定形式。"]
    ]
};
// Keep the published options (including positional keys) and their order intact.
// These editions share every other question and the same teaching step count.
function replacedItem(id:string,version:number,changed:number,original:Question){
  const current=lessons.find(l=>l.id===id);
  if(!current||current.version<=version||!current.questions[changed])throw Error("检查旧版练习 "+id);
  const questions=current.questions.slice();
  questions[changed]=original;
  return {lesson:{...current,version,questions},changed};
}
export const priorPractice=[
  replacedItem("Q04-v2",3,0,
    ["米娅每天走路回家。","Mia ___ home every day.",["is walks","walk","walks"],2,"哪个词已经表示走路？再想想 Mia 可以换成谁。","米娅每天走路回家。这里的动词已经表示走路了，不用再加 is。米娅可以换成她，所以用 walks。","choice"]),
  replacedItem("R04",1,4,
    ["老师在清点箱子。点出百分数所指的那一批东西。","We packed 30% of the boxes.",["We","packed","30%","of","the","boxes"],5,"问自己，百分之三十是从什么里取出来的一部分？","我们打包了百分之三十的箱子。箱子是整体。光知道这个比例，还不知道打包了几箱。","word"]),
  replacedItem("R09",1,3,
    ["班里恰好有四组。根据消息，有几组交了照片？","All four teams sent photos.",["一组","两组","四组"],2,"注意开头的词，它有没有把任何一组排除在外？","四个小组都发来了照片。这里说的是四组全都交了。","choice"]),
  replacedItem("C09",1,4,
    ["你没带铅笔。只要能借到一支就行，没指定哪支。","Can I borrow ___?",["it","one","ones"],1,"是要直接指回某一支，还是同一类东西里的一支？","能借我一支吗？这里替代一支铅笔，没有指定某一支。","choice"]),
  replacedItem("B09",1,3,
    ["点出主句里表示动作的动词。","The man in the car by the gate waved.",["@0","@1","@2","@3","@4","@5","@6","@7","@8"],8,"男人在哪里先放一放，找出他做的动作。","门边车里的那个人挥了挥手。跨过两个位置短语，动作在句末。","word"]),
  replacedItem("F03",1,0,
    ["谁读了这本书？","The book that Ella read is on the shelf.",["Ella","the book"],0,"先找 read 的主语。","Ella read the book. Ella 是读者，that 是宾语。"]),
];

// Only used to validate older backups. No new work is assigned from this edition.
const currentSubject=lessons.find(l=>l.id===subjectId)!;
export const legacySubject:Lesson={...currentSubject,version:1,questions:[
  ...currentSubject.questions.slice(0,4),
  task("word","先圈出完整主语，再点出中心词。","The books on the chair are new.","books","想想，哪些东西是新的？","椅子上的那些书是新的。on the chair 说明是哪些书，完整主语到 chair 结束，中心词是 books。")
]};
const original=lessons.find(l=>l.id===unitId)!;
export const legacyClass:Lesson={...original,id:legacyId,version:1,intro:8,questions:[
  ...original.questions.slice(0,2),
  task("choice","选词填空，保留逗号","My aunt, ___ lives in Leeds, is visiting us.","who","","",["whom","that","who","不填"]),
  ...original.questions.slice(3,7),
  task("choice","从句里的 which 作什么成分？","The report which our team published won an award.","宾语","","",["主语","宾语","时间状语"]),
  ...original.questions.slice(8),
      task("span","找出修饰 proposal 的从句","The proposal we discussed on Monday was rejected.","we discussed on Monday","想想提案是何时被讨论的。","从句省去了作宾语的关系代词，主句是 The proposal was rejected."),
      task("choice","哪一句能只省去 who？","比较两句中是谁在帮忙。","The child who we helped waved.","先找 helped 的主语。","第二句的 we 是主语，who 作宾语。第一句的 who 自己作主语。",["The child who helped us waved.","The child who we helped waved."]),
      task("word","点出从句修饰的名词","The shoes of the boy who won were muddy.","boy","谁赢了？","赢的是男孩，沾着泥的是他的鞋。"),
      task("span","独立选出定语从句","The books my father gave me still smell of coffee.","my father gave me","主句说的是书的气味。","My father gave me the books. 从句里省略了指代书的关系代词。"),
      task("choice","这里可以直接省去 who 吗？","My brother, who works abroad, is coming home.","不能","注意逗号和从句的主语。","这是补充说明，且 who 作主语，不能直接删除。",["可以","不能"])
]};

// Historical answer indices are part of the v1 backup format.
export const legacyTense:Lesson={...lessons.find(l=>l.id===tenseId)!,version:1,questions:[
      task("choice","你已经换了工作，正在回忆以前当店员的日子。","I ___ there for five years.","worked",
        "那五年属于现在的工作，还是上一份工作？","我以前在那儿工作了五年。这段工作已经结束，for five years 只表示时长。",["worked","have worked"]),
      task("choice","你和萨姆从小学认识，至今仍是好朋友。想说认识到现在有十年了。","I ___ Sam for ten years.","have known",
        "这十年算到哪一天？","我认识萨姆已经十年了。认识他的这段时间一直算到现在，所以用 have known。",["knew","have known"]),
      task("choice","旅行已经结束。朋友问那趟旅行中你最喜欢什么。","I ___ the boat ride.","loved",
        "朋友问的是哪一次经历？","我很喜欢那次坐船的体验。问话已经把时间限定在过去那次旅行，回答不用再写出具体日期。",["have loved","loved"]),
      task("choice","听到这句话，你能确定什么？","I’ve seen this film three times.","截至现在看过三次",
        "三次说的是次数，还是正在进行的动作？","我看过这部电影三次了。说话人把次数统计到现在，没说第三次还在进行。",["截至现在看过三次","第三次一定还没看完"]),
      task("order","先说累计经历，再讲具体一次","按顺序选两句。点上方已选句子可撤回。","I’ve entered two races so far. I won last Saturday.",
        "哪一句统计了到目前为止的参赛次数？","到目前为止，我报名参加过两场比赛。上周六那场我赢了。第一句说累计次数，第二句讲过去的一次结果。",["I won last Saturday.","I’ve entered two races so far."]),
]};

export const priorTense:Lesson={...legacyTense,version:2,questions:[
  ...lessons.find(l=>l.id===tenseId)!.questions.slice(0,2),
      task("choice","上周的旅行已经结束。朋友问你那趟旅行中最喜欢什么。","What did you enjoy most about the trip?\nI ___ the boat ride.","loved",
        "朋友问的是哪一次旅行中的事情？","我很喜欢那次坐船的体验。问话已经把时间限定在上周那趟旅行，所以用 loved。回答中不用重复时间词。",["have loved","loved"]),
  lessons.find(l=>l.id===tenseId)!.questions[3],
      task("choice","今年到目前为止，你参加了两场跑步比赛。上周六的第二场，你赢了。","先介绍累计参赛次数，再说第二场的结果。哪一组表达正确？","I’ve run two races so far this year.\nI won the second one last Saturday.",
        "哪一句统计到现在？哪一句说的是上周六？","第一句统计今年到现在的参赛次数，用 have run。第二句回忆上周六那场具体的比赛，用 won。",["I’ve run two races so far this year.\nI won the second one last Saturday.","I’ve run two races so far this year.\nI’ve won the second one last Saturday."]),
]};
