import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuth, toSafeUser } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";

export async function GET(req: NextRequest) {
  try {
    await ensureSeed();
  } catch (e) {
    console.error("[me] No se pudo preparar la base de datos:", e);
    return NextResponse.json(
      { error: "Error interno al preparar la base de datos. Consulte los logs del servidor." },
      { status: 500 }
    );
  }
  const auth = await getAuth(req);
  if (!auth) return NextResponse.json({ user: null });
  const user = await db.user.findUnique({ where: { id: auth.sub } });
  if (!user || !user.isActive) return NextResponse.json({ user: null });
  return NextResponse.json({ user: toSafeUser(user) });
}
