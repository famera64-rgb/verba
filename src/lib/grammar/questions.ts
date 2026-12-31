export const questionsId="Q06-v2";
export const questionsTitle="一般现在时的提问与简答";
export const questionsPhases=["一般疑问句与简答","用 be 提问和简答","用 do 提问和简答","用 does 提问和简答","根据原句选择问法","课后练习","课堂回顾"];
export const questionsStarts=[0,1,2,3,4,5];
export const questionSkills=[
  {title:"把 be 放到主语前，换位思考谁在回答",topics:[[0,"把陈述句变成问句",1],[1,"问你，答我",1]]},
  {title:"按主语选 do 或 does",topics:[[2,"两个人一起作主语",2],[3,"选择助动词，再把动词换回原形",4],[4,"用否定简答",3]]}
] as const;
export const questionsReview=["subject","ready","two","contrast","tennis"];
export const questionGloss=["at home　在家","hungry　饿的","apple　苹果 · apples　多个苹果","walk　步行 · to school　去学校 · every day　每天","coffee　咖啡"];
export const questionErrors=[
  ["原句的 is 不见了。提问时要把它放在哪里？","","原句有 is，还需要再加 does 吗？"],
  ["","用 I 表示自己是对的。I 和 am、is、are 中的哪一个搭配？","用 I 表示自己是对的。朋友是用 Are 还是 Do 问你的？","you 指对方。回答你自己的情况，应该用哪个词？"],
  ["说的是两个人。想想 they 和 do、does 中的哪一个搭配。","原句中用 like 表示喜欢。它需要哪一类助动词来提问？","","第一空对了。再看问句开头的助动词，简答用哪个词来对应？"],
  ["句首的 Does 已经选对了。后面的 walks 还需要保留 s 吗？",""],
  ["否定答对了。和 he 搭配的是 don’t 还是 doesn’t？","这个回答表示他喜欢咖啡。和题目说的情况一样吗？","否定答对了。朋友问的是 Is Tom 还是 Does Tom？",""],
];
