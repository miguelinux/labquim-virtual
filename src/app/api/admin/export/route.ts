import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

/**
 * GET /api/admin/export — respaldo de datos del sistema en JSON
 * (usuarios sin hashes, prácticas, sesiones, resultados, telemetría, auditoría).
 */
export async function GET(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"], req);
  if (!auth.ok) return auth.response;

  const [users, practices, sessions, results, telemetry, grades, audit] = await Promise.all([
    db.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        controlNumber: true,
        career: true,
        group: true,
        isActive: true,
        createdAt: true,
      },
    }),
    db.practice.findMany(),
    db.practiceSession.findMany(),
    db.resultEntry.findMany(),
    db.telemetryEvent.findMany(),
    db.grade.findMany(),
    db.auditLog.findMany({ take: 1000 }),
  ]);

  await db.auditLog.create({
    data: {
      action: "EXPORT_BACKUP",
      actorId: auth.auth.sub,
      actorEmail: auth.auth.email,
    },
  });

  const backup = {
    exportedAt: new Date().toISOString(),
    system: "LabQuim Virtual ITSZ",
    users,
    practices,
    sessions,
    results,
    telemetry,
    grades,
    audit,
  };

  return new NextResponse(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="labquim-backup-${Date.now()}.json"`,
    },
  });
}
