#!/usr/bin/env node
// ============================================================
// LabQuim Virtual — Gestión del usuario ADMINISTRADOR
//
// Crea (o restablece) un usuario con rol ADMIN en la base de
// datos. Funciona con Node.js >= 18, sin dependencias extra:
// usa @prisma/client (generado con `npm run db:generate`) y
// node:crypto con el MISMO formato scrypt de src/lib/password.ts
// (scrypt$N$r$p$saltHex$hashHex), por lo que las contraseñas
// que produce inician sesión sin problemas.
//
// Uso:
//   npm run create:admin -- --email admin@itsz.edu.mx \
//     --name "Nombre Apellido" --password "Clave123*"
//
//   Si el correo ya existe, se actualiza nombre, contraseña y
//   se reactiva la cuenta (idempotente). Útil también para
//   restablecer la contraseña de un administrador perdido.
//
//   También funciona con Bun: bun scripts/create-admin.mjs ...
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

// ---------- Argumentos ----------
function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--email" || a === "--name" || a === "--password") {
      const value = argv[++i];
      if (!value) fail(`Falta el valor de ${a}`);
      out[a.slice(2)] = value;
    } else if (a === "--help" || a === "-h") {
      usage();
      process.exit(0);
    } else {
      fail(`Argumento no reconocido: ${a}`);
    }
  }
  return out;
}

function usage() {
  console.log(`Uso:
  node scripts/create-admin.mjs --email <correo> --name "<nombre completo>" --password "<contraseña>"

Ejemplo:
  node scripts/create-admin.mjs --email admin@itsz.edu.mx --name "Admin del Sistema" --password "Admin123*"

Notas:
  * Si el correo ya existe, se actualizan nombre y contraseña (restablecimiento).
  * La contraseña debe tener al menos 8 caracteres.
  * DATABASE_URL se lee del archivo .env si no está definida como variable de entorno.`);
}

function fail(msg) {
  console.error(`ERROR: ${msg}\n`);
  usage();
  process.exit(1);
}

const args = parseArgs(process.argv.slice(2));
const email = (args.email || "").trim().toLowerCase();
const fullName = (args.name || "").trim();
const password = args.password || "";

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  fail("Debes indicar un correo válido con --email");
if (!fullName) fail("Debes indicar el nombre completo con --name");
if (password.length < 8) fail("La contraseña debe tener al menos 8 caracteres");

// ---------- Ejecución ----------
const db = new PrismaClient();

async function main() {
  const existing = await db.user.findUnique({ where: { email } });

  if (existing) {
    await db.user.update({
      where: { email },
      data: {
        fullName,
        passwordHash: hashPassword(password),
        role: "ADMIN",
        isActive: true,
        mustChangePw: false,
      },
    });
    console.log(`\n✔ Administrador ACTUALIZADO: ${email}`);
    console.log("  (nombre, contraseña y rol fueron restablecidos)");
  } else {
    const user = await db.user.create({
      data: {
        email,
        passwordHash: hashPassword(password),
        fullName,
        role: "ADMIN",
      },
    });
    console.log(`\n✔ Administrador CREADO: ${email} (id: ${user.id})`);
  }

  const total = await db.user.count({ where: { role: "ADMIN" } });
  console.log(`\nAdministradores en la base de datos: ${total}`);
  console.log("Inicia sesión en la aplicación con este correo y su contraseña.\n");
}

main()
  .catch((e) => {
    console.error("ERROR:", e.message);
    if (e.message.includes("DATABASE_URL"))
      console.error("Sugerencia: define DATABASE_URL en el archivo .env");
    process.exit(1);
  })
  .finally(() => db.$disconnect());
