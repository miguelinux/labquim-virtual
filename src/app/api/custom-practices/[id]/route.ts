import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import type { CustomContent } from "@/lib/types";

/** GET /api/custom-practices/[id] — detalle de una práctica.
 *  Profesor: propietario o admin. Alumno: solo si está publicada. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(undefined, req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  const p = await db.customPractice.findUnique({
    where: { id },
    include: { author: { select: { fullName: true } } },
  });
  if (!p) return NextResponse.json({ error: "Práctica no encontrada" }, { status: 404 });

  if (auth.auth.role === "STUDENT" && !p.isPublished) {
    return NextResponse.json({ error: "Esta práctica no está disponible." }, { status: 403 });
  }
  if (auth.auth.role === "TEACHER" && p.createdBy !== auth.auth.sub) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  return NextResponse.json({
    practice: {
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      objective: p.objective,
      hazards: JSON.parse(p.hazards) as string[],
      content: JSON.parse(p.content) as CustomContent,
      isPublished: p.isPublished,
      authorId: p.createdBy,
      authorName: p.author.fullName,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    },
  });
}

/** PATCH /api/custom-practices/[id] — editar y/o publicar (propietario). */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  const p = await db.customPractice.findUnique({ where: { id } });
  if (!p) return NextResponse.json({ error: "Práctica no encontrada" }, { status: 404 });
  if (auth.auth.role === "TEACHER" && p.createdBy !== auth.auth.sub) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      subtitle?: string;
      objective?: string;
      hazards?: string[];
      content?: CustomContent;
      isPublished?: boolean;
    };

    const data: Record<string, unknown> = {};
    if (typeof body.title === "string" && body.title.trim()) data.title = body.title.trim();
    if (typeof body.subtitle === "string") data.subtitle = body.subtitle.trim();
    if (typeof body.objective === "string") data.objective = body.objective.trim();
    if (Array.isArray(body.hazards)) data.hazards = JSON.stringify(body.hazards);
    if (body.content) data.content = JSON.stringify(body.content);
    if (typeof body.isPublished === "boolean") data.isPublished = body.isPublished;

    await db.customPractice.update({ where: { id }, data });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }
}

/** DELETE /api/custom-practices/[id] — eliminar (propietario o admin). */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(["TEACHER", "ADMIN"], req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  const p = await db.customPractice.findUnique({ where: { id } });
  if (!p) return NextResponse.json({ error: "Práctica no encontrada" }, { status: 404 });
  if (auth.auth.role === "TEACHER" && p.createdBy !== auth.auth.sub) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  await db.customPractice.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
