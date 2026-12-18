import { withUserDb } from "@/lib/auth";
import { publicExamples, publicSenses, senseRelations } from "@/lib/learning-index";
import { getAuthDb } from "@/lib/db";
import { priorMeaning } from "@/lib/standard-zh";
import { approved } from "@/lib/lexicon";

export const dynamic = "force-dynamic";
export function GET(req:Request) {
  return withUserDb(async () => {
    const word = new URL(req.url).searchParams.get("word")?.trim().toLowerCase();
    const valid=word && word.length<=120 ? word : null;
    return Response.json({prior:valid?priorMeaning(getAuthDb(),valid):undefined,senses:valid ? publicSenses(valid) : [], relations:valid ? senseRelations(valid) : [],
      content:valid ? approved(valid) : null, examples:valid ? publicExamples(valid) : []},
      {headers:{"Cache-Control":"private, no-store"}});
  });
}
