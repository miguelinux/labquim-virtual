// ============================================================
// Datos didácticos de la Práctica 2 — Espectros de emisión
// (color de la llama). Contenido tomado del manual oficial:
// · Marco teórico (3 preguntas del manual → 6 MCQ)
// · Material y reactivos (listas del manual)
// · Procedimiento (6 pasos → 6 escenas correcto/incorrecto)
// · Resultados (tabla ELEMENTO/COLOR/λ/CONFIGURACIÓN)
// · Cuestionario final de opción múltiple
// ============================================================

import { buildOptions } from "./p1Data";

export interface P2Question {
  q: string;
  options: string[];
  answer: number;
}

/** Crea una pregunta con opciones deterministas (4 slots). */
function mk(q: string, correct: string, wrong: [string, string, string], i: number): P2Question {
  const options = buildOptions(correct, wrong, i, 4);
  return { q, options, answer: options.indexOf(correct) };
}

// ------------------------------------------------------------
// A · MARCO TEÓRICO (las 3 preguntas del manual → 6 MCQ)
// ------------------------------------------------------------
export const THEORY_QUIZ: P2Question[] = [
  mk(
    "¿Qué es un espectro de emisión?",
    "El conjunto de líneas de color que emite un elemento cuando sus electrones excitados regresan a niveles de menor energía",
    ["La luz blanca continua que emite cualquier cuerpo caliente", "La radiación que absorbe un átomo al ionizarse", "El arcoíris que forma la luz al atravesar gotas de agua"],
    0
  ),
  mk(
    "Según la teoría de Bohr, cuando un electrón cae a un nivel de menor energía el átomo…",
    "Emite un fotón cuya energía equivale a la diferencia entre los dos niveles (ΔE = h·f)",
    ["Absorbe otro fotón para compensar la pérdida", "Emite energía continua de todos los colores", "Se ioniza y expulsa el electrón"],
    1
  ),
  mk(
    "¿Por qué cada elemento posee un espectro de emisión único?",
    "Porque sus electrones solo ocupan niveles de energía definidos y característicos del elemento",
    ["Porque depende del vidrio del espectroscopio que se use", "Porque todas las sales son polvos blancos", "Porque la flama del mechero cambia de temperatura"],
    2
  ),
  mk(
    "La teoría atómica de Bohr propone que los electrones…",
    "Giran alrededor del núcleo en órbitas de energía cuantizada sin emitir energía mientras permanecen en ellas",
    ["Giran en cualquier órbita emitiendo energía de forma continua", "Permanecen fijos dentro del núcleo formando enlaces", "Forman una nube sin niveles definidos de energía"],
    3
  ),
  mk(
    "Las series espectrales del hidrógeno que caen en la región VISIBLE del espectro son las de…",
    "Balmer — transiciones que terminan en el nivel n = 2",
    ["Lyman — transiciones que terminan en n = 1", "Paschen — transiciones que terminan en n = 3", "Pfund — transiciones que terminan en n = 5"],
    4
  ),
  mk(
    "¿En qué región del espectro electromagnético se encuentra la serie de Lyman?",
    "Ultravioleta",
    ["Infrarrojo", "Visible", "Microondas"],
    5
  ),
];

// ------------------------------------------------------------
// B · MATERIAL Y REACTIVOS (listas del manual)
// ------------------------------------------------------------
export const MATERIAL_QUIZ: P2Question[] = [
  mk(
    "¿Cómo se llama el instrumento que se muestra en la imagen?",
    "Asa de nicromo",
    ["Cucharilla de combustión", "Pinza para tubo de ensayo", "Bagueta de agitación"],
    1
  ),
  mk(
    "¿Para qué se utiliza el ácido clorhídrico (HCl) en esta práctica?",
    "Limpiar el alambre del asa entre muestra y muestra para evitar contaminación cruzada",
    ["Disolver las sales metálicas antes de ensayarlas", "Alimentar la flama del mechero junto con el gas", "Neutralizar el metal del asa para que no se oxide"],
    2
  ),
  mk(
    "Según el manual, ¿dónde se colocan las sales antes de ensayarlas?",
    "En vidrios de reloj o cápsulas de porcelana, una por cada elemento",
    ["Todas juntas en el mismo vidrio de reloj", "Disueltas dentro del vaso con HCl", "Directamente sobre la mesa de trabajo"],
    3
  ),
  mk(
    "¿Cómo debe regularse la flama del mechero antes de ensayar?",
    "Lo más azul posible, con combustión completa de dos conos",
    ["Amarilla y luminosa, para ver mejor el color de la sal", "Con la punta brillante y hollín, como vela", "Al mínimo, casi apagada, para ahorrar gas"],
    4
  ),
  mk(
    "¿Por qué el manual indica un asa de NICROMO y no un alambre de hierro común?",
    "Porque el nicromo resiste altas temperaturas y no aporta color propio a la flama",
    ["Porque es más económico y fácil de conseguir", "Porque el hierro se derrite al primer ensayo", "Para que el asa agregue su propio color verde"],
    5
  ),
];

// ------------------------------------------------------------
// C · PROCEDIMIENTO (6 pasos del manual como escenas)
// ------------------------------------------------------------
export interface P2Scene {
  key: string;
  art: string;
  title: string;
  prompt: string;
  correct: "CORRECTO" | "INCORRECTO";
  explanation: string;
}

export const P2_SCENES: P2Scene[] = [
  {
    key: "s1",
    art: "flama-azul",
    title: "Paso 1 · Regular la flama",
    prompt: "El alumno abre el gas y ajusta el collar de aire hasta obtener una flama azul de dos conos.",
    correct: "CORRECTO",
    explanation:
      "El manual pide la flama «lo más azul posible»: combustión completa, más caliente (≈1500 °C) y que no enmascare el color de la sal.",
  },
  {
    key: "s2",
    art: "hcl",
    title: "Paso 2 · Limpiar el asa",
    prompt: "Antes de tomar cualquier sal, el alambre del asa se sumerge en el vaso con HCl.",
    correct: "CORRECTO",
    explanation: "El HCl disuelve los residuos de ensayos anteriores; el manual ordena esta limpieza antes de cada muestra.",
  },
  {
    key: "s3",
    art: "sucia",
    title: "Paso 3 · Tomar la sal",
    prompt: "El asa viene de ensayar cloruro de estroncio y, sin limpiarla, se sumerge en el cloruro de sodio.",
    correct: "INCORRECTO",
    explanation:
      "Contaminación cruzada: los iones de Sr adheridos al alambre mezclarán su rojo con el amarillo del Na y falsearán el espectro. Siempre HCl primero.",
  },
  {
    key: "s4",
    art: "borde",
    title: "Paso 4 · Acercar a la flama",
    prompt: "El asa con la sal se coloca al borde de la flama, en la zona de oxidación.",
    correct: "CORRECTO",
    explanation:
      "Es lo que indica el manual: el borde exterior (zona de oxidación, ≈1500 °C) excita los electrones y revela el color pleno del elemento.",
  },
  {
    key: "s5",
    art: "cono-interior",
    title: "Paso 4 · Acercar a la flama",
    prompt: "El asa se introduce dentro del cono interior de la flama (zona de reducción).",
    correct: "INCORRECTO",
    explanation:
      "El cono interior (≈300 °C) es la zona de reducción y está más frío: el color se observa débil y distorsionado. La muestra va al borde de la flama.",
  },
  {
    key: "s6",
    art: "registro",
    title: "Pasos 5-6 · Registrar y repetir",
    prompt: "Tras cada ensayo, el alumno anota el color en su tabla y limpia el asa antes de la siguiente sal.",
    correct: "CORRECTO",
    explanation:
      "El manual pide registrar el resultado en el cuadro y repetir la limpieza con HCl para cada uno de los elementos.",
  },
];

// ------------------------------------------------------------
// E · CUESTIONARIO FINAL (opción múltiple)
// ------------------------------------------------------------
export const FINAL_QUIZ: P2Question[] = [
  mk(
    "El color característico que toma la flama con cada sal se debe a…",
    "Fotones emitidos cuando los electrones excitados regresan a niveles de menor energía",
    ["La combustión del metal, que arde dentro de la flama", "El cambio de color del vidrio de reloj al calentarse", "La evaporación del disolvente acuoso de la sal"],
    2
  ),
  mk(
    "El cloruro de sodio produce una flama amarilla (~589 nm) porque…",
    "Sus electrones emitieron fotones de esa longitud de onda al desexcitarse",
    ["La sal de sodio es de color amarillo intenso", "El sodio filtra la luz azul de la flama del mechero", "El cloruro de sodio hierve a 589 °C"],
    3
  ),
  mk(
    "¿Qué elemento del ensayo produce una flama verde azulada (esmeralda)?",
    "Cobre",
    ["Litio", "Estroncio", "Bario"],
    4
  ),
  mk(
    "Litio y estroncio producen ambas una flama roja. La forma más rigurosa de distinguirlas es…",
    "Comparar sus longitudes de onda dominantes y sus espectros de líneas (Li ≈ 670.8 nm; Sr ≈ 606-674 nm)",
    ["No es posible distinguirlas mediante la prueba de la flama", "Oler las sales después de realizar el ensayo", "Abrir el gas para hacer la flama más grande y brillante"],
    5
  ),
  mk(
    "Un espectroscopio separa la luz de la flama y muestra líneas separadas porque…",
    "Cada línea corresponde a una transición electrónica de energía definida, es decir, una λ específica",
    ["El prisma rompe los átomos en fragmentos de color", "La flama emite luz blanca que el vidrio colorea", "Las sales son mezclas de varios pigmentos orgánicos"],
    6
  ),
  mk(
    "Una aplicación real de la espectroscopía de emisión es…",
    "Identificar elementos químicos en estrellas, fuegos artificiales y análisis forenses",
    ["Medir la temperatura ambiente del laboratorio", "Calentar líquidos con mayor rapidez y seguridad", "Sustituir a la balanza granataria en pesadas de precisión"],
    7
  ),
];

/** Puntajes por apartado (total = 100) */
export const P2_SCORES = {
  teoria: 15, // 6 × 2.5
  material: 15, // 5 × 3
  procedimiento: 15, // 6 × 2.5
  experimento: 40, // 6 sales × 6 + flama regulada 4
  quiz: 15, // 6 × 2.5
} as const;
