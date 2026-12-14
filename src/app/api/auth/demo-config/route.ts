// ============================================================
// Indica al cliente si debe mostrar el panel de acceso rápido
// con cuentas de demostración en la pantalla de login.
//
// Se controla con la variable de entorno SHOW_DEMO_PANEL ("true"
// para mostrarla). Es una variable de EJECUCIÓN: se puede activar
// o desactivar editando el .env y recreando el contenedor con
// `docker compose up -d` — sin reconstruir la imagen.
//
// Útil para presentaciones (defensa de tesis, demos en aula).
// En producción normal se deja desactivada.
// ============================================================
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    demoPanel: process.env.SHOW_DEMO_PANEL === "true",
  });
}
