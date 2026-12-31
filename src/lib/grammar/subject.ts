import type {Scene} from "./relative";

export const subjectId="B01";
export const subjectTitle="主语边界与中心词";
export const subjectPhases=["认识句子中的主语","完整主语与中心词","确定主语的范围","位置短语在句中的作用","区分主语中的多个名词","从完整主语找到中心词","课后练习","课堂回顾"];
export const subjectStarts=[0,1,2,3,4,5,6];
export const subjectSkills=[
  {title:"找出完整主语",topics:[[0,"哪些词说明是哪一个人",2],[2,"分清是哪一本书和书在哪里",3]]},
  {title:"找出中心词",topics:[[1,"区分描述词和核心名词",1],[3,"分清多个名词的作用",4]]},
  {title:"一起判断范围和中心词",topics:[[4,"先圈完整主语，再找中心词",2]]}
] as const;
export const subjectReview=["cat","small","blue","key","noBe"];
export const subjectGloss=[
  "girl 女孩 · by the window 在窗边 · is reading 正在看书",
  "small 小的 · dog 狗 · under the table 在桌子下面 · is sleeping 正在睡觉",
  "cat 猫 · by the window 在窗边",
  "price 价格 · of ……的 · apples 苹果 · high 高的",
  "boys 男孩（复数） · by the door 在门边 · like 喜欢 · music 音乐"
];
export const boysSubject="The boys by the door";
export function rangeHint(value:string,short:string,long:string){
  if(!value.startsWith("The ")&&value!=="The")return "看一看句首。介绍的是谁或什么？别漏掉前面的 The。";
  return /\b(is|are|like)\b/.test(value)?long:short;
}
export function subjectHint(index:number,word:string,fallback:string){
  switch(index){
    case 0:return rangeHint(word,"哪些词还在说明是哪一个女孩？","is reading 一起说她在做什么。再看看主语在哪里结束。");
    case 1:return word==="table"?"桌子说明位置。正在睡觉的是什么动物？":word==="small"?"small 说明大小。小的是什么动物？":"找一找表示正在睡觉的动物的名词。";
    case 2:return rangeHint(word,"The 后面还有哪个词告诉我们说的是什么？","想想，从哪里开始介绍这只猫的位置？");
    case 3:return word==="apples"?"苹果的什么很高？把 of the apples 暂时遮住读一读。":"这里的 high 描述的是苹果的什么？";
    case 4:return word==="door"?"门是用来说明位置的。谁喜欢音乐？":"找找这个主语里表示人的名词。";
    default:return fallback;
  }
}
const dog="The dog by the door is sleeping.";
const walls="The color of the walls is white.";
export const subjectChecks:Record<number,Scene & {scope?:string}>={
  1:{kind:"span",sentence:dog,rangeFeedback:"bounds",answer:"The dog by the door",prompt:"圈出完整主语。先点开头，再点末尾。",
    gloss:"dog 狗 · by 在……旁边 · door 门 · sleep 睡觉",
    wordHints:{"dog by the door":"结尾找对了。开头的 The 也和 dog 一起作主语，要不要把它圈进来？",dog:"你找到了中心词。还要把前面的 The 和说明是哪只狗的词一起圈进来。"},
    hint:"哪只狗正在睡觉？把说明是哪只狗的词一起圈进来。",shortHint:"哪些词还在说明是哪一只狗？",longHint:"从哪里开始说它在做什么？把这部分留在主语外面。"},
  2:{kind:"word",sentence:dog,scope:"The dog by the door",answer:"dog",prompt:"在圈出的主语里，点一下中心词。",
    hint:"谁正在睡觉？找出表示这种动物的名词。",wordHints:{door:"门帮我们认出是哪一只。睡觉的是什么动物？",by:"by 在说明位置。什么动物在睡觉？"}},
  3:{kind:"span",sentence:"The blue bag is under the chair.",rangeFeedback:"bounds",answer:"The blue bag",prompt:"圈出完整主语。",
    gloss:"blue 蓝色的 · bag 包 · under 在……下面 · chair 椅子",
    wordHints:{bag:"找到了中心词。包前面还有哪些词说明是哪个包？","The blue":"读到这里，还不知道什么东西是蓝色的。","blue bag":"找对了颜色和物品。别漏掉开头的 The。"},
    hint:"什么在椅子下面？别漏掉前面的 The。",shortHint:"哪一个词告诉我们说的是什么？",longHint:"从哪里开始介绍包的位置？把这部分留在主语外面。"},
  4:{kind:"span",sentence:walls,rangeFeedback:"bounds",answer:"The color of the walls",prompt:"第一步，圈出完整主语。",
    gloss:"color 颜色 · of ……的 · walls 墙壁 · white 白色的",
    wordHints:{"color of the walls":"主语到 walls 结束是对的。再看看句首的 The。","The color":"什么的颜色？把说明这一点的词也圈进来。"},
    hint:"墙壁的什么是白色的？从句首开始找。",shortHint:"看看是谁的颜色，把这一部分也圈进来。",longHint:"is white 已经在说颜色怎么样了。"},
  5:{kind:"word",sentence:walls,scope:"The color of the walls",answer:"color",prompt:"第二步，点一下主语里的中心词。",
    wordHints:{walls:"这一整组指的是墙，还是墙的什么？"},
    hint:"of the walls 表示墙壁的。整组词说的是墙壁的什么？"}
};
