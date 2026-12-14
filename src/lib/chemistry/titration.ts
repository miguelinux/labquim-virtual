// ============================================================
// MOTOR QUÍMICO — Volumetría ácido-base (Práctica 6)
// Calcula pH exacto por punto de la titulación, color de
// indicadores y punto de equivalencia.
// ============================================================

export const KW = 1e-14;

export interface AcidSample {
  id: string;
  name: string;
  short: string;
  type: "strong" | "weak";
  Ka: number;
  pKa: number;
  acidName: string;
  dilution: string | null; // "1:10" si la muestra se diluyó
  baseConc: number; // M de NaOH en bureta
  aliquotMl: number; // alícuota de ácido en el matraz
  Ca: number; // concentración real (estocástica) tras dilución
}

export interface SampleSpec {
  id: string;
  name: string;
  short: string;
  type: "strong" | "weak";
  Ka?: number;
  acidName: string;
  undilutedRange: [number, number]; // M antes de diluir
  dilution: string | null;
  indicatorSuggest: string;
  aliquotMl: number; // alícuota que indica el manual (incisos a/b/c)
}

export const SAMPLES: SampleSpec[] = [
  {
    id: "HCl",
    name: "Ácido clorhídrico (solución a determinar)",
    short: "HCl",
    type: "strong",
    acidName: "HCl",
    undilutedRange: [0.08, 0.098],
    dilution: null,
    indicatorSuggest: "Fenolftaleína o anaranjado de metilo",
    aliquotMl: 20,
  },
  {
    id: "VINAGRE",
    name: "Vinagre (ácido acético CH₃COOH)",
    short: "Vinagre",
    type: "weak",
    Ka: 1.8e-5,
    acidName: "CH₃COOH",
    undilutedRange: [0.8, 0.95],
    dilution: "1:10",
    indicatorSuggest: "Fenolftaleína",
    aliquotMl: 20,
  },
  {
    id: "REFRESCO",
    name: "Refresco de lima-limón (ácido cítrico)",
    short: "Refresco",
    type: "weak",
    Ka: 7.4e-4,
    acidName: "H₃Cit (expresada como ácido cítrico)",
    undilutedRange: [0.15, 0.19],
    dilution: null,
    indicatorSuggest: "Fenolftaleína",
    aliquotMl: 10,
  },
  {
    id: "NARANJADA",
    name: "Jugo de naranja / naranjada (ácido cítrico)",
    short: "Naranjada",
    type: "weak",
    Ka: 7.4e-4,
    acidName: "H₃Cit (expresada como ácido cítrico)",
    undilutedRange: [0.12, 0.16],
    dilution: null,
    indicatorSuggest: "Fenolftaleína",
    aliquotMl: 10,
  },
];

/** Construye la muestra concreta para una sesión (concentración ya estocástica) */
export function buildSample(spec: SampleSpec, undilutedConc: number): AcidSample {
  // Dilución aplicada cuando corresponde (1:10 → ×0.1)
  const f = spec.dilution ? 0.1 : 1;
  const Ca = Math.round(undilutedConc * f * 10000) / 10000;
  return {
    id: spec.id,
    name: spec.name,
    short: spec.short,
    type: spec.type,
    Ka: spec.Ka ?? 1e-7,
    pKa: -Math.log10(spec.Ka ?? 1e-7),
    acidName: spec.acidName,
    dilution: spec.dilution,
    baseConc: 0.1,
    aliquotMl: spec.aliquotMl,
    Ca,
  };
}

/** Punto de equivalencia teórico: V NaOH (mL) = Ca·Va / Cb */
export function equivalenceVolume(sample: AcidSample): number {
  return (sample.aliquotMl * sample.Ca) / sample.baseConc;
}

/** pH inicial de un ácido débil puro (cuadrática): x² + Ka·x − Ka·Ca = 0 */
function weakInitialPH(Ca: number, Ka: number): number {
  const x = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * Ca)) / 2;
  return -Math.log10(x);
}

/**
 * pH de la mezcla tras añadir vbMl de NaOH (Cb) a la alícuota de ácido (Ca).
 * Ácido fuerte → estequiometría exacta.
 * Ácido débil → cuadrática inicial, Henderson–Hasselbalch en el buffer,
 * hidrólisis del anión en el punto de equivalencia, exceso de OH− después.
 */
export function computePH(
  sample: { type: "strong" | "weak"; Ka: number; baseConc: number; aliquotMl: number; Ca: number },
  vbMl: number
): number {
  const Va = sample.aliquotMl / 1000;
  const Vb = vbMl / 1000;
  const Ca = sample.Ca;
  const Cb = sample.baseConc;
  const nA = Ca * Va;
  const nB = Cb * Vb;
  const Vt = Va + Vb;
  if (Vt <= 0) return 7;

  if (sample.type === "strong") {
    // Tolerancia relativa alrededor de la equivalencia: el redondeo
    // flotante puede dejar nB una fracción por debajo de nA incluso en
    // el punto exacto; químicamente el pH allí es 7.0 (Skoog [6]).
    if (Math.abs(nB - nA) < nA * 1e-9) return 7.0;
    if (nB < nA) {
      const h = (nA - nB) / Vt;
      return -Math.log10(Math.max(h, 1e-16));
    }
    if (nB <= nA * 1.0000001) return 7.0;
    const oh = (nB - nA) / Vt;
    return 14 - -Math.log10(Math.max(oh, 1e-16));
  }

  // ---- Ácido débil ----
  const Ka = sample.Ka;
  const pKa = -Math.log10(Ka);

  if (Vb <= 1e-9) return weakInitialPH(Ca, Ka);

  if (nB < nA) {
    const frac = nB / nA;
    if (frac < 0.01) {
      const na = nB / Vt;
      const CT = nA / Vt;
      const A = Ka + na;
      const B = Ka * (CT - na);
      const h = (-A + Math.sqrt(A * A + 4 * B)) / 2;
      return -Math.log10(Math.max(h, 1e-16));
    }
    // Evita la singularidad de Henderson–Hasselbalch cuando nB ≈ nA
    // (redondeo flotante en la equivalencia): trátelo como hidrólisis.
    if (nA - nB > nA * 1e-6) {
      return pKa + Math.log10(nB / (nA - nB));
    }
  }

  if (nB <= nA * 1.0000001) {
    const Kb = KW / Ka;
    const Csalt = nA / Vt;
    const oh = Math.sqrt(Kb * Csalt);
    return 14 - -Math.log10(Math.max(oh, 1e-16));
  }

  const oh = (nB - nA) / Vt;
  return 14 - -Math.log10(Math.max(oh, 1e-16));
}

// ------------------------------------------------------------
// Indicadores de pH (según manual: fenolftaleína y anaranjado de metilo)
// ------------------------------------------------------------
export interface Indicator {
  id: string;
  name: string;
  low: number;
  high: number;
  colorLow: [number, number, number];
  colorHigh: [number, number, number];
  alphaHigh: number;
}

export const INDICATORS: Indicator[] = [
  {
    id: "FENOL",
    name: "Fenolftaleína",
    low: 8.2,
    high: 10.0,
    colorLow: [248, 250, 252],
    colorHigh: [236, 72, 153],
    alphaHigh: 0.92,
  },
  {
    id: "MO",
    name: "Anaranjado de metilo",
    low: 3.1,
    high: 4.4,
    colorLow: [220, 38, 38],
    colorHigh: [250, 204, 21],
    alphaHigh: 0.95,
  },
];

export function indicatorRGB(
  ind: Indicator,
  pH: number
): { rgb: [number, number, number]; alpha: number } {
  if (pH < ind.low) return { rgb: ind.colorLow, alpha: 0 };
  if (pH > ind.high) return { rgb: ind.colorHigh, alpha: ind.alphaHigh };
  const t = (pH - ind.low) / (ind.high - ind.low);
  const rgb: [number, number, number] = [
    Math.round(ind.colorLow[0] + (ind.colorHigh[0] - ind.colorLow[0]) * t),
    Math.round(ind.colorLow[1] + (ind.colorHigh[1] - ind.colorLow[1]) * t),
    Math.round(ind.colorLow[2] + (ind.colorHigh[2] - ind.colorLow[2]) * t),
  ];
  return { rgb, alpha: 0.15 + t * (ind.alphaHigh - 0.15) };
}

export function vireState(ind: Indicator, pH: number): "ACIDO" | "TRANSICION" | "VIRADO" {
  if (pH < ind.low) return "ACIDO";
  if (pH > ind.high) return "VIRADO";
  return "TRANSICION";
}

export function endpointErrorPct(vEndMl: number, vEqMl: number): number {
  return (Math.abs(vEndMl - vEqMl) / vEqMl) * 100;
}

/**
 * Calificación de una práctica de titulación (0–100):
 * −8 pts por cada % de error medio en el volumen del vire,
 * +8 pts de bono si se realizó el duplicado del procedimiento.
 */
export function scoreTitration(errorsPct: number[], hasDuplicate: boolean): number {
  if (errorsPct.length === 0) return 0;
  const avg = errorsPct.reduce((a, b) => a + b, 0) / errorsPct.length;
  let score = Math.max(0, 100 - avg * 8);
  if (hasDuplicate) score = Math.min(100, score + 8);
  return Math.round(score * 10) / 10;
}
