import type { Classroom } from "@/components/grammarClassrooms";
import type { Question } from "@/lib/grammar/content";
import { selections } from "@/lib/grammar/relative";

export const course:Classroom={
  id:"A01-preview",point:"A01",chapter:1,title:"名词与动词",
  phases:["名词与动作动词","表示感受的动词","同一个词作名词和动词","在句中判断词类","课后练习","课堂回顾"],
  starts:[0,1,2,3,4],
  presentation:{kind:"cards",cards:[
    {title:"哪个词说的是小狗？",examples:[["Dogs run.","小狗们跑。"]],
      note:"Dogs 说的是狗，给动物起名字，这里是名词。run 说它们做什么，这里是动词。人和东西的名称也可以是名词。",
      check:{kind:"word",sentence:"Birds fly.",gloss:"鸟儿飞翔。",prompt:"点出表示动物名称的名词。",answer:"Birds",hint:"哪一个词说的是鸟？"},
      after:"Birds 是鸟，fly 说鸟做什么。"},
    {title:"喜欢也能用动词表达",examples:[["I like tea.","我喜欢茶。"]],
      note:"tea 是茶的名称。like 说的是我对茶的感受，也是动词。动词还可以表示状态，不一定是看得见的动作。",
      check:{kind:"word",sentence:"We love cats.",gloss:"我们喜爱猫。",prompt:"点出表示喜爱的动词。",answer:"love",hint:"cats 是猫。哪个词说的是我们的感受？"},
      after:"love 表示喜爱。看不见动作，也能找到动词。"},
    {title:"watch 每次都是手表吗？",examples:[["I have a watch.","我有一块手表。"],["I watch birds.","我观察鸟儿。"]],
      note:"第一句的 a watch 是一件东西，watch 是名词。第二句的 watch 在 I 后面，说明我做什么，是动词。把位置、形式和整句意思放在一起看。",
      check:{kind:"choice",sentence:"We walk home.\n我们步行回家。",pieces:["名词","动词"],prompt:"walk 在这里是哪一类词？",answer:"动词",hint:"是在给东西起名，还是说我们怎样回家？"},
      after:"walk 表示步行，是动词。换成 a walk（一次散步），walk 就是名词。"},
    {title:"遇到熟词，先想想整句的意思",examples:[["I have a watch.","我有一块手表。"],["I watch birds.","我观察鸟儿。"]],
      note:"先看它在给什么起名，还是在说明做什么、有什么感受或处于什么状态。再结合它前后的词和形式核对。"}
  ]},
  skills:[
    {title:"读懂词在句中的作用",topics:[[0,"找名称",0],[1,"找动作",0],[2,"找感受",1]]},
    {title:"结合前后文判断同形词",topics:[[3,"看 a 后面指什么",2],[4,"看谁在做什么",2]]}
  ],
  summary:["Dogs run. 中 Dogs 是名词，run 是动词。I like tea. 中的 like 表示喜欢，也是动词。",
    "a watch 指一块手表，I watch birds. 里的 watch 表示观察。先读懂整句，再看词在这里做什么。"]
};

function word(prompt:string,sentence:string,answer:string,hint:string,why:string):Question{
  const options=selections("word",sentence);
  if(!options.includes(answer)||new Set(options).size!==options.length)throw Error(sentence);
  return [prompt,sentence,options,options.indexOf(answer),hint,why,"word"];
}
export const questions:Question[]=[
  word("小猫们睡觉。点出表示动物名称的名词。","Cats sleep.","Cats","哪个词说的是谁在睡觉？","Cats 指猫，是名词。sleep 说它们在做什么。"),
  word("我们读书。点出表示动作的动词。","We read books.","read","想一想，我们对书做什么？","read 表示读，是动词。We 指我们，books 指书。"),
  word("他们喜欢苹果。点出表示感受的动词。","They like apples.","like","即使看不到动作，也可以想一想他们对苹果的感受。","like 表示喜欢，是动词。They 指他们，apples 指苹果。"),
  ["这里的 drink 是哪一类词？","I need a drink.\n我需要一杯饮料。",["动词","名词"],1,"a drink 说的是需要的东西，还是喝这个动作？","need 表示需要。a drink 指一杯饮料，这里的 drink 是名词。"],
  ["这里的 drink 是哪一类词？","We drink water.\n我们喝水。",["动词","名词"],0,"water 是水。我们对水做什么？","这里 drink 表示喝，是动词。water 才是喝的东西。"]
];
