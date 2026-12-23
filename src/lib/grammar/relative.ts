import type { Explanation } from "./explanations";
// Shared interaction vocabulary. No assessment answer keys in this module.
export const legacyId="relative-clauses";
export const unitId="relative-clauses-v2";
export type Interaction="word"|"span"|"order"|"choice";
export function selections(kind:Interaction, sentence:string, pieces:string[]=[]){
  const words=sentence.replace(/[.?!]$/,"").split(" ");
  if(kind==="word") return words;
  if(kind==="span") return words.flatMap((_,i)=>words.slice(i).map((_,j)=>words.slice(i,i+j+1).join(" ")));
  if(kind==="order"){
    const arrange=(xs:string[]):string[]=>xs.length===1?xs:
      xs.flatMap((x,i)=>arrange(xs.filter((_,k)=>k!==i)).map(t=>x+" "+t));
    return arrange(pieces);
  }
  return pieces;
}

const neighbor="The woman who lives next door is a doctor.";
const policy="The measures that the government introduced last year have significantly reduced pollution.";
export const writerExamples=["The writer who called me lives nearby.","The writer who I called lives nearby."] as const;
export type Scene={
  phase:number; title:string; prompt:string; sentence:string; kind:Interaction|"merge"|"omit"|"demo";
  answer:string; hint:string; note:string; split?:boolean;
  revealSpan?:string; pieces?:string[]; board?:string[]; corrected?:string; gloss?:string;
  guide?:string;success?:string;shortHint?:string;longHint?:string;next?:string;
  introAudio?:Explanation;explanation?:Explanation;wordHints?:Record<string,string>;
};
export const phases=["看懂定语从句","找到修饰对象","拆出主干","关系词的去留","试着拆一个长句","课后练习","课堂回顾"];
const book="The book which I bought is interesting.";
const nurse="The nurse I thanked smiled.";
export const scenes:Scene[]=[
  {phase:0,title:"看懂定语从句",prompt:"",sentence:"",kind:"merge",answer:"",hint:"",note:""},
  {phase:1,explanation:"antecedent",title:"谁住在隔壁？",prompt:"点出 who 指代的那个名词。",sentence:neighbor,kind:"word",answer:"woman",
    guide:"「住在隔壁」和「是医生」说的是同一个人。先找出这个人，再看哪段话描述了她。",
    success:"找对了，who 指的是 woman",next:"看看完整的从句",
    hint:"往 who 前面看，哪个名词说的是这位女士？",
    wordHints:{
      The:"The 后面还有一个词。两个词合起来才是「这位女士」，其中哪个是名词？",
      who:"你找到了关系词 who。再往前看，它指的是谁？",
      lives:"lives 表示「住」。想一想，谁住在隔壁？",
      next:"next door 合起来说的是地点。住在那里的是谁？",
      door:"next door 是「在隔壁」。再往前找，谁住在那里？",
      is:"is 把人和她的职业连起来了。回到句首，找出说的是谁。",
      a:"a doctor 说的是职业。回到 who 前面，找出说的是谁。",
      doctor:"doctor 是她的职业。再看 who 前面，哪个名词说的是这位女士？"
    },
    note:"住在隔壁的是这位女士。被描述的名词 woman 叫先行词。后面这段话帮我们认出是哪位女士。"},
  {phase:1,explanation:"neighbor",title:"哪一段说明她是哪位女士？",prompt:"从 who 开始，选到「住在隔壁」结束。",sentence:neighbor,kind:"span",answer:"who lives next door",split:true,
    guide:"先把描述这位女士的部分单独拿出来，看看剩下的词能不能说清楚她的职业。",
    success:"拆对了，主句说她是医生",next:"找出重复的词",shortHint:"开头找对了。next door 合在一起表示「在隔壁」，要把地点也选完整。",
    longHint:"开头找对了。is a doctor 说的是她的职业，试着把这部分留在主句里。",
    hint:"先找到 who，再看哪几个词表示「住在隔壁」。",note:"住在隔壁的那位女士是医生。描述紧跟 woman，放在句中。who 已经作 lives 的主语，不用再加 she。"},
  {phase:1,explanation:"subject",title:"谁住在隔壁？只说一次",prompt:"待修改 · 保留 who，点掉重复的人称代词。",kind:"word",
    sentence:"The woman who she lives next door is a doctor.",answer:"she",corrected:neighbor,
    hint:"who 已经指这位女士。还有哪个词也指她？",note:"who 是 lives 的主语，不再重复用 she。"},
  {phase:1,explanation:"book",title:"如果描述的是一本书呢？",prompt:"我买了一本书。这本书很有意思。",kind:"demo",
    board:["I bought a book.","The book is interesting."],sentence:"The book that I bought is interesting.",
    answer:"",hint:"",note:"把“我买的”放在 book 后面，就能说清是哪一本书。这里的 that 也可以换成 which。",next:"换成 which 看看"},
  {phase:1,explanation:"object",title:"我买了什么？",prompt:"点出 which 指代的名词。",kind:"word",sentence:book,answer:"book",
    hint:"买书的是我。我买了什么？",note:"还原成 I bought the book. 书是 bought 的宾语，which 在从句里就担任这个角色。换成 that，作用也一样。"},
  {phase:1,explanation:"people",title:"描述人也能用 that 吗？",prompt:"这里的 who 能换成 that 吗？",sentence:neighbor,kind:"choice",
    pieces:["可以","不可以"],answer:"可以",hint:"想一想，that 除了指物，还能指人吗？",
    board:["The woman that lives next door is a doctor."],note:"在这类说明是哪一个人或哪一件东西的限定性定语从句里，指人常用 who，指物常用 which。刚才两个例子都能用 that。"},
  {phase:1,title:"哪一段说明是哪本书？",prompt:"选出完整的定语从句。",kind:"span",sentence:book,answer:"which I bought",split:true,
    hint:"从 which 开始，选到买书的动作结束。",note:"我买的那本书很有意思。主句 The book is interesting. 说书怎么样。"},
  {phase:2,introAudio:"price",title:"换你来，找出完整的定语从句",prompt:"想一想，买的是什么？上涨的又是什么？",sentence:"The price of the tickets that we bought went up.",kind:"span",answer:"that we bought",
    success:"找到了描述票的部分",longHint:"开头找对了。went up 表示「上涨」，想想它说的是票价还是买票的动作。",
    shortHint:"that 后面是谁做了什么？把表示「买」的动词也带上。",hint:"把「我们买了票」还原成 We bought the tickets. 再找描述 tickets 的部分。",
    note:"还原成 We bought the tickets.，买的是票。接下来看看 went up 说的是什么。"},
  {phase:2,title:"到底是什么涨了？",prompt:"点出表示上涨的东西的名词。",kind:"word",
    sentence:"The price of the tickets that we bought went up.",answer:"price",explanation:"tickets",
    wordHints:{we:"we 是买票的人。",tickets:"在票的价格里，哪个词表示价格？"},hint:"把描述票的从句暂时遮住，再读一读。",
    revealSpan:"that we bought",split:true,note:"我们买的那些票涨价了。主句里 price 是主语的中心词，went up 表示上涨。"},
  {phase:3,kind:"choice",explanation:"caller",title:"是谁打来的电话？",prompt:"先找出打电话的人。",sentence:writerExamples[0],pieces:["作家","我"],answer:"作家",
    hint:"me 表示电话打给了我。是谁打来的？",board:["The writer called me."],note:"给我打电话的那位作家住在附近。who 代指作家，作 called 的主语。"},
  {phase:3,kind:"choice",explanation:"receiver",title:"这次谁打的电话？",prompt:"留意 I 的位置。",sentence:writerExamples[1],pieces:["作家","我"],answer:"我",
    hint:"读读 I called。这里 I 和刚才的 me 有什么不同？",board:["I called the writer."],note:"我给那位作家打过电话，那位作家住在附近。I 是主语，who 作 called 的宾语。"},
  {phase:3,kind:"choice",title:"换回那本书",prompt:"which 在从句里作什么成分？",sentence:book,pieces:["主语","宾语"],answer:"宾语",
    hint:"还原成 I bought the book. 谁买了什么？",note:"I 是主语。which 指代书，作 bought 的宾语。"},
  {phase:3,kind:"choice",explanation:"omit",title:"先猜一猜，哪一句能省？",prompt:"只拿掉 who，保留其他词和原意。",sentence:writerExamples.join("\n"),
    pieces:["仅第一句","仅第二句","两句都可以","两句都不可以"],answer:"仅第二句",next:"动手验证",
    wordHints:{"两句都不可以":"第二句里的 I 还在吗？试着还原 I called the writer."},
    hint:"第一句里拿掉 who，谁来作 called 的主语？",note:"第一句中 who 是主语，不能直接省。第二句中 I 是主语，who 是宾语，可以省。"},
  {phase:3,explanation:"writer",title:"两个 who，都能拿掉吗？",prompt:"分别拿掉两句里的 who，看看谁给谁打电话。",sentence:"",kind:"omit",answer:"",hint:"",
    note:"第一句是作家打给我，who 作主语，不能直接省略。第二句是我打给作家，who 作宾语，可以省略。遮住整个从句和只删关系词是两回事。这里只讨论限定性定语从句。"},
  {phase:3,kind:"choice",explanation:"shelf",title:"这里的 which 能省吗？",prompt:"只删 which，其他词不变。",sentence:"The book which fell off the shelf is mine.",
    pieces:["能","不能"],answer:"不能",hint:"什么东西从架子上掉下来了？",board:["The book fell off the shelf."],note:"从架子上掉下来的那本书是我的。which 是 fell 的主语，不能直接省掉。"},
  {phase:3,kind:"word",explanation:"redundant",introAudio:"repeat",title:"同一本书，说了几次？",prompt:"待修改 · 保留 that，点掉重复的宾语。",sentence:"The book that I bought it is interesting.",
    guide:"单独说“我买了它”，可以用 it。放回定语从句里，that 已经指代了书。",answer:"it",corrected:"The book that I bought is interesting.",
    wordHints:{I:"I 说的是谁买书。找的是买了什么。"},hint:"保留 that，找 bought 后面也指这本书的词。",
    board:["The book I bought is interesting."],note:"that 已经作 bought 的宾语。即使省去 that，也不用补 it。"},
  {phase:3,kind:"word",explanation:"nurse",introAudio:"missing",title:"没有 who，我向谁道了谢？",prompt:"点出表示这个人的名词。",sentence:nurse,answer:"nurse",
    hint:"thanked 表示道谢，找一个表示人的名词。",board:["I thanked the nurse.","The nurse who I thanked smiled."],
    note:"把 who 补在 nurse 后面，就能看到它作 thanked 的宾语。所以原句省掉它也成立。"},
  {phase:3,title:"没看见关系词，也能找到从句吗？",prompt:"选出修饰 nurse 的整段文字。",sentence:nurse,kind:"span",answer:"I thanked",split:true,
    success:"找对了，这里省去了关系代词",longHint:"I thanked 描述护士。笑的是谁？把表示「笑」的动作留在主句里。",
    hint:"试着还原成 I thanked the nurse. 哪些词还留在句子里？",note:"我向那位护士道过谢，那位护士笑了。I 是从句主语，省略的是作 thanked 宾语的关系代词。可以在 nurse 后补回 who、whom 或 that。"},
  {phase:3,kind:"demo",title:"把描述放回去",prompt:"我今天早上道过谢的那位护士笑了。",board:["The nurse smiled.","The nurse  /  I thanked this morning  /  smiled."],
    sentence:"The nurse I thanked this morning smiled.",answer:"",hint:"",note:"先搭出主句，再把描述放在 nurse 后。this morning 紧跟 thanked，说明道谢的时间。",next:"换我来排"},
  {phase:3,kind:"order",explanation:"order",title:"按刚才的顺序排一句",prompt:"依次点词组。把 this morning 紧接在 thanked 后面。",sentence:"我今天早上道过谢的那位护士笑了。",
    pieces:["smiled.","this morning","The nurse","I thanked"],answer:"The nurse I thanked this morning smiled.",
    hint:"先搭出 The nurse smiled.，再把描述放到 nurse 后面。",note:"主句说护士笑了。中间的 I thanked this morning 说明是哪位护士。"},
  {phase:4,kind:"demo",explanation:"verb",title:"找出具体的变化",prompt:"票价已显著上涨。",board:["Ticket prices have increased."],sentence:"Ticket prices have significantly increased.",
    answer:"",hint:"",note:"have 和 increased 一起构成现在完成时。have 是助动词，increased 是实义动词，significantly 说明变化的程度。"},
  {phase:4,kind:"word",title:"票价翻了一番",prompt:"点出主句里的实义动词，只选一个词。",sentence:"The price of the tickets that we bought has doubled.",answer:"doubled",
    wordHints:{has:"has 和刚才的 have 一样，在这里是助动词。",bought:"买票的是我们。找表示价格变化的动词。"},
    hint:"哪些词表示翻了一番？其中哪个词说出了具体变化？",board:["The price of the tickets has doubled."],note:"主句中 has doubled 表示翻了一番。has 是助动词，doubled 是实义动词。"},
  {phase:4,explanation:"policy",title:"先找主句的动作",prompt:"点选主句谓语里的实义动词，只选一个词。",sentence:policy,gloss:"measures 措施 · introduced 推出 · significantly 显著地 · reduced 减少 · pollution 污染",kind:"word",answer:"reduced",
    success:"找对了，措施减少了污染",hint:"先从 The measures 读到 have，跳过对措施的描述。措施带来了什么结果？",
    wordHints:{
      introduced:"introduced 说的是政府做了什么。主句问的是这些措施给污染带来了什么变化。",
      have:"have 是助动词。再往后看，哪个动词表示具体的变化？",
      significantly:"significantly 表示变化的程度。它修饰的动词是哪一个？",
      pollution:"pollution 是受到影响的对象。措施让污染发生了什么变化？"
    },
    note:"主句谓语的动词部分是 have reduced，significantly 表示程度。introduced 描述政府过去做的事。"},
  {phase:4,explanation:"restore",title:"哪些词在描述措施？",prompt:"去年说的是推出措施的时间。选出完整的定语从句。",sentence:policy,gloss:"measures 措施 · introduced 推出 · significantly 显著地 · reduced 减少 · pollution 污染",kind:"span",answer:"that the government introduced last year",split:true,
    success:"拆对了，你保留了完整的主干",shortHint:"开头找对了。政府是什么时候推出措施的？把时间也带上。",longHint:"have 和 reduced 一起表示完成时，要留在主句里。",
    hint:"last year 说明推出措施的时间。have 属于主句。",note:"that 指代 measures，作 introduced 的宾语。把两层意思合起来，政府去年推出的措施已大幅减少了污染。"}
];
