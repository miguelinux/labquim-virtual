#!/usr/bin/env node
// ============================================================
// LabQuim Virtual — Eliminación de cuentas de demostración
//
// Borra de la base de datos las cuentas demo sembradas por
// versiones anteriores del sistema (admin/maestros/alumnos
// @itsz.edu.mx y sus grupos). Los administradores reales que
// hayas creado con `create:admin` NO se tocan.
//
// SEGURIDAD: si el admin demo fuera el único administrador de la
// base, NO se borra (el sistema quedaría sin acceso). Crea antes
// tu propio admin con `npm run create:admin` y vuelve a ejecutar
// este script.
//
// Uso:
//   npm run remove:demo
//   (con Docker: docker compose exec labquim node scripts/remove-demo-users.mjs)
// ============================================================
import { PrismaClient } from "@prisma/client";
import { readFileSync, existsSync } from "fs";

// ---------- Carga manual del .env (sin pisar variables ya definidas) ----------
function loadDotEnv() {
  const candidates = [".env", "prisma/.env"];
  for (const file of candidates) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      const key = m[1];
      let value = m[2];
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  }
}
loadDotEnv();

const DEMO_EMAILS = [
  "admin@itsz.edu.mx",
  "maestro@itsz.edu.mx",
  "maestro2@itsz.edu.mx",
  "alumno1@itsz.edu.mx",
  "alumno2@itsz.edu.mx",
  "alumno3@itsz.edu.mx",
  "alumno4@itsz.edu.mx",
  "alumno5@itsz.edu.mx",
];

const db = new PrismaClient();

async function main() {
  const adminCount0 = await db.user.count({ where: { role: "ADMIN" } });
  let admins = adminCount0;
  let deleted = 0;
  let skipped = 0;

  for (const email of DEMO_EMAILS) {
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, role: true, fullName: true },
    });
    if (!user) continue;

    if (user.role === "ADMIN" && admins <= 1) {
      console.log(
        `  ⚠  OMITIDO ${email} — es el ÚNICO administrador. Crea primero tu admin ` +
          `con "npm run create:admin" y vuelve a ejecutar este script.`
      );
      skipped++;
      continue;
    }

    await db.user.delete({ where: { id: user.id } });
    if (user.role === "ADMIN") admins--;
    console.log(`  ✕ Eliminado ${user.role.padEnd(8)} ${email} (${user.fullName})`);
    deleted++;
  }

  // Residuales: grupos cuyos maestros ya no existen (limpieza defensiva)
  const groups = await db.group.findMany({ select: { id: true, name: true, teacherId: true } });
  for (const g of groups) {
    const teacher = await db.user.findUnique({ where: { id: g.teacherId }, select: { id: true } });
    if (!teacher) {
      await db.group.delete({ where: { id: g.id } });
      console.log(`  ✕ Grupo huérfano eliminado: ${g.name}`);
    }
  }

  console.log(
    `\nListo: ${deleted} cuenta(s) demo eliminada(s), ${skipped} omitida(s).`
  );
  const restantes = await db.user.findMany({
    select: { email: true, role: true },
    orderBy: { role: "asc" },
  });
  if (restantes.length === 0) {
    console.log("La base quedó SIN usuarios. Crea el administrador con:");
    console.log('  npm run create:admin -- --email <correo> --name "<nombre>" --password "<clave>"');
  } else {
    console.log(`Usuarios restantes (${restantes.length}):`);
    for (const u of restantes) console.log(`  · [${u.role}] ${u.email}`);
  }
}

main()
  .catch((e) => {
    console.error("ERROR:", e.message);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
