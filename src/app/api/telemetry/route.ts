import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

/**
 * POST /api/telemetry — registra un evento de telemetría de aprendizaje
 * (tiempos de reacción, errores, intentos, eventos de seguridad).
 */
export async function POST(req: NextRequest) {
  const auth = await requireAuth(["STUDENT"], req);
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      sessionId?: string;
      practiceId?: number;
      type?: string;
      payload?: unknown;
    };
    if (!body.type) return NextResponse.json({ error: "type requerido" }, { status: 400 });

    await db.telemetryEvent.create({
      data: {
        userId: auth.auth.sub,
        sessionId: body.sessionId ?? null,
        practiceId: body.practiceId ?? null,
        type: body.type,
        payload: JSON.stringify(body.payload ?? {}),
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
