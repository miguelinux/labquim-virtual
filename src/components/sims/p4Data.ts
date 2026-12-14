// ============================================================
// Datos didácticos de la Práctica 4 — Enlaces químicos y
// conductividad eléctrica. Contenido tomado del manual oficial:
// · Marco teórico (5 preguntas del manual → 6 MCQ)
// · Material y reactivos (aparato de conductividad, tubo en U,
//   electrodos de grafito, pila de 9 V, cables con pinzas de
//   caimán, 8 vasos, fenolftaleína)
// · Procedimiento a) conductividad de soluciones (8 vasos)
//   b) electrólisis de NaCl con fenolftaleína en tubo en U
// · Cuestionario final de opción múltiple
// ============================================================

import { buildOptions } from "./p1Data";

export interface P4Question {
  q: string;
  options: string[];
  answer: number;
}

/** Crea una pregunta con opciones deterministas (4 slots). */
function mk(q: string, correct: string, wrong: [string, string, string], i: number): P4Question {
  const options = buildOptions(correct, wrong, i, 4);
  return { q, options, answer: options.indexOf(correct) };
}

// ------------------------------------------------------------
// A · MARCO TEÓRICO (las 5 preguntas del manual → 6 MCQ)
// ------------------------------------------------------------
export const THEORY_QUIZ: P4Question[] = [
  mk(
    "¿En qué consiste el enlace iónico y cuáles son sus características?",
    "Un metal cede electrones a un no metal; los iones de carga opuesta se atraen formando una red cristalina que conduce al disolverse o fundirse",
    ["Dos no metales comparten pares de electrones en moléculas discretas", "Los electrones floten libremente alrededor de cationes ordenados", "Los átomos se unen por fuerzas de Van der Waals temporales"],
    0
  ),
  mk(
    "¿Cuáles son las características de los compuestos con enlace covalente?",
    "Los átomos comparten electrones formando moléculas; en general no conducen la electricidad disueltos y tienen puntos de fusión bajos",
    ["Forman redes de iones que se disocian con facilidad en el agua", "Ceden electrones al metal y conduce su solución con brillo alto", "Solo existen entre átomos del mismo elemento en el grupo IA"],
    1
  ),
  mk(
    "¿Cómo se describe el enlace metálico?",
    "Los átomos liberan sus electrones de valencia formando un mar de electrones que rodea cationes ordenados y explica conducción, brillo y maleabilidad",
    ["Cada catión queda atrapado dentro de una molécula individual", "Los metales comparten protones entre núcleos vecinos", "Los electrones se transfieren de forma permanente al no metal"],
    2
  ),
  mk(
    "¿Qué son los puentes de hidrógeno?",
    "Atracciones intermoleculares entre un H enlazado a N, O o F y el par libre de otro átomo electronegativo, como en el agua",
    ["Enlaces covalentes internos que sostienen la molécula de O₂", "Uniones metálicas temporales dentro de las aleaciones", "Corrientes eléctricas que atraviesan las soluciones iónicas"],
    3
  ),
  mk(
    "¿Qué es la conducción electrolítica?",
    "El paso de la corriente eléctrica a través de una solución mediante el movimiento dirigido de sus iones, que son los portadores de carga",
    ["El flujo de electrones libres a través de un cable de cobre", "La vibración térmica de las moléculas del solvente", "La evaporación del agua al calentarse con la pila de 9 V"],
    4
  ),
  mk(
    "El NaCl sólido no enciende el foco del aparato, pero su solución acuosa sí. ¿Por qué?",
    "En el sólido los iones están fijos en la red cristalina; al disolverse quedan libres y móviles y pueden transportar la corriente",
    ["El agua convierte el NaCl en un compuesto covalente apolar", "El sólido refleja la luz y la solución la absorbe", "La red cristalina se rompe y libera electrones del cloro"],
    5
  ),
];

// ------------------------------------------------------------
// B · MATERIAL Y REACTIVOS (del manual)
// ------------------------------------------------------------
export const MATERIAL_QUIZ: P4Question[] = [
  mk(
    "¿Cuál es la función del foco en el aparato de conductividad?",
    "Es el indicador de la prueba: la conducción es positiva si enciende, y su luminosidad refleja el grado con que la solución conduce",
    ["Sirve de resistencia para calentar la solución lentamente", "Genera los iones que conducen la corriente en el vaso", "Mide con precisión el potencial eléctrico de la pila en voltios"],
    0
  ),
  mk(
    "¿Por qué se emplean electrodos de grafito y no de otro material?",
    "El grafito conduce la corriente hacia la solución y es químicamente inerte frente a ácidos, bases y sales diluidas",
    ["Porque el grafito se disuelve liberando iones que ayudan a conducir", "Porque es un aislante que protege al alumno de la descarga", "Porque el vidrio del vaso solo acepta electrodos negros"],
    1
  ),
  mk(
    "¿Para qué se usan los cables con pinzas de caimán?",
    "Para conectar los electrodos a la pila de 9 V y sostenerlos firmes sin tocar la solución con las manos",
    ["Para medir la temperatura de cada vaso durante la prueba", "Para limpiar las terminales entre muestra y muestra", "Para acercar la flama del mechero a la solución"],
    2
  ),
  mk(
    "¿Por qué se numeran 8 vasos de precipitados, uno por solución?",
    "Cada sustancia se prueba por separado para evitar contaminaciones cruzadas que falsearían la luminosidad observada",
    ["Porque el aparato solo funciona con exactamente 8 vasos juntos", "Para comparar el color de todas las soluciones al mismo tiempo", "Porque la pila de 9 V exige 8 circuitos conectados en serie"],
    3
  ),
  mk(
    "¿Para qué se añade fenolftaleína a la solución de NaCl en la electrólisis?",
    "Es un indicador que revela la formación de NaOH en el cátodo: la solución vira a rosa donde se acumulan los iones OH⁻",
    ["Hace que el gas cloro se vuelva visible con color amarillo intenso", "Aumenta la conductividad del NaCl para encender el foco más fuerte", "Protege los electrodos de grafito contra la corrosión"],
    4
  ),
];

// ------------------------------------------------------------
// C · PROCEDIMIENTO (técnica correcta / incorrecta)
// ------------------------------------------------------------
export interface P4Scene {
  key: string;
  art: string;
  title: string;
  prompt: string;
  correct: "CORRECTO" | "INCORRECTO";
  explanation: string;
}

export const P4_SCENES: P4Scene[] = [
  {
    key: "s1",
    art: "numerar-ok",
    title: "Pasos 1-2 · Preparar los vasos",
    prompt: "El alumno numera 8 vasos de precipitados y coloca unos 40 mL de cada solución según el orden de la tabla.",
    correct: "CORRECTO",
    explanation:
      "Correcto: numerar los vasos y verter ≈40 mL de cada solución permite registrar los resultados en orden y repetir la prueba sin confusiones.",
  },
  {
    key: "s2",
    art: "conectar-bad",
    title: "Paso 3 · Conectar el aparato",
    prompt: "Antes de conectar, el alumno deja las terminales descubiertas tocándose sobre la base metálica del aparato.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: el manual indica separar las terminales y cuidar que no toquen objetos metálicos. Si quedan unidas el circuito se cortocircuita y el foco no sirve para la prueba.",
  },
  {
    key: "s3",
    art: "sumergir-ok",
    title: "Paso 4 · Probar una solución",
    prompt: "Con el aparato conectado, el alumno introduce las terminales en el vaso separadas entre sí, sin juntar los cables.",
    correct: "CORRECTO",
    explanation:
      "Correcto: las terminales sumergidas pero separadas obligan a la corriente a cruzar la solución; si el foco enciende, la prueba es positiva.",
  },
  {
    key: "s4",
    art: "juntas-bad",
    title: "Paso 4 · Probar una solución",
    prompt: "El alumno sumerge las terminales hasta que ambos cables se tocan dentro de la solución para asegurar el contacto.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: si los cables se juntan en contacto con la solución la corriente pasa directamente de un cable al otro y el foco no refleja la conductividad real.",
  },
  {
    key: "s5",
    art: "enjuagar-ok",
    title: "Paso 4 · Entre muestra y muestra",
    prompt: "Antes de pasar al vaso siguiente, el alumno enjuaga las terminales con agua destilada y las seca suavemente.",
    correct: "CORRECTO",
    explanation:
      "Correcto: limpiar las terminales con agua destilada entre muestras evita arrastrar iones de una solución a otra y falsear la siguiente medición.",
  },
  {
    key: "s6",
    art: "nariz-bad",
    title: "Parte b · Oler el polo positivo",
    prompt: "El alumno acerca la nariz directamente a la boca del tubo en U para percibir el olor que sale del polo positivo.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: se desprende cloro gaseoso (Cl₂), irritante y tóxico. El olor se percibe agitando el aire hacia la nariz con la mano, nunca aspirando directamente.",
  },
];

// ------------------------------------------------------------
// SOLUCIONES DEL EXPERIMENTO (parte a) — 8 vasos del manual
// ------------------------------------------------------------
export type Luminosity = "Nula" | "Baja" | "Media" | "Alta";
export type BondKind = "Iónico" | "Covalente" | "Covalente polar";

export interface P4Solution {
  id: string;
  n: number;
  name: string;
  formula: string;
  liquid: string; // color del líquido en el canvas
  conducts: boolean; // ¿enciende el foco?
  conduction: Luminosity;
  bond: BondKind;
  note: string;
}

export const P4_SOLUTIONS: P4Solution[] = [
  { id: "agua", n: 1, name: "Agua destilada", formula: "H₂O", liquid: "#cfe8f7", conducts: false, conduction: "Nula", bond: "Covalente", note: "covalente polar con ionización mínima" },
  { id: "alcohol", n: 2, name: "Alcohol 96°", formula: "C₂H₅OH", liquid: "#e6f0f5", conducts: false, conduction: "Nula", bond: "Covalente", note: "moléculas neutras, no se ioniza" },
  { id: "nacl", n: 3, name: "Cloruro de sodio", formula: "NaCl", liquid: "#d8ecf8", conducts: true, conduction: "Alta", bond: "Iónico", note: "se disocia en Na⁺ y Cl⁻ móviles" },
  { id: "sacarosa", n: 4, name: "Sacarosa (azúcar)", formula: "C₁₂H₂₂O₁₁", liquid: "#eef4ea", conducts: false, conduction: "Nula", bond: "Covalente", note: "se disuelve como moléculas sin carga" },
  { id: "hcl", n: 5, name: "Ácido clorhídrico", formula: "HCl", liquid: "#f2f4e4", conducts: true, conduction: "Alta", bond: "Covalente polar", note: "covalente que se ioniza al disolverse" },
  { id: "naoh", n: 6, name: "Hidróxido de sodio", formula: "NaOH", liquid: "#e2f0fa", conducts: true, conduction: "Alta", bond: "Iónico", note: "se disocia en Na⁺ y OH⁻" },
  { id: "cuso4", n: 7, name: "Sulfato cúprico", formula: "CuSO₄", liquid: "#8ec8ee", conducts: true, conduction: "Alta", bond: "Iónico", note: "iones Cu²⁺ y SO₄²⁻; solución azul" },
  { id: "aguaazucar", n: 8, name: "Agua + azúcar", formula: "H₂O + C₁₂H₂₂O₁₁", liquid: "#e9f1f3", conducts: false, conduction: "Nula", bond: "Covalente", note: "mezcla molecular, sin iones libres" },
];

export const LUMINOSITY_OPTIONS: Luminosity[] = ["Nula", "Baja", "Media", "Alta"];
export const BOND_OPTIONS: BondKind[] = ["Iónico", "Covalente", "Covalente polar"];

// ------------------------------------------------------------
// PARTE B — ELECTRÓLISIS DEL NaCl (preguntas del manual: CONTESTAR)
// ------------------------------------------------------------
export interface P4ElecQuestion {
  key: string;
  q: string;
  correct: string;
  wrongs: [string, string, string];
}

export const ELEC_QUESTIONS: P4ElecQuestion[] = [
  {
    key: "positivo",
    q: "¿Qué observaste en el polo positivo (ánodo)?",
    correct: "Burbujeo y un gas de olor irritante (cloro): la solución no cambia de color en ese brazo",
    wrongs: [
      "La solución vira a rosa intenso alrededor del electrodo",
      "No ocurre nada: el ánodo solo sostiene el cable de caimán",
      "Se forma un precipitado blanco que cae al fondo del tubo",
    ],
  },
  {
    key: "negativo",
    q: "¿Qué observaste en el polo negativo (cátodo)?",
    correct: "Burbujeo (H₂) y la solución vira a rosa por la formación de NaOH que revela la fenolftaleína",
    wrongs: [
      "Se desprende un gas amarillo-verdoso con olor irritante",
      "El electrodo se disuelve y desaparece por completo",
      "La solución se congela por la corriente de la pila",
    ],
  },
  {
    key: "sustancias",
    q: "¿Qué sustancias se formaron en la electrólisis?",
    correct: "H₂ en el cátodo, Cl₂ en el ánodo y NaOH en la solución: 2 NaCl + 2 H₂O → H₂↑ + Cl₂↑ + 2 NaOH",
    wrongs: [
      "Solo agua pura: la corriente separa la sal en vapor",
      "Metal sodio sólido y ácido clorhídrico concentrado",
      "Dióxido de carbono y oxígeno puro en ambos polos",
    ],
  },
];

// ------------------------------------------------------------
// E · CUESTIONARIO FINAL (opción múltiple)
// ------------------------------------------------------------
export const FINAL_QUIZ: P4Question[] = [
  mk(
    "El foco encendió brillante con NaCl(ac) pero no con sacarosa(ac). ¿Por qué?",
    "El NaCl se disocia en iones Na⁺ y Cl⁻ móviles que transportan la carga; la sacarosa se disuelve como moléculas neutras sin carga",
    ["La sacarosa es más densa y bloquea el paso de los electrones", "El NaCl calienta la solución y el foco responde al calor", "La sacarosa consume el agua y deja el vaso vacío"],
    0
  ),
  mk(
    "¿Por qué el agua destilada no enciende el foco?",
    "Es un compuesto covalente con ionización mínima: casi no hay iones móviles que actúen como portadores de carga",
    ["Porque el vidrio del vaso bloquea toda la corriente eléctrica", "Porque el agua pura repele a los electrodos de grafito", "Porque la pila de 9 V no alcanza a producir chispas en agua"],
    1
  ),
  mk(
    "El HCl es un compuesto covalente, pero su solución conduce con luminosidad alta porque…",
    "Al disolverse se ioniza por completo y forma iones H₃O⁺ y Cl⁻: es un electrólito fuerte",
    ["Sus moléculas se rompen en átomos de hidrógeno metálico", "El grafito del electrodo se transforma en cobre conductor", "El cloro gaseoso atrapado en el agua hace de cable"],
    2
  ),
  mk(
    "En el tubo en U, el color rosa aparece en el polo negativo (cátodo) porque…",
    "Ahí se forma NaOH: los iones OH⁻ producidos vuelven rosada la fenolftaleína",
    ["Ahí el cloro se acumula y tiñe la solución de verde rosado", "La pila calienta ese brazo y la fenolftaleína responde al calor", "El grafito suelta partículas rosadas que flotan en el tubo"],
    3
  ),
  mk(
    "El gas de olor irritante que sale en el polo positivo es…",
    "Cloro (Cl₂), producto de la oxidación de los iones Cl⁻ en el ánodo; nunca se debe oler directamente",
    ["Hidrógeno (H₂), el mismo gas que enciende la flama lila", "Vapor de fenolftaleína, que sube al calentarse la pila", "Amoníaco (NH₃) formado por los iones sodio"],
    4
  ),
  mk(
    "¿Cómo permite la conductividad clasificar las sustancias según su enlace?",
    "Si la solución conduce, la sustancia forma iones libres en agua (iónica o covalente que se ioniza); si no conduce, permanece molecular (covalente)",
    ["La conductividad depende únicamente del color de la solución", "Las sustancias iónicas siempre se evaporan antes de conducir", "Solo los compuestos covalentes pueden encender el foco"],
    5
  ),
];

/** Puntajes por apartado (total = 100) */
export const P4_SCORES = {
  teoria: 15, // 6 × 2.5
  material: 15, // 5 × 3
  procedimiento: 15, // 6 × 2.5
  experimento: 34, // 8 soluciones × 4 = 32 + 2 de técnica segura (apartado D)
  electrolisis: 6, // 3 preguntas del manual × 2 (apartado E)
  quiz: 15, // 6 × 2.5
} as const;
