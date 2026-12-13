import { withModelAdmin } from "@/lib/auth";
import { publicModels, modelDraft } from "@/lib/platform-models";
export const dynamic = "force-dynamic";
export function GET() {
  return withModelAdmin(async () =>
    Response.json(publicModels(), { headers: { "Cache-Control": "private, no-store" } }),
  );
}
export function PUT(req: Request) {
  return withModelAdmin(async () => {
    try {
      modelDraft(await req.json(), true);
      return Response.json(publicModels());
    } catch {
      return Response.json(
        { error: "请检查模型和服务地址，更改地址后需重新输入密钥。" },
        { status: 400 },
      );
    }
  });
}
