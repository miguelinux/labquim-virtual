// ============================================================
// Datos didácticos de la Práctica 5 — Reacciones químicas y
// sales. Contenido tomado del manual oficial:
// · Marco teórico (5 preguntas del manual → 6 MCQ)
// · Material y reactivos (mechero Bunsen, 3 tubos de ensayo,
//   pinzas para crisol, gradilla, pinzas para tubo, cucharilla
//   de combustión; AgNO₃, cinta de Mg, NaOH 30 %, fenolftaleína,
//   CuSO₄, BaCl₂ 5 %, H₂SO₄ 10 %, cobre metálico)
// · Procedimiento: 1) obtención de un hidróxido (Mg → MgO →
//   Mg(OH)₂ con fenolftaleína) · 2) CuSO₄ + NaOH ·
//   3) BaCl₂ + H₂SO₄ · 4) AgNO₃ + Cu (desplazamiento redox) ·
//   5) Zn + S en cucharilla de combustión
// · Cuestionario final de opción múltiple
// ============================================================

import { buildOptions } from "./p1Data";

export interface P5Question {
  q: string;
  options: string[];
  answer: number;
}

/** Crea una pregunta con opciones deterministas (4 slots). */
function mk(q: string, correct: string, wrong: [string, string, string], i: number): P5Question {
  const options = buildOptions(correct, wrong, i, 4);
  return { q, options, answer: options.indexOf(correct) };
}

// ------------------------------------------------------------
// A · MARCO TEÓRICO (las 5 preguntas del manual → 6 MCQ)
// ------------------------------------------------------------
export const THEORY_QUIZ: P5Question[] = [
  mk(
    "Escribe cuáles son los tipos de reacciones químicas.",
    "Combinación (síntesis), descomposición, sustitución simple, doble sustitución y combustión",
    ["Solo existen dos clases: reacciones frías y reacciones calientes",
      "Fusión, ebullición, sublimación, condensación y solidificación",
      "Iónicas, covalentes, metálicas y de puentes de hidrógeno"],
    0
  ),
  mk(
    "¿Qué es una sal?",
    "Compuesto iónico formado por un catión (metal) y el anión de un ácido; suele resultar de una neutralización ácido-base",
    ["Todo compuesto que contiene oxígeno unido a un metal",
      "Una base fuerte que libera iones OH⁻ al disolverse en agua",
      "El residuo sólido que queda después de evaporar cualquier líquido"],
    1
  ),
  mk(
    "¿Qué es un hidróxido?",
    "Compuesto iónico formado por un metal y el ion OH⁻; en solución es básico y vuelve rosa la fenolftaleína",
    ["Un óxido gaseoso que causa la lluvia ácida",
      "La sal binaria que se forma al unir dos no metales",
      "Un ácido que dona protones al agua al ionizarse"],
    2
  ),
  mk(
    "¿Qué es un óxido?",
    "Compuesto binario que resulta de combinar un elemento con el oxígeno, como el MgO formado al quemar magnesio",
    ["Cualquier sustancia que libera burbujas al calentarse",
      "Un compuesto de azufre con un metal, como el ZnS",
      "Una mezcla homogénea de agua con sales disueltas"],
    3
  ),
  mk(
    "Describe qué es un ácido.",
    "Según Arrhenius libera H⁺ (H₃O⁺) en agua; según Brønsted-Lowry es un donador de protones",
    ["Según Arrhenius libera OH⁻; según Brønsted acepta protones",
      "Una sustancia que siempre contiene el ion sulfato en su estructura",
      "Un compuesto que conduce la corriente únicamente cuando está sólido"],
    4
  ),
  mk(
    "La gota de fenolftaleína vira a rosa cuando el agua toca el MgO porque…",
    "El MgO se hidrata formando Mg(OH)₂, un hidróxido básico que pone el indicador de color rosa",
    ["El indicador reacciona con el oxígeno del aire y se oxida",
      "El magnesio metálico residual tiñe la solución de rosa",
      "La fenolftaleína es rosa en medio ácido e incolora en medio básico"],
    5
  ),
];

// ------------------------------------------------------------
// B · MATERIAL Y REACTIVOS (del manual)
// ------------------------------------------------------------
export const MATERIAL_QUIZ: P5Question[] = [
  mk(
    "¿Por qué se toma la cinta de magnesio con pinzas para crisol y no con la mano?",
    "La combustión es muy exotérmica: las pinzas aíslan el calor, evitan quemaduras y no contaminan la muestra",
    ["Porque el frío de la mano apagaría la flama del magnesio",
      "Porque las pinzas de crisol miden la temperatura de la cinta",
      "Porque el magnesio flota en el aire y hay que sujetarlo con fuerza"],
    0
  ),
  mk(
    "¿Para qué sirve la cucharilla de combustión en esta práctica?",
    "Para contener la mezcla de zinc y azufre mientras se calienta en la zona de oxidación del mechero",
    ["Para medir 5 mL de agua destilada con precisión",
      "Para recoger el precipitado blanco de BaSO₄ del tubo",
      "Para lavar los tubos de ensayo entre ensayo y ensayo"],
    1
  ),
  mk(
    "¿Cuál es la función de la gradilla?",
    "Sostener y ordenar los tubos de ensayo con las reacciones, evitando volcaduras y confusiones",
    ["Calentar los tubos de manera uniforme y continua",
      "Medir volúmenes exactos de las soluciones de trabajo",
      "Filtrar los precipitados que se forman en los tubos"],
    2
  ),
  mk(
    "Al usar el mechero Bunsen, ¿en qué zona debe calentarse la cucharilla con Zn y S?",
    "En la zona de oxidación: la región exterior azul de la flama, la más caliente y con exceso de oxígeno",
    ["En el cono interior (zona de reducción), porque es más luminoso",
      "En la base del tubo, donde el gas todavía no se enciende",
      "En cualquier punto, porque toda la flama tiene la misma temperatura"],
    3
  ),
  mk(
    "¿Por qué se manipula el nitrato de plata con cuidado y sin tocar la solución?",
    "El AgNO₃ deja manchas oscuras en la piel por reducción a plata metálica; se evita todo contacto",
    ["Porque es un gas tóxico que escapa del tubo de ensayo",
      "Porque reacciona con el vidrio y lo agrieta de inmediato",
      "Porque pierde su concentración al contacto con el plástico"],
    4
  ),
];

// ------------------------------------------------------------
// C · PROCEDIMIENTO (técnica correcta / incorrecta)
// ------------------------------------------------------------
export interface P5Scene {
  key: string;
  art: string;
  title: string;
  prompt: string;
  correct: "CORRECTO" | "INCORRECTO";
  explanation: string;
}

export const P5_SCENES: P5Scene[] = [
  {
    key: "s1",
    art: "mirar-flama-bad",
    title: "Paso 1 · Quemar la cinta de Mg",
    prompt: "El alumno quema la cinta de magnesio mirando la flama blanca directamente de frente.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: la combustión del Mg emite una luz blanca intensa con radiación ultravioleta que daña la vista. El manual pide quemarla sin mirar la flama directamente.",
  },
  {
    key: "s2",
    art: "pinzas-crisol-ok",
    title: "Paso 1 · Sujetar la cinta",
    prompt: "El alumno toma la cinta de magnesio con las pinzas para crisol y la acerca a la llama del mechero.",
    correct: "CORRECTO",
    explanation:
      "Correcto: las pinzas para crisol aíslan el calor y sujetan la cinta con seguridad durante toda la combustión, sin riesgo de quemaduras.",
  },
  {
    key: "s3",
    art: "residuos-tubo-ok",
    title: "Paso 1 · Recolectar el óxido",
    prompt: "Terminada la combustión, deposita los residuos blancos en un tubo de ensayo, añade 5 mL de agua y una gota de fenolftaleína.",
    correct: "CORRECTO",
    explanation:
      "Correcto: así el MgO se hidrata para formar Mg(OH)₂ y la fenolftaleína evidencia el medio básico con el color rosa característico.",
  },
  {
    key: "s4",
    art: "orden-bad",
    title: "Ensayo 2 · Orden de los reactivos",
    prompt: "El alumno vierte primero 1 mL de NaOH al 30 % en el tubo vacío y después intenta añadir el sulfato cúprico.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: el manual indica colocar primero 2 mL de CuSO₄ y luego añadir 1 mL de NaOH. Seguir el orden permite observar cómo el precipitado azul aparece al entrar la base.",
  },
  {
    key: "s5",
    art: "agno-bad",
    title: "Ensayo 4 · Manipular el AgNO₃",
    prompt: "El alumno inclina el tubo de nitrato de plata y toca la solución con el dedo para comprobar su temperatura.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: el nitrato de plata mancha la piel (se reduce a plata metálica oscura) y es corrosivo. Nunca debe tocarse con las manos ni inclinarse el tubo hacia el cuerpo.",
  },
  {
    key: "s6",
    art: "zona-ok",
    title: "Ensayo 5 · Zona de la flama",
    prompt: "El alumno lleva la cucharilla de combustión con zinc y azufre a la zona de oxidación (flama azul exterior) del mechero.",
    correct: "CORRECTO",
    explanation:
      "Correcto: es la región más caliente y con exceso de O₂; ahí la combinación directa Zn + S reacciona de forma exotérmica con un destello brillante.",
  },
];

// ------------------------------------------------------------
// D · LOS 5 ENSAYOS DEL MANUAL (simulación + registro)
// ------------------------------------------------------------
export interface P5Step {
  key: string;
  label: string;
  quote: string; // cita textual o paráfrasis del manual
  ms: number; // duración de la animación
  bait?: { label: string; kind: string; safety: boolean; msg: string };
}

export interface P5Register {
  key: string;
  label: string;
  correct: string;
  wrongs: [string, string, string];
  pts: number;
  kind: "producto" | "tipo";
  feedback: string;
}

export interface P5Essay {
  id: string;
  n: number;
  title: string;
  short: string;
  manualText: string;
  steps: P5Step[];
  registers: P5Register[];
}

export const P5_ESSAYS: P5Essay[] = [
  {
    id: "hidroxido",
    n: 1,
    title: "Obtención de un hidróxido",
    short: "Mg → MgO → Mg(OH)₂",
    manualText:
      "Toma con las pinzas para crisol un trozo de cinta de magnesio y quémalo directamente a la llama del mechero. Deposita los residuos en un tubo de ensayo y añade 5 mL de agua y una gota de fenolftaleína.",
    steps: [
      {
        key: "tomar",
        label: "Tomar la cinta de magnesio",
        quote: "«Toma con las pinzas para crisol un trozo de cinta de magnesio»",
        ms: 1200,
        bait: {
          label: "Tomarla con la mano",
          kind: "sin-pinzas",
          safety: true,
          msg: "La combustión del magnesio es muy exotérmica: sin pinzas para crisol te quemarías y contaminarías la cinta.",
        },
      },
      {
        key: "quemar",
        label: "Quemar la cinta en la flama",
        quote: "«…y quémalo directamente a la llama del mechero»",
        ms: 3400,
        bait: {
          label: "Mirar la flama de frente",
          kind: "mirar-flama",
          safety: true,
          msg: "La luz blanca del magnesio ardiendo contiene radiación ultravioleta intensa: puede dañar la retina. Nunca mires la flama directamente.",
        },
      },
      {
        key: "depositar",
        label: "Depositar los residuos en el tubo",
        quote: "«Deposita los residuos que se produjeron en un tubo de ensayo»",
        ms: 1800,
      },
      {
        key: "agua",
        label: "Añadir 5 mL de agua destilada",
        quote: "«…y añade 5 ml de agua»",
        ms: 2200,
      },
      {
        key: "fenol",
        label: "Añadir una gota de fenolftaleína",
        quote: "«…y una gota de fenolftaleína»",
        ms: 2400,
      },
    ],
    registers: [
      {
        key: "eq1",
        label: "2 Mg + O₂ → ?",
        correct: "2 MgO",
        wrongs: ["2 MgO₂", "2 MgH₂", "Mg(OH)₂"],
        pts: 3,
        kind: "producto",
        feedback: "El magnesio se combina con el oxígeno del aire: 2 Mg + O₂ → 2 MgO (combinación/síntesis).",
      },
      {
        key: "eq2",
        label: "MgO + H₂O → ?",
        correct: "Mg(OH)₂",
        wrongs: ["MgO₂ + H₂", "MgH₂ + O₂", "MgO + H₂ (sin cambio)"],
        pts: 3,
        kind: "producto",
        feedback: "El óxido se hidrata: MgO + H₂O → Mg(OH)₂, el hidróxido de magnesio que vuelve rosa la fenolftaleína.",
      },
      {
        key: "tipo",
        label: "Nombre del producto y tipo de reacción",
        correct: "Hidróxido de magnesio · combinación (síntesis)",
        wrongs: ["Óxido de magnesio · descomposición", "Sulfato de magnesio · doble sustitución", "Metal de magnesio · combustión"],
        pts: 2,
        kind: "tipo",
        feedback: "El producto es el hidróxido de magnesio, Mg(OH)₂: primero se sintetiza el óxido (combinación) y después se hidrata.",
      },
    ],
  },
  {
    id: "cuso4",
    n: 2,
    title: "Primer ensayo de reacciones",
    short: "CuSO₄ + NaOH",
    manualText:
      "En un tubo de ensayo coloca 2 mL de sulfato cúprico. Añade 1 mL de hidróxido de sodio al 30 %.",
    steps: [
      {
        key: "cuso4",
        label: "Colocar 2 mL de sulfato cúprico",
        quote: "«En un tubo de ensayo coloca 2 ml de sulfato cúprico»",
        ms: 2000,
        bait: {
          label: "Verter primero el NaOH al 30 %",
          kind: "orden-invertido",
          safety: false,
          msg: "El manual indica colocar primero los 2 mL de CuSO₄ y después añadir el NaOH. Invirtiendo el orden no se observa cómo aparece el precipitado azul al entrar la base.",
        },
      },
      {
        key: "naoh",
        label: "Añadir 1 mL de NaOH al 30 %",
        quote: "«Añade 1 ml de hidróxido de sodio al 30 %»",
        ms: 3600,
      },
    ],
    registers: [
      {
        key: "prod",
        label: "CuSO₄ + 2 NaOH → ?",
        correct: "Cu(OH)₂↓ + Na₂SO₄",
        wrongs: ["CuO + Na₂SO₄ + H₂O", "Cu₂O + Na₂SO₄", "Cu(OH)₂↓ + Na₂SO₃"],
        pts: 4,
        kind: "producto",
        feedback: "Se forma el hidróxido de cobre (II) azul gelatinoso, Cu(OH)₂↓, y sulfato de sodio que permanece disuelto.",
      },
      {
        key: "tipo",
        label: "Tipo de reacción",
        correct: "Doble sustitución (precipitación)",
        wrongs: ["Combinación (síntesis)", "Sustitución simple", "Descomposición"],
        pts: 4,
        kind: "tipo",
        feedback: "Los dos compuestos intercambian iones (Cu²⁺↔OH⁻, Na⁺↔SO₄²⁻) y uno de los productos es insoluble: doble sustitución con precipitación.",
      },
    ],
  },
  {
    id: "bacl2",
    n: 3,
    title: "Segundo ensayo de reacciones",
    short: "BaCl₂ + H₂SO₄",
    manualText:
      "En un tubo de ensayo coloca 2 mL de cloruro de bario al 5 %. Añade 1 mL de ácido sulfúrico al 10 %.",
    steps: [
      {
        key: "bacl2",
        label: "Colocar 2 mL de cloruro de bario al 5 %",
        quote: "«En un tubo de ensayo coloca 2 ml de cloruro de bario»",
        ms: 2000,
        bait: {
          label: "Verter primero el H₂SO₄ al 10 %",
          kind: "orden-invertido",
          safety: false,
          msg: "El manual indica colocar primero los 2 mL de BaCl₂ y después añadir el ácido sulfúrico. El orden correcto permite ver cómo la turbidez blanca invade el tubo.",
        },
      },
      {
        key: "h2so4",
        label: "Añadir 1 mL de H₂SO₄ al 10 %",
        quote: "«Añade 1 ml de ácido sulfúrico al 10 %»",
        ms: 3600,
      },
    ],
    registers: [
      {
        key: "prod",
        label: "BaCl₂ + H₂SO₄ → ?",
        correct: "BaSO₄↓ + 2 HCl",
        wrongs: ["BaCl₂ + H₂SO₄ (no reacciona)", "BaO + H₂S", "BaSO₃↓ + H₂O"],
        pts: 4,
        kind: "producto",
        feedback: "El sulfato de bario, BaSO₄, es un precipitado blanco muy insoluble (la turbidez lechosa del tubo); el HCl queda disuelto.",
      },
      {
        key: "tipo",
        label: "Tipo de reacción",
        correct: "Doble sustitución (precipitación)",
        wrongs: ["Combinación (síntesis)", "Sustitución simple", "Descomposición"],
        pts: 4,
        kind: "tipo",
        feedback: "Ba²⁺ cambia su Cl⁻ por el SO₄²⁻ del ácido: doble sustitución que produce el precipitado blanco de BaSO₄.",
      },
    ],
  },
  {
    id: "agno3",
    n: 4,
    title: "Tercer ensayo de reacciones",
    short: "AgNO₃ + Cu",
    manualText:
      "En un tubo de ensayo coloca un pedacito de cobre metálico. Añade 2 mL de solución de nitrato de plata y observa.",
    steps: [
      {
        key: "cu",
        label: "Colocar el cobre metálico",
        quote: "«En un tubo de ensayo coloca un pedacito de cobre metálico»",
        ms: 1400,
        bait: {
          label: "Tocar la solución con el dedo después",
          kind: "contacto-agno3",
          safety: true,
          msg: "El nitrato de plata mancha la piel (se reduce a plata metálica oscura) y es corrosivo. Se maneja siempre con el tubo en la gradilla o con pinzas.",
        },
      },
      {
        key: "agno3",
        label: "Añadir 2 mL de nitrato de plata",
        quote: "«Añade dos ml de solución de nitrato de plata»",
        ms: 2200,
      },
      {
        key: "reposo",
        label: "Dejar en reposo y observar (tiempo acelerado ×150)",
        quote: "Observa los cristales de plata creciendo sobre el alambre y la solución tornándose azulada",
        ms: 9000,
      },
    ],
    registers: [
      {
        key: "prod",
        label: "2 AgNO₃ + Cu → ?",
        correct: "Cu(NO₃)₂ + 2 Ag↓",
        wrongs: ["CuAg + NO₃↓", "Cu(NO₃)₂ + H₂↑", "AgNO₃ + CuO"],
        pts: 4,
        kind: "producto",
        feedback: "El cobre desplaza a la plata: se forman los cristales plateados (árbol de plata) y el nitrato cúprico que azuló la solución.",
      },
      {
        key: "tipo",
        label: "Tipo de reacción",
        correct: "Sustitución simple (desplazamiento)",
        wrongs: ["Doble sustitución", "Combinación (síntesis)", "Descomposición"],
        pts: 4,
        kind: "tipo",
        feedback: "Un elemento (Cu) sustituye a otro (Ag) en el compuesto por diferencia de actividad: sustitución simple, de naturaleza redox.",
      },
    ],
  },
  {
    id: "zns",
    n: 5,
    title: "Combinación directa",
    short: "Zn + S",
    manualText:
      "En la cucharilla de combustión añade un poco de zinc y azufre. Lleva la cucharilla a la zona de oxidación del mechero.",
    steps: [
      {
        key: "mezcla",
        label: "Colocar zinc y azufre en la cucharilla",
        quote: "«En la cucharilla de combustión añade un poco de zinc y azufre»",
        ms: 1500,
      },
      {
        key: "calentar",
        label: "Llevar la cucharilla a la zona de oxidación",
        quote: "«Ahora lleva la cucharilla a la zona de oxidación del mechero» (cono azul exterior)",
        ms: 2600,
        bait: {
          label: "Meterla en el cono interior (zona de reducción)",
          kind: "zona-equivocada",
          safety: false,
          msg: "El cono interior es la zona de reducción: más fría y sin oxígeno suficiente. El manual indica la zona de oxidación (flama azul exterior), donde la mezcla reacciona con destello.",
        },
      },
      {
        key: "destello",
        label: "Observar la reacción exotérmica",
        quote: "La mezcla reacciona con destello brillante: Zn + S → ZnS",
        ms: 3000,
      },
    ],
    registers: [
      {
        key: "prod",
        label: "Zn + S → ?",
        correct: "ZnS",
        wrongs: ["ZnSO₄", "ZnO", "ZnS₂"],
        pts: 4,
        kind: "producto",
        feedback: "El zinc se combina directamente con el azufre formando sulfuro de zinc, ZnS, un sólido blanquecino (sal binaria, no óxido).",
      },
      {
        key: "tipo",
        label: "Tipo de reacción",
        correct: "Combinación directa (síntesis)",
        wrongs: ["Descomposición", "Sustitución simple", "Doble sustitución"],
        pts: 4,
        kind: "tipo",
        feedback: "Dos sustancias se unen para formar una sola: combinación directa (síntesis), fuertemente exotérmica.",
      },
    ],
  },
];

// ------------------------------------------------------------
// E · CUESTIONARIO FINAL (opción múltiple)
// ------------------------------------------------------------
export const FINAL_QUIZ: P5Question[] = [
  mk(
    "En el ensayo CuSO₄ + 2 NaOH → Cu(OH)₂↓ + Na₂SO₄, ¿por qué se clasifica como doble sustitución?",
    "Los dos compuestos intercambian iones — el Cu²⁺ se une a los OH⁻ y el Na⁺ al SO₄²⁻ — y se forma un precipitado insoluble",
    ["Porque el cobre pierde electrones y el sodio los gana",
      "Porque un solo compuesto se rompe en dos productos más simples",
      "Porque el oxígeno del aire se combina con el sulfato cúprico"],
    0
  ),
  mk(
    "En 2 AgNO₃ + Cu → Cu(NO₃)₂ + 2 Ag, ¿cuál es el agente reductor?",
    "El cobre: se oxida (Cu → Cu²⁺ + 2 e⁻) y cede los electrones con los que se reduce la plata",
    ["El ion nitrato, que se reduce a amoniaco",
      "La plata metálica, que cede sus electrones al cobre",
      "El agua de la solución, que transporta los protones"],
    1
  ),
  mk(
    "En la misma reacción, la semirreacción de reducción y el agente oxidante son…",
    "Ag⁺ + e⁻ → Ag; el AgNO₃ es el agente oxidante porque acepta los electrones del cobre",
    ["Cu → Cu²⁺ + 2 e⁻; el cobre es el agente oxidante",
      "2 H₂O → O₂ + 4 H⁺ + 4 e⁻; el agua es el agente oxidante",
      "NO₃⁻ → NO₂; el nitrato actúa como agente reductor"],
    2
  ),
  mk(
    "La flama blanca intensa al quemar magnesio y el rosa posterior con fenolftaleína evidencian, respectivamente…",
    "La formación del óxido MgO por combinación y del hidróxido Mg(OH)₂ al hidratarse (medio básico)",
    ["La sublimación del metal y su condensación posterior",
      "Una combustión incompleta y una reacción ácida fuerte",
      "La formación de MgH₂ y de una sal neutra insoluble"],
    3
  ),
  mk(
    "Zn + S → ZnS. ¿Por qué el sulfuro de zinc NO se clasifica como un óxido?",
    "Porque no contiene oxígeno: es una sal binaria (sulfuro) formada por combinación directa de un metal con un no metal",
    ["Porque los óxidos solo se forman entre no metales",
      "Porque el zinc es un gas y los óxidos siempre son sólidos",
      "Porque el azufre solo forma ácidos, nunca sales"],
    4
  ),
  mk(
    "¿Cuál de los compuestos obtenidos en esta práctica NO es una sal?",
    "Mg(OH)₂: es un hidróxido (base) formado por un metal y el ion OH⁻",
    ["BaSO₄, el precipitado blanco del segundo ensayo",
      "Cu(NO₃)₂, formado al desplazar la plata del nitrato",
      "ZnS, el sulfuro de la combinación directa"],
    5
  ),
];

/** Puntajes por apartado (total = 100) */
export const P5_SCORES = {
  teoria: 15, // 6 × 2.5
  material: 15, // 5 × 3
  procedimiento: 15, // 6 × 2.5
  experimento: 40, // ensayo 1: 3+3+2 · ensayos 2-5: 4+4
  quiz: 15, // 6 × 2.5
} as const;
