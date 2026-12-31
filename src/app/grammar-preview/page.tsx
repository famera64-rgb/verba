import { notFound } from "next/navigation";
import Preview, { RecordedPreview } from "./Preview";
import AdvancedReview from "@/components/AdvancedReview";
import { advancedChapters } from "@/lib/grammar/advanced-index";
import { lessons } from "@/lib/grammar/content";

export default async function GrammarPreview({searchParams}:{searchParams:Promise<{lesson?:string;review?:string}>}){
  if(process.env.NODE_ENV!=="development")notFound();
  const {lesson,review}=await searchParams;
  if(review){
    const chapter=advancedChapters.find(c=>String(c.chapter)===review);
    if(!chapter)notFound();
    return <main style={{padding:"24px clamp(14px,4vw,52px)"}}><AdvancedReview number={chapter.chapter}/></main>;
  }
  if(lesson){
    const item=lessons.find(row=>row.unit==="互动课堂"&&row.id===lesson);
    if(!item)notFound();
    return <RecordedPreview key={item.id} unit={item.id} questions={item.questions}/>;
  }
  return <Preview/>;
}
