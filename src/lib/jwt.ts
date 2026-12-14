// ============================================================
// JWT HS256 firmado con HMAC-SHA256 (node:crypto), sin
// dependencias externas. Cookie httpOnly.
// ============================================================
import { createHmac, timingSafeEqual } from "crypto";
import type { JwtPayload } from "./types";

const SECRET: string =
  process.env.JWT_SECRET || "labquim-itsz-dev-secret-change-in-production-2026";

// Aviso explícito en producción: la clave por defecto es pública,
// así que cualquiera podría falsificar tokens si no se configura JWT_SECRET.
if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
  console.error(
    "[SEGURIDAD] JWT_SECRET no está definido. Se está usando la clave de " +
      "desarrollo pública. Configure JWT_SECRET en el .env (openssl rand -base64 48) " +
      "y reinicie el servidor; mientras tanto las sesiones NO son seguras."
  );
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function b64urlDecode(input: string): Buffer {
  input = input.replace(/-/g, "+").replace(/_/g, "/");
  while (input.length % 4) input += "=";
  return Buffer.from(input, "base64");
}

export function signJwt(payload: Omit<JwtPayload, "exp">, ttlSec = 8 * 3600): string {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body: JwtPayload = { ...payload, exp: Math.floor(Date.now() / 1000) + ttlSec };
  const claims = b64url(JSON.stringify(body));
  const sig = b64url(createHmac("sha256", SECRET).update(`${header}.${claims}`).digest());
  return `${header}.${claims}.${sig}`;
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    const [header, claims, sig] = token.split(".");
    if (!header || !claims || !sig) return null;
    const expected = b64url(createHmac("sha256", SECRET).update(`${header}.${claims}`).digest());
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(b64urlDecode(claims).toString()) as JwtPayload;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
