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

// Existing v2 practice attempts start at 25. Chapters can change without renumbering answers.
export const introSteps=25;
export const phaseStarts=[0,1,8,10,21, introSteps];
export const phases=["定语从句修饰的名词","定语从句在句中的位置","从长句中找出主句","关系代词的省略条件","拆读含定语从句的长句","课后练习","课堂回顾"];
export const policyParts=["The measures","that the government introduced last year","have significantly reduced pollution."] as const;
export const policy=policyParts.join(" ");
export const policyGloss="measures 措施 · introduced 推出 · significantly 显著地 · reduced 减少 · pollution 污染";
export const ticketSentence="The price of the tickets that we bought went up.";
export type Scene={
  // Supply word only when the spelling stays hidden until the answer (e.g. hour).
  listening?:{word?:string;cue:string;mutedReview?:string};
  speakers?:string[];
  keepLines?:boolean;
  selection?:import("./selection").WordTask;
  kind:Interaction|"insert";prompt:string;sentence:string;answer:string;hint:string;
  rangeFeedback?:"bounds";
  aside?:string;
  pieces?:string[];shortHint?:string;longHint?:string;wordHints?:Record<string,string>;remove?:boolean;gloss?:string;
};
// Named checks belong to the lesson, not the historical numbered progress slots.
export type CheckpointId=number|"measures";
export const interactions:Record<CheckpointId,Scene>={
  measures:{kind:"word",sentence:policyParts[0]+" "+policyParts[2],answer:"measures",
    prompt:"政府推出了什么？点一下上面句子里的名词。",hint:"政府推出了某样东西，用来减少污染。找出那个东西。",
    wordHints:{pollution:"pollution 是被减少的污染。政府推出了什么来减少污染？"}},
  1:{kind:"insert",sentence:"The book is interesting.",prompt:"把 that I bought 放进句子。点一下合适的位置。",answer:"book",
    hint:"这段话要说明是哪本书。找到 book，把描述紧跟在它后面。"},
  7:{kind:"span",sentence:"The book which I bought is interesting.",prompt:"哪一段说明是哪本书？划出完整的从句。",answer:"which I bought",
    hint:"从 which 开始，把我买书的动作也带上。",shortHint:"再往后读，买的动作也属于描述。",longHint:"书怎么样，是主句要说的。把 is interesting 留在外面。"},
  8:{kind:"word",sentence:ticketSentence,prompt:"我们买了什么？点一下原句中对应的名词。",answer:"tickets",
    hint:"想一想，买完以后，你手里拿到的是什么？",wordHints:{price:"price 是价格。我们付了钱，买到的是什么呢？"}},
  9:{kind:"word",sentence:"The price of the tickets went up.",prompt:"究竟是什么涨了？点出表示它的名词。",answer:"price",
    hint:"看看 of 前面的名词。",wordHints:{tickets:"我们买的是票。票的什么发生了变化？",went:"went up 表示上涨，再看是什么涨了。"}},
  11:{kind:"choice",sentence:"The writer who I called lives nearby.",pieces:["主语","宾语"],prompt:"who 在从句里作什么成分？",answer:"宾语",
    hint:"还原成 I called the writer. 谁是打电话的人，谁是接电话的对象？"},
  15:{kind:"choice",sentence:"The book which fell off the shelf is mine.",prompt:"只删 which，意思和其他词都不变，可以吗？",pieces:["可以","不可以"],answer:"不可以",
    hint:"把 which 遮住，看看 fell 在从句里还有主语吗？"},
  16:{kind:"word",sentence:"The book that I bought it is interesting.",prompt:"保留 that，点掉重复的宾语。",answer:"it",remove:true,
    hint:"that 已经代替了书。bought 后面还有哪个词也指这本书？"},
  23:{kind:"word",sentence:policy,gloss:policyGloss,prompt:"点出主句里的实义动词，只选一个词。",answer:"reduced",
    hint:"措施使污染发生了什么变化？",wordHints:{introduced:"这是政府做的事。再找措施带来的变化。",have:"have 是助动词，后面哪个词说明了具体变化？",significantly:"它说明变化的程度，找一找发生了什么变化。"}},
  24:{kind:"span",sentence:policy,gloss:policyGloss,prompt:"完整划出描述措施的从句。去年是政府推出措施的时间。",answer:"that the government introduced last year",
    hint:"从 that 开始，找到政府推出措施的时间。",shortHint:"政府什么时候推出的措施？把时间也带上。",longHint:"have 和 reduced 都属于主句。"}
};
