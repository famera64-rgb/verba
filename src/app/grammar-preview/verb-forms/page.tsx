import { notFound } from "next/navigation";
import VerbFormsPreview from "./VerbFormsPreview";

export default function Preview(){
  if(process.env.NODE_ENV!=="development")notFound();
  return <VerbFormsPreview/>;
}
