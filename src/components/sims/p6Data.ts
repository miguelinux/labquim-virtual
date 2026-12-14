// ============================================================
// Datos didácticos de la Práctica 6 — Neutralización ácido-base
// (Volumetría). Contenido tomado del manual oficial:
// · Marco teórico (3 preguntas del manual → 6 MCQ: pH y escala,
//   neutralización, indicadores y rangos, equivalencia, salto de
//   pH, ecuación del inciso a)
// · Material (bureta de 20 mL, probeta de 100 mL, soporte
//   universal, 2 vasos de 250 mL, 3 matraces Erlenmeyer de
//   250 mL, pinza para bureta) y reactivos (fenolftaleína,
//   anaranjado de metilo, HCl a determinar, NaOH 0.1 M, leche,
//   vinagre, jugo de naranja)
// · Procedimiento: a) HCl con NaOH (por duplicado) · b) vinagre ·
//   c) refresco de lima-limón y naranjada (10 mL c/u)
// · Cuestionario final de opción múltiple (CONTESTAR 1-3)
// ============================================================

import { buildOptions } from "./p1Data";

export interface P6Question {
  q: string;
  options: string[];
  answer: number;
}

/** Crea una pregunta con opciones deterministas (4 slots). */
function mk(q: string, correct: string, wrong: [string, string, string], i: number): P6Question {
  const options = buildOptions(correct, wrong, i, 4);
  return { q, options, answer: options.indexOf(correct) };
}

// ------------------------------------------------------------
// A · MARCO TEÓRICO (las 3 preguntas del manual → 6 MCQ)
// ------------------------------------------------------------
export const THEORY_QUIZ: P6Question[] = [
  mk(
    "Investiga qué es el pH y su escala.",
    "Es el logaritmo negativo de la concentración de iones hidronio (pH = −log[H₃O⁺]); su escala va de 0 a 14, con 7 como punto neutro",
    ["Es el porcentaje de hidrógeno gaseoso disuelto en la muestra; su escala va de 1 a 100",
      "Es el potencial eléctrico de la solución medido en voltios, con valores de −14 a +14",
      "Es la presión parcial del hidrógeno dentro del líquido y se expresa en atmósferas"],
    0
  ),
  mk(
    "¿En qué consiste una reacción de neutralización?",
    "Un ácido reacciona con una base para formar una sal y agua; en esencia H₃O⁺ + OH⁻ → 2 H₂O",
    ["Dos sales intercambian sus iones y ambas forman precipitados insolubles",
      "Un metal activo desplaza al hidrógeno de un ácido liberando H₂ gaseoso",
      "Un compuesto se rompe en dos o más sustancias más simples por acción del calor"],
    1
  ),
  mk(
    "¿Cuáles son los indicadores de pH más utilizados y en qué rangos se recomiendan?",
    "Fenolftaleína (pH 8.2–10.0, incolora a rosa) y anaranjado de metilo (pH 3.1–4.4, rojo a amarillo)",
    ["Fenolftaleína (3.1–4.4) y anaranjado de metilo (8.2–10.0); ambos viran de azul a rojo",
      "Tornasol (0–3), fenolftaleína (5–7) y yoduro de potasio (10–14)",
      "Azul de bromotimol (1–2) y violeta de metilo (12–14); ambos son incoloros en medio ácido"],
    2
  ),
  mk(
    "¿Por qué la fenolftaleína es el indicador adecuado para titular ácidos con NaOH?",
    "Porque su zona de transición (8.2–10.0) queda dentro del salto brusco de pH que ocurre en el punto de equivalencia",
    ["Porque cambia de color de forma gradual a lo largo de toda la escala, de 1 a 14",
      "Porque reacciona con el NaOH formando un precipitado rosa fácil de ver",
      "Porque es la única sustancia capaz de medir el pH con valores numéricos exactos"],
    3
  ),
  mk(
    "En el punto de equivalencia de la titulación del vinagre (ácido débil) con NaOH, el pH del matraz es…",
    "Mayor que 7, porque el anión acetato formado se hidroliza y genera OH⁻ en el agua",
    ["Exactamente 7, porque todo punto de equivalencia es neutro por definición",
      "Menor que 7, porque el vinagre siempre conserva parte de su acidez inicial",
      "Igual a 0, porque el ácido se consumió por completo en la reacción"],
    4
  ),
  mk(
    "¿Qué ecuación representa la neutralización del inciso a del manual?",
    "HCl + NaOH → NaCl + H₂O",
    ["HCl + NaOH → NaOH + HCl (no hay cambio)",
      "2 HCl + Na₂SO₄ → H₂SO₄ + 2 NaCl",
      "HCl + NaCl → NaOH + Cl₂"],
    5
  ),
];

// ------------------------------------------------------------
// B · MATERIAL Y REACTIVOS (del manual)
// ------------------------------------------------------------
export const MATERIAL_QUIZ: P6Question[] = [
  mk(
    "¿Por qué se usa la bureta y no la probeta para añadir el NaOH?",
    "La bureta entrega volúmenes con precisión de ±0.05 mL y permite controlar el goteo con su llave de paso",
    ["Porque la probeta no resiste los líquidos básicos corrosivos",
      "Porque la bureta mide la temperatura de la solución mientras se vierte",
      "Porque la probeta se rompe si se sujeta en el soporte universal"],
    0
  ),
  mk(
    "¿Cuál es la función de la pinza para bureta en el soporte universal?",
    "Sujetar la bureta de forma vertical y a la altura correcta sobre la boca del matraz Erlenmeyer",
    ["Calentar la bureta con el mechero durante toda la titulación",
      "Medir el volumen de NaOH que queda dentro de la bureta",
      "Cerrar la llave de paso automáticamente cuando se alcanza el vire"],
    1
  ),
  mk(
    "Antes de llenarla, ¿por qué se enjuaga la bureta con una pequeña porción de NaOH?",
    "Para eliminar el agua residual que diluiría la base y alteraría su concentración real",
    ["Para lubricar la llave de paso y que la salida gotee más rápido",
      "Para precalentar el vidrio antes de iniciar la titulación",
      "Para que el NaOH alcance su punto de ebullición más pronto"],
    2
  ),
  mk(
    "¿Para qué se usan los 3 matraces Erlenmeyer de 250 mL del manual?",
    "Uno por inciso (a, b y c) para no mezclar muestras y poder repetir el duplicado sin contaminación",
    ["Uno para el ácido, uno para la base y uno para recoger el precipitado",
      "Son matraces de repuesto; en la práctica solo se usa uno",
      "Uno para medir, uno para pesar y uno para filtrar la sal formada"],
    3
  ),
  mk(
    "La alícuota se vierte en el matraz Erlenmeyer. ¿Por qué NO se enjuaga el matraz con la solución de la muestra?",
    "Porque quedarían moles extra de ácido adheridos al vidrio y se gastaría más NaOH del que realmente corresponde",
    ["Porque el HCl atacaría el vidrio del matraz y lo dejaría opaco",
      "Porque el matraz debe quedar completamente seco para que gire la bureta",
      "Porque la fenolftaleína se descompone en contacto con el ácido puro"],
    4
  ),
];

// ------------------------------------------------------------
// C · PROCEDIMIENTO (técnica correcta / incorrecta)
// ------------------------------------------------------------
export interface P6Scene {
  key: string;
  art: string;
  title: string;
  prompt: string;
  correct: "CORRECTO" | "INCORRECTO";
  explanation: string;
}

export const P6_SCENES: P6Scene[] = [
  {
    key: "s1",
    art: "dilucion-bad",
    title: "Paso previo · Dilución de la muestra",
    prompt: "Para preparar la dilución, el alumno vierte el agua destilada directamente sobre el ácido concentrado.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: por seguridad el ácido se añade SIEMPRE sobre el agua, nunca al revés. Al verter el agua sobre el ácido la mezcla puede proyectarse con salpicaduras corrosivas.",
  },
  {
    key: "s2",
    art: "llenado-ok",
    title: "Llenado de la bureta",
    prompt: "Con la llave de paso cerrada, el alumno llena la bureta con NaOH 0.1 M un poco por encima del cero y abre un instante para llenar la punta.",
    correct: "CORRECTO",
    explanation:
      "Correcto: la llave cerrada evita derrames de la base corrosiva; abrir un instante expulsa el aire de la punta para que la lectura del volumen sea exacta.",
  },
  {
    key: "s3",
    art: "menisco-ok",
    title: "Lectura del menisco",
    prompt: "El alumno baja la vista hasta que el nivel del líquido quede a la altura de sus ojos y lee la parte inferior del menisco.",
    correct: "CORRECTO",
    explanation:
      "Correcto: leer a la altura de los ojos elimina el error de paralaje; el volumen se lee siempre en la parte inferior del menisco.",
  },
  {
    key: "s4",
    art: "chorro-bad",
    title: "Aproximación al vire",
    prompt: "Cuando el rosa empieza a tardar en desaparecer, el alumno mantiene el chorro grueso para terminar la titulación más pronto.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: cerca del punto de equivalencia se titula gota a gota. El chorro sobrepasa el vire y la titulación queda invalidada por exceso de base.",
  },
  {
    key: "s5",
    art: "agitar-ok",
    title: "Durante la adición de NaOH",
    prompt: "Mientras añade la base, el alumno agita el matraz con un movimiento circular suave y constante.",
    correct: "CORRECTO",
    explanation:
      "Correcto: la agitación circular mezcla cada gota con toda la solución y evita excesos locales de base que producirían falsos vires.",
  },
  {
    key: "s6",
    art: "punta-bad",
    title: "Registro del volumen final",
    prompt: "El alumno deja de titular y registra de inmediato la lectura de la bureta, sin esperar a que el líquido escurra de las paredes.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: deben esperar unos 30 segundos a que el líquido escurra y leer con la bureta vertical a la altura de los ojos; leer antes da un volumen menor al real.",
  },
];

// ------------------------------------------------------------
// D · LAS 4 TITULACIONES DEL MANUAL (incisos a, b y c)
// ------------------------------------------------------------
export interface P6Step {
  key: string;
  label: string;
  quote: string;
  ms: number;
  bait?: { label: string; kind: string; safety: boolean; msg: string };
}

export interface P6Register {
  key: string;
  label: string;
  correct: string;
  wrongs: [string, string, string];
  pts: number;
  feedback: string;
}

export interface P6Titration {
  id: string; // coincide con SAMPLES de titration.ts
  inciso: "a" | "b" | "c";
  n: number;
  title: string;
  short: string;
  manualText: string;
  duplicate: boolean; // el manual exige duplicado (inciso a)
  steps: P6Step[];
  registers: P6Register[];
}

const SHARED_STEPS = (aliquot: string, sample: string): P6Step[] => [
  {
    key: "aliquot",
    label: `Medir ${aliquot} de ${sample} con la probeta y verterlos al matraz`,
    quote: `«Coloque en un matraz Erlenmeyer de 250 ml ${aliquot} de ${sample}»`,
    ms: 1800,
    bait: {
      label: "Enjuagar el matraz con la solución de la muestra",
      kind: "matraz-enjuagado",
      safety: false,
      msg: "El matraz solo se usa limpio (puede tener agua destilada residual, no cambia los moles). Enjuagarlo con la muestra añadiría ácido extra y falsearía el resultado.",
    },
  },
  {
    key: "gotas",
    label: "Añadir dos gotas de fenolftaleína",
    quote: "«…y dos gotas de fenolftaleína»",
    ms: 1600,
    bait: {
      label: "Usar anaranjado de metilo en su lugar",
      kind: "indicador-equivocado",
      safety: false,
      msg: "El manual indica fenolftaleína: su transición (8.2–10.0) acompaña el salto de pH hasta la equivalencia. El anaranjado de metilo (3.1–4.4) vira demasiado pronto, sobre todo en los ácidos débiles.",
    },
  },
  {
    key: "bureta",
    label: "Llenar la bureta con NaOH 0.1 M (llave cerrada)",
    quote: "«Llene la bureta con la solución de hidróxido de sodio 0.1 M»",
    ms: 2200,
    bait: {
      label: "Llenarla con la llave abierta",
      kind: "llave-abierta",
      safety: true,
      msg: "El NaOH es corrosivo: con la llave abierta la base se derrama sobre las manos y el banco. La bureta siempre se llena con la llave cerrada.",
    },
  },
  {
    key: "titular",
    label: "Titular gota a gota con agitación hasta el vire",
    quote: "«Añada gota a gota la solución de hidróxido de sodio… este proceso se detiene una vez se dé un cambio de color»",
    ms: 0, // interactivo: abre la fase de goteo en el canvas
  },
];

export const P6_TITRATIONS: P6Titration[] = [
  {
    id: "HCl",
    inciso: "a",
    n: 1,
    title: "Ácido fuerte con base fuerte",
    short: "HCl + NaOH",
    manualText:
      "Coloque en un matraz Erlenmeyer de 250 ml 20 ml de una solución de ácido clorhídrico y dos gotas de fenolftaleína. Llene la bureta con la solución de hidróxido de sodio 0.1 M. Añada gota a gota… Anotar el volumen de solución de sosa consumido. El proceso se hace por duplicado.",
    duplicate: true,
    steps: SHARED_STEPS("20 ml", "ácido clorhídrico (solución a determinar)"),
    registers: [
      {
        key: "eq",
        label: "HCl + NaOH → ?",
        correct: "NaCl + H₂O",
        wrongs: ["NaClO + H₂", "Na₂Cl + OH⁻", "NaH + ClO"],
        pts: 2,
        feedback: "La neutralización del ácido fuerte con la base fuerte produce la sal NaCl y agua.",
      },
      {
        key: "tipo",
        label: "Tipo de reacción",
        correct: "Neutralización (ácido fuerte + base fuerte)",
        wrongs: ["Precipitación (doble sustitución)", "Sustitución simple (redox)", "Combinación directa"],
        pts: 2,
        feedback: "Ácido + base → sal + agua: es la reacción de neutralización de la volumetría.",
      },
    ],
  },
  {
    id: "VINAGRE",
    inciso: "b",
    n: 2,
    title: "Ácido débil con base fuerte",
    short: "Vinagre + NaOH",
    manualText:
      "Coloque en un matraz Erlenmeyer de 250 ml 20 ml de vinagre (solución de ácido acético) y dos gotas de fenolftaleína. Realice el mismo procedimiento que siguió en el inciso a.",
    duplicate: false,
    steps: SHARED_STEPS("20 ml", "vinagre (solución de ácido acético)"),
    registers: [
      {
        key: "eq",
        label: "CH₃COOH + NaOH → ?",
        correct: "CH₃COONa + H₂O",
        wrongs: ["CH₃COOH + NaOH (no reacciona)", "CH₃ONa + H₂CO₃", "CH₄ + NaCO₃"],
        pts: 2,
        feedback: "El ácido acético se neutraliza formando acetato de sodio (CH₃COONa) y agua.",
      },
      {
        key: "tipo",
        label: "pH en el punto de equivalencia",
        correct: "Mayor que 7 (el acetato se hidroliza liberando OH⁻)",
        wrongs: ["Exactamente 7 (equivalencia siempre neutra)", "Menor que 7 (el vinagre conserva su acidez)", "Igual a 0 (el ácido se agotó por completo)"],
        pts: 2,
        feedback: "Al titular un ácido débil con base fuerte, la sal formada se hidroliza y la equivalencia es básica (pH > 7).",
      },
    ],
  },
  {
    id: "REFRESCO",
    inciso: "c",
    n: 3,
    title: "Acidez de bebidas · refresco de lima-limón",
    short: "Refresco + NaOH",
    manualText:
      "Coloque 10 ml de refresco de lima-limón de una marca comercial en un matraz Erlenmeyer de 250 ml, agregar 2 gotas de fenolftaleína. Realizar la reacción de titulación descrita anteriormente hasta el vire de la solución.",
    duplicate: false,
    steps: SHARED_STEPS("10 ml", "refresco de lima-limón"),
    registers: [
      {
        key: "eq",
        label: "H₃Cit + 3 NaOH → ?",
        correct: "Na₃Cit + 3 H₂O",
        wrongs: ["Na₃Cit + H₂↑", "H₃Cit + Na₃O", "NaCit₃ + H₂O₂"],
        pts: 2,
        feedback: "El ácido cítrico (H₃Cit) es triprótico: 3 NaOH lo neutralizan formando citrato de sodio y 3 aguas.",
      },
      {
        key: "tipo",
        label: "Ácido responsable de la acidez (CONTESTAR 2)",
        correct: "Ácido cítrico y sus sales ácidas",
        wrongs: ["Ácido clorhídrico usado como aditivo", "Ácido sulfúrico del azúcar invertido", "Anaranjado de metilo como colorante"],
        pts: 2,
        feedback: "La acidez del refresco de lima-limón y de la naranjada proviene del ácido cítrico natural de los cítricos.",
      },
    ],
  },
  {
    id: "NARANJADA",
    inciso: "c",
    n: 4,
    title: "Acidez de bebidas · naranjada",
    short: "Naranjada + NaOH",
    manualText:
      "Realizar el mismo procedimiento con la naranjada: 10 ml de jugo de naranja en el matraz Erlenmeyer con 2 gotas de fenolftaleína, titulando hasta el vire.",
    duplicate: false,
    steps: SHARED_STEPS("10 ml", "jugo de naranja (naranjada)"),
    registers: [
      {
        key: "eq",
        label: "H₃Cit + 3 NaOH → ?",
        correct: "Na₃Cit + 3 H₂O",
        wrongs: ["Na₃Cit + H₂↑", "H₃Cit + Na₃O", "NaCit₃ + H₂O₂"],
        pts: 2,
        feedback: "Igual que en el refresco: el ácido cítrico se neutraliza con 3 NaOH y forma citrato de sodio y agua.",
      },
      {
        key: "tipo",
        label: "Masa de ácido cítrico reportada (CONTESTAR 3)",
        correct: "m = Cb × Vb × M (192.12 g/mol), expresada en el volumen de la alícuota",
        wrongs: ["m = Cb × Vb ÷ M, en gramos de base", "m = Vb × Va × 100, en porcentaje de peso", "m = Cb ÷ Va, en moles por litro"],
        pts: 2,
        feedback: "n = Cb·Vb (moles de NaOH = moles de H₃Cit neutralizados) y la masa es n × M del ácido cítrico (192.12 g/mol).",
      },
    ],
  },
];

// ------------------------------------------------------------
// E · CUESTIONARIO FINAL (CONTESTAR del manual + integradores)
// ------------------------------------------------------------
export const FINAL_QUIZ: P6Question[] = [
  mk(
    "La bureta marca 18.50 mL gastados al titular 20 mL de HCl con NaOH 0.1 M. La concentración del ácido es…",
    "0.0925 M, porque Ca = Cb × Vb / Va = 0.1 × 18.50 / 20",
    ["0.185 M, porque la ecuación necesita duplicar el volumen de la base",
      "0.0463 M, porque la alícuota se divide entre el volumen gastado",
      "0.925 M, porque el HCl concentrado se multiplica por diez"],
    0
  ),
  mk(
    "¿Por qué el vire de la fenolftaleína coincide con el punto de equivalencia en estas titulaciones?",
    "Porque el salto brusco de pH de la equivalencia (de ≈4 a ≈10) atraviesa por completo su zona de transición (8.2–10.0)",
    ["Porque su color rosa aparece de forma gradual durante toda la titulación",
      "Porque reacciona con el HCl formando un precipitado en el punto exacto",
      "Porque el NaOH cambia el color de todas las sustancias al llegar a 7"],
    1
  ),
  mk(
    "Al titular el vinagre, el punto de equivalencia tiene pH mayor que 7 porque…",
    "El acetato de sodio formado se hidroliza: el anión CH₃COO⁻ consume H₃O⁺ y libera OH⁻",
    ["El exceso de NaOH siempre vuelve ácida la solución final",
      "El ácido acético se evapora y deja el matraz con agua pura",
      "La fenolftaleína añade iones básicos al vire"],
    2
  ),
  mk(
    "El manual pide titular el HCl «por duplicado». La razón metodológica es…",
    "Promediar los volúmenes gastados y detectar errores aleatorios, aumentando la confiabilidad del resultado",
    ["Gastar el doble de reactivos para que el dato parezca más serio",
      "Comprobar que la bureta no tenga fugas de NaOH",
      "Obtener dos sales distintas con la misma alícuota"],
    3
  ),
  mk(
    "Al titular 10 mL de naranjada se gastaron 17.50 mL de NaOH 0.1 M. La masa de ácido cítrico (M = 192.12 g/mol) presente es…",
    "336 mg, porque n = 0.1 × 0.0175 = 1.75 mmol y m = 1.75 mmol × 192.12 mg/mmol",
    ["33.6 mg, porque la masa se divide entre la alícuota de 10 mL",
      "3.36 g, porque los moles se multiplican por mil",
      "17.5 mg, porque la masa coincide con el volumen de la base"],
    4
  ),
  mk(
    "Si titulamos el vinagre con anaranjado de metilo en lugar de fenolftaleína, el resultado será…",
    "Erróneo: el anaranjado vira a pH 3.1–4.4, mucho antes del punto de equivalencia del ácido débil (pH > 7)",
    ["Correcto: ambos indicadores viran en el mismo pH exacto",
      "Más preciso, porque el anaranjado de metilo es más sensible",
      "Indiferente: el vire depende solo del volumen, no del indicador"],
    5
  ),
];

/** Puntajes por apartado (total = 100) */
export const P6_SCORES = {
  teoria: 15, // 6 × 2.5
  material: 15, // 5 × 3
  procedimiento: 15, // 6 × 2.5
  experimento: 40, // 4 titulaciones × 10 pts (técnica 4 + cálculo 2 + registros 2×2)
  quiz: 15, // 6 × 2.5
} as const;
