// ============================================================
// PISTAS SOCRÁTICAS POR PRÁCTICA Y APARTADO
// El tutor NUNCA revela la respuesta: hace preguntas y señala
// rutas de razonamiento. 2-3 pistas progresivas por apartado.
// ============================================================

import type { TutorSection } from "./LearningTools";

const INTRO: TutorSection = {
  key: "intro",
  label: "Introducción",
  hints: [
    "Antes de empezar, responde: ¿qué variable vas a medir en esta práctica y qué esperarías observar si tu hipótesis es correcta?",
    "Lee la competencia de la práctica e identifícala en cada apartado: ¿qué habilidad concreta estás entrenando ahí?",
    "Explora la simulación sin miedo a equivocarte: observa qué cambia en la bancada cuando actúas. Los cambios visibles son la evidencia que luego explicarás.",
  ],
};

const TEORIA = {
  key: "teoria",
  label: "A · Marco teórico",
  hints: [
    "No memorices definiciones: para cada concepto pregúntate en qué momento de la práctica aparecerá físicamente.",
    "Si dos opciones te parecen parecidas, busca la que distingue entre QUÉ es algo y CÓMO se manifiesta en el laboratorio.",
    "Conecta cada respuesta con una parte del procedimiento: si no puedes señalar dónde actúa el concepto, repasa la teoría.",
  ],
};

const MATERIAL = {
  key: "material",
  label: "B · Material y reactivos",
  hints: [
    "Pregúntate por cada artículo: ¿mide, contiene, transfiere o calienta? Su función en la práctica define su nombre correcto.",
    "Fíjate en detalles del dibujo: graduaciones, forma del cuello, boquilla. Cada detalle existe por una razón técnica.",
    "Para el uso correcto, piensa qué pasaría si usaras el material equivocado: el riesgo explica la regla.",
  ],
};

const PROCEDIMIENTO = {
  key: "procedimiento",
  label: "C · Procedimiento",
  hints: [
    "En cada escena pregunta: ¿qué cambia respecto a la forma correcta de trabajar y qué consecuencia tendría?",
    "El manual marca precauciones por algo: identifica cuál se rompe en la escena y qué regla del inicio la evita.",
    "Observa instrumentos y posturas: la técnica correcta protege a la persona Y a la calidad del dato que vas a registrar.",
  ],
};

const CUESTIONARIO = {
  key: "cuestionario",
  label: "Cuestionario final",
  hints: [
    "Antes de leer las opciones, intenta formular tu respuesta mentalmente: así evitarás que un distractor plausible te confunda.",
    "Descarta primero las opciones que contradigan lo que observaste en la simulación; la evidencia experimental manda.",
    "Si dudas entre dos, busca la opción que responde EXACTAMENTE lo preguntado: muchas opciones correctas-en-sí no responden la pregunta.",
  ],
};

export const GENERIC_HINTS: TutorSection[] = [
  INTRO,
  TEORIA,
  MATERIAL,
  PROCEDIMIENTO,
  CUESTIONARIO,
];

// ------------------------------------------------------------
// PRÁCTICA 1 · Material de laboratorio y densidad
// ------------------------------------------------------------
export const HINTS_P1: TutorSection[] = [
  {
    key: "intro",
    label: "Introducción",
    hints: [
      "Esta práctica entrena tu ojo analítico: ¿sabes distinguir material para MEDIR volumen, para CONTENER y para CALENTAR?",
      "Piensa: ¿qué criterio usarías para identificar un material solo viendo su forma y sus graduaciones?",
      "Al final calcularás densidades: ¿qué dos magnitudes necesitas medir y con qué material específico cada una?",
    ],
  },
  {
    key: "equipo",
    label: "A · Identificación de equipo (20)",
    hints: [
      "Para cada artículo pregúntate: ¿su forma está hecha para medir con precisión, para agitar, para calentar o para sostener otra pieza?",
      "Los distractores suelen ser materiales parecidos: compara graduaciones (probeta vs bureta vs pipeta) y cuello (Erlenmeyer vs aforado vs destilación).",
      "El uso correcto suele ser el más específico: 'medir volúmenes exactos' no es lo mismo que 'aproximados'. ¿Qué material garantiza exactitud?",
    ],
  },
  {
    key: "mechero",
    label: "B · Mechero Bunsen",
    hints: [
      "Sigue el recorrido del gas: entra por abajo, sube por el cañón y se mezcla con aire. ¿Qué pieza regula esa mezcla?",
      "¿Qué pasaría con la flama si el collar cerrara completamente la entrada de aire? Ese color te dice qué zona NO es la más caliente.",
      "Para la zona de calentamiento: ¿dónde la mezcla gas-aire está completamente quemada? Ahí está la temperatura máxima.",
    ],
  },
  {
    key: "calentar",
    label: "C · Calentar y medir",
    hints: [
      "En cada escena busca el riesgo: ¿dónde apunta la boca del tubo?, ¿qué tan lleno está?, ¿con qué se sujeta?",
      "Para la lectura de volumen: ¿a la altura de qué parte del líquido debe estar el ojo? ¿Qué error comete leer desde arriba o abajo?",
      "Con la pipeta: ¿por qué el manual exige perilla en vez de boca? Piensa en seguridad Y en la precisión.",
    ],
  },
  {
    key: "densidad",
    label: "D · Densidad experimental",
    hints: [
      "La densidad es masa entre volumen: ¿con qué material mides cada una y con qué precisión cuenta cada instrumento?",
      "¿Cómo afecta a tu resultado leer el menisco mal, o pesar un recipiente que no estaba seco?",
      "Compara tu densidad con el valor esperado del material: si difiere, ¿en qué paso se metió el error?",
    ],
  },
  CUESTIONARIO,
];

// ------------------------------------------------------------
// PRÁCTICA 2 · Espectros de llama
// ------------------------------------------------------------
export const HINTS_P2: TutorSection[] = [
  {
    key: "intro",
    label: "Introducción",
    hints: [
      "Cada metal da un color de llama característico: ¿por qué el mismo metal SIEMPRE produce el mismo color?",
      "Piensa en los electrones: ¿dónde están antes de calentar y qué les pasa cuando reciben energía de la flama?",
      "¿Cómo podrías usar ese color para identificar un elemento desconocido en una muestra?",
    ],
  },
  TEORIA,
  MATERIAL,
  PROCEDIMIENTO,
  {
    key: "experimento",
    label: "D · Experimento",
    hints: [
      "Limpia el asa entre cada muestra: ¿qué pasaría con tu observación si quedara residuo del elemento anterior?",
      "Observa la flama DESPUÉS de introducir la muestra: el color que la flama toma es la señal. ¿Cuál es más intenso y estable?",
      "Compara el color observado con la tabla del manual: busca el elemento cuyo λ y color coincidan con lo que ves.",
    ],
  },
  CUESTIONARIO,
];

// ------------------------------------------------------------
// PRÁCTICA 3 · Periodicidad y reactividad
// ------------------------------------------------------------
export const HINTS_P3: TutorSection[] = [
  {
    key: "intro",
    label: "Introducción",
    hints: [
      "¿Qué es lo que cambia de un elemento a otro en la tabla periódica y qué se mantiene igual dentro de un grupo?",
      "La reactividad de los metales alcalinos ¿aumenta o disminuye al bajar en el grupo? ¿Por qué el radio atómico lo explica?",
      "¿Qué esperas observar si un metal es MUY reactivo frente al agua frente a uno poco reactivo?",
    ],
  },
  TEORIA,
  MATERIAL,
  PROCEDIMIENTO,
  {
    key: "experimento",
    label: "D · Experimento",
    hints: [
      "En la demostración con potasio y agua: ¿qué gas se libera y por qué la reacción es tan violenta?",
      "Compara la energía de ionización y el radio atómico de cada metal con la intensidad de su reacción: ¿hay correlación?",
      "Registra lo que VES (flama, burbujeo, color) antes de concluir: la tendencia periódica debe explicarlo todo.",
    ],
  },
  CUESTIONARIO,
];

// ------------------------------------------------------------
// PRÁCTICA 4 · Enlaces y electrólisis
// ------------------------------------------------------------
export const HINTS_P4: TutorSection[] = [
  {
    key: "intro",
    label: "Introducción",
    hints: [
      "La conductividad eléctrica de una solución depende de partículas CON carga que se muevan libres: ¿qué tipos de enlace las producen?",
      "¿Qué diferencia hay entre una sustancia iónica disuelta y una covalente disuelta, vista con un foco y electrodos?",
      "En la electrólisis: ¿qué esperarías ver en cada electrodo si la corriente realmente atraviesa la solución?",
    ],
  },
  TEORIA,
  MATERIAL,
  PROCEDIMIENTO,
  {
    key: "experimento",
    label: "D · Conductividad",
    hints: [
      "Mira la intensidad del foco: ¿qué le dice sobre cuántos iones móviles hay en la solución y de qué carga?",
      "Clasifica antes de mirar la tabla: ¿iónica o covalente?, ¿fuerte, débil o no electrolito? La lámpara confirma tu predicción.",
      "¿Por qué el agua destilada casi no enciende el foco si el cuerpo humano sí conduce? ¿Qué le faltaba?",
    ],
  },
  {
    key: "electrolisis",
    label: "E · Electrólisis del NaCl",
    hints: [
      "En cada electrodo ocurre una semi-reacción: ¿en cuál se acumula gas y de qué color sería si fuera cloro?",
      "La salmuera aporta Na⁺ y Cl⁻: ¿hacia qué electrodo migra cada ion y por qué?",
      "Observa el burbujeo y el pH cerca de los electrodos: la evidencia te dice qué producto se forma en cada lado.",
    ],
  },
  CUESTIONARIO,
];

// ------------------------------------------------------------
// PRÁCTICA 5 · Reacciones y sales
// ------------------------------------------------------------
export const HINTS_P5: TutorSection[] = [
  {
    key: "intro",
    label: "Introducción",
    hints: [
      "En cada ensayo pregunta: ¿qué evidencia tiene una reacción (color, gas, precipitado, calor) y qué me dice del producto?",
      "El orden en que agregas los reactivos ¿cambia el resultado? ¿Por qué el manual especifica un orden?",
      "¿Qué condiciones debe cumplir una ecuación para considerarse correcta además de mostrar los reactivos y productos?",
    ],
  },
  TEORIA,
  MATERIAL,
  PROCEDIMIENTO,
  {
    key: "experimento",
    label: "D · Experimento (5 ensayos)",
    hints: [
      "Sigue el orden del manual en cada ensayo: ¿qué observaste ANTES y DESPUÉS de agregar el segundo reactivo?",
      "Antes de clasificar el tipo de reacción, identifica: ¿un elemento reemplaza a otro, dos se combinan o se intercambian iones?",
      "Cuando registres la ecuación, verifica: ¿átomos y cargas quedan balanceados? ¿el estado físico (s), (aq), (g) es correcto?",
    ],
  },
  CUESTIONARIO,
];

// ------------------------------------------------------------
// PRÁCTICA 6 · Titulación ácido-base
// ------------------------------------------------------------
export const HINTS_P6: TutorSection[] = [
  {
    key: "intro",
    label: "Introducción",
    hints: [
      "Titular es conocer una concentración desconocida usando una conocida: ¿qué dato de la bureta te da la respuesta?",
      "El indicador cambia de color en el punto justo: ¿qué relación hay entre ese cambio y la reacción H⁺ + OH⁻?",
      "¿Por qué se llama 'estandarización'? ¿Qué harías si tu NaOH no tuviera la concentración que crees?",
    ],
  },
  TEORIA,
  MATERIAL,
  PROCEDIMIENTO,
  {
    key: "experimento",
    label: "D · Experimento",
    hints: [
      "Al montar: ¿qué pasa si dejas aire en la punta de la bureta o no lees el volumen inicial?",
      "Cerca del vire, ¿cómo debe ser el goteo? ¿Qué te dice un color rosado que desaparece al agitar frente a uno que persiste?",
      "Para el cálculo: Ma·Va·a = Mb·Vb·b. ¿Qué papel juega la estequiometría del ácido (¿es mono o di-prótico?) en tu fórmula?",
    ],
  },
  CUESTIONARIO,
];

// ------------------------------------------------------------
// PRÁCTICA 7 · Estequiometría y rendimiento
// ------------------------------------------------------------
export const HINTS_P7: TutorSection[] = [
  {
    key: "intro",
    label: "Introducción",
    hints: [
      "Vas a predecir CUÁNTA precipitado se forma antes de verlo: ¿qué ley garantiza que la predicción sea posible?",
      "Si mezclas proporciones distintas de CuSO₄ y NaOH, ¿por qué la masa del producto se estanca a partir de cierto tubo?",
      "¿Qué diferencia hay entre la masa que LA TEORÍA dice que se forma y la que realmente recuperas al filtrar?",
    ],
  },
  {
    key: "teoria",
    label: "A · Marco teórico",
    hints: [
      "Para el reactivo limitante: ¿qué ion se agota primero y cómo lo decide la relación molar 1:2 de la ecuación?",
      "¿Cómo conviertes volumen y concentración (C×V) en moles, y moles del producto en gramos con la masa molar?",
      "Proust y Dalton son leyes PONDERALES: ¿qué proporciones establece cada una y en qué se distinguen?",
    ],
  },
  MATERIAL,
  PROCEDIMIENTO,
  {
    key: "experimento",
    label: "D · Experimento (7 tubos)",
    hints: [
      "En cada tubo calcula n(Cu²⁺)=0.05×3 y n(OH⁻)=0.05×V: ¿cuál de los dos es menor al dividir entre sus coeficientes? Ese es el limitante.",
      "Observa el sobrenadante en el panel microscópico: ¿azul o incoloro? ¿qué te dice ese color sobre cuál ion quedó en exceso?",
      "La altura del precipitado es proporcional a los moles producidos: ¿por qué T6 y T7 dan la misma altura si sus proporciones son distintas?",
      "Para el % de rendimiento: ¿qué representa el papel filtro pesado por diferencia y qué pérdidas explican que sea menor a 100 %?",
    ],
  },
  CUESTIONARIO,
];

export const TUTOR_HINTS: Record<number, TutorSection[]> = {
  1: HINTS_P1,
  2: HINTS_P2,
  3: HINTS_P3,
  4: HINTS_P4,
  5: HINTS_P5,
  6: HINTS_P6,
  7: HINTS_P7,
};
