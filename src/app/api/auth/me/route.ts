import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({
    user,
    requireAuth: process.env.VERBA_REQUIRE_AUTH === "true",
  });
}
