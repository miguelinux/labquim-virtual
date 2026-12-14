import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { StudentOverview } from "@/lib/types";

/**
 * GET /api/teacher/overview?group=7A
 * Analítica de aprendizaje: alumnos, calificaciones, sesiones y
 * telemetría agregada (overshoots, errores de seguridad, tiempos).
 */
export async function GET(req: NextRequest) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;

  const url = new URL(req.url);
  const group = url.searchParams.get("group");

  const where: Record<string, unknown> = { role: "STUDENT" };
  if (group) where.group = group;

  const students = await db.user.findMany({
    where,
    orderBy: [{ group: "asc" }, { fullName: "asc" }],
    include: {
      grades: true,
      sessions: true,
      telemetry: true,
    },
  });

  const overview: StudentOverview[] = students.map((s) => {
    const attemptEvents = s.telemetry.filter((t) => t.type === "ATTEMPT_DONE");
    let totalMs = 0;
    let msCount = 0;
    for (const ev of attemptEvents) {
      try {
        const p = JSON.parse(ev.payload) as { durationMs?: number };
        if (typeof p.durationMs === "number") {
          totalMs += p.durationMs;
          msCount++;
        }
      } catch {
        /* ignore */
      }
    }
    return {
      id: s.id,
      fullName: s.fullName,
      email: s.email,
      controlNumber: s.controlNumber,
      group: s.group,
      isActive: s.isActive,
      grades: s.grades.map((g) => ({
        practiceId: g.practiceId,
        score: g.score,
        source: g.source,
        feedback: g.feedback,
      })),
      sessions: s.sessions.map((x) => ({
        practiceId: x.practiceId,
        attempts: x.attempts,
        bestScore: x.bestScore,
        totalTimeMs: x.totalTimeMs,
        status: x.status,
        completedAt: x.completedAt?.toISOString() ?? null,
      })),
      telemetry: {
        total: s.telemetry.length,
        overshoots: s.telemetry.filter((t) => t.type === "OVERSHOOT").length,
        safetyErrors: s.telemetry.filter((t) => t.type === "SAFETY_ERROR").length,
        contaminations: s.telemetry.filter((t) => t.type === "CONTAMINATION").length,
        avgAttemptMs: msCount > 0 ? Math.round(totalMs / msCount) : null,
      },
    };
  });

  // Datos de sesiones para revisión de reportes (maestro)
  const sessions = await db.practiceSession.findMany({
    where: { user: where },
    include: { user: { select: { fullName: true, group: true } }, practice: true, results: true },
    orderBy: { updatedAt: "desc" },
  });

  const reports = sessions.map((s) => ({
    id: s.id,
    studentName: s.user.fullName,
    studentGroup: s.user.group,
    practiceNumber: s.practice.number,
    practiceTitle: s.practice.title,
    status: s.status,
    attempts: s.attempts,
    bestScore: s.bestScore,
    conclusions: s.conclusions,
    resultsCount: s.results.length,
    updatedAt: s.updatedAt.toISOString(),
  }));

  return NextResponse.json({ students: overview, reports });
}
