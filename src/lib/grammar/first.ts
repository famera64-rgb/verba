import type {PairStep} from "./practice";

// Each practice topic keeps its label, zero-based phase and first review cue together.
export const first={
  A01:{title:"名词与动词",goal:"读懂同一个词在不同句子里的作用。",cover:["Nouns & verbs","watch 是手表，","还是观察？"],
    summary:[
      {heading:"名词表示人、事物或活动的名称",rule:"名词可以出现在句首，也可以出现在动词后面。连“一次散步”这样的活动也有名称。",
        examples:[["*Dogs* run.","狗在跑。Dogs 是动物的名称。"],["We take *a walk*.","我们去散步。walk 指一次散步。"]]},
      {heading:"动词也能表达感受",rule:"动词可以说谁做了什么，也可以表达感受或状态。即使看不到动作，句子里也可以有动词。",
        examples:[["We *walk* home.","我们步行回家。walk 表示走路。"],["I *like* tea.","我喜欢茶。like 表示喜欢。"]]},
      {heading:"同一个词，放回句子里判断",rule:"先读懂整句，再看这个词是在给事物命名，还是在说某人做什么。",
        examples:[["I have a *watch*.","名词，指一块手表"],["I *watch* birds.","动词，表示观察"]]}
    ],
    topics:[["找名称",0,0],["找动作",0,7],["同形词作名词",2,0],["辨认表示感受的动词",1,0],["同形词作动词",2,0]]},
  Q01:{title:"be 的一般现在时",goal:"说身份和状态，选对 am、is、are。",cover:["The present tense of be","说你和说她，","用哪个词？"],
    summary:[
      {heading:"介绍身份、描述状态时用 be",rule:"am、is、are 都是 be 在一般现在时里的形式。中文说“我累了”没有“是”字，英语里仍要用 am 把 I 和 tired 连起来。",
        examples:[["I *am* Mia.","我是米娅。介绍身份。"],["I *am* tired.","我累了。描述状态。"]]},
      {heading:"主语和 be 怎么搭配？",rule:"先看说的是谁。即使只对一个人说话，you 也配 are。",
        examples:[["I → *am*","I am ready."],["he / she / it → *is*","She is ready."],["you / we / they → *are*","They are ready."]]},
      {heading:"遇到名字，试着换成代词",rule:"说米娅一个人，可以换成 she。说米娅和利奥两个人，可以换成 they。",
        examples:[["Mia *is* ready.","米娅准备好了。"],["Mia and Leo *are* ready.","米娅和利奥都准备好了。"]]}
    ],
    topics:[["介绍自己",0,1],["当面说你",0,6],["换成名字",2,7],["说到几个人",2,11],["把两个人看成一组",2,11]]},
  Q02:{title:"主语与谓语入门",goal:"先找句子在说谁或什么，再找出完整谓语。",cover:["Subjects & predicates","一句话，","怎么分成两块？"],
    summary:[
      {heading:"主语 · 这句话在说谁或什么？",rule:"找全表示这个人或事物的那一组词。主语可以只有一个词，也可以有好几个词。",
        examples:[["*Birds* sing.","鸟儿歌唱。主语只有 Birds。"],["*The birds* sing.","这些鸟儿歌唱。主语要连 the 一起圈。"]]},
      {heading:"完整谓语 · 对主语说了什么？",rule:"在这些简单句里，谓语说明主语做什么、怎么样或是什么。动词可以单独作谓语，也可以和后面的内容合起来作谓语。",
        examples:[["Birds *sing*.","做什么？唱歌。"],["Leo *plays tennis*.","做什么？打网球。打什么也要算上。"],["The room *is quiet*.","怎么样？房间很安静。"],["Anna *is a teacher*.","是什么身份？安娜是老师。"]]}
    ],
    topics:[["找全主语",0,1],["动作和内容",1,0],["没有动作的主语",2,1],["完整说出状态",2,1],["完整说出身份",2,4]]},
  Q03:{title:"动作与宾语",goal:"分清谁做动作、动作涉及什么，以及句中有没有宾语。",cover:["Verbs & objects","动词后面的词","都是宾语吗？"],
    summary:[
      {heading:"宾语是动作涉及的对象",rule:"先找动作，再顺着动词问“谁”或“什么”。看原句有没有写出这个对象。",
        examples:[["Mia helps *Leo*.","米娅帮助谁？利奥。"],["Leo helps *Mia*.","利奥帮助谁？米娅。"]]},
      {heading:"只圈宾语，要圈到哪里？",rule:"宾语是完整谓语的一部分。找宾语时，保留表示对象的整组词，把动词留在圈外。",
        examples:[["The boy *kicks the ball*.","男孩做什么？踢球。这是完整谓语。"],["The boy kicks *the ball*.","踢什么？那个球。宾语包括 the。"]]},
      {heading:"有些句子没有宾语",rule:"动词后面还可能是时间或频率。试着追问“读什么”，只有第一句给出了答案。",
        examples:[["We read *stories*.","读什么？故事。stories 是宾语。"],["We read *every day*.","多久读一次？每天。句中没有宾语。"]]}
    ],
    topics:[["认出动词",0,0],["动作涉及谁",1,0],["圈全宾语",0,8],["没有宾语的句子",2,0],["分清时间和对象",2,3]]},
  Q04:{title:"一般现在时的实义动词",goal:"用实义动词说习惯和现在的情况，根据主语选对动词形式。",cover:["The simple present","说同一件事，","为什么多了一个 s？"],
    summary:[
      {heading:"说清做什么，句子里已经有动词",rule:"walk（走路）、study（学习）这样的实义动词本身就有具体意思。用它们说平时做的事，直接用合适的动词形式，前面不用再加 am、is 或 are。",
        examples:[["Mia *is* tired.","米娅很累。is 连接主语和描述状态的词 tired。"],["Mia *walks* home.","米娅走路回家。walks 已经说清她做什么。"]]},
      {heading:"先看主语，决定动词要不要变",rule:"一般现在时可以说平时的习惯。肯定句里，主语是 he、she、it 或能换成它们的名词短语时，实义动词用第三人称单数形式，简称“三单”。I、you、we、they 和复数主语用原形。",
        examples:[["You *walk* home.","当面说“你”，用原形。"],["Mia *walks* home.","Mia 可以换成 she，用三单。"],["The children *walk* home.","孩子们可以换成 they，用原形。"]]},
      {heading:"需要三单时，再看词尾",rule:"大多数动词直接加 -s。像 watch、wash、pass、fix 这样以 ch、sh、ss、x 结尾的动词，通常加 -es。遇到 y，先看它前面是不是元音字母 a、e、i、o、u。",
        examples:[["walk → walk*s*","一般情况，直接加 -s"],["watch → watch*es*","同样的变化还有 wash → washes"],["pass → pass*es* / fix → fix*es*","结尾是 ss 或 x，通常加 -es。"],["study → stud*ies*","辅音字母 + y，去掉 y 再加 -ies"],["play → play*s*","元音字母 + y，保留 y 加 -s"]]},
      {heading:"几个常用的三单形式",rule:"go 和 do 的三单形式分别是 goes 和 does。说现在拥有某样东西，也可以用一般现在时。have 的三单形式是 has。",
        examples:[["She *goes* home at four.","她四点回家。"],["She *does* her homework at five.","她五点做作业。"],["I *have* a bike.","我有一辆自行车。"],["She *has* a bike.","她有一辆自行车。"]]}
    ],
    topics:[["什么时候不用加 is",0,7],["换主语，保留 y",2,25],["watch 的变化",2,2],["辅音字母加 y",2,20],["have 和 has",3,0]]},
  Q05:{title:"一般现在时的否定",goal:"把肯定句改成否定句，选对帮手，找回原形。",cover:["Negatives in the simple present","怎么说","米娅不累？"],
    summary:[
      {heading:"变否定，先看原句的动词",rule:"原句用 am、is、are 时，直接在后面加 not。用 play、like 这样的实义动词时，在它前面加 do not 或 does not。",
        examples:[["The boys *are not* tired.","男孩们不累。保留 are。"],["The boys *do not play* tennis.","男孩们不打网球。用 do 帮忙。"]]},
      {heading:"什么时候用 does not？",rule:"第三人称单数主语（如 he、she、it、Mia）用 does not。I、you、we、they 和复数主语用 do not。两种形式后面都接动词原形。",
        examples:[["We *do not like* tea.","我们不喜欢茶。"],["Mia *does not like* tea.","米娅不喜欢茶。likes 还原为 like。"]]},
      {heading:"找回原形，别只删最后一个字母",rule:"does 已经表示了三单，后面的 studies 要还原成 study，has 要还原成 have。",
        examples:[["She does not *study* English.","她不学英语。"],["He does not *have* a bike.","他没有自行车。"]]},
      "常见缩写有 is not → isn’t、are not → aren’t、do not → don’t、does not → doesn’t。"
    ],
    topics:[["保留 am",0,5],["保留 are",0,9],["复数主语和动作",1,0],["找回动词原形",3,0],["复数主语和 have",3,16]]}
} as const;
export type FirstUnit=keyof typeof first;
export const firstUnits=Object.keys(first) as FirstUnit[];
export const classroomId=(unit:string)=>unit==="Q04"||unit==="Q05"?unit+"-v2":unit;

// Zero-based practice indexes replaced since the first interactive release.
export const revisedPractice:Partial<Record<FirstUnit,number>>={Q02:0,Q04:0,Q05:3};

export const pairedTasks:Partial<Record<FirstUnit,Record<number,PairStep>>>={
  Q04:{1:{choices:["plays","play","plaies"],correct:"play",hint:"My friends 可以换成 they。先判断需不需要三单形式。",label:"先给朋友们选词",nextLabel:"再给妹妹选词"}},
  Q05:{
    3:{choices:["does not","do not"],correct:"does not",hint:"My brother 可以换成 he。先选与他搭配的帮手。",label:"先选帮手",nextLabel:"选后面的动词形式"},
    4:{choices:["do not","does not"],correct:"do not",hint:"sisters 说的是多位姐妹，可以换成 they。",label:"先选帮手",nextLabel:"选后面的动词形式"}
  }
};

// Use the actual first selection only. An ungraded hint alone carries no diagnosis.
export function firstHint(unit:FirstUnit,index:number,selected:string,fallback:string|null){
  if(!selected)return fallback;
  switch(unit){
    case "A01":
      if(index===0)return "sleep 说的是睡觉。谁在睡觉？";
      if(index===1)return selected==="books"?"books 指读的东西。我们对书做什么？":"We 是我们。我们做什么？";
      if(index===3)return selected==="apples"?"apples 是苹果。哪个词说的是他们的感受？":"They 是他们。再找找他们对苹果的感受。";
      break;
    case "Q01":
      if(index===1&&selected==="is")return "你正当面跟朋友说话。即使只有一个听话人，用的也是 you。";
      if(index===4)return "别只看 Ben。Ann 和 Ben 放在一起，可以换成哪个词？";
      break;
    case "Q02":
      if(index===0)return selected==="dance"?"dance 说的是动作。谁在跳舞？":"已经圈到动作了。只圈出谁在跳舞。";
      if(index===2){
        if(selected==="book")return "找到了名称。再看看它前面还有哪个词也要一起圈进去？";
        if(selected.startsWith("The "))return "开头对了。后面已经开始说动作或状态，试着收短一点。";
      }
      if(index===1&&selected==="sing")return "找到了动词。要圈整个谓语，还要说出唱什么。";
      if(selected==="is")return "找到了动词。接着看，英文里还有哪些词说明身份或状态？";
      if((index===3||index===4)&&!selected.includes("is"))return "表示状态或身份时，别漏掉连接两边的动词。";
      break;
    case "Q03":
      if(index===1&&selected==="Ben")return "Ben 是打电话的人。打给谁呢？";
      if(index===2&&selected==="car")return "物品找对了。和 car 一起的那个小词也要圈上。";
      if(index===2&&selected.includes("wash"))return "wash 是动作。只圈洗的东西，不要把动作也圈进去。";
      if(index===4&&selected==="every day")return "every day 说的是多久跳一次。句中写出了动作涉及的东西吗？";
      break;
    case "Q04":
      if(index===0)return selected==="are walk"?"walk 已经说清做什么了。说平时的习惯，前面还需要 are 吗？":"再看看 and 后面的 I。把两个人一起换成 we，动词还要加 s 吗？";
      if(index===1)return selected.endsWith("plaies")?"第一空对了。第二空再看看 play 里 y 前的 a，是元音字母。":"第一空对了。My sister 可以换成 she，第二空该用哪种形式？";
      if(index===2&&selected==="watch")return "Ben 可以换成 he。先判断动词要不要变，再看 ch 这个词尾。";
      if(selected==="watchs")return "已经想到要变化了。回想 watch 变三单时，末尾要加几个字母？";
      if(index===3&&selected==="fly")return "句子说的是一只鸟。把它换成 it，想想动词要不要变。";
      if(selected==="flys")return "这里 y 前的 l 是辅音字母。想想 study 是怎样变化的。";
      if(index===4)return "our 表示“我们的”。拥有猫的是一位老师，还是几位老师？";
      break;
    case "Q05":
      if(index===0)return selected.startsWith("I not")?"保留 am 是对的。not 应该放在它的哪一边？":"原句里有 am，变否定时还要保留它。";
      if(index===1)return "看看原句里的 are。它已经把女孩们和 ready 连起来了，还需要请别的词来帮忙吗？";
      if(index===2)return selected==="are not"?"原句用 play 表示踢球。给这个动作选一个帮手。":"My friends 是几个人？换成 they，再选和它搭配的帮手。";
      if(index===3)return "前面的 does not 选对了。studies 的原形是什么？";
      if(index===4)return "前面的 do not 选对了。表示拥有的动词要用原形。";
  }
  return fallback;
}
