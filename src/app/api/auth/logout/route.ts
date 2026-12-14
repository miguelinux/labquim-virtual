import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuth, AUTH_COOKIE, authCookieOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const auth = await getAuth();
  if (auth) {
    await db.auditLog.create({
      data: { action: "LOGOUT", actorId: auth.sub, actorEmail: auth.email },
    });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE, "", authCookieOptions(req, 0));
  return res;
}
