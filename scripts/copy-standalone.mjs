#!/usr/bin/env node
// ============================================================
// Copia multiplataforma (Windows/Linux/macOS) de los archivos
// estáticos al servidor standalone de Next.js.
//
// Sustituye a `cp -r` (inexistente en el shell de Windows) para
// que `npm run build` funcione en cualquier sistema operativo.
// Node >= 16.7 usa fs.cpSync; sin dependencias externas.
// ============================================================
import { cpSync, existsSync } from "fs";
import { join } from "path";

const root = process.cwd();
const standalone = join(root, ".next", "standalone");

if (!existsSync(standalone)) {
  console.error("ERROR: no existe .next/standalone — ejecuta `next build` antes de este script.");
  process.exit(1);
}

// 1. Recursos estáticos compilados del cliente
cpSync(join(root, ".next", "static"), join(standalone, ".next", "static"), {
  recursive: true,
});

// 2. Carpeta public (imágenes, robots.txt, logo)
if (existsSync(join(root, "public"))) {
  cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
}

// 3. DDL del esquema (prisma/init.sql) — lo usa ensureSchema para
//    crear las tablas automáticamente en bases de datos nuevas.
if (existsSync(join(root, "prisma", "init.sql"))) {
  cpSync(join(root, "prisma", "init.sql"), join(standalone, "prisma", "init.sql"));
}

console.log("Standalone listo: .next/static, public y prisma/init.sql copiados a .next/standalone/");
