// ============================================================
// Cliente API — añade el JWT por header Authorization: Bearer
// a TODAS las peticiones. Funciona aunque el navegador bloquee
// cookies de terceros (iframes de vista previa, Safari ITP,
// Chrome con cookies de terceros deshabilitadas, etc.).
// El token se persiste en localStorage cuando está disponible
// y SIEMPRE vive también en memoria durante la sesión (fallback
// para navegadores que bloquean storage en iframes).
// ============================================================
const TOKEN_KEY = "labquim_jwt";

/** Respaldo en memoria: sobrevive mientras la pestaña no recargue. */
let memoryToken: string | null = null;

export function getToken(): string | null {
  if (memoryToken) return memoryToken;
  try {
    const t = localStorage.getItem(TOKEN_KEY);
    if (t) memoryToken = t; // rehidratar memoria desde storage
    return t;
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  memoryToken = token;
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage bloqueado — el token vive en memoria */
  }
}

/** fetch con Authorization: Bearer automático. */
export async function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers ?? {});
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(url, { ...init, headers, credentials: "same-origin" });
}
