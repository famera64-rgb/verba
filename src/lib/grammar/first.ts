// Shared navigation and practice metadata. Assessment keys live in first-lessons.ts.
export const first={
  A01:{title:"名词与动词",goal:"读懂同一个词在不同句子里的作用。",cover:"watch 是手表，还是观察？",
    summary:["Dogs run. 中 Dogs 是名词，run 是动词。I like tea. 中 like 表示喜欢，也是动词。","a watch 指一块手表，I watch birds. 里的 watch 表示观察。把词放回句子，再看它的作用。"],
    topics:[["找名称",0],["找动作",0],["同形词作名词",2],["辨认表示感受的动词",1],["同形词作动词",2]]},
  Q01:{title:"be 的一般现在时",goal:"说身份和状态，选对 am、is、are。",cover:"说你和说她，用哪个词？",
    summary:["I am ready.　You are ready.　She is ready. 即使只对一个人说，you 也用 are。","Mia is ready.　Mia and Leo are ready. 把名字换成 she 或 they，再选词。"],
    topics:[["介绍自己",0],["当面说你",1],["换成名字",2],["说到几个人",2],["把两个人看成一组",2]]},
  Q02:{title:"主语与谓语入门",goal:"先找句子在说谁或什么，再找出完整谓语。",cover:"一句话，怎么分成两块？",
    summary:["Leo plays tennis. 主语是 Leo，整个谓语是 plays tennis。","The room is quiet. 没有动作也有主语。The room 是主语，is quiet 说明房间怎么样。"],
    topics:[["找全主语",0],["动作和内容",1],["没有动作的主语",2],["完整说出状态",2],["完整说出身份",2]]},
  Q03:{title:"动作与宾语",goal:"分清谁做动作、动作涉及什么，以及句中有没有宾语。",cover:"动词后面的词都是宾语吗？",
    summary:["Mia helps Leo. 米娅帮助谁？Leo 是宾语。","We read every day. 这里说的是多久读一次，没写读什么。句子没有宾语。"],
    topics:[["认出动词",0],["动作涉及谁",1],["圈全宾语",0],["没有宾语的句子",2],["分清时间和对象",2]]},
  Q04:{title:"一般现在时的实义动词",goal:"说平时的习惯，先看主语，再看动词怎么变。",cover:"说同一件事，为什么多了一个 s？",
    summary:["You walk home.　She walks home. 说你用原形，说她用三单形式。","She watches TV.　She studies English.　She plays tennis. 留意词尾和 y 前的字母。","She has a bike. 表示拥有，have 的三单形式是 has。"],
    topics:[["直接对你说",0],["换主语，保留 y",2],["watch 的变化",2],["辅音字母加 y",2],["have 和 has",3]]},
  Q05:{title:"一般现在时的否定",goal:"把肯定句改成否定句，选对帮手，找回原形。",cover:"怎么说米娅不累？",
    summary:["Mia is not tired. 原句有 am、is、are，就在后面加 not。","We do not like tea.　Mia does not like tea. 一般现在时的实义动词否定句，看主语选 do not 或 does not，后面用原形。"],
    topics:[["保留 am",0],["保留 are",4],["复数主语和动作",4],["找回动词原形",3],["复数主语和 have",3]]}
} as const;
export type FirstUnit=keyof typeof first;
export const firstUnits=Object.keys(first) as FirstUnit[];
export const classroomId=(unit:string)=>unit==="Q04"||unit==="Q05"?unit+"-v2":unit;

// Zero-based practice indexes replaced since the first interactive release.
export const revisedPractice:Partial<Record<FirstUnit,number>>={Q02:0,Q05:3};

export type PairStep={choices:string[];correct:string;hint:string;label:string};
export const pairedTasks:Partial<Record<FirstUnit,Record<number,PairStep>>>={
  Q04:{1:{choices:["plays","play","plaies"],correct:"play",hint:"My friends 可以换成 they。先判断需不需要三单形式。",label:"先给朋友们选词"}},
  Q05:{
    3:{choices:["does not","do not"],correct:"does not",hint:"My brother 可以换成 he。先选与他搭配的帮手。",label:"先选帮手"},
    4:{choices:["do not","does not"],correct:"do not",hint:"sisters 说的是多位姐妹，可以换成 they。",label:"先选帮手"}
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
      if(index===1)return selected.endsWith("plaies")?"第一空对了。第二空再看看 play 里 y 前的 a，是元音字母。":"第一空对了。My sister 可以换成 she，第二空该用哪种形式？";
      if(selected==="watchs")return "已经想到要变化了。回想 watch 变三单时，末尾要加几个字母？";
      if(selected==="flys")return "这里 y 前的 l 是辅音字母。想想 study 是怎样变化的。";
      break;
    case "Q05":
      if(index===0)return selected.startsWith("I not")?"保留 am 是对的。not 应该放在它的哪一边？":"原句里有 am，变否定时还要保留它。";
      if(index===2&&selected==="are not")return "原句的动词是 play。这里需要哪一个帮手？";
      if(index===3)return "前面的 does not 选对了。studies 的原形是什么？";
      if(index===4)return "前面的 do not 选对了。表示拥有的动词要用原形。";
  }
  return fallback;
}
