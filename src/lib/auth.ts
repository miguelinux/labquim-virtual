// ============================================================
// Autenticación y control de acceso (RBAC) del servidor.
// Acepta el JWT por DOS vías (la que llegue primero):
//   1. Header "Authorization: Bearer <token>"  ← inmune al
//      bloqueo de cookies de terceros (iframes de preview)
//   2. Cookie httpOnly labquim_token           ← flujo clásico
// ============================================================
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyJwt } from "./jwt";
import type { JwtPayload, Role } from "./types";
import { db } from "./db";

export const AUTH_COOKIE = "labquim_token";

export interface AuthContext {
  payload: JwtPayload;
}

/**
 * Opciones de cookie de sesión adaptadas al entorno de despliegue.
 * Si el tráfico llega por HTTPS detrás de un proxy (x-forwarded-proto),
 * se usa SameSite=None + Secure + Partitioned (CHIPS) para que la sesión
 * persista incluso cuando la app corre dentro de un iframe de vista
 * previa (contexto de terceros). En HTTP local (dev) se usa Lax clásico,
 * ya que SameSite=None sin Secure es rechazado por los navegadores.
 */
export function authCookieOptions(req: Request, maxAge: number) {
  const proto = (req.headers.get("x-forwarded-proto") ?? "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const isHttps = proto === "https" || (!proto && req.url.startsWith("https://"));
  return {
    httpOnly: true,
    path: "/",
    maxAge,
    sameSite: (isHttps ? "none" : "lax") as "none" | "lax",
    secure: isHttps,
    ...(isHttps ? { partitioned: true } : {}),
  };
}

/** Extrae el JWT del header Authorization: Bearer (si existe). */
export function bearerFromRequest(req?: Request): string | null {
  if (!req) return null;
  const h = req.headers.get("authorization");
  if (h && h.toLowerCase().startsWith("bearer ")) {
    const t = h.slice(7).trim();
    return t.length > 0 ? t : null;
  }
  return null;
}

/**
 * Lee la sesión actual: primero el Bearer header (funciona siempre),
 * después la cookie httpOnly (respaldo del flujo clásico).
 */
export async function getAuth(req?: Request): Promise<JwtPayload | null> {
  let payload: JwtPayload | null = null;

  const bearer = bearerFromRequest(req);
  if (bearer) payload = verifyJwt(bearer);

  if (!payload) {
    const store = await cookies();
    const token = store.get(AUTH_COOKIE)?.value;
    if (token) payload = verifyJwt(token);
  }

  if (!payload) return null;
  // Verificar que el usuario siga activo
  const user = await db.user.findUnique({ where: { id: payload.sub }, select: { isActive: true } });
  if (!user?.isActive) return null;
  return payload;
}

/** Respuesta 401 estándar */
export function unauthorized(msg = "No autenticado") {
  return NextResponse.json({ error: msg }, { status: 401 });
}

/** Respuesta 403 estándar */
export function forbidden(msg = "No tiene permisos para esta operación") {
  return NextResponse.json({ error: msg }, { status: 403 });
}

/**
 * Guard RBAC: exige sesión válida (Bearer o cookie) y (opcionalmente)
 * uno de los roles indicados. Devuelve el payload si pasa, o una
 * NextResponse de error.
 */
export async function requireAuth(
  roles?: Role[],
  req?: Request
): Promise<{ ok: true; auth: JwtPayload } | { ok: false; response: NextResponse }> {
  const auth = await getAuth(req);
  if (!auth) return { ok: false, response: unauthorized() };
  if (roles && roles.length > 0 && !roles.includes(auth.role)) {
    return { ok: false, response: forbidden() };
  }
  return { ok: true, auth };
}

export function toSafeUser(u: {
  id: string;
  email: string;
  fullName: string;
  role: string;
  controlNumber: string | null;
  career: string | null;
  group: string | null;
  isActive: boolean;
  mustChangePw: boolean;
  createdAt: Date;
}) {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role: u.role as Role,
    controlNumber: u.controlNumber,
    career: u.career,
    group: u.group,
    isActive: u.isActive,
    mustChangePw: u.mustChangePw,
    createdAt: u.createdAt.toISOString(),
  };
}
