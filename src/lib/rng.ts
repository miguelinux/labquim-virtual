// ============================================================
// Motor de Generación Estocástica de Datos (anti-plagio)
// PRNG determinista por semilla: cada alumno/sesión recibe
// valores ligeramente distintos e irreproducibles entre
// cuentas, pero verificables por el profesor vía seed.
// ============================================================

/** mulberry32 — PRNG rápido y de alta calidad para simulación */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Valor aleatorio uniforme en [min, max) con `decimals` decimales */
export function randRange(rng: () => number, min: number, max: number, decimals = 3): number {
  const v = min + rng() * (max - min);
  const f = Math.pow(10, decimals);
  return Math.round(v * f) / f;
}

/** Selección aleatoria ponderada */
export function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

/** Genera una semilla nueva a partir de crypto (para sesiones) */
export function newSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

/** Hash entero simple de string → seed (para reproducibilidad) */
export function seedFromString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
