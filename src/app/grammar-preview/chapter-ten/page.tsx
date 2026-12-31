import { notFound } from "next/navigation";
import MeetingReview from "@/components/MeetingReview";

export default function Preview(){
  if(process.env.NODE_ENV!=="development")notFound();
  return <main style={{padding:"24px clamp(14px,4vw,52px)"}}><MeetingReview/></main>;
}
