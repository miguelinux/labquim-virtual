// ============================================================
// CATÁLOGO DE MATERIAL DE LABORATORIO — LabQuim Virtual
// Utillería volumétrica (medición de volúmenes en mL), utillería
// general, equipo y reactivos comunes. Es el inventario con el que
// el profesor arma sus prácticas personalizadas y el motor de
// simulación genérico las reproduce para el alumno.
// ============================================================

export type LabwareCategory = "VOLUMETRICO" | "UTILLERIA" | "EQUIPO" | "SEGURIDAD";

export interface LabwareItem {
  id: string;
  name: string;
  category: LabwareCategory;
  capacityMl?: number;
  graduation?: number; // división mínima en mL (precisión de lectura)
  desc: string;
  icon: string; // clave de icono del banco de trabajo
  /** Puede recibir líquido (recipiente de trabajo para verter). */
  holdable?: boolean;
  /** Dispositivo de medición de volumen (entrega o lee mL). */
  measures?: boolean;
}

export const LABWARE_CATALOG: LabwareItem[] = [
  // ---------- UTILLERÍA VOLUMÉTRICA (medición de volúmenes) ----------
  { id: "probeta-50", name: "Probeta graduada 50 mL", category: "VOLUMETRICO", capacityMl: 50, graduation: 1, icon: "cylinder", desc: "Vidrio graduado para medir volúmenes aproximados.", holdable: true, measures: true },
  { id: "probeta-100", name: "Probeta graduada 100 mL", category: "VOLUMETRICO", capacityMl: 100, graduation: 1, icon: "cylinder", desc: "Vidrio graduado para medir volúmenes aproximados.", holdable: true, measures: true },
  { id: "probeta-250", name: "Probeta graduada 250 mL", category: "VOLUMETRICO", capacityMl: 250, graduation: 2, icon: "cylinder", desc: "Vidrio graduado para volúmenes grandes.", holdable: true, measures: true },
  { id: "vaso-100", name: "Vaso de precipitados 100 mL", category: "VOLUMETRICO", capacityMl: 100, graduation: 10, icon: "beaker", desc: "Recipiente universal para preparar y calentar.", holdable: true },
  { id: "vaso-250", name: "Vaso de precipitados 250 mL", category: "VOLUMETRICO", capacityMl: 250, graduation: 20, icon: "beaker", desc: "Recipiente universal de mayor capacidad.", holdable: true },
  { id: "vaso-500", name: "Vaso de precipitados 500 mL", category: "VOLUMETRICO", capacityMl: 500, graduation: 25, icon: "beaker", desc: "Recipiente universal para disoluciones voluminosas.", holdable: true },
  { id: "erlenmeyer-250", name: "Matraz Erlenmeyer 250 mL", category: "VOLUMETRICO", capacityMl: 250, graduation: 25, icon: "flask", desc: "Matraz cónico ideal para titulaciones y agitar sin derramar.", holdable: true },
  { id: "matraz-aforado-100", name: "Matraz aforado 100 mL", category: "VOLUMETRICO", capacityMl: 100, graduation: 100, icon: "flask-round", desc: "Prepara volúmenes EXACTOS: solo su marca única de aforo.", holdable: true, measures: true },
  { id: "matraz-aforado-250", name: "Matraz aforado 250 mL", category: "VOLUMETRICO", capacityMl: 250, graduation: 250, icon: "flask-round", desc: "Prepara volúmenes EXACTOS a su marca de aforo.", holdable: true, measures: true },
  { id: "pipeta-grad-10", name: "Pipeta graduada 10 mL", category: "VOLUMETRICO", capacityMl: 10, graduation: 0.1, icon: "pipette", desc: "Transfiere volúmenes variables con alta precisión.", measures: true },
  { id: "pipeta-aforada-5", name: "Pipeta aforada 5 mL", category: "VOLUMETRICO", capacityMl: 5, graduation: 5, icon: "pipette", desc: "Transfiere un único volumen exacto de 5 mL.", measures: true },
  { id: "pipeta-aforada-10", name: "Pipeta aforada 10 mL", category: "VOLUMETRICO", capacityMl: 10, graduation: 10, icon: "pipette", desc: "Transfiere un único volumen exacto de 10 mL.", measures: true },
  { id: "pipeta-aforada-25", name: "Pipeta aforada 25 mL", category: "VOLUMETRICO", capacityMl: 25, graduation: 25, icon: "pipette", desc: "Transfiere un único volumen exacto de 25 mL.", measures: true },
  { id: "bureta-50", name: "Bureta 50 mL", category: "VOLUMETRICO", capacityMl: 50, graduation: 0.1, icon: "burette", desc: "Entrega volúmenes con precisión ±0.05 mL (titulaciones).", measures: true },
  { id: "gotero", name: "Gotero / cuentagotas", category: "VOLUMETRICO", capacityMl: 2, graduation: 0.05, icon: "dropper", desc: "Agrega reactivos gota a gota (~0.05 mL por gota).", measures: true },

  // ---------- UTILLERÍA GENERAL ----------
  { id: "tubo-ensayo", name: "Tubo de ensayo 15 mL", category: "UTILLERIA", capacityMl: 15, icon: "tube", desc: "Recipiente para reacciones a pequeña escala.", holdable: true },
  { id: "gradilla", name: "Gradilla", category: "UTILLERIA", icon: "rack", desc: "Soporta y organiza los tubos de ensayo." },
  { id: "vidrio-reloj", name: "Vidrio de reloj", category: "UTILLERIA", icon: "watch-glass", desc: "Superficie para pesar o mostrar sólidos." },
  { id: "embudo", name: "Embudo de vidrio", category: "UTILLERIA", icon: "funnel", desc: "Transfiere líquidos sin derramar." },
  { id: "varilla", name: "Varilla agitadora", category: "UTILLERIA", icon: "rod", desc: "Homogeneiza las disoluciones." },
  { id: "pizeta", name: "Pizeta (agua destilada)", category: "UTILLERIA", icon: "wash-bottle", desc: "Enjuaga material y ajusta volúmenes." },
  { id: "espatula", name: "Espátula", category: "UTILLERIA", icon: "spatula", desc: "Toma reactivos sólidos en polvo o granulados." },

  // ---------- EQUIPO ----------
  { id: "mechero", name: "Mechero Bunsen", category: "EQUIPO", icon: "burner", desc: "Fuente de calor para calentar y evaporar." },
  { id: "balanza", name: "Balanza analítica", category: "EQUIPO", icon: "scale", desc: "Mide masas con precisión de 0.001 g." },
  { id: "termometro", name: "Termómetro", category: "EQUIPO", icon: "thermometer", desc: "Mide la temperatura de las disoluciones." },
  { id: "soporte", name: "Soporte universal con pinza", category: "EQUIPO", icon: "stand", desc: "Sujeta buretas, embudos y matraces." },
  { id: "campana", name: "Campana de extracción", category: "EQUIPO", icon: "hood", desc: "Trabajos con vapores tóxicos o irritantes." },
  { id: "estufa", name: "Estufa de secado", category: "EQUIPO", icon: "oven", desc: "Seca muestras a temperatura controlada." },

  // ---------- SEGURIDAD ----------
  { id: "goggles", name: "Gafas de seguridad", category: "SEGURIDAD", icon: "goggles", desc: "Protección ocular obligatoria." },
  { id: "guantes", name: "Guantes de nitrilo", category: "SEGURIDAD", icon: "gloves", desc: "Protección de las manos ante químicos." },
  { id: "bata", name: "Bata de laboratorio", category: "SEGURIDAD", icon: "coat", desc: "Protección del cuerpo y la ropa." },
  { id: "papel-ph", name: "Papel indicador de pH", category: "SEGURIDAD", icon: "ph-paper", desc: "Estima la acidez/basicidad de las disoluciones." },
];

// ------------------------------------------------------------
// REACTIVOS COMUNES
// ------------------------------------------------------------
export type ReagentType = "ACIDO" | "BASE" | "SAL" | "INDICADOR" | "METAL" | "SOLVENTE" | "OXIDANTE" | "OTRO";

export interface ReagentItem {
  id: string;
  name: string;
  formula: string;
  color: string; // hex del frasco/líquido
  type: ReagentType;
  state: "LIQUIDO" | "SOLIDO";
  concentration?: string;
  desc: string;
}

export const REAGENT_CATALOG: ReagentItem[] = [
  { id: "agua-dest", name: "Agua destilada", formula: "H₂O", color: "#e2f0fd", type: "SOLVENTE", state: "LIQUIDO", desc: "Disolvente universal de uso general." },
  { id: "etanol", name: "Etanol 70%", formula: "C₂H₅OH", color: "#f1f5f9", type: "SOLVENTE", state: "LIQUIDO", desc: "Solvente orgánico y antiséptico." },
  { id: "hcl-01", name: "Ácido clorhídrico 0.1 M", formula: "HCl", color: "#f8fafc", type: "ACIDO", state: "LIQUIDO", concentration: "0.1 M", desc: "Ácido fuerte diluido." },
  { id: "hcl-conc", name: "Ácido clorhídrico concentrado", formula: "HCl 37%", color: "#f8fafc", type: "ACIDO", state: "LIQUIDO", concentration: "37%", desc: "Ácido fuerte concentrado (vapores irritantes)." },
  { id: "h2so4-01", name: "Ácido sulfúrico 0.5 M", formula: "H₂SO₄", color: "#f8fafc", type: "ACIDO", state: "LIQUIDO", concentration: "0.5 M", desc: "Ácido fuerte muy corrosivo." },
  { id: "hno3-01", name: "Ácido nítrico 0.1 M", formula: "HNO₃", color: "#f8fafc", type: "ACIDO", state: "LIQUIDO", concentration: "0.1 M", desc: "Ácido fuerte oxidante." },
  { id: "acetic", name: "Ácido acético 0.5 M", formula: "CH₃COOH", color: "#f8fafc", type: "ACIDO", state: "LIQUIDO", concentration: "0.5 M", desc: "Ácido débil (vinagre)." },
  { id: "naoh-01", name: "Hidróxido de sodio 0.1 M", formula: "NaOH", color: "#f8fafc", type: "BASE", state: "LIQUIDO", concentration: "0.1 M", desc: "Base fuerte diluida (sosa cáustica)." },
  { id: "naoh-05", name: "Hidróxido de sodio 0.5 M", formula: "NaOH", color: "#f8fafc", type: "BASE", state: "LIQUIDO", concentration: "0.5 M", desc: "Base fuerte concentrada." },
  { id: "nh4oh", name: "Hidróxido de amonio 1 M", formula: "NH₄OH", color: "#f8fafc", type: "BASE", state: "LIQUIDO", concentration: "1 M", desc: "Base débil con olor irritante." },
  { id: "nacl", name: "Cloruro de sodio", formula: "NaCl", color: "#ffffff", type: "SAL", state: "SOLIDO", desc: "Sal común (solución neutra)." },
  { id: "cuso4", name: "Sulfato de cobre pentahidratado", formula: "CuSO₄·5H₂O", color: "#3b82f6", type: "SAL", state: "SOLIDO", desc: "Sal azul (cristales de color intenso)." },
  { id: "kmno4", name: "Permanganato de potasio", formula: "KMnO₄", color: "#7c3aed", type: "OXIDANTE", state: "SOLIDO", desc: "Oxidante fuerte de color violeta." },
  { id: "agno3", name: "Nitrato de plata 0.1 M", formula: "AgNO₃", color: "#f8fafc", type: "SAL", state: "LIQUIDO", concentration: "0.1 M", desc: "Precipita cloruros (mancha la piel)." },
  { id: "bacl2", name: "Cloruro de bario 0.1 M", formula: "BaCl₂", color: "#f8fafc", type: "SAL", state: "LIQUIDO", concentration: "0.1 M", desc: "Precipita sulfatos." },
  { id: "ki", name: "Yoduro de potasio 0.1 M", formula: "KI", color: "#f8fafc", type: "SAL", state: "LIQUIDO", concentration: "0.1 M", desc: "Fuente de yoduro I⁻." },
  { id: "pb-no32", name: "Nitrato de plomo(II) 0.1 M", formula: "Pb(NO₃)₂", color: "#f8fafc", type: "SAL", state: "LIQUIDO", concentration: "0.1 M", desc: "Precipita yoduros (amarillo); tóxico." },
  { id: "naco3", name: "Carbonato de sodio", formula: "Na₂CO₃", color: "#ffffff", type: "SAL", state: "SOLIDO", desc: "Sal básica (sosa solvay)." },
  { id: "nahco3", name: "Bicarbonato de sodio", formula: "NaHCO₃", color: "#ffffff", type: "SAL", state: "SOLIDO", desc: "Sal débilmente básica (antiácido)." },
  { id: "caco3", name: "Carbonato de calcio (mármol)", formula: "CaCO₃", color: "#e2e8f0", type: "SAL", state: "SOLIDO", desc: "Sólido gris claro; reacciona con ácidos." },
  { id: "i2-lugol", name: "Lugol (yodo yodurado)", formula: "I₂/KI", color: "#b45309", type: "OTRO", state: "LIQUIDO", desc: "Solución color ámbar; detecta almidón." },
  { id: "almidon", name: "Solución de almidón", formula: "(C₆H₁₀O₅)ₙ", color: "#f8fafc", type: "OTRO", state: "LIQUIDO", desc: "Detecta yodo (azul intenso)." },
  { id: "h2o2", name: "Agua oxigenada 3%", formula: "H₂O₂", color: "#f1f5f9", type: "OXIDANTE", state: "LIQUIDO", concentration: "3%", desc: "Oxidante suave (libera O₂)." },
  { id: "zn-gran", name: "Zinc granulado", formula: "Zn", color: "#94a3b8", type: "METAL", state: "SOLIDO", desc: "Metal activo; libera H₂ con ácidos." },
  { id: "mg-cinta", name: "Cinta de magnesio", formula: "Mg", color: "#cbd5e1", type: "METAL", state: "SOLIDO", desc: "Metal muy activo; arde con luz blanca." },
  { id: "fe-limadura", name: "Hierro (limaduras)", formula: "Fe", color: "#475569", type: "METAL", state: "SOLIDO", desc: "Metal gris oscuro en polvo." },
  { id: "fenolftaleina", name: "Fenolftaleína", formula: "C₂₀H₁₄O₄", color: "#f1f5f9", type: "INDICADOR", state: "LIQUIDO", desc: "Incoloro en ácido/neutro, rosa fucsia en base." },
  { id: "bromotimol", name: "Azul de bromotimol", formula: "C₂₇H₂₈Br₂O₅S", color: "#3b82f6", type: "INDICADOR", state: "LIQUIDO", desc: "Amarillo en ácido, azul en base." },
  { id: "naranja-metilo", name: "Naranja de metilo", formula: "C₁₄H₁₄N₃NaO₃S", color: "#f97316", type: "INDICADOR", state: "LIQUIDO", desc: "Rojo en ácido, amarillo en base." },
  { id: "indicador-universal", name: "Indicador universal", formula: "mezcla", color: "#22c55e", type: "INDICADOR", state: "LIQUIDO", desc: "Escala completa de colores de pH." },
];

/** Búsqueda por id en el catálogo de utillería. */
export function getLabware(id: string): LabwareItem | undefined {
  return LABWARE_CATALOG.find((l) => l.id === id);
}

/** Búsqueda por id en el catálogo de reactivos. */
export function getReagent(id: string): ReagentItem | undefined {
  return REAGENT_CATALOG.find((r) => r.id === id);
}

export const LABWARE_CATEGORY_LABEL: Record<LabwareCategory, string> = {
  VOLUMETRICO: "Utillería volumétrica (medición de mL)",
  UTILLERIA: "Utillería general",
  EQUIPO: "Equipo del laboratorio",
  SEGURIDAD: "Protección y seguridad",
};

export const REAGENT_TYPE_LABEL: Record<ReagentType, string> = {
  ACIDO: "Ácidos",
  BASE: "Bases",
  SAL: "Sales",
  INDICADOR: "Indicadores",
  METAL: "Metales",
  SOLVENTE: "Solventes",
  OXIDANTE: "Oxidantes",
  OTRO: "Otros",
};
