
export type SecondUnit="A02"|"A03";
type Exercise={
  prompt:string;sentence:string;options?:string[];answer:string;hint:string;why:string;
};
export const exercises:Record<SecondUnit,Exercise[]>={
  A02:[
    {prompt:"米娅的声音很清晰。她说话很清楚。",sentence:"Mia has a ___ voice.\nShe speaks ___.",
      options:["clear","clearly"],answer:"clear / clearly",
      hint:"第二句里，清楚说的是声音的特点，还是说话的方式？",why:"第一句描述声音的特点，名词前用形容词。第二句说明她说得怎么样，动词后用方式副词。"},
    {prompt:"这汤很好喝。选词补全这句话。",sentence:"The soup is ___.",options:["nicely","nice"],answer:"nice",
      hint:"你在评价汤，还是说某个动作做得如何？",why:"这里说的是汤怎么样。形容词 nice 放在 is 后面，说明汤的特点。"},
    {prompt:"点一下 carefully 说明的动作。",sentence:"She packed the cups carefully.",answer:"packed",
      hint:"想一想，她小心地做了什么？pack 是打包的意思。",why:"她小心地把杯子装好。小心的是打包这个动作，杯子是被装的东西。"},
    {prompt:"点一下 very 直接修饰的词。",sentence:"Tom walks very slowly.",answer:"slowly",
      hint:"汤姆走得怎么样？试着把“非常”后面的意思补全。",why:"汤姆走得很慢。slowly 说走得慢，very 说明有多慢。"},
    {prompt:"lovely 在这里是哪类词？neighbors 是邻居，lovely 是讨人喜欢的。",sentence:"The neighbors are lovely.",options:["副词","形容词"],answer:"形容词",
      hint:"这个词在说明谁的特点？",why:"邻居们很讨人喜欢。lovely 说的是邻居的特点，所以是形容词。"}
  ],
  A03:[
    {prompt:"Kim 对 Leo 说了这句话。I 指谁？",sentence:"I need a pen.",options:["Kim","Leo"],answer:"Kim",
      hint:"这是谁的原话？",why:"金说自己需要一支笔。说话的是金，所以这里的 I 指金。"},
    {prompt:"Leo 对 Kim 说了这句话。You 指谁？",sentence:"You can use this pen.",options:["Leo","Kim"],answer:"Kim",
      hint:"利奥在对谁说话？",why:"利奥让金用这支笔。这里的 you 指听他说话的金。"},
    {prompt:"请在第一句里点出第二句中 it 指的名词。",sentence:"Eva buys a ticket at the station. She puts it in her bag.",answer:"@3",
      hint:"伊娃在车站买了东西。她能把什么放进包里？",why:"伊娃在车站买票，把票放进包里。it 指那张票，车站只是地点。"},
    {prompt:"第二句里的 They 指谁？",sentence:"My parents have a dog.\nThey take it for a walk.",options:["My parents","a dog"],answer:"My parents",
      hint:"谁带着谁去散步？",why:"我父母养了一条狗。他们带狗散步。这里的 They 指我父母，狗是被带出去的。"},
    {prompt:"只看这两句，能确定累的是谁吗？",sentence:"Jack met Ben.\nHe was tired.",options:["Jack","Ben","还不能确定"],answer:"还不能确定",
      hint:"分别把两个名字放回第二句，意思都说得通吗？",why:"杰克遇到了本。其中一个人很累。两个人都有可能，只凭这两句还不能确定。"}
  ]
};
