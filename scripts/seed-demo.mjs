#!/usr/bin/env node
// ============================================================
// LabQuim Virtual — Modo DEMOSTRACIÓN (opcional)
//
// Crea las cuentas demo del sistema para presentaciones
// (defensa de tesis, demostraciones en aula). Es el complemento
// exacto de remove-demo-users.mjs: lo que uno crea, el otro borra.
//
//   admin@itsz.edu.mx     Admin123*    (ADMIN)
//   maestro@itsz.edu.mx   Maestro123*  (TEACHER)
//   maestro2@itsz.edu.mx  Maestro123*  (TEACHER)
//   alumno1..5@itsz.edu.mx Alumno123*  (STUDENT)
//
// SEGURIDAD / IDEMPOTENCIA:
//   * Si una cuenta ya existe (demo O real con el mismo correo),
//     se OMITE sin modificarla: nunca toca usuarios reales.
//   * Los grupos demo (7A, 7B, 5A) solo se crean si no existe
//     otro grupo con ese nombre.
//   * Se puede ejecutar las veces que sea necesario.
//
// Uso:
//   npm run seed:demo
//   (con Docker: docker compose exec labquim node scripts/seed-demo.mjs)
// ============================================================
import { PrismaClient } from "@prisma/client";
import { scryptSync, randomBytes } from "crypto";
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

// ---------- Hash idéntico a src/lib/password.ts ----------
const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 64;

function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEYLEN, { N, r: R, p: P });
  return `scrypt$${N}$${R}$${P}$${salt.toString("hex")}$${hash.toString("hex")}`;
}

const PASS = {
  ADMIN: "Admin123*",
  TEACHER: "Maestro123*",
  STUDENT: "Alumno123*",
};

const DEMO_USERS = [
  { email: "admin@itsz.edu.mx", fullName: "Admin del Sistema", role: "ADMIN" },
  { email: "maestro@itsz.edu.mx", fullName: "Mtra. Ana Laura Ramírez", role: "TEACHER" },
  { email: "maestro2@itsz.edu.mx", fullName: "Mtro. Jorge Vilchis", role: "TEACHER" },
  {
    email: "alumno1@itsz.edu.mx",
    fullName: "María Fernanda López",
    role: "STUDENT",
    controlNumber: "23450121",
    career: "Ing. Sistemas Computacionales",
    group: "7A",
  },
  {
    email: "alumno2@itsz.edu.mx",
    fullName: "Carlos Andrés Mendoza",
    role: "STUDENT",
    controlNumber: "23450122",
    career: "Ing. Sistemas Computacionales",
    group: "7A",
  },
  {
    email: "alumno3@itsz.edu.mx",
    fullName: "Ximena Guadalupe Torres",
    role: "STUDENT",
    controlNumber: "23450203",
    career: "Ing. Ambiental",
    group: "7B",
  },
  {
    email: "alumno4@itsz.edu.mx",
    fullName: "Diego Armando Salazar",
    role: "STUDENT",
    controlNumber: "23450204",
    career: "Ing. Ambiental",
    group: "7B",
  },
  {
    email: "alumno5@itsz.edu.mx",
    fullName: "Renata Sofía Ortiz",
    role: "STUDENT",
    controlNumber: "23450311",
    career: "Química Industrial",
    group: "5A",
  },
];

const DEMO_GROUPS = [
  { name: "7A", code: "7A-QUIM", teacherEmail: "maestro@itsz.edu.mx" },
  { name: "7B", code: "7B-QUIM", teacherEmail: "maestro@itsz.edu.mx" },
  { name: "5A", code: "5A-QUIM", teacherEmail: "maestro2@itsz.edu.mx" },
];

const db = new PrismaClient();

async function main() {
  let created = 0;
  let skipped = 0;

  console.log("\nModo demostración — creando cuentas (las existentes se omiten):\n");

  const ids = {};
  for (const u of DEMO_USERS) {
    const existing = await db.user.findUnique({ where: { email: u.email } });
    if (existing) {
      console.log(`  = OMITIDO  ${u.role.padEnd(8)} ${u.email} (ya existe)`);
      skipped++;
      ids[u.email] = existing.id;
      continue;
    }
    const user = await db.user.create({
      data: {
        email: u.email,
        passwordHash: hashPassword(PASS[u.role]),
        fullName: u.fullName,
        role: u.role,
        controlNumber: u.controlNumber ?? null,
        career: u.career ?? null,
        group: u.group ?? null,
      },
    });
    ids[u.email] = user.id;
    console.log(`  + CREADO   ${u.role.padEnd(8)} ${u.email} — ${u.fullName}`);
    created++;
  }

  // Grupos demo (solo si el nombre está libre; el código es único)
  for (const g of DEMO_GROUPS) {
    const exists = await db.group.findUnique({ where: { name: g.name } });
    if (exists) {
      console.log(`  = Grupo OMITIDO ${g.name} (ya existe un grupo con ese nombre)`);
      continue;
    }
    const teacherId = ids[g.teacherEmail];
    if (!teacherId) {
      console.log(`  ! Grupo ${g.name} omitido: su maestro demo no está disponible`);
      continue;
    }
    try {
      await db.group.create({
        data: { name: g.name, code: g.code, teacherId },
      });
      console.log(`  + Grupo creado ${g.name} (código de invitación: ${g.code})`);
    } catch (e) {
      console.log(`  ! Grupo ${g.name} no creado: ${e.message.split("\n")[0]}`);
    }
  }

  console.log(
    `\nListo: ${created} cuenta(s) creada(s), ${skipped} ya existente(s).`,
  );
  console.log("\nCredenciales de demostración:");
  console.log("  Administrador : admin@itsz.edu.mx     / Admin123*");
  console.log("  Maestros      : maestro@itsz.edu.mx   / Maestro123*");
  console.log("                  maestro2@itsz.edu.mx  / Maestro123*");
  console.log("  Alumnos       : alumno1..5@itsz.edu.mx / Alumno123*");
  console.log("\nPara retirarlas después de la presentación:");
  console.log("  npm run remove:demo   (o docker compose exec labquim node scripts/remove-demo-users.mjs)\n");
}

main()
  .catch((e) => {
    console.error("ERROR:", e.message);
    if (e.message.includes("DATABASE_URL"))
      console.error("Sugerencia: define DATABASE_URL en el archivo .env");
    process.exit(1);
  })
  .finally(() => db.$disconnect());
