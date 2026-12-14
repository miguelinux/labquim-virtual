// ============================================================
// Seed automático del sistema — se ejecuta la primera vez que
// la app consulta la BD.
//
// 1. ensureSchema(): si la base de datos está vacía o le faltan
//    tablas, aplica prisma/init.sql (DDL generado con
//    `prisma migrate diff`) para crear el esquema completo.
//    Así un despliegue nuevo NUNCA falla con "Error de red":
//    el primer login crea las tablas y responde normalmente.
//
// 2. Crea ÚNICAMENTE las 7 prácticas del manual oficial.
//
// NOTA DE PRODUCCIÓN: no crea usuarios. El administrador se
// genera con el CLI `npm run create:admin` (scripts/create-admin.mjs)
// y desde el panel Admin cada administrador crea a maestros y
// alumnos. Para presentaciones con cuentas de demostración existe
// el script opcional `npm run seed:demo` (scripts/seed-demo.mjs).
// ============================================================
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { db } from "./db";
import { PRACTICES_SEED } from "./chemistry/practices";

// Las 11 tablas del modelo de datos (prisma/schema.prisma)
const EXPECTED_TABLES = [
  "User",
  "Practice",
  "PracticeSession",
  "ResultEntry",
  "TelemetryEvent",
  "Grade",
  "Group",
  "GroupPractice",
  "AuditLog",
  "CustomPractice",
  "CustomPracticeSession",
] as const;

let schemaReady = false;
let seeded = false;

// Convierte el DDL de init.sql en sentencias idempotentes
// (CREATE TABLE IF NOT EXISTS / CREATE INDEX IF NOT EXISTS) para
// que aplicarlas sobre un esquema parcial no falle.
function ddlStatements(raw: string): string[] {
  return raw
    .replace(/^\s*--.*$/gm, "") // quita comentarios -- ...
    .split(";")
    .map((s) =>
      s
        .trim()
        .replace(/^CREATE TABLE /, "CREATE TABLE IF NOT EXISTS ")
        .replace(/^CREATE (UNIQUE )?INDEX /, "CREATE $1INDEX IF NOT EXISTS "),
    )
    .filter(Boolean);
}

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;
  const rows =
    await db.$queryRaw<{ name: string }[]>`SELECT name FROM sqlite_master WHERE type='table'`;
  const have = new Set(rows.map((r) => r.name));
  const missing = EXPECTED_TABLES.filter((t) => !have.has(t));
  if (missing.length === 0) {
    schemaReady = true;
    return;
  }

  const sqlPath = join(process.cwd(), "prisma", "init.sql");
  if (!existsSync(sqlPath)) {
    throw new Error(
      `Faltan ${missing.length} tablas y no se encontró prisma/init.sql (${sqlPath}). ` +
        `Solución: ejecuta "npm run db:push" en la carpeta del proyecto.`,
    );
  }
  const statements = ddlStatements(readFileSync(sqlPath, "utf8"));
  for (const stmt of statements) {
    await db.$executeRawUnsafe(stmt);
  }
  console.log(
    `[seed] Esquema completado automáticamente: se crearon las tablas faltantes ` +
      `(${missing.join(", ")}) con ${statements.length} sentencias DDL.`,
  );
  schemaReady = true;
}

export async function ensureSeed(): Promise<void> {
  if (seeded) return;
  await ensureSchema();
  const pCount = await db.practice.count();
  if (pCount === 0) {
    for (const p of PRACTICES_SEED) {
      await db.practice.create({
        data: { ...p, theoryQuestions: JSON.stringify(p.theoryQuestions) },
      });
    }
  }
  seeded = true;
}
