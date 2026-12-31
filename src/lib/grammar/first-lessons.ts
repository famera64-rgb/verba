import type { Lesson,Question } from "./content";
import { selections } from "./relative";
import { classroomId,first,firstUnits,pairedTasks,revisedPractice,type FirstUnit } from "./first";

const tasks:Record<FirstUnit,[string,string,string,string,string,string][]>={
  A01:[
    ["小猫们睡觉。点出表示动物名称的名词。","Cats sleep.","word","Cats","谁在睡觉？","小猫们睡觉。Cats 是猫的名称，sleep 说它们在做什么。"],
    ["我们读书。点出表示动作的动词。","We read books.","word","read","我们对书做什么？","我们读书。read 表示读，books 指读的东西。"],
    ["我需要一杯饮料。drink 是哪一类词？","I need a drink.","动词,名词","名词","a drink 指需要的东西，还是喝这个动作？","我需要一杯饮料。need 表示需要，a drink 指一杯饮料。这里的 drink 是名词。"],
    ["他们喜欢苹果。点出表示感受的动词。","They like apples.","word","like","想想他们对苹果的感受。","他们喜欢苹果。like 说的是喜欢，是动词。"],
    ["我们喝水。drink 是哪一类词？","We drink water.","动词,名词","动词","water 是水。我们对水做什么？","我们喝水。drink 表示喝，是动词。water 才是喝的东西。"],
  ],
  Q01:[
    ["我是一名学生。","I ___ a student.","are,am,is","am","正在介绍自己。","我是一名学生。说自己，I 配 am。"],
    ["你只对一位朋友说“你很友善”。","You ___ kind.","is,are,am","are","直接跟对方说话，开头用的是哪个词？","你很友善。单独对一个人说 you，也用 are。"],
    ["利奥很忙。","Leo ___ busy.","are,am,is","is","Leo 可以换成 he。","利奥很忙。说的是他，所以用 is。"],
    ["这些女孩是学生。","The girls ___ students.","are,is,am","are","说这几个女孩，可以把 The girls 换成哪个词？","这些女孩是学生。The girls 可以换成 they，用 are。"],
    ["安和本都累了。","Ann and Ben ___ tired.","am,is,are","are","把两个名字一起换成一个词。","安和本都累了。说的是他们，用 are。"],
  ],
  Q02:[
    ["女孩们跳舞。圈出主语。","Girls dance.","span","Girls","谁在跳舞？","女孩们跳舞。谁在跳舞？这里的主语只有一个词，就是 Girls。"],
    ["我们唱歌。圈出整个谓语。","We sing songs.","span","sing songs","我们做什么？把唱的内容也算上。","我们唱歌。We 是主语。唱什么也算在陈述里，整个谓语是 sing songs。"],
    ["这本书是新的。圈出主语。","The book is new.","span","The book","这句说什么东西是新的？","这本书是新的。说的是这本书，主语是 The book。"],
    ["安娜很开心。圈出整个谓语。","Anna is happy.","span","is happy","安娜怎么样？找全英文里的两个部分。","安娜很开心。is 和 happy 合起来才说出了她的状态。"],
    ["这个男孩是一名学生。圈出整个谓语。","The boy is a student.","span","is a student","说完这个男孩，剩下怎样介绍他的身份？","这个男孩是一名学生。The boy 是主语，整个谓语是 is a student。"],
  ],
  Q03:[
    ["女孩打开盒子。点出表示动作的动词。","The girl opens the box.","word","opens","什么词表示打开？","女孩打开盒子。表示打开的词是动词，盒子是打开的对象。"],
    ["本给安娜打电话。选出宾语。","Ben calls Anna.","Ben,Anna,没有宾语","Anna","给谁打电话？","本给安娜打电话。打电话找的是安娜，Anna 是宾语。"],
    ["男孩们洗车。圈出完整宾语。","The boys wash the car.","span","the car","他们洗什么？把表示这辆的词也算上。","男孩们洗车。wash 是洗，the car 是整个宾语。"],
    ["鸟儿飞翔。宾语是哪一项？","The birds fly.","The birds,没有宾语,fly","没有宾语","英文有没有说飞这个动作涉及什么对象？","鸟儿飞翔。句子说完飞这个动作就结束了，没有宾语。"],
    ["我们每天跳舞。宾语是哪一项？","We dance every day.","every day,dance,没有宾语","没有宾语","every day 回答的是什么问题？","我们每天跳舞。every day 说明多久跳一次，没有说动作涉及什么对象。这句没有宾语。"],
  ],
  Q04:[
    ["米娅和我每天走路回家。","Mia and I ___ home every day.","are walk,walk,walks","walk","把 Mia and I 换成一个代词。说的是一个人，还是两个人？","米娅和我每天走路回家。米娅和我，合起来就是我们。说我们平时做什么，动词用原形。"],
    ["我的朋友们每天玩游戏。我妹妹每天玩游戏。","My friends ___ games every day.\nMy sister ___ games every day.","plays,play,plaies","play / plays","friends 和 sister 各能换成谁？再看 y 前的字母。","朋友们用原形。说到妹妹，可以用她来代替，所以这里用三单形式。看 play 最后两个字母，A 和 Y。A 是元音字母，所以保留 Y，加 S。"],
    ["本每天看电视。","Ben ___ TV every day.","watchs,watches,watch","watches","Ben 换成 he 后，再看 watch 的末尾。","本每天看电视。Ben 是第三人称单数。watch 变成 watches。"],
    ["这只鸟每天飞翔。fly 表示飞。","The bird ___ every day.","fly,flys,flies","flies","The bird 是一只鸟。y 前面是 l。","这只鸟每天飞翔。主语是一只鸟，动词要用三单形式。看表示飞的这个词，最后的 Y 前面是辅音字母，所以把 Y 换成 I，再加 E、S。"],
    ["我们的老师有一只猫。","Our teacher ___ a cat.","has,have","has","our 是我们的。这里说有猫的是几位老师？","我们的老师有一只猫。说的是一位老师，have 要变成 has。"],
  ],
  Q05:[
    ["把“我饿了”改为“我不饿”。","I am hungry.","I not am hungry.,I am not hungry.,I do not hungry.","I am not hungry.","先把 am 留在原来的位置。","我不饿。保留 am，后面加 not。"],
    ["The girls are ready. 改成女孩们还没准备好。","The girls ___ ready.","do not,are not,does not","are not","原句 ready 前面是什么词？","女孩们还没准备好。把 not 放在 are 后面。"],
    ["My friends play football. 改成我的朋友们不踢足球。","My friends ___ play football.","are not,does not,do not","do not","先看 play，再把 My friends 换成 they。","我的朋友们不踢足球。主语可以换成 they，play 前用 do not。"],
    ["My brother studies music. 我哥哥学习音乐。改成否定句。","My brother ___ ___ music.","studies,study","does not / study","My brother 可以换成 he。选好帮手后再找原形。","我哥哥不学音乐。哥哥可以换成 he，用 does not，后面的动词要还原成 study。"],
    ["My sisters have a cat. 改成我的姐妹们没有猫。","My sisters ___ ___ a cat.","have,has","do not / have","sisters 是一位还是多位？原句的 have 要不要变？","我的姐妹们没有猫。姐妹们可以换成 they，用 do not。后面的 have 保持原形。"],
  ],
};

const starts={A01:4,Q01:4,Q02:4,Q03:4,Q04:5,Q05:6};
function lessonFor(unit:FirstUnit,previous=false):Lesson{
  const {title,goal}=first[unit];
  const rows=tasks[unit].slice();
  if(previous&&unit==="Q04")rows[0]=["你每天读书。","You ___ books every day.","reads,read","read","当面说你，用的是什么人称？","你每天读书。主语是 you，选原形 read。"];
  if(previous&&unit==="Q02")rows[0]=["这些女孩跳舞。圈出主语。","The girls dance.","span","The girls","说的是哪些人？","这些女孩跳舞。说的是这些女孩，The girls 是完整主语。"];
  if(previous&&unit==="Q05")rows[3]=["Ben studies French. 改成本不学法语。","Ben ___ ___ French.","studies,study","does not / study","Ben 可以换成 he。选好帮手后再找原形。","本不学法语。Ben 用 does not，后面的 studies 还原为 study。"];
  const questions=rows.map(([prompt,line,mode,key,hint,why],i):Question=>{
    const kind=mode==="span"||mode==="word"?mode:"choice";
    const choices=selections(kind,line,mode.split(","));
    const pair=pairedTasks[unit]?.[i];
    const options=pair?pair.choices.flatMap(a=>choices.map(b=>a+" / "+b)):choices;
    const answer=options.indexOf(key);
    if(answer<0||new Set(options).size!==options.length||pair&&!key.startsWith(pair.correct+" / "))throw Error(unit+" · "+prompt);
    return [prompt,line,options,answer,hint,why,kind];
  });
  const initial=unit===classroomId(unit)?1:2;
  const version=previous||revisedPractice[unit]===undefined?initial:unit==="Q04"?4:initial+1;
  return {id:classroomId(unit),unit:"互动课堂",title,goal,version,
    rule:"",examples:[],questions,intro:starts[unit],practice:questions.length};
}
export const firstLessons=firstUnits.map(unit=>lessonFor(unit));
export const priorFirst=firstUnits.flatMap(unit=>{
  const changed=revisedPractice[unit];
  return changed===undefined?[]:[{lesson:lessonFor(unit,true),changed}];
});
