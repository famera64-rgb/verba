import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getCurrentUser, clearSessionCookie } from "@/lib/auth";

export async function POST() {
  const expected = (await headers()).get("X-Verba-Account");
  const user = await getCurrentUser();
  if (expected && user && String(user.id) !== expected)
    return NextResponse.json(
      { error: "账号已切换" },
      { status: 401, headers: { "X-Verba-Session": "changed" } },
    );
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
