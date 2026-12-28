import { notFound } from "next/navigation";
import ChapterReview from "@/components/ChapterReview";

export default function Preview(){
  if(process.env.NODE_ENV!=="development")notFound();
  return <main style={{padding:"24px clamp(14px,4vw,52px)"}}><ChapterReview/></main>;
}
