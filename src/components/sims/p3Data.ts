// ============================================================
// Datos didácticos de la Práctica 3 — Identificación física de
// elementos químicos y periodicidad (reactividad de metales
// con agua). Contenido tomado del manual oficial:
// · Marco teórico (4 preguntas del manual → 6 MCQ)
// · Material y reactivos (metales, queroseno, pinzas)
// · Procedimiento (6 escenas correcto/incorrecto)
// · Resultados (tabla METAL/GRUPO/REACCIÓN/PRODUCTO)
// · Cuestionario final de opción múltiple
// ============================================================

import { buildOptions } from "./p1Data";

export interface P3Question {
  q: string;
  options: string[];
  answer: number;
}

/** Crea una pregunta con opciones deterministas (4 slots). */
function mk(q: string, correct: string, wrong: [string, string, string], i: number): P3Question {
  const options = buildOptions(correct, wrong, i, 4);
  return { q, options, answer: options.indexOf(correct) };
}

// ------------------------------------------------------------
// A · MARCO TEÓRICO (las 4 preguntas del manual → 6 MCQ)
// ------------------------------------------------------------
export const THEORY_QUIZ: P3Question[] = [
  mk(
    "¿En qué consiste la tabla periódica moderna?",
    "Ordena los elementos por número atómico creciente y los agrupa según su configuración electrónica en grupos (columnas) y periodos (filas)",
    ["Ordena los elementos por orden alfabético de su nombre en español", "Clasifica los elementos por el color de sus sales en la prueba de la flama", "Es una lista de compuestos ordenados por su punto de fusión"],
    0
  ),
  mk(
    "¿Qué es una propiedad periódica?",
    "Aquella cuya magnitud varía de manera repetible y predecible al aumentar el número atómico dentro de los grupos y periodos",
    ["Una propiedad que solo miden los metales de transición", "Una propiedad que no cambia con la estructura electrónica del átomo", "Una constante física idéntica para todos los elementos"],
    1
  ),
  mk(
    "¿Cuáles de las siguientes son propiedades periódicas de los elementos?",
    "Radio atómico, energía de ionización, electronegatividad y afinidad electrónica",
    ["Masa del vaso de precipitados, temperatura del aula y presión barométrica", "Color del rotulado del frasco, marca del proveedor y fecha de envase", "Dureza de la banca, volumen de la probeta y capacidad de la bureta"],
    2
  ),
  mk(
    "¿Cómo varía el radio atómico al bajar en un grupo y al avanzar en un periodo?",
    "Aumenta hacia abajo en un grupo (más niveles de energía) y disminuye hacia la derecha en un periodo",
    ["Disminuye hacia abajo y aumenta hacia la derecha en ambos casos", "Permanece exactamente igual para todos los elementos del bloque s", "Aumenta hacia la derecha porque los electrones se repelen más"],
    3
  ),
  mk(
    "¿Las propiedades periódicas influyen en la formación de compuestos químicos? ¿En qué modo?",
    "Sí: la electronegatividad y la energía de ionización definen si un átomo cede o comparte electrones, determinando enlaces iónicos o covalentes",
    ["No: los compuestos se forman solo por azar al mezclar sustancias", "No: dependen únicamente del recipiente donde se mezclan los reactivos", "Sí, pero solo influyen en el color de los frascos donde se almacenan"],
    4
  ),
  mk(
    "El sodio (Z = 11) y el potasio (Z = 19) pertenecen al grupo IA (1) porque…",
    "Ambos tienen un solo electrón de valencia en el orbital s, lo que les da propiedades químicas similares",
    ["Ambos tienen el mismo número de neutrones en el núcleo", "Los dos se descubrieron en el mismo año histórico", "Los dos son gases nobles con capa electrónica completa"],
    5
  ),
];

// ------------------------------------------------------------
// B · MATERIAL Y REACTIVOS (metales y su manejo — manual)
// ------------------------------------------------------------
export const MATERIAL_QUIZ: P3Question[] = [
  mk(
    "¿Por qué el sodio y el potasio se conservan sumergidos en queroseno?",
    "Porque reaccionan rápidamente con el oxígeno y la humedad del aire; el queroseno los aísla por completo",
    ["Porque el queroseno les da su brillo metálico característico", "Porque necesitan una fuente de combustión para no secarse", "Porque el queroseno aumenta su energía de ionización"],
    1
  ),
  mk(
    "¿Por qué NO debe tomarse el trozo de metal con la mano?",
    "La humedad de la piel inicia la reacción del metal con el agua y causa quemaduras químicas por la formación de hidróxido",
    ["Porque la mano contamina la muestra con plomo y mercurio", "Porque la grasa de la piel aumenta la densidad del metal", "Porque el metal se derrite al contacto con la temperatura corporal"],
    2
  ),
  mk(
    "¿Qué instrumento permite tomar y soltar la muestra sin contacto directo?",
    "Pinzas metálicas",
    ["Bagueta de agitación", "Embudo de tallo largo", "Cucharilla de combustión"],
    3
  ),
  mk(
    "¿Cuál es la apariencia física del zinc que se ensaya en esta práctica?",
    "Metal gris azulado brillante y rígido, presentado en láminas o granulos",
    ["Polvo blanco que flota sobre el agua", "Metal blando que se corta con cuchillo y huele a queroseno", "Cristales transparentes cúbicos de sal de roca"],
    4
  ),
  mk(
    "¿Por qué cada metal se ensaya en un vaso con agua destilada limpia?",
    "Las sustancias disueltas del ensayo anterior (como NaOH) alterarían la siguiente reacción y falsearían las observaciones",
    ["Para que los cuatro vasos ocupen toda la banca del laboratorio", "Porque el agua sucia hace que el metal flote mejor y brille más", "Porque el manual pide cuatro vasos como adorno del banco de trabajo"],
    5
  ),
];

// ------------------------------------------------------------
// C · PROCEDIMIENTO (técnica correcta / incorrecta)
// ------------------------------------------------------------
export interface P3Scene {
  key: string;
  art: string;
  title: string;
  prompt: string;
  correct: "CORRECTO" | "INCORRECTO";
  explanation: string;
}

export const P3_SCENES: P3Scene[] = [
  {
    key: "s1",
    art: "pinza-ok",
    title: "Paso 1 · Tomar la muestra",
    prompt: "El alumno toma el trozo de sodio del frasco con pinzas metálicas y lo deposita sobre un vidrio de reloj.",
    correct: "CORRECTO",
    explanation:
      "Correcto: las pinzas evitan el contacto directo. Na y K reaccionan con la humedad de la piel y forman hidróxido cáustico que quema la mano.",
  },
  {
    key: "s2",
    art: "mano-bad",
    title: "Paso 1 · Tomar la muestra",
    prompt: "El alumno sostiene el trozo de sodio con los dedos para colocarlo en el agua.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: la humedad de la piel inicia 2 Na + 2 H₂O → 2 NaOH + H₂↑ sobre la propia piel; produce quemadura química. Siempre con pinzas.",
  },
  {
    key: "s3",
    art: "rostro-bad",
    title: "Paso 2 · Observar la reacción",
    prompt: "El alumno acerca su rostro a unos centímetros de la boca del vaso donde reacciona el potasio.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: el manual advierte NO ACERCAR TU ROSTRO. El H₂ se enciende con chasquido y pueden proyectarse salpicaduras de hidróxido alcalino.",
  },
  {
    key: "s4",
    art: "pieza-bad",
    title: "Paso 2 · Tamaño de la muestra",
    prompt: "El alumno suelta un trozo grande de sodio (del tamaño de una canica) en el vaso con agua.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: la reacción violenta de una pieza grande puede proyectar la solución alcalina fuera del vaso. Se usa una pieza pequeña, del tamaño de una lenteja.",
  },
  {
    key: "s5",
    art: "lateral-ok",
    title: "Paso 3 · Registro de la observación",
    prompt: "Con lentes de seguridad, el alumno observa la reacción de lado, a unos 30 cm del vaso.",
    correct: "CORRECTO",
    explanation:
      "Correcto: observación lateral a distancia segura y con protección ocular; se distinguen flama, chasquido y turbidez sin riesgo de salpicaduras.",
  },
  {
    key: "s6",
    art: "agua-bad",
    title: "Paso 4 · Repetir con el siguiente metal",
    prompt: "Tras ensayar el sodio, el alumno deja el vaso con el líquido turbio y suelta ahí el trozo de calcio.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: el NaOH disuelto en el agua del ensayo anterior falsea la reacción del Ca. Cada metal se ensaya con agua destilada limpia en su propio vaso.",
  },
];

// ------------------------------------------------------------
// E · CUESTIONARIO FINAL (opción múltiple)
// ------------------------------------------------------------
export const FINAL_QUIZ: P3Question[] = [
  mk(
    "El potasio reacciona MÁS violentamente que el sodio con el agua porque…",
    "Su radio atómico mayor (periodo 4) deja el electrón de valencia menos atraído al núcleo y se pierde con mayor facilidad",
    ["El potasio es más denso y se hunde más rápido en el agua", "El potasio tiene más protones que atraen al agua con fuerza", "El potasio está más frío que el sodio y rompe el vaso"],
    0
  ),
  mk(
    "El producto común cuando el sodio y el potasio reaccionan con el agua es…",
    "Un hidróxido alcalino (NaOH o KOH) junto con hidrógeno gaseoso (H₂↑)",
    ["Un óxido metálico sólido que se deposita en el fondo", "Ácido clorhídrico que evapora la solución", "Dióxido de carbono que hace burbujas blancas"],
    1
  ),
  mk(
    "La turbidez blanca que aparece al ensayar el calcio en agua se debe a…",
    "La formación de Ca(OH)₂, que es poco soluble en agua y se suspende como partículas finas",
    ["La evaporación del agua que deja polvo blanco flotando", "El vidrio del vaso que se disuelve con el hidrógeno liberado", "El oxígeno del aire que oxidó la superficie del metal en segundos"],
    2
  ),
  mk(
    "El zinc no reacciona con el agua fría porque…",
    "Es un metal de transición menos activo: su energía de ionización (906 kJ/mol) es demasiado alta para ceder electrones al agua en frío",
    ["El zinc se convierte en gas antes de tocar el agua", "El agua fría congela el zinc y lo vuelve cerámica", "El zinc es un no metal aunque tenga brillo metálico"],
    3
  ),
  mk(
    "¿Por qué las propiedades periódicas explican la diferencia de reactividad de Na, K, Ca y Zn?",
    "El carácter metálico y la energía de ionización dependen de la posición en la tabla: más valencia y menos atracción nuclear → reacción más intensa",
    ["Las propiedades periódicas solo aplican a elementos gaseosos", "La reactividad depende únicamente del tamaño del vaso de precipitados", "La tabla periódica no guarda relación con la reactividad química"],
    4
  ),
  mk(
    "La reacción 2 Na + 2 H₂O → 2 NaOH + H₂↑ se clasifica como…",
    "Desplazamiento (simple sustitución) y exotérmica: el metal cede electrones al hidrógeno del agua",
    ["Síntesis de dos reactivos que forman un único producto", "Descomposición térmica del agua en sus elementos", "Doble sustitución entre dos sales que cambian de pareja"],
    5
  ),
];

/** Puntajes por apartado (total = 100) */
export const P3_SCORES = {
  teoria: 15, // 6 × 2.5
  material: 15, // 5 × 3
  procedimiento: 15, // 6 × 2.5
  experimento: 40, // 4 metales × 9 + 4 de técnica segura
  quiz: 15, // 6 × 2.5
} as const;
