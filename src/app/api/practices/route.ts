import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { GroupSchedule, PracticeWithState, TheoryQuestion } from "@/lib/types";

/** GET /api/practices — lista de prácticas + estado de sesión del alumno.
 *  Si el grupo del alumno tiene calendario configurado (GroupPractice),
 *  cada práctica respeta enabled + ventana opensAt/closesAt. Un grupo
 *  sin configuración ve todas las prácticas (compatibilidad). */
export async function GET(req: NextRequest) {
  const auth = await requireAuth(undefined, req);
  if (!auth.ok) return auth.response;

  const practices = await db.practice.findMany({ orderBy: { number: "asc" } });

  if (auth.auth.role !== "STUDENT") {
    const list: PracticeWithState[] = practices.map((p) => ({
      id: p.id,
      number: p.number,
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      objectives: p.objectives,
      safetyNotes: p.safetyNotes,
      theoryQuestions: JSON.parse(p.theoryQuestions) as TheoryQuestion[],
      simMode: p.simMode,
      session: null,
      locked: false,
      schedule: null,
    }));
    return NextResponse.json({ practices: list });
  }

  // ---- Calendario del grupo del alumno (si existe) ----
  const student = await db.user.findUnique({
    where: { id: auth.auth.sub },
    select: { group: true },
  });
  let scheduleByPractice = new Map<number, GroupSchedule>();
  if (student?.group) {
    const group = await db.group.findUnique({ where: { name: student.group } });
    if (group) {
      const assignments = await db.groupPractice.findMany({
        where: { groupId: group.id },
      });
      scheduleByPractice = new Map(
        assignments.map((a) => [
          a.practiceId,
          {
            enabled: a.enabled,
            opensAt: a.opensAt?.toISOString() ?? null,
            closesAt: a.closesAt?.toISOString() ?? null,
          } satisfies GroupSchedule,
        ])
      );
    }
  }

  const sessions = await db.practiceSession.findMany({
    where: { userId: auth.auth.sub },
  });
  const byPractice = new Map(sessions.map((s) => [s.practiceId, s]));
  const now = Date.now();

  const list: PracticeWithState[] = practices.map((p) => {
    const s = byPractice.get(p.id);
    const sched = scheduleByPractice.get(p.id) ?? null;
    const locked = Boolean(
      !!sched &&
        (!sched.enabled ||
          (sched.opensAt && now < new Date(sched.opensAt).getTime()) ||
          (sched.closesAt && now > new Date(sched.closesAt).getTime()))
    );
    return {
      id: p.id,
      number: p.number,
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      objectives: p.objectives,
      safetyNotes: p.safetyNotes,
      theoryQuestions: JSON.parse(p.theoryQuestions) as TheoryQuestion[],
      simMode: p.simMode,
      session: s
        ? {
            id: s.id,
            practiceId: s.practiceId,
            status: s.status,
            attempts: s.attempts,
            bestScore: s.bestScore,
            conclusions: s.conclusions,
            totalTimeMs: s.totalTimeMs,
            startedAt: s.startedAt.toISOString(),
            completedAt: s.completedAt?.toISOString() ?? null,
          }
        : null,
      locked,
      schedule: sched,
    };
  });

  return NextResponse.json({ practices: list });
}
