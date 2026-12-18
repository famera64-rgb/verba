import { enrollmentEnabled, identity } from "@/lib/enrollment";
import { requireAuth } from "@/lib/session-policy";
import { NextResponse } from "next/server";
import { getCurrentUser, mayManageModels } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({
    user: user ? { ...user, firstUse:identity(user.id), canManageModels: mayManageModels(user) } : null,
    requireAuth, enrollmentEnabled,
  },{headers:{"Cache-Control":"private, no-store"}});
}
