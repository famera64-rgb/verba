import {isReadingStep,checkReadingStep,type ReadingStep} from "@/lib/grammar/reading-workshop";
import {firstClassrooms} from "./FirstBoard";
import {secondClassrooms} from "./SecondBoard";
import {thirdClassrooms,type ThirdUnit} from "./ThirdBoard";
import {tenthClassrooms} from "./TenthBoard";
import type {TenthUnit} from "@/lib/grammar/tenth";
import {ninthClassrooms} from "./NinthBoard";
import type {NinthUnit} from "@/lib/grammar/ninth";
import {eighthClassrooms} from "./EighthBoard";
import type {EighthUnit} from "@/lib/grammar/eighth";
import {seventhClassrooms} from "./SeventhBoard";
import type {SeventhUnit} from "@/lib/grammar/seventh";
import {sixthClassrooms} from "./SixthBoard";
import type {SixthUnit} from "@/lib/grammar/sixth";
import {fifthClassrooms} from "./FifthBoard";
import type {FifthUnit} from "@/lib/grammar/fifth";
import {fourthClassrooms,type FourthUnit} from "./FourthBoard";
import type {FirstUnit} from "@/lib/grammar/first";
import type {PairStep} from "@/lib/grammar/practice";
import {wordTask,type WordTask} from "@/lib/grammar/selection";
import type { ComponentProps, ComponentType, ReactNode } from "react";
import type ClauseGuided from "./ClauseGuided";
import { phases as relativePhases, phaseStarts as relativeStarts, unitId, type Scene } from "@/lib/grammar/relative";
import { tenseId, tenseStarts, tenseTitle, tensePhases } from "@/lib/grammar/tense";
import TenseBoard,{tenseTracks,tenseChecks,tenseOverview,tenseReview} from "./TenseBoard";
import {questionsId,questionsTitle,questionsStarts,questionsPhases,questionSkills,questionsReview} from "@/lib/grammar/questions";
import {QuestionsBoard,questionTracks,questionChecks,questionsOverview} from "./QuestionsBoard";
import {SubjectBoard,subjectTracks,subjectOverview} from "./SubjectBoard";
import {subjectId,subjectTitle,subjectPhases,subjectStarts,subjectSkills,subjectReview,subjectChecks} from "@/lib/grammar/subject";

type Track=ComponentProps<typeof ClauseGuided>["track"] & {cues:{id:string;at:number}[]};
export type PracticeAudio=`${import("@/lib/grammar/advanced-index").AdvancedName}/${string}`|`second/${import("@/lib/grammar/second-tasks").SecondUnit}`|`third/${ThirdUnit}`|`fourth/${FourthUnit}`|`fifth/${FifthUnit}`|`sixth/${SixthUnit}`|`seventh/${SeventhUnit}`|`eighth/${EighthUnit}`|`ninth/${NinthUnit}`|`tenth/${TenthUnit}`;
export type ReadingProps={
  scene:ReadingStep;clip?:string;muted:boolean;
  done:()=>void;finishPrompt:()=>void;replay:()=>void;
};
type Guided={
  kind:"guided";
  Board:ComponentType<{phase:number;time:number;playing?:boolean;pause?:()=>void}>;
  questionInput?:(phase:number,step:number,value:string,choose:(v:string)=>void,locked:boolean)=>ReactNode;
  questionFrame?:(phase:number,input:ReactNode)=>ReactNode;
  tracks:Track[];
  checks:Record<number,(Scene & {scope?:string;followUp?:Scene})|ReadingStep>;
  Reading?:ComponentType<ReadingProps>;
  goal:string;
  overview:string;
  review:string[];
};
export type Card={title:string;examples:[string,string][];note:string;check?:Scene;after?:string};
export type Classroom={
  id:string;
  point?:string;
  basic?:FirstUnit;
  chapter:number;
  title:string;
  phases:string[];
  starts:number[];
  summary:(string|{heading:string;term?:string;rule:string;examples?:readonly (readonly [string,string])[]})[];
  skills:readonly {title:string;topics:readonly (readonly [number,string,number])[]}[];
  changed?:string;
  editionNote?:string;
  practice?:{
    Reference?:ComponentType;
    recording?:PracticeAudio;
    aids?:Record<number,Pick<Scene,"gloss"|"aside"|"wordHints">>;
    style?:"subject"|"questions"|"tense"|"relative";
    special?:Record<number,"rangeHead"|"transform"|"dialogue"|"double"|"remove"|"gloss"|"neutralOrder">;
    pairs?:Record<number,PairStep>;
    markRange?:boolean;
    selection?:Record<number,WordTask>;
    hint?:(index:number,choice:string,fallback:string|null)=>string|null;
  };
  presentation:Guided | {kind:"relative"} | {kind:"cards";cards:Card[]};
};

// The steps point to the explanation before each task, not the answer checkpoint.
const reviewSkills=[
  {title:"找到修饰对象",topics:[[0,"先找关系词指的是谁",0]]},
  {title:"拆出从句和主干",topics:[
    [1,"找准从句的起点和终点",5],[3,"把时间放回对应的动作旁",19],
    [6,"补回省略的关系词",17],[8,"区分助动词和实义动词",21],[9,"判断时间属于哪个动作",22]
  ]},
  {title:"判断关系词的用法",topics:[
    [2,"给从句保留一个主语",10],[4,"判断关系词能否省略",15],
    [5,"去掉重复的宾语",16],[7,"还原谁对谁做了什么",11]
  ]}
] as const;

const timeSkills=[
  {title:"判断这段时间是否已经结束",topics:[[0,"回顾过去的工作",1],[1,"从相识一直算到现在",1]]},
  {title:"区分累计经历和具体一次",topics:[[2,"从对话里读出时间",2],[3,"已经做完也可以统计次数",2],[4,"从累计次数说到其中一次",2]]}
] as const;


export const classrooms=new Map<string,Classroom>();
export function validateClassroom(course:Classroom, count:number, intro:number){
  const {starts,phases,presentation:p,skills,id}=course;
  const fail=(reason:string)=>{throw Error(id+" · "+reason);};
  if(phases.length!==starts.length+1||starts[0]!==0||starts.at(-1)!==intro||
    starts.some((v,i)=>!Number.isInteger(v)||(i>0&&v<=starts[i-1])))fail("课堂阶段与练习起点不匹配");
  const topics=skills.flatMap(group=>group.topics);
  for(const index of Object.keys(course.practice?.selection??{})){
    if(!Number.isInteger(+index)||+index<0||+index>=count)fail("点词练习编号不正确 "+index);
  }
  for(const [index,pair] of Object.entries(course.practice?.pairs??{})){
    if(!Number.isInteger(+index)||+index<0||+index>=count||!pair.choices.includes(pair.correct)
      ||!pair.label||!pair.nextLabel)fail("分步练习配置不完整 "+index);
  }
  if(topics.length!==count||new Set(topics.map(([i])=>i)).size!==count||
    topics.some(([i,,step])=>!Number.isInteger(i)||i<0||i>=count||!Number.isInteger(step)||step<0||step>=intro))
    fail("逐题回顾配置不完整");
  if(p.kind==="relative")return;
  if(starts.some((v,i)=>v!==i)||(p.kind==="guided"?p.tracks:p.cards).length!==intro)fail("缺少教学段落");
  if(p.kind==="guided"){
    for(const scene of Object.values(p.checks)){
      if(isReadingStep(scene)){
        if(!p.Reading)fail("缺少阅读互动");
        checkReadingStep(scene);
        continue;
      }
      for(const check of [scene,scene.followUp]){
        if(!check?.selection)continue;
        const target=wordTask(check.sentence,check.selection).locate(check.answer);
        const kept=check.selection.extend;
        if(!target||!["word","span"].includes(check.kind)||(check.kind==="word"&&target[0]!==target[1])||
          (kept&&(check.kind!=="word"||![kept[0]-1,kept[1]+1].includes(target[0]))))
          fail("无法选择指定答案 "+check.prompt);
      }
    }
    for(const track of p.tracks)for(const stop of track.checkpoints)
      if(!p.checks[Number(stop.step)])fail("缺少随堂互动 "+stop.step);
    for(const [i,,step] of topics)
      if(!p.tracks[step].cues.some(c=>c.id===p.review[i]))fail("找不到第 "+(i+1)+" 题的回看位置");
  }
}

const courses:Classroom[]=[
  ...firstClassrooms,
  ...secondClassrooms,
  ...thirdClassrooms,
  ...fourthClassrooms,
  ...fifthClassrooms,
  ...sixthClassrooms,
  ...seventhClassrooms,
  ...eighthClassrooms,
  ...ninthClassrooms,
  ...tenthClassrooms,
  {id:unitId,chapter:14,title:"定语从句",phases:relativePhases,starts:relativeStarts,
    presentation:{kind:"relative"},skills:reviewSkills,changed:"3",
    practice:{style:"relative",special:{5:"remove",9:"gloss"}},
    summary:["读句子时，先找被描述的名词，暂时遮住整段定语从句。读通主句后，再放回细节。","只省关系词时，先还原短句。本课这类限定性从句里，作主语不能直接省，作动词宾语可以省。"]},
  {id:tenseId,point:tenseId,chapter:11,title:tenseTitle,phases:tensePhases,starts:tenseStarts,
    presentation:{kind:"guided",Board:TenseBoard,tracks:tenseTracks,checks:tenseChecks,
      goal:"听小林讲同一段经历，看看她把时间算到了哪一天。",overview:tenseOverview+" · 5 道练习",review:tenseReview},
    skills:timeSkills,changed:"3、5",practice:{style:"tense",special:{2:"dialogue",4:"double"}},
    summary:["I’ve lived here for three years. 和 I lived there for three years. 都说了三年。for 只告诉你有多久，还要看这段居住经历是否持续到说话时。","I’ve been back twice. 每一趟旅行都已结束，次数却统计到现在。回忆去年五月那次具体的行程，用一般过去时。","How was the wedding? — I really enjoyed it. 前面已经交代了那场婚礼的时间，回答时不用重复。"]},
  {id:questionsId,point:"Q06",chapter:1,title:questionsTitle,phases:questionsPhases,starts:questionsStarts,
    presentation:{kind:"guided",Board:QuestionsBoard,tracks:questionTracks,checks:questionChecks,
      goal:"跟着米娅和她的朋友，学会用英语提问和简短回答。",overview:questionsOverview,review:questionsReview},
    skills:questionSkills,practice:{style:"questions",special:{2:"dialogue",3:"transform"}},
    summary:[
      {heading:"原句有 be，提到主语前",rule:"可以用 yes 或 no 回答的问题叫一般疑问句。原句用 am、is、are 时，把它移到主语前，句首大写，句末加问号。",
        examples:[["Mia *is* a student.","米娅是学生。"],["*Is* Mia a student?","米娅是学生吗？"]]},
      {heading:"用实义动词时，句首加 Do 或 Does",rule:"第三人称单数主语用 Does，I、you、we、they 和复数主语用 Do。后面的实义动词用原形。直接问米娅用 you，向朋友打听米娅时，Mia 可以换成 she。",
        examples:[["*Do* you like music?","你喜欢音乐吗？"],["*Does* Mia *like* music?","米娅喜欢音乐吗？likes 变回 like。"]]},
      {heading:"简答时，换到回答者的角度",rule:"先想清楚回答里用哪个代词，再配相应的 be 或 do、does。肯定用 Yes，否定用 No 并加上 not，也可以用缩写。",
        examples:[["Are *you* ready?","Yes, I am."],["*Do* they like reading?","Yes, they do."],["*Does* Leo like tennis?","No, he doesn’t."]]}
    ]},
  {id:subjectId,point:subjectId,chapter:3,title:subjectTitle,phases:subjectPhases,starts:subjectStarts,
    presentation:{kind:"guided",Board:SubjectBoard,tracks:subjectTracks,checks:subjectChecks,
      goal:"从一句简单的话开始，学会圈出完整主语，找到中心词。",overview:subjectOverview,review:subjectReview},
    skills:subjectSkills,changed:"5",practice:{style:"subject",special:{4:"rangeHead"}},
    summary:[
      {heading:"完整主语要读到哪里",rule:"在本课的陈述句里，先看开头说的是谁或什么。说明是哪一个、什么样的词也要一起读。读到开始介绍它的动作或情况，主语就结束了。",
        examples:[["*The girl in red* sings.","穿红衣服的女孩唱歌。in red 说明是哪一个女孩。"],["*The girl* is in red.","那个女孩穿着红衣服。这里介绍她的穿着。"]]},
      {heading:"中心词是这组词里最核心的名词",rule:"圈出完整主语，再想这一整组说的到底是什么。把说明细节的部分暂时遮住读一读，可以帮你核对。",
        examples:[["The *key* to these rooms is missing.","这些房间的钥匙不见了。不见的是钥匙，rooms 只说明它能开哪些房间。"]]}
    ]}
];
for(const course of courses){
  if(classrooms.has(course.id))throw Error("重复的互动课堂 "+course.id);
  classrooms.set(course.id,course);
}
