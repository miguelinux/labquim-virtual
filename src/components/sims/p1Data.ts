// ============================================================
// Datos didácticos de la Práctica 1 — Uso del material de
// laboratorio (manual oficial Academia de Química ITSZ).
//
// Los 20 artículos corresponden EXACTAMENTE a la lista del
// manual (páginas 4-5), en el mismo orden y con los mismos
// nombres. Los dibujos se rediseñaron para suplir las
// imágenes desalineadas del PDF y no confundir al alumno.
// ============================================================

export interface EquipmentItem {
  art: string;
  name: string;
  use: string;
  wrongNames: [string, string, string];
  wrongUses: [string, string];
}

/** Los 20 del manual, en el orden 1-20 tal como aparecen en la lista. */
export const EQUIPMENT: EquipmentItem[] = [
  {
    art: "balanza",
    name: "Balanza granataria",
    use: "Medir la masa de objetos y sustancias con precisión de 0.1 g",
    wrongNames: ["Mortero", "Probeta", "Soporte universal"],
    wrongUses: ["Medir volúmenes de líquidos", "Producir la flama para calentar"],
  },
  {
    art: "probeta",
    name: "Probeta",
    use: "Medir volúmenes aproximados de líquidos",
    wrongNames: ["Bureta", "Pipeta graduada", "Vaso de precipitados"],
    wrongUses: ["Preparar disoluciones a volumen exacto", "Calentar sustancias directamente"],
  },
  {
    art: "bureta",
    name: "Bureta",
    use: "Entregar volúmenes variables de líquido con precisión en titulaciones",
    wrongNames: ["Pipeta graduada", "Probeta", "Refrigerante"],
    wrongUses: ["Medir la temperatura de disoluciones", "Contener sólidos durante ensayos"],
  },
  {
    art: "pipeta-graduada",
    name: "Pipeta graduada",
    use: "Transferir volúmenes variables de líquido con precisión, usando la perilla",
    wrongNames: ["Bureta", "Embudo", "Tubo de ensayo"],
    wrongUses: ["Medir la masa de sólidos", "Calentar pequeñas cantidades de muestra"],
  },
  {
    art: "aforado",
    name: "Matraz aforado",
    use: "Preparar disoluciones a un volumen exacto",
    wrongNames: ["Matraz Erlenmeyer", "Matraz de destilación", "Pera de decantación"],
    wrongUses: ["Calentar líquidos a reflujo", "Transferir líquidos gota a gota"],
  },
  {
    art: "erlenmeyer",
    name: "Matraz Erlenmeyer",
    use: "Contener líquidos durante titulaciones; agitar sin derrames",
    wrongNames: ["Matraz aforado", "Matraz de destilación", "Vaso de precipitados"],
    wrongUses: ["Medir volúmenes exactos", "Secar sustancias al fuego directo"],
  },
  {
    art: "vaso",
    name: "Vaso de precipitados",
    use: "Preparar, contener y calentar líquidos; disolver sustancias",
    wrongNames: ["Matraz Erlenmeyer", "Cápsula de porcelana", "Vidrio de reloj"],
    wrongUses: ["Medir volúmenes exactos", "Pesar sólidos con precisión"],
  },
  {
    art: "mechero",
    name: "Mechero Bunsen",
    use: "Producir una flama constante para calentar y esterilizar material",
    wrongNames: ["Balanza granataria", "Soporte universal", "Refrigerante"],
    wrongUses: ["Medir la masa de sustancias", "Condensar vapores de destilación"],
  },
  {
    art: "soporte",
    name: "Soporte universal",
    use: "Sostener buretas, embudos y matraces durante los montajes",
    wrongNames: ["Pinzas para bureta", "Mechero Bunsen", "Tela de asbesto"],
    wrongUses: ["Producir la flama para calentar", "Sujetar el tubo de ensayo al calentarlo"],
  },
  {
    art: "pinza-bureta",
    name: "Pinzas para bureta",
    use: "Sujetar la bureta verticalmente al soporte universal",
    wrongNames: ["Pinzas para tubo de ensayo", "Soporte universal", "Mortero"],
    wrongUses: ["Sostener el tubo de ensayo al calentarlo", "Triturar sólidos duros"],
  },
  {
    art: "pinza-tubo",
    name: "Pinzas para tubo de ensayo",
    use: "Sostener el tubo de ensayo al calentarlo sin quemarse",
    wrongNames: ["Pinzas para bureta", "Balanza granataria", "Soporte universal"],
    wrongUses: ["Sujetar la bureta al soporte", "Distribuir el calor bajo el recipiente"],
  },
  {
    art: "tubo-ensaye",
    name: "Tubo de ensayo",
    use: "Realizar reacciones y ensayos a pequeña escala; calentar muestras",
    wrongNames: ["Vaso de precipitados", "Pipeta graduada", "Matraz Erlenmeyer"],
    wrongUses: ["Medir volúmenes exactos", "Almacenar reactivos permanentemente"],
  },
  {
    art: "embudo-conico",
    name: "Embudo",
    use: "Trasvasar líquidos y sostener el papel filtro al filtrar",
    wrongNames: ["Pera de decantación", "Refrigerante", "Matraz de destilación"],
    wrongUses: ["Separar líquidos inmiscibles", "Condensar vapores"],
  },
  {
    art: "matraz-destilacion",
    name: "Matraz de destilación",
    use: "Hervir mezclas y dirigir los vapores hacia el refrigerante en una destilación",
    wrongNames: ["Matraz Erlenmeyer", "Matraz aforado", "Pera de decantación"],
    wrongUses: ["Preparar disoluciones a volumen exacto", "Medir volúmenes aproximados"],
  },
  {
    art: "pera",
    name: "Pera de decantación",
    use: "Separar líquidos inmiscibles por diferencia de densidad",
    wrongNames: ["Embudo", "Matraz de destilación", "Vaso de precipitados"],
    wrongUses: ["Filtrar sólidos en suspensión", "Evaporar disolventes"],
  },
  {
    art: "refrigerante",
    name: "Refrigerante",
    use: "Condensar los vapores durante una destilación; circula agua fría por su camisa",
    wrongNames: ["Matraz de destilación", "Embudo", "Tubo de ensayo"],
    wrongUses: ["Hervir mezclas para evaporar el disolvente", "Medir la temperatura de los vapores"],
  },
  {
    art: "vidrio-reloj",
    name: "Vidrio de reloj",
    use: "Pesar sólidos pequeños y observar muestras o cristalizaciones",
    wrongNames: ["Cápsula de porcelana", "Vaso de precipitados", "Embudo"],
    wrongUses: ["Calentar a fuego directo", "Medir volúmenes exactos"],
  },
  {
    art: "capsula",
    name: "Cápsula de porcelana",
    use: "Evaporar disolventes y calentar sustancias a temperatura alta",
    wrongNames: ["Vidrio de reloj", "Mortero", "Tela de asbesto"],
    wrongUses: ["Medir la masa de objetos", "Contener gases de la reacción"],
  },
  {
    art: "tela",
    name: "Tela de asbesto",
    use: "Distribuir el calor y evitar el contacto directo del vidrio con la flama",
    wrongNames: ["Vidrio de reloj", "Cápsula de porcelana", "Soporte universal"],
    wrongUses: ["Sostener tubos de ensayo", "Medir la masa de sólidos"],
  },
  {
    art: "mortero",
    name: "Mortero",
    use: "Triturar y pulverizar sólidos usando la mano de mortero",
    wrongNames: ["Cápsula de porcelana", "Balanza granataria", "Vidrio de reloj"],
    wrongUses: ["Evaporar disolventes al fuego", "Medir la masa de sólidos"],
  },
];

/** Construye opciones deterministas rotando la posición de la respuesta correcta.
 *  Deduplica distractores y descarta cualquier distractor igual a la respuesta
 *  (p. ej. Li y Sr comparten "Rojo carmesí" en la prueba de la flama). */
export function buildOptions(correct: string, wrong: readonly string[], i: number, slots: number): string[] {
  const uniqWrong = Array.from(new Set(wrong)).filter((w) => w !== correct);
  const arr = [...uniqWrong.slice(0, slots - 1), correct];
  const rot = arr.length > 0 ? (i * 2 + 1) % arr.length : 0;
  return [...arr.slice(rot), ...arr.slice(0, rot)];
}

export interface BurnerPart {
  n: number;
  hint: string;
  answer: string;
}

export const BURNER_PART_NAMES = [
  "Base",
  "Cañón o tubo vertical",
  "Collar (regulador de aire)",
  "Orificio de aire",
  "Anillo del collar (ruedita de ajuste)",
  "Entrada de gas",
] as const;

export const BURNER_PARTS: BurnerPart[] = [
  { n: 1, hint: "Pie ancho que da estabilidad al mechero", answer: "Base" },
  { n: 2, hint: "Tubo por donde asciende la mezcla gas-aire", answer: "Cañón o tubo vertical" },
  { n: 3, hint: "Anillo móvil que regula la entrada de aire", answer: "Collar (regulador de aire)" },
  { n: 4, hint: "Abertura por donde entra el aire al cañón", answer: "Orificio de aire" },
  { n: 5, hint: "Rueda moleteada que abre o cierra el collar", answer: "Anillo del collar (ruedita de ajuste)" },
  { n: 6, hint: "Conexión donde se acopla la manguera del gas", answer: "Entrada de gas" },
];

export interface SceneItem {
  key: string;
  art: string;
  title: string;
  prompt: string;
  correct: "CORRECTO" | "INCORRECTO";
  explanation: string;
}

/**
 * Escenas basadas en las figuras del manual:
 * Figura 1 (calentar líquidos), su PRECAUCIÓN y
 * Figura 2 (medir volúmenes: menisco a 40 mL y perilla con la pipeta).
 */
export const SCENES: SceneItem[] = [
  {
    key: "tubo-ok",
    art: "tubo-ok",
    title: "Calentar · Figura 1A",
    prompt:
      "Tubo de ensayo poco lleno, inclinado, sujetado con pinzas para tubo de ensayo; se calienta la parte del líquido moviéndolo suavemente de arriba abajo.",
    correct: "CORRECTO",
    explanation:
      "Correcto: el tubo no debe estar muy lleno y va en posición inclinada; se calienta el líquido (no el fondo vacío) agitando suavemente.",
  },
  {
    key: "tubo-vertical",
    art: "tubo-vertical",
    title: "Calentar · Figura 1B",
    prompt: "Tubo de ensayo casi lleno, colocado verticalmente y calentado directamente en el fondo.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: un tubo muy lleno y vertical proyecta el líquido al hervir. Debe ir poco lleno e inclinado, calentando el líquido con movimiento suave.",
  },
  {
    key: "tubo-mal",
    art: "tubo-mal",
    title: "Calentar · Precaución",
    prompt: "Durante el calentamiento, la boca abierta del tubo apunta hacia el rostro de un compañero.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: PRECAUCIÓN del manual — el extremo del tubo nunca debe apuntar hacia usted o hacia sus compañeros.",
  },
  {
    key: "vaso-ok",
    art: "vaso-ok",
    title: "Calentar · Vaso A",
    prompt: "Vaso de precipitados sobre tela de asbesto apoyada en tripié, con el mechero debajo.",
    correct: "CORRECTO",
    explanation: "Correcto: la tela de asbesto distribuye el calor y evita el choque térmico que fractura el vidrio.",
  },
  {
    key: "vaso-mal",
    art: "vaso-mal",
    title: "Calentar · Vaso B",
    prompt: "El alumno sujeta el vaso de vidrio con la mano y lo expone directamente a la flama, sin tela de asbesto.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: el vidrio no se sostiene con la mano al calentar y el contacto directo con la flama sin tela lo fractura.",
  },
  {
    key: "medir-ok",
    art: "medir-ok",
    title: "Medir · Figura 2A",
    prompt:
      "Probeta apoyada sobre la mesa plana; el alumno lee el volumen con los ojos exactamente a la altura del menisco (en la figura del manual se leen 40 mL).",
    correct: "CORRECTO",
    explanation:
      "Correcto: probeta en reposo sobre superficie plana y lectura a la altura del menisco, en la parte más baja de la curvatura.",
  },
  {
    key: "medir-mal",
    art: "medir-mal",
    title: "Medir · Figura 2B",
    prompt: "El alumno sostiene la probeta en alto y lee el volumen de reojo, por debajo del menisco.",
    correct: "INCORRECTO",
    explanation:
      "Incorrecto: leer en alto o de reojo produce error de paralaje; la probeta debe apoyarse y leerse a la altura del menisco.",
  },
  {
    key: "pipeta-perilla",
    art: "pipeta-perilla",
    title: "Medir · Figura 2C",
    prompt: "Para transferir líquido con la pipeta, el alumno usa la perilla (propipeta) en lugar de aspirar con la boca.",
    correct: "CORRECTO",
    explanation:
      "Correcto: el manual indica que al medir volúmenes con la pipeta se utilice la perilla; nunca aspire líquidos con la boca.",
  },
];

export interface FinalQuestion {
  q: string;
  options: [string, string, string];
  answer: number;
}

export const FINAL_QUIZ: FinalQuestion[] = [
  {
    q: "¿Qué es el menisco de un líquido y cómo debe leerse correctamente?",
    options: [
      "Es la curvatura de la superficie del líquido; se lee a la altura de los ojos en la parte más baja de la curva",
      "Es la burbuja que se forma en el fondo; se lee desde arriba",
      "Es la línea de graduación de la probeta; se lee sin importar la posición",
    ],
    answer: 0,
  },
  {
    q: "¿Cuál es la diferencia entre precisión y exactitud en una medición?",
    options: [
      "Son sinónimos; ambas significan lo mismo",
      "Precisión: reproducibilidad entre mediciones; exactitud: cercanía al valor verdadero",
      "Exactitud: rapidez de la medición; precisión: cantidad de cifras",
    ],
    answer: 1,
  },
  {
    q: "La densidad se define y calcula como:",
    options: [
      "ρ = V / m, en g/mL",
      "ρ = m × V, en g·mL",
      "ρ = m / V, masa entre volumen (g/mL en SI kg/m³)",
    ],
    answer: 2,
  },
  {
    q: "¿Por qué la probeta no debe usarse para medir volúmenes de alta precisión?",
    options: [
      "Porque su graduación es amplia y el diámetro grande amplía el error de lectura",
      "Porque no tiene graduaciones",
      "Porque solo sirve para sólidos",
    ],
    answer: 0,
  },
  {
    q: "Al calentar un tubo de ensaye con líquido, se debe:",
    options: [
      "Sostenerlo con la mano y calentar el fondo vacío",
      "Ponerlo poco lleno e inclinado con pinza, calentar el líquido agitando suavemente y apuntar la boca a zona despejada",
      "Taparlo con el dedo para que no salpique",
    ],
    answer: 1,
  },
  {
    q: "Una mezcla adecuada de aire y gas produce una flama azul que presenta:",
    options: [
      "Un solo cono amarillo luminoso",
      "Dos conos: interior de reducción (~300 °C) y exterior de oxidación, zona más caliente (~1500 °C)",
      "Tres conos de color naranja",
    ],
    answer: 1,
  },
];
