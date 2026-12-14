// ============================================================
// POST /api/auth/register — auto-registro público de ALUMNOS.
// Los roles ADMIN/TEACHER se crean únicamente desde el panel
// del administrador. Al registrarse, la sesión se inicia
// automáticamente (cookie httpOnly adaptada al entorno).
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { signJwt } from "@/lib/jwt";
import { AUTH_COOKIE, authCookieOptions, toSafeUser } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";

// Rate limit por IP: 8 registros / 10 min
const attempts = new Map<string, { count: number; reset: number }>();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTROL_RE = /^[A-Za-z0-9]{6,12}$/;

export async function POST(req: NextRequest) {
  try {
    await ensureSeed();
  } catch (e) {
    console.error("[register] No se pudo preparar la base de datos:", e);
    return NextResponse.json(
      { error: "Error interno al preparar la base de datos. Consulte los logs del servidor." },
      { status: 500 }
    );
  }

  // ---- Rate limit por IP ----
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "local";
  const now = Date.now();
  const rec = attempts.get(ip);
  if (rec && rec.count >= 8 && now < rec.reset) {
    return NextResponse.json(
      { error: "Demasiados registros desde esta red. Intente más tarde." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      email?: string;
      fullName?: string;
      password?: string;
      confirmPassword?: string;
      controlNumber?: string;
      career?: string;
      group?: string;
    };

    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";
    const controlNumber = body.controlNumber?.trim() ?? "";
    const career = body.career?.trim() ?? "";
    const group = body.group?.trim() ?? "";

    // ---- Validaciones ----
    if (!fullName || fullName.length < 5 || !fullName.includes(" ")) {
      return NextResponse.json(
        { error: "Ingrese su nombre completo (nombre y apellidos)." },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Correo electrónico inválido." }, { status: 400 });
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return NextResponse.json(
        { error: "La contraseña requiere mínimo 8 caracteres, con letras y números." },
        { status: 400 }
      );
    }
    if (body.confirmPassword !== undefined && body.confirmPassword !== password) {
      return NextResponse.json({ error: "Las contraseñas no coinciden." }, { status: 400 });
    }
    if (!CONTROL_RE.test(controlNumber)) {
      return NextResponse.json(
        { error: "Número de control inválido (6 a 12 caracteres alfanuméricos)." },
        { status: 400 }
      );
    }
    if (!career) {
      return NextResponse.json({ error: "Seleccione su carrera." }, { status: 400 });
    }
    if (!group) {
      return NextResponse.json({ error: "Seleccione o escriba su grupo." }, { status: 400 });
    }

    const exists = await db.user.findUnique({ where: { email } });
    if (exists) {
      attempts.set(ip, {
        count: (rec && now < rec.reset ? rec.count : 0) + 1,
        reset: now + 10 * 60 * 1000,
      });
      return NextResponse.json(
        { error: "Este correo ya tiene una cuenta. Inicie sesión o contacte al administrador." },
        { status: 409 }
      );
    }

    const controlExists = await db.user.findFirst({
      where: { controlNumber, role: "STUDENT" },
    });
    if (controlExists) {
      return NextResponse.json(
        { error: "Ya existe una cuenta con ese número de control." },
        { status: 409 }
      );
    }

    const user = await db.user.create({
      data: {
        email,
        fullName,
        role: "STUDENT",
        passwordHash: hashPassword(password),
        controlNumber,
        career,
        group: group.toUpperCase(),
        mustChangePw: false,
      },
    });

    attempts.delete(ip);

    await db.auditLog.create({
      data: {
        action: "REGISTER",
        actorId: user.id,
        actorEmail: user.email,
        target: user.id,
        details: `Auto-registro de alumno ${user.fullName} · grupo ${user.group} · ${user.career}`,
      },
    });

    // Sesión automática tras el registro
    const token = signJwt({
      sub: user.id,
      email: user.email,
      name: user.fullName,
      role: user.role as "STUDENT",
    });

    const res = NextResponse.json({ user: toSafeUser(user), token }, { status: 201 });
    res.cookies.set(AUTH_COOKIE, token, authCookieOptions(req, 8 * 3600));
    return res;
  } catch {
    return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  }
}
