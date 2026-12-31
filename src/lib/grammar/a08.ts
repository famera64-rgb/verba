export const practiceA08={0:{},1:{},4:{}};

export const lessonA08={
  steps:5,title:"限定与非限定动词",cover:["Finite & non-finite verbs","同样是跑步，","哪个词会变？"],
  goal:"读懂简单肯定句，找出承担时态的动词，分清它和非限定形式。",
  topics:[["辨认承担时态的词",1,"keep"],["辨认非限定形式",2,"waiting"],["用时间变化验证",3,"same"],
    ["辨认没有词尾变化的动词",3,"sam"],["在新句子里找到限定动词",2,"reading"]],
  summary:[
    {heading:"限定动词承担时态",term:"Finite verb",rule:"在这类简单肯定句中，先找出动词。试着让主语保持不变，把现在的事换到过去，看哪个动词的形式体现了时态的变化。",
      examples:[["They *are* running.","他们现在正跑着。"],["They *were* running.","他们当时正跑着。were 是这里 are 对应的过去式。"]]},
    {heading:"非限定形式不独立承担时态",term:"Non-finite form",rule:"在 be 加 -ing 形式的组合里，be 帮助表达动作正在进行，也承担时态。后面的 -ing 形式说明动作，本身不区分现在和过去。",
      examples:[["We were *waiting*.","我们当时正在等。waiting 表示动作，were 体现过去。"]]},
    {heading:"换主语，写法可能不变",rule:"表示习惯的句子里，实义动词可以自己承担一般现在时。拼写和原形相同，依然可以是限定动词。",
      examples:[["I *run* every day.","我每天都跑步。"],["They *run* every day.","他们每天都跑步。主语换了，run 的写法相同。"],["They *ran* every day.","他们那时每天都跑步。换成过去，run 变成 ran。"]]}
  ]
} as const;
