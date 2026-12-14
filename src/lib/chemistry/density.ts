// ============================================================
// MOTOR QUÍMICO — Densidad (Práctica 1)
// Objetos del experimento con densidades reales (g/cm³).
// Vive en lib/ para que el SERVIDOR pueda recalificar el
// intento (anti-trampa) con los mismos datos que el cliente.
// ============================================================

export interface DensityObject {
  id: string;
  name: string;
  realDensity: number;
}

export const DENSITY_OBJECTS: DensityObject[] = [
  { id: "AL", name: "Cilindro de aluminio", realDensity: 2.7 },
  { id: "FE", name: "Esfera de acero", realDensity: 7.85 },
  { id: "CU", name: "Barra de cobre", realDensity: 8.96 },
];
