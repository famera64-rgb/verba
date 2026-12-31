import {createElement,type ComponentType} from "react";
import {advancedChapters} from "@/lib/grammar/advanced-index";
import {chapterCases} from "@/lib/grammar/advanced-reviews";
import AdvancedReview from "./AdvancedReview";
import type { CourseRow } from "@/lib/grammar/engine";
import type { Point } from "@/lib/grammar/outline";
import { unitId } from "@/lib/grammar/relative";
import { classrooms } from "./grammarClassrooms";
import MeetingReview from "./MeetingReview";
import EquipmentReview from "./EquipmentReview";
import LibraryReview from "./LibraryReview";
import RoomReview from "./RoomReview";
import LostPropertyReview from "./LostPropertyReview";
import PicnicReview from "./PicnicReview";
import WeekendReview from "./WeekendReview";
import OpenDayReview from "./OpenDayReview";
import StationReview from "./StationReview";
import ChapterReview, {type ChapterReviewProps} from "./ChapterReview";

type ChapterPlan={
  chapter:number;
  // Keep the outline IDs even when several points share one existing interactive course.
  core:readonly string[];
  review?:{title:string;description:string;Screen:ComponentType<ChapterReviewProps>};
};

export const relativePoints=new Set(["F01","F02","F03","F04"]);
function advancedPlan({chapter,core}:typeof advancedChapters[number]):ChapterPlan{
  const story=chapterCases[chapter];
  // F01 anchors the complete lesson. F01–F04 also have four independent remedial readings.
  return {chapter,core:core.filter((id:string)=>id==="F01"||!relativePoints.has(id)),review:{
    title:story.chapter+"回顾",description:story.title+" · 约 2 分钟",
    Screen:(props:ChapterReviewProps)=>createElement(AdvancedReview,{...props,number:chapter})
  }};
}
export const chapterPlans:ChapterPlan[]=[
  {chapter:1,core:["A01","Q01","Q02","Q03","Q04","Q05","Q06"],
    review:{title:"第一章回顾",description:"帮班刊核稿 · 约 1 分钟",Screen:ChapterReview}},
  {chapter:2,core:["A02","A03","A04","A05","A06","A07","A08"],
    review:{title:"第二章回顾",description:"读留言找接站人 · 约 1 分钟",Screen:StationReview}},
  {chapter:3,core:["B01","B02","B03","B04","B05","B06","B07","B10"],
    review:{title:"第三章回顾",description:"开放日的第一位访客 · 约 1 分钟",Screen:OpenDayReview}},
  {chapter:4,core:["T01","T02","T03","T04","D01","T05","T06"],
    review:{title:"第四章回顾",description:"一次周末旅行 · 约 1 分钟",Screen:WeekendReview}},
  {chapter:5,core:["C01","R01","R02","C02","C03","C04","C06","R03"],
    review:{title:"第五章回顾",description:"准备一次班级野餐 · 约 1 分钟",Screen:PicnicReview}},
  {chapter:6,core:["R05","R06","R07","R08","R09","R10","R11","C09","R13"],
    review:{title:"第六章回顾",description:"失物招领 · 约 1 分钟",Screen:LostPropertyReview}},
  {chapter:7,core:["S01","S02","S03","S04","S05","K01","K02"],
    review:{title:"第七章回顾",description:"为英语社团选活动室 · 约 1 分钟",Screen:RoomReview}},
  {chapter:8,core:["S06","S07","S08","S09","C08","B09"],
    review:{title:"第八章回顾",description:"到图书馆取材料 · 约 1 分钟",Screen:LibraryReview}},
  {chapter:9,core:["S10","S11","S12","D09","S13"],
    review:{title:"第九章回顾",description:"演出前的设备检查 · 约 1 分钟",Screen:EquipmentReview}},
  {chapter:10,core:["M01","M02","Q09","Q11","Q13"],
    review:{title:"第十章回顾",description:"确认一次集合 · 约 1 分钟",Screen:MeetingReview}},
  ...advancedChapters.map(advancedPlan),
];

const finished=(row?:CourseRow):row is CourseRow&{status:"已完成"|"需要巩固"}=>row?.status==="已完成"||row?.status==="需要巩固";
const recent=(items:CourseRow[])=>items.filter(row=>row.status==="学习中").sort((a,b)=>b.updated-a.updated)[0];

export function grammarPath(rows:CourseRow[],points:Point[],plans=chapterPlans){
  const byPoint=new Map(rows.map(row=>[row.id,row]));
  for(const row of rows){
    const point=classrooms.get(row.id)?.point;
    if(point)byPoint.set(point,row);
  }
  const outline=new Map(points.map(p=>[p.id,p.chapter]));
  const electives=new Set<string>();
  const chapters=plans.map(({chapter,core,review})=>{
    const lessons=core.map(id=>outline.get(id)===chapter?byPoint.get(id==="F01"?unitId:id):undefined);
    for(const point of points){
      if(point.chapter===chapter&&(!core.includes(point.id)||relativePoints.has(point.id)))electives.add(point.id);
    }
    const unlocked=review&&lessons.length>0&&lessons.every(finished)?{...review,chapter,rows:lessons}:undefined;
    return {lessons,chapter,unlocked,progress:{done:lessons.filter(finished).length,total:core.length}};
  });
  // Do not send a beginner past a missing core lesson to an isolated sample class.
  const sequence=chapters.flatMap(c=>c.lessons);
  const gap=sequence.findIndex(row=>!row||row.status==="课程已更新");
  const ready=sequence.slice(0,gap<0?sequence.length:gap);
  // Stop at the first gap. Outside a planned chapter only its opening lesson is eligible.
  const afterChapter=(chapter:number)=>{
    const next=chapters.find(c=>c.chapter===chapter+1);
    const first=points.find(p=>p.chapter===chapter+1);
    const row=next?next.lessons.find(r=>!finished(r)):first&&byPoint.get(first.id);
    return row&&(row.status==="未开始"||row.status==="学习中")?row:undefined;
  };
  const recommended=recent(rows.filter(row=>!electives.has(classrooms.get(row.id)?.point??row.id)))??ready.find(row=>row?.status==="未开始")
    ??(gap<0&&chapters.length?afterChapter(chapters.at(-1)!.chapter):undefined)
    ??ready.find(row=>row?.status==="需要巩固")??ready.at(-1)??byPoint.get(unitId);
  // The 60 exam points have their own sequence. F01–F04 keep their four
  // independent text records. Taking the combined class never writes four passes.
  const examPoints=points.filter(p=>p.priority>0).sort((a,b)=>a.priority-b.priority);
  const exam=examPoints.map(p=>byPoint.get(p.id));
  const progressing=(row:CourseRow|undefined)=>row?.status==="未开始"||row?.status==="学习中";
  function remaining(items:(CourseRow|undefined)[],from=0){
    const row=items.slice(from).find(r=>!finished(r));
    return progressing(row)?row:undefined;
  }
  const examRows=exam.filter((r):r is CourseRow=>!!r);
  const examLead=recent(examRows)??remaining(exam)??examRows.find(r=>r.status==="需要巩固")??
    examRows.find(r=>r.status==="课程已更新")??examRows.at(-1);
  function nextExam(id:string){
    const extra=id===unitId;
    const index=extra?examPoints.findIndex(p=>p.id==="F01"):exam.findIndex(r=>r?.id===id);
    return index<0?undefined:remaining(exam,index+Number(!extra));
  }
  // An in-progress lesson takes priority at the training shortcut. Don't
  // jump over a missing lesson, or force an elective on a returning reader.
  const training=chapters.find(c=>c.chapter===24);
  const longLead=training&&(recent(training.lessons.filter((r):r is CourseRow=>!!r))??remaining(training.lessons));
  function nextAfter(id:string){
    for(const {lessons} of chapters){
      const index=lessons.findIndex(row=>row?.id===id);
      if(index<0)continue;
      return remaining(lessons,index+1);
    }
  }
  const reviewFor=(chapter:number)=>chapters.find(c=>c.chapter===chapter)?.unlocked;
  const progressFor=(chapter:number)=>chapters.find(c=>c.chapter===chapter)?.progress;
  return {byPoint,recommended,examLead,examPoints,nextExam,longLead,nextAfter,reviewFor,progressFor,electives,afterChapter};
}
