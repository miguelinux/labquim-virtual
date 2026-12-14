import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { isPracticeLockedForStudent } from "@/lib/practiceLock";
import { gradeAttempt, gradeTitrationAttempt, type AttemptAnswers } from "@/lib/scoring";

// Límites de tiempo por petición (evita acumulación falsa)
const MAX_TIME_PER_SAVE_MS = 30 * 60_000; // 30 min por guardado
const MAX_TOTAL_TIME_MS = 12 * 60 * 60_000; // 12 h acumuladas

function clampTime(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(MAX_TIME_PER_SAVE_MS, Math.round(n));
}

/**
 * PATCH /api/sessions/[id] — guarda resultados de un intento, conclusiones
 * o marca la sesión como completada (sólo el alumno propietario).
 *
 * ANTI-TRAMPA: el `score` del cliente NO se persiste. El servidor
 * recalifica el intento con `answers` (respuestas crudas) contra las
 * claves de respuesta y las semillas estocásticas de la sesión
 * (src/lib/scoring.ts). El score declarado por el cliente se registra
 * como `claimed` en telemetría para detectar divergencias.
 *
 * TIEMPOS: el cliente envía `timeSpentMs` (desde su último guardado);
 * el servidor lo acota y lo acumula en `totalTimeMs`, y lo registra
 * como `durationMs` en ATTEMPT_DONE para la analítica del docente.
 *
 * Gate: si la práctica está bloqueada por el docente, NO se permite
 * guardar ni completar (cualquier vía de continuación queda cerrada).
 */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["STUDENT"], req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  const session = await db.practiceSession.findUnique({
    where: { id },
    include: { practice: { select: { number: true } } },
  });
  if (!session || session.userId !== auth.auth.sub)
    return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });

  const locked = await isPracticeLockedForStudent(auth.auth.sub, session.practiceId);
  if (locked) {
    return NextResponse.json(
      { error: "Esta práctica está deshabilitada por tu profesor. No puedes continuarla en este momento." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      action: "SAVE_ATTEMPT" | "SAVE_CONCLUSIONS" | "COMPLETE";
      attemptNo?: number;
      data?: unknown;
      score?: number; // solo informativo (claimed); NO se persiste
      answers?: AttemptAnswers;
      scope?: "full" | "partial";
      volumeUsed?: number;
      errorPct?: number;
      conclusions?: string;
      timeSpentMs?: number;
    };

    const deltaMs = clampTime(body.timeSpentMs);
    const totalTimeMs = Math.min(MAX_TOTAL_TIME_MS, (session.totalTimeMs ?? 0) + deltaMs);

    if (body.action === "SAVE_ATTEMPT") {
      if (body.attemptNo === undefined || body.data === undefined)
        return NextResponse.json({ error: "attemptNo y data requeridos" }, { status: 400 });

      const claimed = typeof body.score === "number" ? Math.max(0, Math.min(100, body.score)) : null;
      const partial = body.scope === "partial";

      // ---- Recalificación en servidor (anti-trampa) ----
      let score: number;
      let breakdown: Record<string, number>;
      if (partial) {
        // Guardado parcial (P6 por titulación): técnica + cálculo verificados
        const graded = gradeTitrationAttempt(body.answers, session.seed);
        if (!graded)
          return NextResponse.json({ error: "Intento sin datos verificables" }, { status: 400 });
        score = graded.score;
        breakdown = graded.breakdown;
      } else {
        const graded = gradeAttempt(session.practice.number, body.answers, session.seed);
        if (!graded)
          return NextResponse.json(
            { error: "Intento sin respuestas verificables" },
            { status: 400 }
          );
        score = graded.score;
        breakdown = graded.breakdown;
      }

      const storedData = JSON.stringify({
        ...((body.data ?? {}) as Record<string, unknown>),
        evaluacion: breakdown,
      });

      await db.resultEntry.upsert({
        where: { sessionId_attemptNo: { sessionId: id, attemptNo: body.attemptNo } },
        create: {
          sessionId: id,
          attemptNo: body.attemptNo,
          data: storedData,
          score,
          volumeUsed: body.volumeUsed ?? null,
          errorPct: body.errorPct ?? null,
        },
        update: {
          data: storedData,
          score,
          volumeUsed: body.volumeUsed ?? null,
          errorPct: body.errorPct ?? null,
        },
      });
      const bestScore =
        session.bestScore === null ? score : Math.max(session.bestScore, score);
      const updated = await db.practiceSession.update({
        where: { id },
        data: {
          attempts: Math.max(session.attempts, body.attemptNo),
          bestScore,
          totalTimeMs,
        },
      });
      await db.telemetryEvent.create({
        data: {
          userId: auth.auth.sub,
          sessionId: id,
          practiceId: session.practiceId,
          type: "ATTEMPT_DONE",
          payload: JSON.stringify({
            attemptNo: body.attemptNo,
            score,
            claimed,
            durationMs: deltaMs,
            divergencia: claimed !== null && Math.abs(claimed - score) > 5,
          }),
        },
      });
      return NextResponse.json({
        ok: true,
        attempts: updated.attempts,
        bestScore: updated.bestScore,
        score,
        breakdown,
      });
    }

    if (body.action === "SAVE_CONCLUSIONS") {
      await db.practiceSession.update({
        where: { id },
        data: { conclusions: body.conclusions ?? "", totalTimeMs },
      });
      await db.telemetryEvent.create({
        data: {
          userId: auth.auth.sub,
          sessionId: id,
          practiceId: session.practiceId,
          type: "TABLE_FILLED",
          payload: JSON.stringify({ chars: (body.conclusions ?? "").length, durationMs: deltaMs }),
        },
      });
      return NextResponse.json({ ok: true });
    }

    if (body.action === "COMPLETE") {
      await db.practiceSession.update({
        where: { id },
        data: { status: "COMPLETED", completedAt: new Date(), totalTimeMs },
      });
      await db.telemetryEvent.create({
        data: {
          userId: auth.auth.sub,
          sessionId: id,
          practiceId: session.practiceId,
          type: "SESSION_COMPLETE",
          payload: JSON.stringify({ bestScore: session.bestScore, durationMs: deltaMs }),
        },
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Acción inválida" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}

/** GET /api/sessions/[id] — resultados completos (alumno dueño, maestro o admin) */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(undefined, req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  const session = await db.practiceSession.findUnique({
    where: { id },
    include: { results: { orderBy: { attemptNo: "asc" } }, practice: true },
  });
  if (!session) return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });
  if (auth.auth.role === "STUDENT" && session.userId !== auth.auth.sub)
    return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  return NextResponse.json({
    session: {
      id: session.id,
      practiceId: session.practiceId,
      practiceNumber: session.practice.number,
      practiceTitle: session.practice.title,
      status: session.status,
      seed: session.seed,
      attempts: session.attempts,
      bestScore: session.bestScore,
      conclusions: session.conclusions,
      totalTimeMs: session.totalTimeMs,
      startedAt: session.startedAt.toISOString(),
      completedAt: session.completedAt?.toISOString() ?? null,
      results: session.results.map((r) => ({
        attemptNo: r.attemptNo,
        data: JSON.parse(r.data),
        score: r.score,
        volumeUsed: r.volumeUsed,
        errorPct: r.errorPct,
        createdAt: r.createdAt.toISOString(),
      })),
    },
  });
}
