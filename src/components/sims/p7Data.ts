// ============================================================
// Datos didácticos de la Práctica 7 — Estequiometría y
// rendimiento de reacción. Contenido tomado del manual oficial
// (págs. 30-32):
// · Marco teórico (5 preguntas del manual → 6 MCQ: estequiometría,
//   leyes de Proust y Dalton, reactivo limitante, rendimiento)
// · Material (7 tubos de ensayo, gradilla, 2 pipetas de 10 mL con
//   perilla, papel filtro, regla, balanza analítica, estufa,
//   embudo) y reactivos (CuSO₄ 0.05 M, sosa 0.05 M, agua destilada)
// · Procedimiento: balancear CuSO₄ + NaOH → Cu(OH)₂↓ + Na₂SO₄;
//   7 tubos con 3 mL de CuSO₄ fijo y sosa 1-7 mL (pipeta exclusiva
//   por solución); agitar y reposar 20 min; tabla con masas,
//   reactivo limitante, teórico, real y % de rendimiento;
//   gravimetría: pesar papel → filtrar → estufa → pesar por
//   diferencia → % de rendimiento.
// ============================================================

import { buildOptions } from "./p1Data";

// ------------------------------------------------------------
// Química de la serie (calculada, no hardcodeada)
// CuSO₄ + 2 NaOH → Cu(OH)₂↓ + Na₂SO₄   (1 : 2)
// ------------------------------------------------------------
export const M_CUSO4 = 159.61; // g/mol (anhidro)
export const M_NAOH = 40.0; // g/mol
export const M_CUOH2 = 97.56; // g/mol
const CUS_ML = 3; // mL de CuSO₄ 0.05 M en cada tubo (manual)
const MOL = 0.05; // M de ambas soluciones (manual)

export interface TubeChem {
  n: number; // número de tubo (1..7)
  vCus: number; // mL de CuSO₄
  vNa: number; // mL de sosa
  nCusMmol: number; // mmol de CuSO₄
  nNaMmol: number; // mmol de NaOH
  gCus: number; // masa de soluto CuSO₄ (g)
  gNa: number; // masa de soluto NaOH (g)
  limitante: "NaOH" | "CuSO4" | "NINGUNO";
  mmolProd: number; // mmol de Cu(OH)₂ = min(nCus, nNa/2)
  mgTeorico: number; // masa teórica de Cu(OH)₂ en mg
}

function tubeChem(n: number, vNa: number): TubeChem {
  const nCusMmol = MOL * CUS_ML; // mmol (0.15)
  const nNaMmol = MOL * vNa; // mmol
  const mmolProd = Math.min(nCusMmol, nNaMmol / 2);
  const limitante: TubeChem["limitante"] =
    nNaMmol / 2 < nCusMmol - 1e-9 ? "NaOH" : nNaMmol / 2 > nCusMmol + 1e-9 ? "CuSO4" : "NINGUNO";
  return {
    n,
    vCus: CUS_ML,
    vNa,
    nCusMmol,
    nNaMmol,
    gCus: (nCusMmol / 1000) * M_CUSO4,
    gNa: (nNaMmol / 1000) * M_NAOH,
    limitante,
    mmolProd,
    mgTeorico: mmolProd * M_CUOH2,
  };
}

/** La tabla del manual: 3 mL de CuSO₄ fijo + sosa 1..7 mL */
export const TUBES: TubeChem[] = [1, 2, 3, 4, 5, 6, 7].map((n) => tubeChem(n, n));

export const fmtMg = (mg: number) => (mg >= 10 ? mg.toFixed(1) : mg.toFixed(2));
export const fmtG = (g: number) => g.toFixed(4);

// ------------------------------------------------------------
// A · MARCO TEÓRICO (las 5 preguntas del manual → 6 MCQ)
// ------------------------------------------------------------
export interface P7Question {
  q: string;
  options: string[];
  answer: number;
}

function mk(q: string, correct: string, wrong: [string, string, string], i: number): P7Question {
  const options = buildOptions(correct, wrong, i, 4);
  return { q, options, answer: options.indexOf(correct) };
}

export const THEORY_QUIZ: P7Question[] = [
  mk(
    "¿A qué nos referimos con estequiometría?",
    "A la parte de la química que estudia las relaciones cuantitativas (moles y masas) entre reactivos y productos de una reacción balanceada",
    ["Al estudio de la estructura electrónica que determina el color de las soluciones",
      "A la técnica de laboratorio para medir volúmenes con pipetas y probetas",
      "A la clasificación de los elementos según su masa atómica en la tabla periódica"],
    0
  ),
  mk(
    "Describe la ley de las proporciones definidas (Proust).",
    "Un compuesto siempre contiene los mismos elementos en la misma proporción másica, sin importar su origen o cómo se preparó",
    ["Cuando dos elementos forman varios compuestos, las masas guardan relaciones de números enteros sencillos",
      "La masa total de los reactivos es igual a la masa total de los productos en un sistema cerrado",
      "El volumen de un gas es directamente proporcional a su temperatura absoluta a presión constante"],
    1
  ),
  mk(
    "Describe la ley de las proporciones múltiples (Dalton).",
    "Si dos elementos forman más de un compuesto, las masas de uno que se combinan con una masa fija del otro guardan relaciones de números enteros sencillos",
    ["Todos los compuestos iónicos combinan sus elementos en proporción 1:1 en masa",
      "Los gases que reaccionan a la misma presión ocupan volúmenes en proporción 1:2 exacta",
      "La solubilidad de una sal aumenta siempre en múltiplos de 10 con la temperatura"],
    2
  ),
  mk(
    "¿Qué es el reactivo limitante?",
    "El reactivo que se consume primero y determina la cantidad máxima de producto que puede formarse; el otro reactivo queda en exceso",
    ["El reactivo que se añade en mayor masa al tubo de ensayo",
      "El reactivo más peligroso de la mezcla y por el que se mide el rendimiento",
      "El reactivo que permanece sin reaccionar porque ya se agotó el producto"],
    3
  ),
  mk(
    "Describe a qué nos referimos con rendimiento de reacción.",
    "Al porcentaje de producto realmente obtenido respecto al teórico: %R = (masa real / masa teórica) × 100",
    ["Al porcentaje de reactivo que sobra al terminar la reacción",
      "Al cociente entre el volumen del precipitado y el volumen total del tubo",
      "A la relación entre la masa del papel filtro y la masa de la muestra húmeda"],
    4
  ),
  mk(
    "¿Con qué coeficientes queda balanceada CuSO₄ + NaOH → Cu(OH)₂↓ + Na₂SO₄?",
    "1 CuSO₄ + 2 NaOH → 1 Cu(OH)₂↓ + 1 Na₂SO₄",
    ["1 CuSO₄ + 1 NaOH → 1 Cu(OH)₂↓ + 1 Na₂SO₄",
      "2 CuSO₄ + 2 NaOH → 2 Cu(OH)₂↓ + 1 Na₂SO₄",
      "1 CuSO₄ + 3 NaOH → 1 Cu(OH)₂↓ + 1 Na₂SO₄"],
    5
  ),
];

// ------------------------------------------------------------
// B · MATERIAL Y REACTIVOS (del manual)
// ------------------------------------------------------------
export const MATERIAL_QUIZ: P7Question[] = [
  mk(
    "El manual indica 2 pipetas de 10 mL. ¿Por qué una exclusiva para el CuSO₄ y otra para la sosa?",
    "Para evitar la contaminación cruzada: residuos de una solución alterarían la concentración real de la otra y falsearían el cálculo estequiométrico",
    ["Para tener una pipeta de repuesto por si se rompe la primera",
      "Porque el CuSO₄ requiere pipetas de vidrio y la sosa de plástico",
      "Para poder medir los dos volúmenes al mismo tiempo en paralelo"],
    0
  ),
  mk(
    "¿Cuál es la función del papel filtro en la parte gravimétrica?",
    "Retener el precipitado de Cu(OH)₂ mientras la solución escurra; al pesarlo seco junto con la muestra y restarle su propia masa se obtiene la masa real por diferencia",
    ["Disolver el exceso de sosa que quedó sin reaccionar en los tubos",
      "Colorear el precipitado para medir su altura con mayor precisión",
      "Neutralizar el sulfato cúprico antes de desecharlo a la tarja"],
    1
  ),
  mk(
    "¿Por qué se usa la balanza analítica y no la granataria para pesar la muestra?",
    "Porque la masa del precipitado es de apenas unos miligramos y la analítica ofrece precisión de ±0.001 g, suficiente para el % de rendimiento",
    ["Porque la granataria no admite papel filtro sobre su plataforma",
      "Porque la analítica calienta la muestra y acelera el secado",
      "Porque la granataria solo sirve para líquidos y nunca para sólidos"],
    2
  ),
  mk(
    "¿Para qué se lleva el papel filtro con la muestra a la estufa?",
    "Para evaporar el agua residual del precipitado a unos 105 °C: la masa que se pese después corresponde al Cu(OH)₂ seco y no a agua de humedad",
    ["Para acelerar la reacción entre CuSO₄ y NaOH dentro del papel",
      "Para descomponer el exceso de sosa y dejar solo el sulfato de cobre",
      "Para fundir ligeramente el precipitado y formar una pastilla compacta"],
    3
  ),
  mk(
    "La regla aparece en la lista de material. ¿Cuál es su uso en esta práctica?",
    "Medir la altura del precipitado asentado en cada tubo: es la evidencia cualitativa de cuánto Cu(OH)₂ produjo cada relación de volúmenes",
    ["Medir el diámetro de los tubos para calcular su volumen interno",
      "Trazar la escala de la balanza analítica antes de tararla",
      "Sostener el embudo a la altura correcta sobre el matraz"],
    4
  ),
];

// ------------------------------------------------------------
// C · PROCEDIMIENTO (técnica correcta / incorrecta)
// ------------------------------------------------------------
export interface P7Scene {
  key: string;
  art: string;
  title: string;
  prompt: string;
  correct: "CORRECTO" | "INCORRECTO";
  explanation: string;
}

export const P7_SCENES: P7Scene[] = [
  {
    key: "s1",
    art: "pipeta-mix-bad",
    title: "Toma de alícuotas",
    prompt: "Para ahorrar tiempo, el alumno toma el CuSO₄ y la sosa con la misma pipeta de 10 mL, solo la enjuaga con agua.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: el manual exige una pipeta exclusiva por solución. El residuo de sosa dentro de la pipeta neutralizaría parte del CuSO₄ y las moles reales de la mezcla ya no coincidirían con el cálculo.",
  },
  {
    key: "s2",
    art: "perilla-ok",
    title: "Llenado de la pipeta",
    prompt: "El alumno aspira la solución usando la perilla propipeta, llevando el menisco exactamente a la marca de calibración.",
    correct: "CORRECTO",
    explanation:
      "Correcto: la perilla es la forma segura de pipetear. Pipetear con la boca está prohibido: la sosa es corrosiva y el control del menisco es impreciso.",
  },
  {
    key: "s3",
    art: "vertido-ok",
    title: "Descarga de la alícuota",
    prompt: "La punta de la pipeta toca la pared interna del tubo y la solución escurre sola; solo se expulsa la última gota si la pipeta es «soplo».",
    correct: "CORRECTO",
    explanation:
      "Correcto: la pipeta volumétrica entrega su volumen escurriendo contra la pared. Soplar el líquido residual duplicaría la alícuota y arruinaría la relación de volúmenes de la tabla.",
  },
  {
    key: "s4",
    art: "dedo-bad",
    title: "Agitado de los tubos",
    prompt: "El alumno tapa la boca del tubo con el dedo y agita vigorosamente para mezclar el CuSO₄ con la sosa.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: la sosa es corrosiva y el contacto con la piel causa quemaduras. Los tubos se agitan con su tapón o con un agitador de vidrio, nunca con el dedo.",
  },
  {
    key: "s5",
    art: "varilla-ok",
    title: "Filtración del contenido",
    prompt: "El alumno inclina el tubo sobre una varilla de vidrio apoyada en el embudo y vierte el líquido lentamente por ella, sin superar el borde del papel.",
    correct: "CORRECTO",
    explanation:
      "Correcto: la varilla guía el chorro contra la pared del embudo, evita salpicaduras y pérdida de precipitado, y el papel nunca se llena por encima de su borde.",
  },
  {
    key: "s6",
    art: "caliente-bad",
    title: "Pesada de la muestra seca",
    prompt: "Al abrir la estufa, el alumno toma el papel con la muestra y lo coloca de inmediato sobre la balanza para pesar.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: la muestra caliente genera corrientes de convección que hacen fluctuar la lectura y dañan la balanza analítica. Debe enfriarse en desecador y pesar a temperatura ambiente.",
  },
];

// ------------------------------------------------------------
// D · EXPERIMENTO — la serie de 7 tubos del manual
// ------------------------------------------------------------
export interface P7Step {
  key: string;
  label: string;
  quote: string;
  ms: number;
  bait?: { label: string; kind: string; safety: boolean; msg: string };
}

export interface P7Register {
  key: string;
  label: string;
  correct: string;
  wrongs: string[];
  pts: number;
  feedback: string;
}

export interface P7TubeSpec {
  id: string;
  chem: TubeChem;
  title: string;
  steps: P7Step[];
  registers: P7Register[];
}

/** Pasos compartidos por los 7 tubos (con señuelos socráticos). */
function SHARED_TUBE_STEPS(t: TubeChem): P7Step[] {
  return [
    {
      key: "cus",
      label: `Añadir ${t.vCus} mL de CuSO₄ 0.05 M con la pipeta exclusiva`,
      quote: "«Con ayuda de la pipeta ponga en cada tubo las cantidades de solución que se muestran en la tabla (NOTA: utilice una pipeta exclusivamente para cada solución)»",
      ms: 2600,
      bait: {
        label: "Usar la misma pipeta de la sosa",
        kind: "pipeta-cruzada",
        safety: false,
        msg: "El manual exige una pipeta exclusiva por solución. Los residuos de NaOH dentro de la pipeta neutralizan parte del CuSO₄: las moles reales del tubo ya no serían 0.15 mmol y toda la tabla quedaría desfasada.",
      },
    },
    {
      key: "naoh",
      label: `Añadir ${t.vNa} mL de sosa (NaOH) 0.05 M con su segunda pipeta`,
      quote: "«Agite los tubos de ensayo y deje reposar por 20 minutos»",
      ms: 2400,
      bait: {
        label: "Tapar el tubo con el dedo y agitar",
        kind: "dedo-tubo",
        safety: true,
        msg: "¡Riesgo! La sosa 0.05 M es corrosiva para la piel y el CuSO₄ mancha y daña los tejidos. El tubo se agita con su tapón o un agitador de vidrio, nunca con el dedo.",
      },
    },
    {
      key: "reposo",
      label: "Agitar con agitador de vidrio y dejar reposar 20 min (acelerado ×200)",
      quote: "«Agite los tubos de ensayo y deje reposar por 20 minutos. Mientras tanto conteste la tabla siguiente»",
      ms: 5200,
    },
  ];
}

/** Registro del reactivo limitante por tubo. */
function limitRegister(t: TubeChem): P7Register {
  const correct =
    t.limitante === "NaOH"
      ? `La sosa (NaOH) — 0.15 mmol de Cu²⁺ exigen 0.30 mmol de OH⁻ y solo hay ${t.nNaMmol.toFixed(2)} mmol`
      : t.limitante === "CuSO4"
        ? "El CuSO₄ — con " + t.nNaMmol.toFixed(2) + " mmol de OH⁻ podrían formarse " + (t.nNaMmol / 2).toFixed(2) + " mmol y solo hay 0.15 de Cu²⁺"
        : "Ninguno: mezcla estoquimétrica — 0.15 mmol de Cu²⁺ consumen exactamente 0.30 mmol de OH⁻";
  return {
    key: "limitante",
    label: `Tubo ${t.n} · Reactivo limitante`,
    correct,
    wrongs:
      t.limitante === "NaOH"
        ? ["El CuSO₄ — con " + t.nNaMmol.toFixed(2) + " mmol de OH⁻ podrían formarse " + (t.nNaMmol / 2).toFixed(2) + " mmol y solo hay 0.15 de Cu²⁺",
           "Ninguno: mezcla estoquimétrica — 0.15 mmol de Cu²⁺ consumen exactamente 0.30 mmol de OH⁻",
           "El agua destilada — al diluir la mezcla precipita menos Cu(OH)₂"]
        : t.limitante === "CuSO4"
          ? ["La sosa (NaOH) — 0.15 mmol de Cu²⁺ exigen 0.30 mmol de OH⁻ y solo hay " + t.nNaMmol.toFixed(2),
             "Ninguno: mezcla estoquimétrica — 0.15 mmol de Cu²⁺ consumen exactamente 0.30 mmol de OH⁻",
             "El agua destilada — al diluir la mezcla precipita menos Cu(OH)₂"]
          : ["La sosa (NaOH) — 0.15 mmol de Cu²⁺ exigen 0.30 mmol de OH⁻ y solo hay " + t.nNaMmol.toFixed(2),
             "El CuSO₄ — con " + t.nNaMmol.toFixed(2) + " mmol de OH⁻ podrían formarse " + (t.nNaMmol / 2).toFixed(2) + " mmol y solo hay 0.15 de Cu²⁺",
             "El agua destilada — al diluir la mezcla precipita menos Cu(OH)₂"],
    pts: 2,
    feedback:
      t.limitante === "NaOH"
        ? `n = C·V: Cu²⁺ = 0.05×3 = 0.15 mmol y OH⁻ = 0.05×${t.vNa} = ${t.nNaMmol.toFixed(2)} mmol. La proporción 1:2 pide el doble de sosa que de CuSO₄: la sosa se agota primero y fija el producto en ${fmtMg(t.mgTeorico)} mg.`
        : t.limitante === "CuSO4"
          ? `OH⁻ = 0.05×${t.vNa} = ${t.nNaMmol.toFixed(2)} mmol bastarían para ${(t.nNaMmol / 2).toFixed(2)} mmol de Cu(OH)₂, pero solo hay 0.15 mmol de Cu²⁺: el sulfato cúprico es el limitante y por eso el tubo ${t.n} iguala al tubo 6.`
          : `0.15 mmol de Cu²⁺ × 2 = 0.30 mmol de OH⁻ = exactamente lo que aporta la sosa (0.05×${t.vNa}): ambos se consumen por completo; es el punto estequiométrico de la serie.`,
  };
}

/** Registro del Cu(OH)₂ teórico por tubo (en mg). Distractores deduplicados POR VALOR. */
function teoricoRegister(t: TubeChem): P7Register {
  const c = fmtMg(t.mgTeorico);
  const pool: { v: number; why: string }[] = [
    { v: Math.min(t.nCusMmol, t.nNaMmol) * M_CUOH2, why: "tomó el mínimo de las moles sin ajustar a la proporción 1:2" },
    { v: t.nNaMmol * M_CUOH2, why: "usó las moles de NaOH sin dividirlas entre 2" },
    { v: t.mmolProd * M_CUSO4, why: "multiplicó por la masa molar del CuSO₄ (159.61)" },
    { v: (t.nCusMmol + t.nNaMmol) * M_CUOH2, why: "sumó las moles de ambos reactivos" },
    { v: (t.nCusMmol / 2) * M_CUOH2, why: "dividió las moles de Cu²⁺ entre 2 en vez de las de NaOH" },
  ];
  const seen = new Set<string>([t.mgTeorico.toFixed(1)]);
  const wrongs: string[] = [];
  for (const p of pool) {
    const key = p.v.toFixed(1);
    if (seen.has(key)) continue;
    seen.add(key);
    wrongs.push(`${fmtMg(p.v)} mg — ${p.why}`);
    if (wrongs.length === 3) break;
  }
  return {
    key: "teorico",
    label: `Tubo ${t.n} · Cu(OH)₂ teórico (g)`,
    correct: `${c} mg (${(t.mgTeorico / 1000).toFixed(4)} g)`,
    wrongs,
    pts: 2,
    feedback: `mmol de producto = min(nCu²⁺, nOH⁻/2) = min(0.15, ${(t.nNaMmol / 2).toFixed(2)}) = ${t.mmolProd.toFixed(3)} mmol × M 97.56 g/mol = ${c} mg.`,
  };
}

export const P7_TUBES: P7TubeSpec[] = TUBES.map((t) => ({
  id: `t${t.n}`,
  chem: t,
  title: `Tubo ${t.n} · ${t.vCus} mL CuSO₄ + ${t.vNa} mL sosa`,
  steps: SHARED_TUBE_STEPS(t),
  registers: [limitRegister(t), teoricoRegister(t)],
}));

/** Registro de la ecuación balanceada (paso 1 del manual). */
export const EQUATION_REGISTER: P7Register = {
  key: "ecuacion",
  label: "Reacción balanceada · CuSO₄ + __ NaOH → __ Cu(OH)₂↓ + __ Na₂SO₄",
  correct: "1 · 2 · 1 · 1",
  wrongs: ["1 · 1 · 1 · 1", "2 · 2 · 1 · 1", "1 · 3 · 1 · 1"],
  pts: 5,
  feedback:
    "Se balancea el O y el H del NaOH con el Cu(OH)₂: 2 NaOH aportan los 2 OH⁻ del hidróxido cúprico; Na₂SO₄ toma los 2 Na y el SO₄ del sulfato cúprico. Proporción molar 1 : 2.",
};

/** Señuelos de la fase gravimétrica (filtración · estufa · pesada). */
export const GRAVIMETRY_BAITS = {
  filtrar: {
    label: "Verter el tubo directo al embudo, sin varilla de vidrio",
    kind: "sin-varilla",
    safety: false,
    msg: "El chorro directo rebota, salpica y arrastra precipitado fuera del papel: esas pérdidas bajan la masa real y con ella el % de rendimiento. Vierta siempre apoyado en la varilla de vidrio.",
  },
  estufa: {
    label: "Abrir la estufa con el rostro frente a la puerta",
    kind: "rostro-estufa",
    safety: true,
    msg: "¡Riesgo! El vapor a 105 °C escapa hacia el rostro y quema la cara y los ojos. Abra la puerta de lado, con el cuerpo fuera de la línea del vapor.",
  },
  pesar: {
    label: "Pesar el papel recién sacado de la estufa (sin enfriar)",
    kind: "pesar-caliente",
    safety: false,
    msg: "La muestra caliente genera corrientes de convección dentro de la balanza: la lectura fluctúa y sale errática. Además el calor daña el sensor de la balanza analítica. Enfríe en desecador y pese a temperatura ambiente.",
  },
} as const;

// ------------------------------------------------------------
// E · CUESTIONARIO FINAL (tabla del manual + integradores)
// ------------------------------------------------------------
export const FINAL_QUIZ: P7Question[] = [
  mk(
    "En el tubo 2 se mezclan 3 mL de CuSO₄ 0.05 M con 2 mL de sosa 0.05 M. El reactivo limitante y el Cu(OH)₂ teórico son…",
    "La sosa: 0.15 mmol de Cu²⁺ pedirían 0.30 mmol de OH⁻, pero solo hay 0.10 mmol → teórico = 0.05 mmol × 97.56 = 4.88 mg",
    ["El CuSO₄: sobran moles de sosa → teórico = 0.15 mmol × 97.56 = 14.63 mg",
      "Ninguno: 0.15 y 0.10 mmol forman la mezcla estoquimétrica → 14.63 mg",
      "La sosa: con 0.10 mmol de OH⁻ el teórico es 0.10 mmol × 97.56 = 9.76 mg"],
    0
  ),
  mk(
    "¿Por qué los tubos 6 y 7 producen la MISMA masa de Cu(OH)₂?",
    "A partir de 6 mL la sosa ya no es el limitante: el CuSO₄ fijo (3 mL = 0.15 mmol) manda y el exceso de OH⁻ queda sin reaccionar",
    ["Porque el exceso de sosa disuelve el precipitado que se había formado en el tubo 6",
      "Porque en el tubo 7 el agua destilada del hidróxido diluye la mezcla y baja el rendimiento",
      "Porque ambos tubos alcanzan la misma temperatura al reposar 20 minutos"],
    1
  ),
  mk(
    "Un tubo con 14.63 mg teóricos de Cu(OH)₂ produjo 12.95 mg reales. El % de rendimiento es…",
    "88.5 %, porque %R = (12.95 / 14.63) × 100",
    ["113.0 %, porque se divide el teórico entre el real y se multiplica por 100",
      "68.1 %, porque se multiplica 12.95 × 14.63 y se divide entre 100",
      "44.2 %, porque se usa la mitad de la masa teórica al ser la proporción 1:2"],
    2
  ),
  mk(
    "Un alumno filtra el tubo 1 sin pesar antes el papel filtro. Consecuencia…",
    "No puede aplicar la resta por diferencia, así que la masa real — y con ella el % de rendimiento — queda indeterminada",
    ["Ninguna: el papel pesa lo mismo antes y después, basta pesar solo al final",
      "El papel filtro se saturará de sosa y reaccionará con el precipitado",
      "El precipitado pasa al matraz y la filtración hay que repetirla desde el inicio"],
    3
  ),
  mk(
    "En el tubo 7 (3 mL de CuSO₄ + 7 mL de sosa, ambas 0.05 M), ¿qué queda en exceso y cuánto?",
    "NaOH: se consumen 0.30 mmol de OH⁻ y se añadieron 0.35 → quedan 0.05 mmol de sosa",
    ["CuSO₄: se consumen 0.30 mmol de Cu²⁺ y se añadieron 0.35 → quedan 0.05 mmol",
      "NaOH: se consumen 0.15 mmol de OH⁻ y se añadieron 0.35 → quedan 0.20 mmol",
      "Nada: 3 mL de CuSO₄ y 7 mL de sosa forman la mezcla estoquimétrica exacta"],
    4
  ),
  mk(
    "El % de rendimiento de una filtración bien hecha suele quedar bajo 100 %. ¿Por qué?",
    "Porque hay pérdidas mecánicas en cada transferencia y una ligera solubilidad del Cu(OH)₂ que se va con el filtrado",
    ["Porque la estequiometría 1:2 obliga a dividir el rendimiento entre dos",
      "Porque la balanza analítica siempre resta 5 % por el peso del papel",
      "Porque la estufa descompone más de la mitad del hidróxido cúprico"],
    5
  ),
];

/** Puntajes por apartado (total = 100) */
export const P7_SCORES = {
  teoria: 15, // 6 × 2.5
  material: 15, // 5 × 3
  procedimiento: 15, // 6 × 2.5
  experimento: 40, // ecuación 5 + 7×(limitante 2 + teórico 2 + %R 1)
  quiz: 15, // 6 × 2.5
} as const;
