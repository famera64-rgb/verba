import { withUserDb } from "@/lib/auth";
import { publicExamples } from "@/lib/learning-index";
import { approved } from "@/lib/lexicon";

export const dynamic = "force-dynamic";
export function GET(req:Request) {
  return withUserDb(async () => {
    const word = new URL(req.url).searchParams.get("word")?.trim().toLowerCase();
    const valid=word && word.length<=120 ? word : null;
    return Response.json({content:valid ? approved(valid) : null, examples:valid ? publicExamples(valid) : []},
      {headers:{"Cache-Control":"private, no-store"}});
  });
}
