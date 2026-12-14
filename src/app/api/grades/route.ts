import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

/** POST /api/grades — el maestro califica y retroalimenta */
export async function POST(req: NextRequest) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      userId?: string;
      practiceId?: number;
      score?: number;
      feedback?: string;
    };
    if (!body.userId || !body.practiceId || body.score === undefined)
      return NextResponse.json({ error: "userId, practiceId y score requeridos" }, { status: 400 });
    if (body.score < 0 || body.score > 100)
      return NextResponse.json({ error: "El score debe estar entre 0 y 100" }, { status: 400 });

    const session = await db.practiceSession.findUnique({
      where: { userId_practiceId: { userId: body.userId, practiceId: body.practiceId } },
    });

    const grade = await db.grade.create({
      data: {
        userId: body.userId,
        practiceId: body.practiceId,
        sessionId: session?.id ?? null,
        score: body.score,
        source: "TEACHER",
        feedback: body.feedback ?? null,
        gradedById: auth.auth.sub,
      },
    });

    await db.auditLog.create({
      data: {
        action: "GRADE_SET",
        actorId: auth.auth.sub,
        actorEmail: auth.auth.email,
        target: body.userId,
        details: `Práctica ${body.practiceId}: ${body.score}`,
      },
    });

    return NextResponse.json({ grade }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
