import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, toSafeUser } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import type { Role } from "@/lib/types";

/** GET /api/users — ADMIN: todos; TEACHER: alumnos de sus grupos */
export async function GET(req: NextRequest) {
  const auth = await requireAuth(["ADMIN", "TEACHER"], req);
  if (!auth.ok) return auth.response;

  const url = new URL(req.url);
  const roleFilter = url.searchParams.get("role");
  const group = url.searchParams.get("group");

  if (auth.auth.role === "ADMIN") {
    const where: Record<string, unknown> = {};
    if (roleFilter) where.role = roleFilter;
    if (group) where.group = group;
    const users = await db.user.findMany({ where, orderBy: { createdAt: "asc" } });
    return NextResponse.json({ users: users.map(toSafeUser) });
  }

  // TEACHER: solo alumnos
  const where: Record<string, unknown> = { role: "STUDENT" };
  if (group) where.group = group;
  const users = await db.user.findMany({ where, orderBy: { fullName: "asc" } });
  return NextResponse.json({ users: users.map(toSafeUser) });
}

/** POST /api/users — creación exclusiva del ADMIN */
export async function POST(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"], req);
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      email?: string;
      fullName?: string;
      role?: Role;
      password?: string;
      controlNumber?: string;
      career?: string;
      group?: string;
      mustChangePw?: boolean;
    };
    if (!body.email || !body.fullName || !body.role || !body.password) {
      return NextResponse.json(
        { error: "email, fullName, role y password son obligatorios" },
        { status: 400 }
      );
    }
    if (!["ADMIN", "TEACHER", "STUDENT"].includes(body.role)) {
      return NextResponse.json({ error: "Rol inválido" }, { status: 400 });
    }
    if (body.password.length < 8) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 8 caracteres" },
        { status: 400 }
      );
    }
    const exists = await db.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (exists) return NextResponse.json({ error: "El correo ya está registrado" }, { status: 409 });

    const user = await db.user.create({
      data: {
        email: body.email.toLowerCase().trim(),
        fullName: body.fullName.trim(),
        role: body.role,
        passwordHash: hashPassword(body.password),
        controlNumber: body.role === "STUDENT" ? body.controlNumber?.trim() || null : null,
        career: body.role === "STUDENT" ? body.career?.trim() || null : null,
        group: body.role === "STUDENT" ? body.group?.trim() || null : null,
        mustChangePw: body.mustChangePw ?? false,
      },
    });

    await db.auditLog.create({
      data: {
        action: "CREATE_USER",
        actorId: auth.auth.sub,
        actorEmail: auth.auth.email,
        target: user.id,
        details: `Creó ${user.role} ${user.email}`,
      },
    });

    return NextResponse.json({ user: toSafeUser(user) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
