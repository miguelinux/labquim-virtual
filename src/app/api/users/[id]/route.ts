import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, toSafeUser } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import type { Role } from "@/lib/types";

/** PATCH /api/users/[id] — edición exclusiva del ADMIN */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["ADMIN"], req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  try {
    const body = (await req.json()) as {
      fullName?: string;
      email?: string;
      role?: Role;
      password?: string;
      controlNumber?: string;
      career?: string;
      group?: string;
      isActive?: boolean;
      mustChangePw?: boolean;
    };

    const target = await db.user.findUnique({ where: { id } });
    if (!target) return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });

    if (body.email && body.email !== target.email) {
      const dup = await db.user.findUnique({ where: { email: body.email.toLowerCase() } });
      if (dup) return NextResponse.json({ error: "Ese correo ya está en uso" }, { status: 409 });
    }

    const data: Record<string, unknown> = {};
    if (body.fullName !== undefined) data.fullName = body.fullName.trim();
    if (body.email !== undefined) data.email = body.email.toLowerCase().trim();
    if (body.role !== undefined) {
      if (!["ADMIN", "TEACHER", "STUDENT"].includes(body.role))
        return NextResponse.json({ error: "Rol inválido" }, { status: 400 });
      data.role = body.role;
    }
    if (body.password) {
      if (body.password.length < 8)
        return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres" }, { status: 400 });
      data.passwordHash = hashPassword(body.password);
      data.mustChangePw = body.mustChangePw ?? true;
    }
    if (body.controlNumber !== undefined) data.controlNumber = body.controlNumber || null;
    if (body.career !== undefined) data.career = body.career || null;
    if (body.group !== undefined) data.group = body.group || null;
    if (body.isActive !== undefined) data.isActive = body.isActive;
    if (body.mustChangePw !== undefined) data.mustChangePw = body.mustChangePw;

    const user = await db.user.update({ where: { id }, data });

    await db.auditLog.create({
      data: {
        action: "UPDATE_USER",
        actorId: auth.auth.sub,
        actorEmail: auth.auth.email,
        target: id,
        details: `Editó ${user.email}`,
      },
    });

    return NextResponse.json({ user: toSafeUser(user) });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}

/** DELETE /api/users/[id] — eliminación exclusiva del ADMIN */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["ADMIN"], req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  if (id === auth.auth.sub)
    return NextResponse.json({ error: "No puede eliminar su propia cuenta" }, { status: 400 });

  const target = await db.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });

  await db.user.delete({ where: { id } });

  await db.auditLog.create({
    data: {
      action: "DELETE_USER",
      actorId: auth.auth.sub,
      actorEmail: auth.auth.email,
      target: id,
      details: `Eliminó ${target.email}`,
    },
  });

  return NextResponse.json({ ok: true });
}
