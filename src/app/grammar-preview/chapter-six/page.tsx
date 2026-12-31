import { notFound } from "next/navigation";
import LostPropertyReview from "@/components/LostPropertyReview";

export default function Preview(){
  if(process.env.NODE_ENV!=="development")notFound();
  return <main style={{padding:"24px clamp(14px,4vw,52px)"}}><LostPropertyReview/></main>;
}
