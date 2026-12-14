// ============================================================
// /api/groups/join — el alumno se une a un grupo con el código
// de invitación que le dio su profesor. Fija User.group al
// nombre del grupo (así el maestro ve a sus alumnos).
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["STUDENT"], req);
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as { code?: string };
    const code = body.code?.trim().toUpperCase() ?? "";
    if (!code) {
      return NextResponse.json({ error: "Ingrese el código del grupo." }, { status: 400 });
    }

    const group = await db.group.findUnique({ where: { code } });
    if (!group) {
      return NextResponse.json(
        { error: "Código inválido. Verifique con su profesor." },
        { status: 404 }
      );
    }

    const user = await db.user.update({
      where: { id: auth.auth.sub },
      data: { group: group.name },
    });

    await db.auditLog.create({
      data: {
        action: "GROUP_JOIN",
        actorId: user.id,
        actorEmail: user.email,
        target: group.id,
        details: `${user.fullName} se unió al grupo ${group.name} mediante código`,
      },
    });

    return NextResponse.json({
      ok: true,
      group: { id: group.id, name: group.name, code: group.code },
      userGroup: user.group,
    });
  } catch {
    return NextResponse.json({ error: "Petición inválida." }, { status: 400 });
  }
}
