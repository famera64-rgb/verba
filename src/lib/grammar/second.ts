import type {SecondUnit} from "./second-tasks";
import type {WordTask} from "./selection";
import type {PairStep} from "./practice";

export const secondUnits=["A02","A03"] as const satisfies readonly SecondUnit[];
export const secondPairs:Partial<Record<SecondUnit,Record<number,PairStep>>>={
  A02:{0:{choices:["clearly","clear"],correct:"clear",label:"先补全第一句",nextLabel:"再补全第二句",
    hint:"voice 是声音。第一句在描述什么样的声音？"}}
};
export const practiceSelection:Partial<Record<SecondUnit,Record<number,WordTask>>>={
  A03:{2:{scope:[0,6],linkFrom:9,breakBefore:7}}
};
export const second={
  A02:{title:"形容词与副词",cover:"开车小心，怎么夸她？",
    goal:"描述人和事物、表达动作方式或程度时，能自己选用形容词和副词。",
    topics:[["描述特点和动作方式",0,"driver"],["说明事物的状态",0,"room"],["跨过名词找动作",1,"asleep"],
      ["看程度落在哪个词上",2,"very"],["不靠词尾猜词类",3,"ending"]],
    summary:[
      {heading:"形容词",term:"Adjective",rule:"描述人或事物的特点、状态。常放在名词前，或跟在 be 等系动词后。",
        examples:[["a *quiet* room","一间安静的房间"],["The room is *quiet*.","房间很安静。"]]},
      {heading:"副词",term:"Adverb",rule:"方式副词说明动作怎么做，常放在动词或它的宾语后面。程度副词可以修饰形容词或另一个副词。",
        examples:[["drive *carefully*","小心地开车"],["close the door *quietly*","轻轻地关门"],["*very* quiet","非常安静"],["*very* quietly","非常轻地"]]},
      {heading:"词尾与用法",rule:"许多方式副词由形容词加 -ly 构成，如 careful → carefully。但 friendly（友好的）是形容词，fast 还可以一词两用。",
        examples:[["a *fast* runner","形容词，描述跑步的人"],["run *fast*","副词，说明跑得快"]]},
      {heading:"自己选词时",rule:"先找这个词在说明什么。问「什么样的人或事物」时想形容词，问「怎么做」或「到什么程度」时想副词。"}
    ]},
  A03:{title:"代词与指代",cover:"谁拿到了钥匙？",
    goal:"从两个人的对话开始，学会判断代词指谁、指什么，什么时候还不能确定。",
    topics:[["找到说话人",0,"handover"],["认清听话人",0,"key"],["找出前文的事物",1,"bike"],
      ["分清谁在做事",1,"boys"],["判断线索够不够",2,"mia"]],
    summary:["对话里，I 指说话的人，you 指听话的人。同一个人换个角色，用的代词也会变。",
      "故事里，跟着事情的经过找线索。别只选距离最近的名字。","如果换两个人都说得通，先别猜。读下去，看看有没有新线索。"]}
} as const;
