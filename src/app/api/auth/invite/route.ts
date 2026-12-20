import { registration, checkInvite, InviteError } from "@/lib/beta";

export function GET() {
  return Response.json(
    { mode: registration() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: Request) {
  try {
    const body = await req.json();
    checkInvite(body?.invite);
    return GET();
  } catch (e) {
    return Response.json(
      { error: e instanceof InviteError ? e.message : "暂时无法验证" },
      { status: 400 },
    );
  }
}
