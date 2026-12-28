import type { ComponentType } from "react";
import type { CourseRow } from "@/lib/grammar/engine";
import type { Point } from "@/lib/grammar/outline";
import { unitId } from "@/lib/grammar/relative";
import { classrooms } from "./grammarClassrooms";
import ChapterReview, {type ChapterReviewProps} from "./ChapterReview";

type ChapterPlan={
  chapter:number;
  // Outline IDs, never versioned classroom IDs. Supplementary lessons stay in the directory.
  core:readonly string[];
  review?:{title:string;description:string;Screen:ComponentType<ChapterReviewProps>};
};

export const chapterPlans:ChapterPlan[]=[
  {chapter:1,core:["A01","Q01","Q02","Q03","Q04","Q05","Q06"],
    review:{title:"第一章回顾",description:"帮班刊核稿 · 约 1 分钟",Screen:ChapterReview}},
  {chapter:2,core:["A02","A03","A04","A05","A06","A07","A08"]},
];

const finished=(row?:CourseRow):row is CourseRow=>row?.status==="已完成"||row?.status==="需要巩固";
const recent=(items:CourseRow[])=>items.filter(row=>row.status==="学习中").sort((a,b)=>b.updated-a.updated)[0];

export function grammarPath(rows:CourseRow[],points:Point[],plans=chapterPlans){
  const byPoint=new Map(rows.map(row=>[row.id,row]));
  for(const row of rows){
    const point=classrooms.get(row.id)?.point;
    if(point)byPoint.set(point,row);
  }
  const outline=new Map(points.map(p=>[p.id,p.chapter]));
  const chapters=plans.map(({chapter,core,review})=>{
    const lessons=core.map(id=>outline.get(id)===chapter?byPoint.get(id):undefined);
    const unlocked=review&&lessons.length>0&&lessons.every(finished)?{...review,chapter,rows:lessons}:undefined;
    return {lessons,chapter,unlocked};
  });
  // Do not send a beginner past a missing core lesson to an isolated sample class.
  const sequence=chapters.flatMap(c=>c.lessons);
  const gap=sequence.findIndex(row=>!row||row.status==="课程已更新");
  const ready=sequence.slice(0,gap<0?sequence.length:gap);
  const recommended=recent(rows)??ready.find(row=>row?.status==="未开始")
    ??ready.find(row=>row?.status==="需要巩固")??ready.at(-1)??byPoint.get(unitId);
  const examLead=recent(rows.filter(row=>row.id===unitId||points.some(p=>p.priority&&byPoint.get(p.id)===row)))??byPoint.get(unitId);
  function nextAfter(id:string){
    for(const {lessons} of chapters){
      const index=lessons.findIndex(row=>row?.id===id);
      if(index<0)continue;
      const next=lessons[index+1];
      return next?.status==="未开始"||next?.status==="学习中"?next:undefined;
    }
  }
  const reviewFor=(chapter:number)=>chapters.find(c=>c.chapter===chapter)?.unlocked;
  return {byPoint,recommended,examLead,nextAfter,reviewFor};
}
