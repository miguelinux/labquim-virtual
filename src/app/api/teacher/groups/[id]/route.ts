// ============================================================
// /api/teacher/groups/[id] — detalle y eliminación de un grupo.
//  GET    : grupo + lista de miembros + calendario asignado
//  DELETE : elimina el grupo (los alumnos quedan sin grupo)
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, toSafeUser } from "@/lib/auth";

async function loadOwnedGroup(id: string, authSub: string, isAdmin: boolean) {
  const group = await db.group.findUnique({
    where: { id },
    include: { assignments: true, teacher: { select: { fullName: true } } },
  });
  if (!group) return { error: 404 as const, msg: "Grupo no encontrado." };
  if (!isAdmin && group.teacherId !== authSub)
    return { error: 403 as const, msg: "No es su grupo." };
  return { group };
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  const res = await loadOwnedGroup(id, auth.auth.sub, auth.auth.role === "ADMIN");
  if ("error" in res) return NextResponse.json({ error: res.msg }, { status: res.error });

  const members = await db.user.findMany({
    where: { role: "STUDENT", group: res.group.name },
    orderBy: { fullName: "asc" },
  });

  return NextResponse.json({
    group: {
      id: res.group.id,
      name: res.group.name,
      code: res.group.code,
      teacherId: res.group.teacherId,
      teacherName: res.group.teacher.fullName,
      memberCount: members.length,
      createdAt: res.group.createdAt.toISOString(),
      assignments: res.group.assignments.map((a) => ({
        practiceId: a.practiceId,
        enabled: a.enabled,
        opensAt: a.opensAt?.toISOString() ?? null,
        closesAt: a.closesAt?.toISOString() ?? null,
      })),
    },
    members: members.map(toSafeUser),
  });
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  const res = await loadOwnedGroup(id, auth.auth.sub, auth.auth.role === "ADMIN");
  if ("error" in res) return NextResponse.json({ error: res.msg }, { status: res.error });

  // Los alumnos del grupo dejan de tener asignación
  await db.user.updateMany({ where: { group: res.group.name, role: "STUDENT" }, data: { group: null } });
  await db.group.delete({ where: { id } });

  await db.auditLog.create({
    data: {
      action: "DELETE_GROUP",
      actorId: auth.auth.sub,
      actorEmail: auth.auth.email,
      details: `Eliminó el grupo ${res.group.name}`,
    },
  });

  return NextResponse.json({ ok: true });
}
