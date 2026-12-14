import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { CustomPracticeRow, CustomContent, CustomSessionState, CustomProgress } from "@/lib/types";
import { EMPTY_CUSTOM_PROGRESS } from "@/lib/types";

function parseCustomContent(raw: string): CustomContent {
  try {
    const c = JSON.parse(raw) as Partial<CustomContent>;
    return {
      intro: c.intro ?? "",
      teoria: c.teoria ?? "",
      material: c.material ?? "",
      procedimiento: c.procedimiento ?? "",
      experimento: c.experimento ?? { materials: [], reagents: [], steps: [], targetVolumeMl: null, targetToleranceMl: 0.5, combos: [] },
      cuestionario: c.cuestionario ?? [],
    };
  } catch {
    return {
      intro: "",
      teoria: "",
      material: "",
      procedimiento: "",
      experimento: { materials: [], reagents: [], steps: [], targetVolumeMl: null, targetToleranceMl: 0.5, combos: [] },
      cuestionario: [],
    };
  }
}

function parseProgress(raw: string): CustomProgress {
  try {
    const p = JSON.parse(raw) as Partial<CustomProgress>;
    return { ...EMPTY_CUSTOM_PROGRESS, ...p };
  } catch {
    return { ...EMPTY_CUSTOM_PROGRESS };
  }
}

/** GET /api/custom-practices — profesor: sus prácticas; alumno: publicadas. */
export async function GET(req: NextRequest) {
  const auth = await requireAuth(undefined, req);
  if (!auth.ok) return auth.response;
  const role = auth.auth.role;

  const where = role === "STUDENT" ? { isPublished: true } : role === "TEACHER" ? { createdBy: auth.auth.sub } : {};
  const rows = await db.customPractice.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { author: { select: { fullName: true } } },
  });

  const mine =
    role === "STUDENT"
      ? await db.customPracticeSession.findMany({ where: { userId: auth.auth.sub } })
      : [];
  const byPractice = new Map(mine.map((s) => [s.practiceId, s]));

  const list: CustomPracticeRow[] = rows.map((p) => {
    const s = byPractice.get(p.id);
    const session: CustomSessionState | null = s
      ? {
          id: s.id,
          practiceId: s.practiceId,
          status: s.status,
          bestScore: s.bestScore,
          progress: parseProgress(s.progress),
          startedAt: s.startedAt.toISOString(),
          completedAt: s.completedAt?.toISOString() ?? null,
        }
      : null;
    return {
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      objective: p.objective,
      hazards: JSON.parse(p.hazards) as string[],
      content: parseCustomContent(p.content),
      isPublished: p.isPublished,
      authorId: p.createdBy,
      authorName: p.author.fullName,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      session,
    };
  });

  return NextResponse.json({ practices: list });
}

/** POST /api/custom-practices — crea una práctica personalizada (profesor). */
export async function POST(req: NextRequest) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      title?: string;
      subtitle?: string;
      objective?: string;
      hazards?: string[];
      content?: CustomContent;
      isPublished?: boolean;
    };

    const title = (body.title ?? "").trim();
    if (!title) return NextResponse.json({ error: "El título de la práctica es requerido" }, { status: 400 });

    const content = body.content ?? {
      intro: "",
      teoria: "",
      material: "",
      procedimiento: "",
      experimento: { materials: [], reagents: [], steps: [], targetVolumeMl: null, targetToleranceMl: 0.5, combos: [] },
      cuestionario: [],
    };

    const p = await db.customPractice.create({
      data: {
        createdBy: auth.auth.sub,
        title,
        subtitle: (body.subtitle ?? "").trim(),
        objective: (body.objective ?? "").trim(),
        hazards: JSON.stringify(body.hazards ?? []),
        content: JSON.stringify(content),
        isPublished: body.isPublished ?? false,
      },
    });

    return NextResponse.json({ practice: { id: p.id } }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}
