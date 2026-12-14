// ============================================================
// /api/teacher/groups/[id]/practices — calendario de prácticas
// del grupo. PUT guarda la configuración completa (habilitada,
// apertura y cierre por práctica).
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

interface AssignmentInput {
  practiceId: number;
  enabled: boolean;
  opensAt: string | null;
  closesAt: string | null;
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  const group = await db.group.findUnique({ where: { id } });
  if (!group) return NextResponse.json({ error: "Grupo no encontrado." }, { status: 404 });
  if (auth.auth.role !== "ADMIN" && group.teacherId !== auth.auth.sub)
    return NextResponse.json({ error: "No es su grupo." }, { status: 403 });

  try {
    const body = (await req.json()) as { assignments?: AssignmentInput[] };
    const items = body.assignments ?? [];

    // Validaciones básicas
    for (const it of items) {
      if (!Number.isInteger(it.practiceId) || it.practiceId < 1 || it.practiceId > 7) {
        return NextResponse.json({ error: "practiceId inválido." }, { status: 400 });
      }
      const opens = it.opensAt ? new Date(it.opensAt) : null;
      const closes = it.closesAt ? new Date(it.closesAt) : null;
      if (opens && isNaN(opens.getTime()))
        return NextResponse.json({ error: "Fecha de apertura inválida." }, { status: 400 });
      if (closes && isNaN(closes.getTime()))
        return NextResponse.json({ error: "Fecha de cierre inválida." }, { status: 400 });
      if (opens && closes && closes < opens)
        return NextResponse.json(
          { error: "La fecha de cierre no puede ser anterior a la de apertura." },
          { status: 400 }
        );
    }

    // Transacción: reemplazar el calendario completo
    await db.$transaction(async (tx) => {
      await tx.groupPractice.deleteMany({ where: { groupId: id } });
      for (const it of items) {
        await tx.groupPractice.create({
          data: {
            groupId: id,
            practiceId: it.practiceId,
            enabled: it.enabled,
            opensAt: it.opensAt ? new Date(it.opensAt) : null,
            closesAt: it.closesAt ? new Date(it.closesAt) : null,
          },
        });
      }
    });

    await db.auditLog.create({
      data: {
        action: "GROUP_CALENDAR_SET",
        actorId: auth.auth.sub,
        actorEmail: auth.auth.email,
        target: group.id,
        details: `Configuró el calendario de ${items.length} práctica(s) para el grupo ${group.name}`,
      },
    });

    return NextResponse.json({ ok: true, count: items.length });
  } catch {
    return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  }
}
