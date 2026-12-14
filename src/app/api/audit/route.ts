import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

/** GET /api/audit — bitácora de auditoría (sólo ADMIN) */
export async function GET(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"], req);
  if (!auth.ok) return auth.response;

  const url = new URL(req.url);
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "100", 10) || 100, 500);

  const logs = await db.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return NextResponse.json({
    logs: logs.map((l) => ({
      id: l.id,
      actorId: l.actorId,
      actorEmail: l.actorEmail,
      action: l.action,
      target: l.target,
      details: l.details,
      createdAt: l.createdAt.toISOString(),
    })),
  });
}
