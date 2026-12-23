import type { Explanation } from "./explanations";
// Shared interaction vocabulary. No assessment answer keys in this module.
export const unitId="relative-clauses";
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
  phase:number; title:string; prompt:string; sentence:string; kind:Interaction|"merge"|"omit";
  answer:string; hint:string; note:string; split?:boolean;
  guide?:string;success?:string;shortHint?:string;longHint?:string;next?:string;
  explanation?:Explanation;wordHints?:Record<string,string>;
};
export const phases=["看懂定语从句","找到修饰对象","拆出主干","关系词的去留","长句挑战","课后练习","课堂回顾"];
export const scenes:Scene[]=[
  {phase:0,title:"看懂定语从句",prompt:"",sentence:"",kind:"merge",answer:"",hint:"",note:""},
  {phase:1,title:"谁住在隔壁？",prompt:"点出 who 指代的那个名词。",sentence:neighbor,kind:"word",answer:"woman",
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
    note:"被描述的名词叫作先行词。这里的 woman 就是先行词，后面那段话告诉我们是哪一位女士。"},
  {phase:2,explanation:"neighbor",title:"哪一段说明她是哪位女士？",prompt:"从 who 开始，选到「住在隔壁」结束。",sentence:neighbor,kind:"span",answer:"who lives next door",split:true,
    guide:"先把描述这位女士的部分单独拿出来，看看剩下的词能不能说清楚她的职业。",
    success:"拆对了，主句说她是医生",next:"换一句试试",shortHint:"开头找对了。next door 合在一起表示「在隔壁」，要把地点也选完整。",
    longHint:"开头找对了。is a doctor 说的是她的职业，试着把这部分留在主句里。",
    hint:"先找到 who，再看哪几个词表示「住在隔壁」。",note:"住在隔壁的那位女士是医生。去掉从句，主句依然完整，但少了识别她的线索。"},
  {phase:2,explanation:"tickets",title:"换你来，找出完整的定语从句",prompt:"想一想，买的是什么？上涨的又是什么？",sentence:"The price of the tickets that we bought went up.",kind:"span",answer:"that we bought",split:true,
    success:"拆对了，上涨的是票价",longHint:"开头找对了。went up 表示「上涨」，想想它说的是票价还是买票的动作。",
    shortHint:"that 后面是谁做了什么？把表示「买」的动词也带上。",hint:"把「我们买了票」还原成 We bought the tickets. 再找描述 tickets 的部分。",
    note:"我们买的那些票涨价了。that we bought 修饰 tickets。主句的核心是 The price went up，别把 went up 一起划走。"},
  {phase:3,explanation:"writer",title:"两个 who，都能拿掉吗？",prompt:"分别拿掉两句里的 who，看看谁给谁打电话。",sentence:"",kind:"omit",answer:"",hint:"",
    note:"第一句是作家打给我，who 作主语，不能直接省略。第二句是我打给作家，who 作宾语，可以省略。这里只讨论限定性定语从句，逗号隔开的补充说明不能照搬这个规则。"},
  {phase:3,title:"没看见关系词，也能找到从句吗？",prompt:"选出修饰 nurse 的整段文字。",sentence:"The nurse I thanked smiled.",kind:"span",answer:"I thanked",split:true,
    success:"找对了，这里省去了关系代词",longHint:"I thanked 描述护士。笑的是谁？把表示「笑」的动作留在主句里。",
    hint:"试着还原成 I thanked the nurse. 哪些词还留在句子里？",note:"我道谢的那位护士笑了。I 是从句主语，省略的是作 thanked 宾语的关系代词。可以在 nurse 后补回 who、whom 或 that。"},
  {phase:4,explanation:"policy",title:"先找整句话的动作",prompt:"点选主句谓语里的实义动词，只选一个词。",sentence:policy,kind:"word",answer:"reduced",
    success:"找对了，措施减少了污染",hint:"先从 The measures 读到 have，跳过对措施的描述。措施带来了什么结果？",
    wordHints:{
      introduced:"introduced 说的是政府做了什么。主句问的是这些措施给污染带来了什么变化。",
      have:"have 是助动词。再往后看，哪个动词表示具体的变化？",
      significantly:"significantly 表示变化的程度。它修饰的动词是哪一个？",
      pollution:"pollution 是受到影响的对象。措施让污染发生了什么变化？"
    },
    note:"主句谓语的动词部分是 have reduced，significantly 表示程度。introduced 描述政府过去做的事。"},
  {phase:4,title:"哪些词在描述措施？",prompt:"完整选出定语从句，保留主句里的程度副词。",sentence:policy,kind:"span",answer:"that the government introduced last year",split:true,
    success:"拆对了，你保留了完整的主干",shortHint:"开头找对了。政府是什么时候推出措施的？把时间也带上。",longHint:"have 和 reduced 一起表示完成时，要留在主句里。",
    hint:"last year 说明推出措施的时间。have 属于主句。",note:"that 指代 measures，作 introduced 的宾语。把两层意思合起来，政府去年推出的措施已大幅减少了污染。"}
];
