import { withModelAdmin } from "@/lib/auth";
import {
  publicModels,
  modelDraft,
  addPlatformProvider,
  removePlatformProvider,
} from "@/lib/platform-models";
import type { ProviderId } from "@/lib/types";

export const dynamic = "force-dynamic";

export function GET() {
  return withModelAdmin(async () =>
    Response.json(publicModels(), { headers: { "Cache-Control": "private, no-store" } }),
  );
}

export function POST(req: Request) {
  return withModelAdmin(async () => {
    try {
      const body = (await req.json()) as { providerId?: ProviderId };
      if (!body.providerId) throw Error("请选择要添加的模型服务");
      return Response.json(addPlatformProvider(body.providerId));
    } catch (err) {
      return Response.json(
        { error: err instanceof Error ? err.message : "添加模型服务失败" },
        { status: 400 },
      );
    }
  });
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

export function DELETE(req: Request) {
  return withModelAdmin(async () => {
    try {
      const body = (await req.json()) as { providerId?: ProviderId };
      if (!body.providerId) throw Error("缺少模型编号");
      return Response.json(removePlatformProvider(body.providerId));
    } catch (err) {
      return Response.json(
        { error: err instanceof Error ? err.message : "移除模型服务失败" },
        { status: 400 },
      );
    }
  });
}
