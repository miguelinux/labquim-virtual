import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    system: "LabQuim Virtual — Tecnológico Superior de Jalisco (Zapopan)",
    version: "1.0.0",
  });
}
