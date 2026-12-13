import { requireAuth } from "@/lib/session-policy";
import { NextResponse } from "next/server";
import { getCurrentUser, mayManageModels } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({
    user: user ? { ...user, canManageModels: mayManageModels(user) } : null,
    requireAuth,
  });
}
