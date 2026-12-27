import {firstClassrooms} from "./FirstBoard";
import type {FirstUnit} from "@/lib/grammar/first";
import type { ComponentProps, ComponentType } from "react";
import type ClauseGuided from "./ClauseGuided";
import { phases as relativePhases, phaseStarts as relativeStarts, unitId, type Scene } from "@/lib/grammar/relative";
import { tenseId, tenseStarts, tenseTitle, tensePhases } from "@/lib/grammar/tense";
import TenseBoard,{tenseTracks,tenseChecks,tenseOverview,tenseReview} from "./TenseBoard";
import {questionsId,questionsTitle,questionsStarts,questionsPhases,questionSkills,questionsReview} from "@/lib/grammar/questions";
import {QuestionsBoard,questionTracks,questionChecks,questionsOverview} from "./QuestionsBoard";
import {SubjectBoard,subjectTracks,subjectOverview} from "./SubjectBoard";
import {subjectId,subjectTitle,subjectPhases,subjectStarts,subjectSkills,subjectReview,subjectChecks} from "@/lib/grammar/subject";

type Track=ComponentProps<typeof ClauseGuided>["track"] & {cues:{id:string;at:number}[]};
type Guided={
  kind:"guided";
  Board:ComponentType<{phase:number;time:number}>;
  tracks:Track[];
  checks:Record<number,Scene & {scope?:string}>;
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
  summary:string[];
  skills:readonly {title:string;topics:readonly (readonly [number,string,number])[]}[];
  changed?:string;
  practice?:{style:"subject"|"questions"|"tense"|"relative";special?:Record<number,"rangeHead"|"transform"|"dialogue"|"double"|"remove"|"gloss">};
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
  if(topics.length!==count||new Set(topics.map(([i])=>i)).size!==count||
    topics.some(([i,,step])=>!Number.isInteger(i)||i<0||i>=count||!Number.isInteger(step)||step<0||step>=intro))
    fail("逐题回顾配置不完整");
  if(p.kind==="relative")return;
  if(starts.some((v,i)=>v!==i)||(p.kind==="guided"?p.tracks:p.cards).length!==intro)fail("缺少教学段落");
  if(p.kind==="guided"){
    for(const track of p.tracks)for(const stop of track.checkpoints)
      if(!p.checks[Number(stop.step)])fail("缺少随堂互动 "+stop.step);
    for(const [i,,step] of topics)
      if(!p.tracks[step].cues.some(c=>c.id===p.review[i]))fail("找不到第 "+(i+1)+" 题的回看位置");
  }
}

const courses:Classroom[]=[
  ...firstClassrooms,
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
    summary:["先看原句。Leo is tired. 把 is 放到 Leo 前面，就能问 Is Leo tired?","直接问米娅，Do you like music? 向朋友打听米娅，Does Mia like music? 用 do 或 does 帮忙提问，后面的实义动词用原形。","简答时想想说的是谁。Are you ready? — Yes, I am.　Does Leo like tennis? — No, he doesn’t."]},
  {id:subjectId,point:subjectId,chapter:3,title:subjectTitle,phases:subjectPhases,starts:subjectStarts,
    presentation:{kind:"guided",Board:SubjectBoard,tracks:subjectTracks,checks:subjectChecks,
      goal:"从一句简单的话开始，学会圈出完整主语，找到中心词。",overview:subjectOverview,review:subjectReview},
    skills:subjectSkills,changed:"5",practice:{style:"subject",special:{4:"rangeHead"}},
    summary:["先想这句话说的是谁或什么。The boy by the window likes music. 完整主语到 window 结束，中心词是 boy。","再看从哪里开始介绍它的情况。The book is on the desk. 这里是在说书在哪里，主语只有 The book。"]}
];
for(const course of courses){
  if(classrooms.has(course.id))throw Error("重复的互动课堂 "+course.id);
  classrooms.set(course.id,course);
}
