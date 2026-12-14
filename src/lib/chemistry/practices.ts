// ============================================================
// Contenido de las 7 prácticas — extraído del manual oficial
// del Tecnológico Superior de Jalisco (Campus Zapopan)
// ============================================================

export interface PracticeSeed {
  number: number;
  title: string;
  subtitle: string;
  description: string;
  objectives: string;
  safetyNotes: string;
  theoryQuestions: { id: string; question: string }[];
  simMode: "TITRATION" | "SPECTRA" | "DENSITY" | "REACTIVITY" | "CONDUCTIVITY" | "REACTIONS" | "STOICH" | "FICHA";
}

export const PRACTICES_SEED: PracticeSeed[] = [
  {
    number: 1,
    title: "Uso del material de laboratorio",
    subtitle: "Identificación de material de vidrio y determinación de densidades",
    description:
      "Identificación interactiva del material de vidrio y equipo (balanza granataria, probeta, bureta, mechero Bunsen, etc.), medición de volúmenes observando el menisco a la altura de los ojos y determinación experimental de densidades de líquidos y sólidos.",
    objectives:
      "Identificar y utilizar adecuadamente el material del laboratorio; determinar la densidad de algunas sustancias en estado líquido y en estado sólido en forma experimental.",
    safetyNotes:
      "El vidrio caliente se coloca sobre tela de asbesto. No utilizar lentes de contacto. Verificar que las llaves de gas queden cerradas al terminar.",
    theoryQuestions: [
      { id: "p1q1", question: "¿Qué es el menisco de un líquido y cómo debe leerse correctamente?" },
      { id: "p1q2", question: "¿Cuál es la diferencia entre precisión y exactitud en una medición?" },
      { id: "p1q3", question: "Define densidad y escribe su fórmula general con unidades SI." },
      { id: "p1q4", question: "¿Por qué la probeta no debe usarse para medir volúmenes de alta precisión?" },
    ],
    simMode: "DENSITY",
  },
  {
    number: 2,
    title: "Espectros de emisión (color de la llama)",
    subtitle: "Prueba de la flama con asa de nicromo",
    description:
      "Interfaz donde se selecciona un asa de nicromo, se limpia con HCl virtual, se sumerge en sales (NaCl, KCl, SrCl₂, BaCl₂, LiCl, CuSO₄) y se acerca a la zona de oxidación del mechero para observar el cambio de color característico de la flama y su longitud de onda.",
    objectives:
      "Comprobar la existencia de los espectros de emisión de algunos elementos metálicos mediante la prueba de la flama.",
    safetyNotes:
      "Regula la flama hasta que esté lo más azul posible. Limpia el asa con HCl entre muestra y muestra para evitar contaminación cruzada. No acerques el rostro a la flama.",
    theoryQuestions: [
      { id: "p2q1", question: "Describe qué son los espectros de emisión." },
      { id: "p2q2", question: "¿En qué consiste la teoría atómica de Bohr?" },
      {
        id: "p2q3",
        question: "Escribe cuáles son las series espectrales del átomo de hidrógeno y en qué región del espectro electromagnético se encuentran.",
      },
    ],
    simMode: "SPECTRA",
  },
  {
    number: 3,
    title: "Identificación física de elementos químicos y periodicidad",
    subtitle: "Reactividad de metales con agua",
    description:
      "Tabla periódica interactiva y ensayos virtuales de reactividad de metales (Sodio, Potasio, Calcio, Zinc) al entrar en contacto con agua en vasos de precipitados virtuales, mostrando reacciones exotérmicas o efervescencia según corresponda.",
    objectives:
      "Comprobar y valorar la importancia de distinguir los elementos por sus propiedades y apariencia física.",
    safetyNotes:
      "NO ACERCAR TU ROSTRO a los vasos con sodio y potasio: reaccionan violentamente con agua liberando hidrógeno inflamable.",
    theoryQuestions: [
      { id: "p3q1", question: "Describe en qué consiste la tabla periódica moderna." },
      { id: "p3q2", question: "Describe por lo menos cuatro propiedades periódicas de los elementos." },
      { id: "p3q3", question: "¿Qué es una propiedad periódica?" },
      { id: "p3q4", question: "¿Las propiedades periódicas influyen en la formación de compuestos químicos? ¿En qué modo lo hacen?" },
    ],
    simMode: "REACTIVITY",
  },
  {
    number: 4,
    title: "Enlaces químicos y conductividad eléctrica",
    subtitle: "Aparato de conductividad y electrólisis con tubo en U",
    description:
      "Circuito virtual con vaso de precipitados, electrodos de grafito, pila de 9V y foco indicador. Al probar distintas soluciones (agua destilada, alcohol, NaCl, azúcar, HCl, NaOH) la luminosidad del foco varía según la conductividad electrolítica, incluyendo la electrólisis del cloruro de sodio con fenolftaleína en tubo en U.",
    objectives:
      "Identificar sustancias con enlaces iónicos y covalentes a partir de soluciones conductoras.",
    safetyNotes:
      "Limpia las terminales con agua destilada antes de probar cada muestra. No juntes los cables en contacto con la solución.",
    theoryQuestions: [
      { id: "p4q1", question: "Describe las características del enlace iónico y en qué consiste." },
      { id: "p4q2", question: "Escribe las características de los compuestos con enlace covalente." },
      { id: "p4q3", question: "Describe el enlace metálico y explica qué son los puentes de hidrógeno." },
      { id: "p4q4", question: "¿Qué es la conducción electrolítica?" },
    ],
    simMode: "CONDUCTIVITY",
  },
  {
    number: 5,
    title: "Reacciones químicas y sales",
    subtitle: "Hidróxidos, precipitación, desplazamiento y combinación",
    description:
      "Pruebas de obtención de hidróxidos (cinta de magnesio quemada + agua + fenolftaleína), reacciones de precipitación (CuSO₄ + NaOH; BaCl₂ + H₂SO₄), reacciones de desplazamiento (AgNO₃ + Cu) y combinación directa (Zn + S).",
    objectives:
      "Observar el proceso y resultado de un cambio químico en los diferentes tipos de reacciones químicas.",
    safetyNotes:
      "Quema la cinta de magnesio sin mirar la flama directamente. Los residuos de nitrato de plata manchan la piel; evita el contacto.",
    theoryQuestions: [
      { id: "p5q1", question: "Escribe cuáles son los tipos de reacciones químicas." },
      { id: "p5q2", question: "¿Qué es una sal?, ¿qué es un hidróxido?, ¿qué es un óxido?" },
      { id: "p5q3", question: "Describe qué es un ácido según Arrhenius y según Brønsted-Lowry." },
    ],
    simMode: "REACTIONS",
  },
  {
    number: 6,
    title: "Neutralización ácido-base (Volumetría)",
    subtitle: "Titulación con bureta interactiva",
    description:
      "Bureta interactiva con llave de paso (control de goteo), matraz Erlenmeyer con solución ácida (HCl, vinagre o bebidas) e indicador (fenolftaleína o anaranjado de metilo). El sistema simula el punto de equivalencia (vire de color exacto) midiendo el volumen gastado de NaOH 0.1 M para calcular concentraciones.",
    objectives:
      "Determinar la acidez de algunas sustancias de uso cotidiano. Conocer la reacción de neutralización ácido-base con el método de volumetría.",
    safetyNotes:
      "Añade siempre el ácido sobre el agua, nunca al revés. La bureta se llena con la llave cerrada. Titula gota a gota cerca del vire.",
    theoryQuestions: [
      { id: "p6q1", question: "Investiga qué es el pH y su escala." },
      { id: "p6q2", question: "¿En qué consiste una reacción de neutralización?" },
      { id: "p6q3", question: "¿Cuáles son los indicadores de pH más utilizados y en qué rangos se recomiendan?" },
    ],
    simMode: "TITRATION",
  },
  {
    number: 7,
    title: "Estequiometría y rendimiento de reacción",
    subtitle: "Reactivo limitante y % de rendimiento",
    description:
      "Pruebas en serie con tubos de ensayo variando volúmenes de sulfato cúprico 0.05 M y sosa 0.05 M, cálculo automatizado del reactivo limitante, filtración virtual, secado en estufa y cálculo del porcentaje de rendimiento real vs. teórico del hidróxido cúprico.",
    objectives:
      "Aplicar los conceptos de estequiometría y rendimiento de reacción.",
    safetyNotes:
      "El sulfato cúprico es corrosivo: evita contacto cutáneo. Usa pipeta exclusiva por solución para no contaminar.",
    theoryQuestions: [
      { id: "p7q1", question: "¿A qué nos referimos con estequiometría?" },
      { id: "p7q2", question: "Describe la ley de las proporciones definidas y la ley de las proporciones múltiples." },
      { id: "p7q3", question: "¿Qué es el reactivo limitante?" },
      { id: "p7q4", question: "Describe a qué nos referimos con rendimiento de reacción." },
    ],
    simMode: "STOICH",
  },
];

/** Ecuaciones de las prácticas tipo FICHA (para la sección de resultados) */
export const FICHA_EQUATIONS: Record<number, string[]> = {
  3: [
    "2 Na + 2 H₂O → 2 NaOH + H₂↑ (violenta, exotérmica)",
    "2 K + 2 H₂O → 2 KOH + H₂↑ (muy violenta, ignición del H₂)",
    "Ca + 2 H₂O → Ca(OH)₂ + H₂↑ (moderada, turbidez)",
    "Zn + H₂O → no reacciona en frío (metal menos activo)",
  ],
  4: [
    "Electrólisis del NaCl(ac): 2 NaCl + 2 H₂O → H₂↑ (cátodo) + Cl₂↑ (ánodo) + 2 NaOH",
    "Con fenolftaleína el cátodo se torna rosa por la formación de NaOH",
  ],
  5: [
    "2 Mg + O₂ → 2 MgO (combinación / síntesis)",
    "MgO + H₂O → Mg(OH)₂ (hidratación; fenolftaleína → rosa)",
    "CuSO₄ + 2 NaOH → Cu(OH)₂↓ (precipitado azul) + Na₂SO₄ (doble sustitución)",
    "BaCl₂ + H₂SO₄ → BaSO₄↓ (precipitado blanco) + 2 HCl (doble sustitución)",
    "2 AgNO₃ + Cu → Cu(NO₃)₂ + 2 Ag↓ (desplazamiento: Cu es agente reductor)",
    "Zn + S → ZnS (combinación directa)",
  ],
  7: ["CuSO₄ + 2 NaOH → Cu(OH)₂↓ + Na₂SO₄  (balanceada)"],
};
