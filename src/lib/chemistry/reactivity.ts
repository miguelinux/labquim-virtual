// ============================================================
// MOTOR QUÍMICO — Reactividad de metales con agua (Práctica 3)
// Identificación física de elementos y periodicidad.
// Datos del manual oficial: Na, K, Ca, Zn en vasos de
// precipitados con agua destilada.
// ============================================================

export interface MetalSpec {
  id: string; // "Na"
  name: string;
  symbol: string;
  Z: number; // número atómico
  group: string; // grupo (familia)
  period: number; // periodo
  config: string; // configuración electrónica
  valence: string; // electrones de valencia
  appearance: string; // identificación física (apariencia)
  storedIn: string; // conservación en el laboratorio
  reaction: string; // comportamiento observado (respuesta del manual)
  fx: "VIOLENT" | "VERY_VIOLENT" | "MODERATE" | "NONE";
  flameRGB: [number, number, number]; // color del destello / acento
  product: string; // productos formados
  equation: string; // ecuación balanceada (manual)
  position: string; // ubicación en la tabla periódica (respuesta)
  density: string; // g/cm³
  en: string; // electronegatividad (Pauling)
}

export const REACTIVITY_METALS: MetalSpec[] = [
  {
    id: "Na",
    name: "Sodio",
    symbol: "Na",
    Z: 11,
    group: "IA (1)",
    period: 3,
    config: "1s² 2s² 2p⁶ 3s¹  →  [Ne] 3s¹",
    valence: "1 e⁻ de valencia (3s¹)",
    appearance: "Metal blando blanco plateado que se corta con cuchillo; su superficie fresca brilla y se mate al oxidarse con el aire",
    storedIn: "Sumergido en queroseno (aislado del O₂ y de la humedad)",
    reaction: "Violenta: flama amarilla, se libera H₂ y se enciende",
    fx: "VIOLENT",
    flameRGB: [255, 196, 40],
    product: "Hidróxido de sodio (NaOH) + hidrógeno (H₂↑)",
    equation: "2 Na + 2 H₂O → 2 NaOH + H₂↑",
    position: "Grupo IA (1), periodo 3 — metal alcalino",
    density: "0.97 g/cm³ (flota en el agua)",
    en: "0.93",
  },
  {
    id: "K",
    name: "Potasio",
    symbol: "K",
    Z: 19,
    group: "IA (1)",
    period: 4,
    config: "1s² … 3s² 3p⁶ 4s¹  →  [Ar] 4s¹",
    valence: "1 e⁻ de valencia (4s¹)",
    appearance: "Metal blando gris plateado, aún más blando que el sodio; brillo metálico momentáneo al cortarse",
    storedIn: "Sumergido en queroseno (aislado del O₂ y de la humedad)",
    reaction: "Muy violenta: flama lila, chasquido del H₂ al encenderse",
    fx: "VERY_VIOLENT",
    flameRGB: [183, 140, 255],
    product: "Hidróxido de potasio (KOH) + hidrógeno (H₂↑)",
    equation: "2 K + 2 H₂O → 2 KOH + H₂↑",
    position: "Grupo IA (1), periodo 4 — metal alcalino",
    density: "0.86 g/cm³ (flota en el agua)",
    en: "0.82",
  },
  {
    id: "Ca",
    name: "Calcio",
    symbol: "Ca",
    Z: 20,
    group: "IIA (2)",
    period: 4,
    config: "1s² … 3s² 3p⁶ 4s²  →  [Ar] 4s²",
    valence: "2 e⁻ de valencia (4s²)",
    appearance: "Metal duro gris claro, en fragmentos o granulos; brillo metálico apagado",
    storedIn: "Frasco hermético seco (no requiere queroseno)",
    reaction: "Moderada: burbujeo lento constante y turbidez blanca de Ca(OH)₂",
    fx: "MODERATE",
    flameRGB: [255, 118, 74],
    product: "Hidróxido de calcio (Ca(OH)₂) + hidrógeno (H₂↑)",
    equation: "Ca + 2 H₂O → Ca(OH)₂ + H₂↑",
    position: "Grupo IIA (2), periodo 4 — metal alcalinotérreo",
    density: "1.55 g/cm³",
    en: "1.00",
  },
  {
    id: "Zn",
    name: "Zinc",
    symbol: "Zn",
    Z: 30,
    group: "IIB (12)",
    period: 4,
    config: "1s² … 3s² 3p⁶ 3d¹⁰ 4s²  →  [Ar] 3d¹⁰ 4s²",
    valence: "2 e⁻ de valencia (4s²)",
    appearance: "Metal gris azulado brillante, rígido, en láminas o granulos; no se conserva en queroseno",
    storedIn: "Frasco seco al aire (no reacciona con la humedad ambiente)",
    reaction: "No reacciona con agua fría: sin cambio observable",
    fx: "NONE",
    flameRGB: [125, 158, 192],
    product: "No hay productos (no reacciona en frío)",
    equation: "Zn + H₂O → no reacciona en frío",
    position: "Grupo IIB (12), periodo 4 — metal de transición",
    density: "7.14 g/cm³ (se hunde)",
    en: "1.65",
  },
];

/** Propiedades periódicas (marco teórico del manual) */
export const PERIODIC_PROPERTIES = [
  {
    n: 1,
    name: "Radio atómico",
    trend: "Aumenta hacia abajo en un grupo y disminuye hacia la derecha en un periodo",
    reason: "Más niveles de energía al bajar; mayor carga nuclear efectiva al avanzar en el periodo",
  },
  {
    n: 2,
    name: "Energía de ionización",
    trend: "Disminuye hacia abajo en un grupo y aumenta hacia la derecha en un periodo",
    reason: "El electrón externo lejano se pierde fácil; cerca del núcleo cuesta más retirarlo",
  },
  {
    n: 3,
    name: "Electronegatividad",
    trend: "Disminuye hacia abajo en un grupo y aumenta hacia la derecha en un periodo",
    reason: "Capacidad de atraer electrones del enlace; máxima en el flúor (3.98)",
  },
  {
    n: 4,
    name: "Afinidad electrónica",
    trend: "Disminuye hacia abajo en un grupo y aumenta hacia la derecha en un periodo",
    reason: "Energía liberada al ganar un electrón; los no metales la tienen mayor",
  },
  {
    n: 5,
    name: "Carácter metálico",
    trend: "Aumenta hacia abajo en un grupo y hacia la izquierda en un periodo",
    reason: "Se pierde el electrón de valencia con facilidad → cationes y enlaces iónicos",
  },
];

/** Comparativa periódica de los 4 metales del ensayo */
export const METAL_TREND_TABLE = [
  { prop: "Radio atómico (pm)", Na: "186", K: "227", Ca: "197", Zn: "134" },
  { prop: "E. de ionización (kJ/mol)", Na: "496", K: "419", Ca: "590", Zn: "906" },
  { prop: "Electronegatividad", Na: "0.93", K: "0.82", Ca: "1.00", Zn: "1.65" },
  { prop: "Punto de fusión (°C)", Na: "97.8", K: "63.5", Ca: "842", Zn: "420" },
];
