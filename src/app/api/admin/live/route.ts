import { withModelAdmin } from "@/lib/auth";
import { stats, saveConfig } from "@/lib/live-settings";
export function GET() {
  return withModelAdmin(async () => Response.json(stats()));
}
export function PUT(req: Request) {
  return withModelAdmin(async () => {
    try {
      saveConfig(await req.json());
      return Response.json(stats());
    } catch {
      return Response.json(
        {
          error: "请检查北京区空间 ID、密钥、音色及限额。更换空间需重填密钥，每日时长不能低于单次时长。",
        },
        { status: 400 },
      );
    }
  });
}
