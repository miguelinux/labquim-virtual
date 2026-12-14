import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { newSeed } from "@/lib/rng";
import { mulberry32 } from "@/lib/rng";
import { isPracticeLockedForStudent } from "@/lib/practiceLock";

/**
 * POST /api/sessions — obtiene o crea la sesión de práctica del alumno.
 * La semilla estocástica se genera una sola vez por (usuario, práctica):
 * es la firma anti-plagio que hace únicos los datos de cada alumno.
 * Si la práctica está bloqueada por el profesor (calendario del grupo),
 * NO se permite iniciar ni continuar: se rechaza con 403 (cierra el
 * bypass que existía vía "reporte PDF").
 */
export async function POST(req: NextRequest) {
  const auth = await requireAuth(["STUDENT"], req);
  if (!auth.ok) return auth.response;

  try {
    const { practiceId } = (await req.json()) as { practiceId?: number };
    if (!practiceId) return NextResponse.json({ error: "practiceId requerido" }, { status: 400 });

    const practice = await db.practice.findUnique({ where: { id: practiceId } });
    if (!practice) return NextResponse.json({ error: "Práctica no encontrada" }, { status: 404 });

    // Gate de disponibilidad: bloquea iniciar O continuar una práctica
    // deshabilitada por el docente (aplica a cualquier vía de acceso).
    const locked = await isPracticeLockedForStudent(auth.auth.sub, practiceId);
    if (locked) {
      return NextResponse.json(
        { error: "Esta práctica está deshabilitada por tu profesor. No puedes continuarla en este momento." },
        { status: 403 }
      );
    }

    let session = await db.practiceSession.findUnique({
      where: { userId_practiceId: { userId: auth.auth.sub, practiceId } },
    });

    if (!session) {
      session = await db.practiceSession.create({
        data: {
          userId: auth.auth.sub,
          practiceId,
          seed: newSeed(),
        },
      });
      await db.telemetryEvent.create({
        data: {
          userId: auth.auth.sub,
          sessionId: session.id,
          practiceId,
          type: "SESSION_START",
          payload: JSON.stringify({ seed: session.seed, simMode: practice.simMode }),
        },
      });
    }

    // El motor químico del cliente necesita la concentración estocástica;
    // se deriva del seed y se envía sólo al alumno propietario.
    const rng = mulberry32(session.seed);
    const rnd = rng();
    const rnd2 = rng();
    const rnd3 = rng();
    const rnd4 = rng();

    return NextResponse.json({
      session: {
        id: session.id,
        practiceId: session.practiceId,
        status: session.status,
        seed: session.seed,
        attempts: session.attempts,
        bestScore: session.bestScore,
        conclusions: session.conclusions,
        totalTimeMs: session.totalTimeMs,
        startedAt: session.startedAt.toISOString(),
        completedAt: session.completedAt?.toISOString() ?? null,
      },
      randoms: [rnd, rnd2, rnd3, rnd4],
    });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
