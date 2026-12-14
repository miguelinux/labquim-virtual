// ============================================================
// /api/teacher/groups — gestión de grupos del docente.
//  GET  : grupos propios (ADMIN: todos) + conteo de miembros
//  POST : crear grupo con código de invitación automático
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { GroupAssignmentInfo, GroupInfo } from "@/lib/types";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

async function generateCode(): Promise<string> {
  for (let i = 0; i < 50; i++) {
    const buf = randomBytes(6);
    let code = "";
    for (let j = 0; j < 6; j++) code += CODE_ALPHABET[buf[j] % CODE_ALPHABET.length];
    const exists = await db.group.findUnique({ where: { code } });
    if (!exists) return code;
  }
  return `G${Date.now().toString(36).toUpperCase().slice(-7)}`;
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;

  const where = auth.auth.role === "ADMIN" ? {} : { teacherId: auth.auth.sub };
  const groups = await db.group.findMany({
    where,
    orderBy: { createdAt: "asc" },
    include: { teacher: { select: { fullName: true } }, assignments: true },
  });

  const memberCounts = await db.user.groupBy({
    by: ["group"],
    where: { role: "STUDENT", group: { not: null } },
    _count: { _all: true },
  });
  const countMap = new Map(memberCounts.map((m) => [m.group, m._count._all]));

  const list: GroupInfo[] = groups.map((g) => ({
    id: g.id,
    name: g.name,
    code: g.code,
    teacherId: g.teacherId,
    teacherName: g.teacher.fullName,
    memberCount: countMap.get(g.name) ?? 0,
    createdAt: g.createdAt.toISOString(),
    assignments: g.assignments.map((a) => ({
      practiceId: a.practiceId,
      enabled: a.enabled,
      opensAt: a.opensAt?.toISOString() ?? null,
      closesAt: a.closesAt?.toISOString() ?? null,
    })),
  }));

  return NextResponse.json({ groups: list });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as { name?: string };
    const name = body.name?.trim().toUpperCase() ?? "";
    if (!name || name.length < 2 || name.length > 20) {
      return NextResponse.json(
        { error: "Nombre de grupo inválido (2 a 20 caracteres)." },
        { status: 400 }
      );
    }
    const exists = await db.group.findUnique({ where: { name } });
    if (exists) {
      return NextResponse.json(
        { error: `Ya existe un grupo llamado "${name}".` },
        { status: 409 }
      );
    }

    const code = await generateCode();
    const group = await db.group.create({
      data: { name, code, teacherId: auth.auth.sub },
    });

    await db.auditLog.create({
      data: {
        action: "CREATE_GROUP",
        actorId: auth.auth.sub,
        actorEmail: auth.auth.email,
        target: group.id,
        details: `Creó el grupo ${group.name} (código ${group.code})`,
      },
    });

    const info: GroupInfo = {
      id: group.id,
      name: group.name,
      code: group.code,
      teacherId: group.teacherId,
      teacherName: auth.auth.name,
      memberCount: 0,
      createdAt: group.createdAt.toISOString(),
      assignments: [] as GroupAssignmentInfo[],
    };
    return NextResponse.json({ group: info }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  }
}
