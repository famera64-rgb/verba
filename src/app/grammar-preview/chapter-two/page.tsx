import { notFound } from "next/navigation";
import StationReview from "@/components/StationReview";

export default function Preview(){
  if(process.env.NODE_ENV!=="development")notFound();
  return <main style={{padding:"24px clamp(14px,4vw,52px)"}}><StationReview/></main>;
}
