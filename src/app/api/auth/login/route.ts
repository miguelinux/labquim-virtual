import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { signJwt } from "@/lib/jwt";
import { AUTH_COOKIE, authCookieOptions, toSafeUser } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";
import type { Role } from "@/lib/types";

// Rate limit simple en memoria (5 intentos / 2 min por email)
const attempts = new Map<string, { count: number; reset: number }>();

export async function POST(req: NextRequest) {
  try {
    await ensureSeed();
  } catch (e) {
    // Sin esto, un fallo de BD respondería 500 sin JSON y el
    // navegador lo mostraría como "Error de red".
    console.error("[login] No se pudo preparar la base de datos:", e);
    return NextResponse.json(
      { error: "Error interno al preparar la base de datos. Consulte los logs del servidor." },
      { status: 500 }
    );
  }
  try {
    const { email, password } = (await req.json()) as { email?: string; password?: string };
    if (!email || !password) {
      return NextResponse.json({ error: "Correo y contraseña requeridos" }, { status: 400 });
    }
    const key = email.toLowerCase().trim();
    const now = Date.now();
    const rec = attempts.get(key);
    if (rec && rec.count >= 5 && now < rec.reset) {
      return NextResponse.json(
        { error: "Demasiados intentos. Espere 2 minutos." },
        { status: 429 }
      );
    }

    const user = await db.user.findUnique({ where: { email: key } });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      attempts.set(key, {
        count: (rec && now < rec.reset ? rec.count : 0) + 1,
        reset: now + 2 * 60 * 1000,
      });
      await db.auditLog.create({
        data: { action: "LOGIN_FAILED", actorEmail: key, target: user ? user.id : null },
      });
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
    }
    if (!user.isActive) {
      return NextResponse.json(
        { error: "Cuenta desactivada. Contacte al administrador." },
        { status: 403 }
      );
    }

    attempts.delete(key);
    const token = signJwt({
      sub: user.id,
      email: user.email,
      name: user.fullName,
      role: user.role as Role,
    });

    await db.auditLog.create({
      data: { action: "LOGIN", actorId: user.id, actorEmail: user.email },
    });

    // El token viaja en el body (para Authorization: Bearer en el cliente,
    // inmune al bloqueo de cookies de terceros) Y en la cookie httpOnly.
    const res = NextResponse.json({ user: toSafeUser(user), token });
    res.cookies.set(AUTH_COOKIE, token, authCookieOptions(req, 8 * 3600));
    return res;
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
