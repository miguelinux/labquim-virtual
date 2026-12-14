// ============================================================
// MOTOR QUÍMICO — Espectros de emisión (Práctica 2)
// Datos de emisión de metales alcalinos/alcalinotérreos y
// del cobre en la prueba de la flama (asa de nicromo).
// ============================================================

export interface SaltSpec {
  id: string;
  name: string;
  element: string;
  symbol: string;
  color: string; // color observado (respuesta del manual)
  lambdaMain: number; // nm longitud de onda dominante
  config: string; // configuración electrónica del átomo
  flameRGB: [number, number, number]; // color dominante de la flama
  lines: number[]; // líneas de emisión características (nm)
  period: number;
  group: string;
}

export const SPECTRA_SALTS: SaltSpec[] = [
  {
    id: "NaCl",
    name: "Cloruro de Sodio",
    element: "Sodio",
    symbol: "Na",
    color: "Amarillo-naranja intenso",
    lambdaMain: 589,
    config: "1s² 2s² 2p⁶ 3s¹  →  [Ne] 3s¹",
    flameRGB: [255, 196, 40],
    lines: [589.0, 589.6, 615],
    period: 3,
    group: "IA (1)",
  },
  {
    id: "KCl",
    name: "Cloruro de Potasio",
    element: "Potasio",
    symbol: "K",
    color: "Violeta pálido (lila)",
    lambdaMain: 404,
    config: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹  →  [Ar] 4s¹",
    flameRGB: [183, 140, 255],
    lines: [404.4, 404.7, 766.5, 769.9],
    period: 4,
    group: "IA (1)",
  },
  {
    id: "SrCl2",
    name: "Cloruro de Estroncio",
    element: "Estroncio",
    symbol: "Sr",
    color: "Rojo carmesí",
    lambdaMain: 674,
    config: "1s² … 4s² 4p⁶ 5s²  →  [Kr] 5s²",
    flameRGB: [255, 64, 64],
    lines: [606, 631, 674, 707],
    period: 5,
    group: "IIA (2)",
  },
  {
    id: "BaCl2",
    name: "Cloruro de Bario",
    element: "Bario",
    symbol: "Ba",
    color: "Verde amarillento",
    lambdaMain: 524,
    config: "1s² … 5s² 5p⁶ 6s²  →  [Xe] 6s²",
    flameRGB: [124, 232, 96],
    lines: [524, 553, 614],
    period: 6,
    group: "IIA (2)",
  },
  {
    id: "LiCl",
    name: "Cloruro de Litio",
    element: "Litio",
    symbol: "Li",
    color: "Rojo carmesí",
    lambdaMain: 670,
    config: "1s² 2s¹  →  [He] 2s¹",
    flameRGB: [255, 84, 110],
    lines: [610.4, 670.8],
    period: 2,
    group: "IA (1)",
  },
  {
    id: "CuSO4",
    name: "Sulfato Cúprico",
    element: "Cobre",
    symbol: "Cu",
    color: "Verde azulado (esmeralda)",
    lambdaMain: 530,
    config: "1s² … 3d¹⁰ 4s¹  →  [Ar] 3d¹⁰ 4s¹",
    flameRGB: [64, 224, 188],
    lines: [510.5, 515.3, 521.8, 570],
    period: 4,
    group: "IB (11)",
  },
];

/** Series espectrales del hidrógeno (marco teórico) */
export const HYDROGEN_SERIES = [
  { name: "Lyman", region: "Ultravioleta", nFinal: 1 },
  { name: "Balmer", region: "Visible", nFinal: 2 },
  { name: "Paschen", region: "Infrarrojo", nFinal: 3 },
  { name: "Brackett", region: "Infrarrojo lejano", nFinal: 4 },
  { name: "Pfund", region: "Infrarrojo lejano", nFinal: 5 },
];

/** Convierte nm a color RGB aproximado (para pintar líneas espectrales) */
export function wavelengthToRGB(nm: number): [number, number, number] {
  let r = 0,
    g = 0,
    b = 0;
  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / 60;
    b = 1;
  } else if (nm < 490) {
    g = (nm - 440) / 50;
    b = 1;
  } else if (nm < 510) {
    g = 1;
    b = -(nm - 510) / 20;
  } else if (nm < 580) {
    r = (nm - 510) / 70;
    g = 1;
  } else if (nm < 645) {
    r = 1;
    g = -(nm - 645) / 65;
  } else if (nm <= 780) {
    r = 1;
  }
  let factor = 1;
  if (nm >= 380 && nm < 420) factor = 0.3 + (0.7 * (nm - 380)) / 40;
  else if (nm > 700 && nm <= 780) factor = 0.3 + (0.7 * (780 - nm)) / 80;
  else if (nm > 780) factor = 0.18;
  const c = (v: number) => Math.round(255 * Math.pow(v * factor, 0.8));
  return [c(r), c(g), c(b)];
}
