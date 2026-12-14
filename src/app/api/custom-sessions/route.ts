import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { CustomContent, CustomProgress } from "@/lib/types";
import { EMPTY_CUSTOM_PROGRESS } from "@/lib/types";
import { gradeCustomProgress } from "@/lib/scoring";

/**
 * POST /api/custom-sessions — obtiene o crea la sesión del alumno en una
 * práctica personalizada. Gate: SOLO si la práctica está publicada
 * (despublicar bloquea iniciar y continuar, igual que las oficiales).
 */
export async function POST(req: NextRequest) {
  const auth = await requireAuth(["STUDENT"], req);
  if (!auth.ok) return auth.response;

  try {
    const { practiceId } = (await req.json()) as { practiceId?: string };
    if (!practiceId) return NextResponse.json({ error: "practiceId requerido" }, { status: 400 });

    const practice = await db.customPractice.findUnique({ where: { id: practiceId } });
    if (!practice) return NextResponse.json({ error: "Práctica no encontrada" }, { status: 404 });

    if (!practice.isPublished) {
      return NextResponse.json(
        { error: "Esta práctica no está publicada por tu profesor. No puedes acceder en este momento." },
        { status: 403 }
      );
    }

    let session = await db.customPracticeSession.findUnique({
      where: { userId_practiceId: { userId: auth.auth.sub, practiceId } },
    });

    if (!session) {
      session = await db.customPracticeSession.create({
        data: { userId: auth.auth.sub, practiceId },
      });
      await db.telemetryEvent.create({
        data: {
          userId: auth.auth.sub,
          practiceId: -1,
          type: "CUSTOM_SESSION_START",
          payload: JSON.stringify({ customPracticeId: practiceId, title: practice.title }),
        },
      });
    }

    let progress: CustomProgress = { ...EMPTY_CUSTOM_PROGRESS };
    try {
      progress = { ...EMPTY_CUSTOM_PROGRESS, ...(JSON.parse(session.progress) as Partial<CustomProgress>) };
    } catch { /* progreso vacío */ }

    return NextResponse.json({
      session: {
        id: session.id,
        practiceId: session.practiceId,
        status: session.status,
        bestScore: session.bestScore,
        progress,
        startedAt: session.startedAt.toISOString(),
        completedAt: session.completedAt?.toISOString() ?? null,
      },
    });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}

/**
 * PATCH /api/custom-sessions — guarda progreso, puntaje y conclusiones.
 * ANTI-TRAMPA: el `bestScore` del cliente se IGNORA. Al completar, el
 * servidor recalifica el progreso contra el contenido de la práctica
 * (combos → observación esperada, tolerancia de volumen, `correct` del
 * cuestionario) y conserva el MÁXIMO histórico (no lo sobrescribe).
 * Gate: la práctica debe seguir publicada (si el profesor la retira,
 * se rechaza el guardado y la continuación).
 */
export async function PATCH(req: NextRequest) {
  const auth = await requireAuth(["STUDENT"], req);
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      practiceId?: string;
      progress?: CustomProgress;
      bestScore?: number; // solo informativo; NO se persiste
      conclusions?: string;
      status?: string;
    };
    if (!body.practiceId) return NextResponse.json({ error: "practiceId requerido" }, { status: 400 });

    const practice = await db.customPractice.findUnique({ where: { id: body.practiceId } });
    if (!practice) return NextResponse.json({ error: "Práctica no encontrada" }, { status: 404 });
    if (!practice.isPublished) {
      return NextResponse.json({ error: "Esta práctica fue despublicada por tu profesor." }, { status: 403 });
    }

    // ---- Recalificación en servidor al completar ----
    let verifiedScore: number | null = null;
    let verifiedProgress: CustomProgress | null = null;
    if (body.progress) {
      let content: CustomContent | null = null;
      try {
        content = JSON.parse(practice.content) as CustomContent;
      } catch {
        content = null;
      }
      if (content) {
        const graded = gradeCustomProgress(content, body.progress);
        if (graded) {
          verifiedScore = graded.score;
          verifiedProgress = graded.progress;
        }
      }
    }

    const storedProgress = verifiedProgress ?? body.progress;
    const existing = await db.customPracticeSession.findUnique({
      where: { userId_practiceId: { userId: auth.auth.sub, practiceId: body.practiceId } },
    });

    const data: Record<string, unknown> = {};
    if (storedProgress) data.progress = JSON.stringify(storedProgress);
    if (verifiedScore !== null && existing)
      data.bestScore = existing.bestScore === null ? verifiedScore : Math.max(existing.bestScore, verifiedScore);
    if (typeof body.conclusions === "string") data.conclusions = body.conclusions;
    if (body.status === "COMPLETED") {
      data.status = "COMPLETED";
      data.completedAt = new Date();
      data.attempts = { increment: 1 };
    }

    const session = await db.customPracticeSession.upsert({
      where: { userId_practiceId: { userId: auth.auth.sub, practiceId: body.practiceId } },
      create: {
        userId: auth.auth.sub,
        practiceId: body.practiceId,
        progress: storedProgress ? JSON.stringify(storedProgress) : "{}",
        ...(body.status === "COMPLETED" && verifiedScore !== null ? { bestScore: verifiedScore } : {}),
        ...(body.status === "COMPLETED" ? { status: "COMPLETED", completedAt: new Date() } : {}),
      },
      update: data,
    });

    if (body.status === "COMPLETED") {
      await db.telemetryEvent.create({
        data: {
          userId: auth.auth.sub,
          practiceId: -1,
          type: "CUSTOM_COMPLETE",
          payload: JSON.stringify({
            customPracticeId: body.practiceId,
            score: session.bestScore,
            claimed: typeof body.bestScore === "number" ? body.bestScore : null,
            divergencia:
              typeof body.bestScore === "number" &&
              session.bestScore !== null &&
              Math.abs(body.bestScore - session.bestScore) > 5,
          }),
        },
      });
    }

    return NextResponse.json({
      session: {
        id: session.id,
        practiceId: session.practiceId,
        status: session.status,
        bestScore: session.bestScore,
        startedAt: session.startedAt.toISOString(),
        completedAt: session.completedAt?.toISOString() ?? null,
      },
    });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
