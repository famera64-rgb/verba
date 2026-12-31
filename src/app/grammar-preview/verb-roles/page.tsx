import { notFound } from "next/navigation";
import { SecondLessonPreview } from "../Preview";

export default function Preview(){
  if(process.env.NODE_ENV!=="development")notFound();
  return <SecondLessonPreview unit="A07"/>;
}
