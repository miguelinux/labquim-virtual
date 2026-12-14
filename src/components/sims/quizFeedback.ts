// ============================================================
// RETROALIMENTACIÓN (¿por qué?) PARA LOS CUESTIONARIOS ESTÁNDAR
// Se entrega junto con la respuesta correcta cuando el alumno
// comprueba su elección (QuizItem). Índice = posición en el
// arreglo de preguntas de cada bloque del data file.
// ============================================================

export interface PracticeWhy {
  theory: string[];
  material: string[];
  final: string[];
  /** P4: preguntas de la electrólisis */
  elec?: string[];
  /** P1: partes del mechero Bunsen (1-6) */
  parts?: string[];
  /** Extras por clave: p1 "hotZone", p7 "ecuacion", p5/p6 "reg:<key>" */
  extra?: Record<string, string>;
}

export const QUIZ_WHY: Record<number, PracticeWhy> = {
  // ---------------------------------------------------------
  // PRÁCTICA 1
  // ---------------------------------------------------------
  1: {
    theory: [],
    material: [],
    final: [
      "El líquido mojado curva su superficie contra el vidrio (tensión superficial); si el ojo no queda a la altura de la parte más baja de esa curva, la línea de graduación aparenta estar arriba o abajo y se introduce un error de paralaje.",
      "Precisión describe qué tan REPRODUCIBLE es un conjunto de mediciones entre sí; exactitud describe qué tan CERCA están del valor verdadero. Un instrumento puede ser preciso sin ser exacto (sesgo sistemático) o viceversa.",
      "La densidad es la masa contenida por unidad de volumen: ρ = m/V. Multiplicar mezcla unidades inconsistentes y dividir V/m daría unidades de mL/g (volumen específico), no densidad.",
      "Su graduación es gruesa y su diámetro interno grande: un pequeño error de altura de lectura representa muchos mililitros. La bureta y la pipeta son delgadas y graduadas con finura, por eso se usan para volúmenes precisos.",
      "Poco lleno e inclinado deja espacio de expansión y evita proyecciones; con pinza se protege la mano; agitando se calienta todo el líquido y se evita el sobrecalentamiento local que provocaría una proyección violenta.",
      "Con la mezcla correcta de aire y gas la combustión es completa: se forman dos conos, el interior (mezcla sin quemar, ~300 °C) y el exterior de oxidación donde la combustión termina y se alcanzan ~1500 °C.",
    ],
    parts: [
      "La base ancha baja el centro de gravedad del mechero: sin estabilidad, la flama se derrumbaría al manipular la manguera.",
      "Es el tubo por donde el gas asciende y en cuya boca se produce la mezcla gas-aire que alimentará la flama.",
      "El collar desliza sobre orificios laterales: al girarlo regula cuánto aire entra y define si la flama es azul (completa) o amarilla luminosa.",
      "Por ahí aspira el aire que se mezclará con el gas dentro del cañón: sin esa entrada la combustión sería incompleta.",
      "La ruedita moleteada gira el collar para abrir o cerrar los orificios de aire: es el control fino del tipo de flama.",
      "Es la conexión inferior donde se acopla la manguera de gas natural o LP desde la llave de la mesa.",
    ],
    extra: {
      hotZone: "Con la mezcla correcta aire-gas la combustión se completa en el cono EXTERIOR (oxidación): ahí el gas ya mezclado se quema totalmente y se alcanza la temperatura máxima (~1500 °C). El cono interior apenas contiene la mezcla fría sin quemar.",
    },
  },

  // ---------------------------------------------------------
  // PRÁCTICA 2
  // ---------------------------------------------------------
  2: {
    theory: [
      "Al calentar la muestra, los electrones saltan a niveles superiores (excitación); al regresar, cada caída libera un fotón de energía definida (ΔE = h·f) que se ve como una línea de color: el conjunto de esas líneas es el espectro de emisión.",
      "La energía del fotón equivale exactamente a la diferencia entre los dos niveles: E_fotón = E2 − E1 = h·f. No se absorbe nada extra ni la emisión es continua: es cuantizada.",
      "Los niveles de energía dependen de la carga nuclear y la configuración electrónica, que son únicas de cada elemento: por eso cada elemento tiene su propia 'firma' óptica.",
      "Los electrones ocupan órbitas permitidas de energía fija; mientras permanecen en ellas NO irradian energía (eso evita que caigan al núcleo). Solo emiten al transitar entre órbitas.",
      "La serie de Balmer agrupa las transiciones cuyo nivel final es n = 2; sus fotones caen en el visible (410-656 nm) y por eso vemos las líneas del hidrógeno.",
      "Lyman corresponde a transiciones que terminan en n = 1: sus fotones tienen mayor energía (ΔE más grande) y quedan en el ultravioleta, invisible al ojo humano.",
    ],
    material: [
      "El asa de nicromo es el portamuestras: su alambre se calienta al rojo, limpia con HCl y sostiene la sal en la flama sin contaminar la prueba.",
      "El HCl disuelve los residuos del ensayo anterior y volatiliza impurezas: si el asa no se limpia, el color de la siguiente mezcla sería una mezcla de dos elementos.",
      "El manual indica vidrios de reloj o cápsulas: una por elemento, para que cada porción de sal esté identificada y sin cruzarse con las demás.",
      "La flama azul de dos conos indica combustión completa y máxima temperatura: es la condición para excitar los electrones de la sal y ver el color puro del elemento.",
      "El nicromo (aleación Ni-Cr) soporta el rojo sin oxidarse ni fundirse y no emite colores propios de metales alcalinotérreos; un alambre de hierro se oxidaría y contaminaría el ensayo.",
    ],
    final: [
      "La excitación sube los electrones a niveles superiores; al regresar emiten fotones cuya energía (y por tanto su color) depende de la diferencia entre niveles: eso pinta la flama.",
      "Los electrones del sodio, al desexcitarse, emiten fotones de ~589 nm (transición característica del Na): esa longitud de onda corresponde al amarillo intenso que domina la flama.",
      "El cobre produce la flama verde-azulada (esmeralda) característica; Li y Sr son rojos, Na amarillo, K lila pálido y Ca naranja-rojizo.",
      "El ojo no distingue dos rojos parecidos, pero el espectroscopio separa las longitudes de onda: Li emite dominando 670.8 nm y Sr un patrón de líneas entre 606 y 674 nm, distintos entre sí.",
      "La luz de la flama no es continua: son transiciones discretas de energía, y cada transición es una línea con λ específica que el prisma o red del espectroscopio separa espacialmente.",
      "La espectroscopía identifica elementos por su 'firma' de líneas: se usa en astronomía (composición de estrellas), pirotecnia y química forense, entre otras.",
    ],
  },

  // ---------------------------------------------------------
  // PRÁCTICA 3
  // ---------------------------------------------------------
  3: {
    theory: [
      "La tabla moderna ordena por número atómico Z creciente (Moseley) y agrupa por configuración electrónica: los elementos de un grupo comparten electrones de valencia y por eso se parecen químicamente.",
      "Es una propiedad que se repite de forma regular (periódica) al crecer Z: radio atómico, energía de ionización, electronegatividad y afinidad electrónica siguen tendencias predecibles en grupos y periodos.",
      "Esas cuatro son las propiedades periódicas clásicas; otras (masa atómica, densidad) varían pero no de forma periódica estricta.",
      "Al bajar en un grupo se agregan niveles de energía (más capas → radio mayor); al avanzar en un periodo crece la carga nuclear efectiva que contrae la nube (radio menor hacia la derecha).",
      "La electronegatividad y la energía de ionización deciden si un átomo cede electrones (iónico) o los comparte (covalente): son el puente entre la posición en la tabla y el tipo de enlace.",
      "Ambos tienen configuración terminada en ns¹: un único electrón de valencia s, que es el que pierden en sus reacciones; por eso comparten comportamiento y se agrupan en el IA.",
    ],
    material: [
      "Na y K reaccionan violentamente con O₂ y vapor de agua del aire (se oxidan y encienden); el queroseno, al ser hidrocarbono anhidro, los aísla por completo de oxígeno y humedad.",
      "La humedad de la piel basta para iniciar la reacción metal + agua, que genera hidróxido cáustico (NaOH/KOH) y calor: produciría quemaduras químicas.",
      "Las pinzas metálicas permiten tomar, cortar y soltar el trozo sin contacto: protegen al alumno y evitan contaminar el metal con humedad de la piel.",
      "El zinc se presenta como metal gris azulado, brillante y rígido, en láminas o granulos; se distingue de los metales alcalinos blandos y cortables.",
      "Las sales o bases disueltas del ensayo anterior (por ejemplo NaOH formado) cambiarían el pH y la reacción esperada: agua limpia garantiza que solo reaccione el metal en estudio.",
    ],
    final: [
      "El potasio está en el periodo 4: su electrón de valencia queda en un nivel más alejado del núcleo, menos retenido (menor energía de ionización), y se pierde con mayor facilidad frente al agua.",
      "Los metales alcalinos ceden su electrón al hidrógeno del agua: se forman el hidróxido correspondiente (NaOH o KOH) y se libera H₂ gaseoso, el que arde con chispa característica.",
      "El calcio forma Ca(OH)₂, que es poco soluble: las partículas finas suspendidas dispersan la luz y dan la apariencia lechosa (turbidez blanca).",
      "El zinc es un metal de transición con alta energía de ionización (906 kJ/mol) y una capa protectora de óxido: no cede electrones al agua fría, aunque sí reacciona con ácidos o vapor.",
      "Las propiedades periódicas explican la reactividad: carácter metálico creciente hacia abajo-izquierda y energía de ionización decreciente hacen que K > Na > Ca ≫ Zn en intensidad de reacción.",
      "El sodio desplaza al hidrógeno del agua (un elemento toma el lugar de otro en un compuesto): desplazamiento simple, y libera calor y H₂ que puede arder: exotérmica.",
    ],
  },

  // ---------------------------------------------------------
  // PRÁCTICA 4
  // ---------------------------------------------------------
  4: {
    theory: [
      "Un metal de baja electronegatividad cede electrones a un no metal: se generan iones de carga opuesta cuya atracción electrostática forma la red cristalina. Disuelto o fundido, la red libera iones móviles que conducen.",
      "En el covalente los átomos COMPARTEN pares de electrones (moléculas); al disolverse permanecen como moléculas neutras, sin portadores de carga, por eso no conducen y funden a temperaturas bajas.",
      "Los metales liberan sus electrones de valencia formando un 'mar' móvil alrededor de cationes ordenados: ese mar explica que conduzcan, brillen, se maleen y no se rompan al deformarse.",
      "Son atracciones intermoleculares donde un H covalentemente unido a N, O o F (pequeño y muy electronegativo) atrae el par libre de otro átomo electronegativo vecino; son las responsables del punto de ebullición anómalo del agua.",
      "La corriente en una solución la transportan los IONES al migrar hacia los electrodos de signo opuesto: sin iones móviles no hay conducción electrolítica.",
      "En el sólido iónico los iones están fijos en posiciones de la red y no pueden migrar; al disolverse, la red se separa en iones hidratados libres, que sí actúan como portadores de carga.",
    ],
    material: [
      "El foco es el 'indicador visual' de la prueba: enciende si la solución conduce y su intensidad (nula-baja-media-alta) gradúa qué tan buena electrolito es la sustancia.",
      "El grafito es conductor electrónico e inerte químicamente: no reacciona con ácidos, bases ni sales diluidas, así que no contamina el ensayo ni se consume.",
      "Las pinzas caimán conectan la pila a los electrodos con contacto firme y aislado: garantizan el circuito sin que las manos toquen la solución ni los bornes.",
      "Un vaso por solución evita contaminación cruzada: una traza de la sustancia anterior alteraría la luminosidad observada de la siguiente.",
      "La fenolftaleína vira rosa en medio básico: en el cátodo se generan OH⁻ (NaOH), y el rosa localizado revela en qué electrodo ocurre la reducción del agua.",
    ],
    final: [
      "El NaCl se disocia en Na⁺ y Cl⁻ móviles (electrólito fuerte): transportan la carga y el foco enciende brillante. La sacarosa se disuelve como moléculas neutras: sin iones no hay corriente.",
      "El agua pura es covalente y se ioniza mínimamente (Kw ≈ 10⁻¹⁴): la concentración de iones móviles es tan baja que no puede sostener la corriente del foco.",
      "HCl es molecular, pero al disolverse se ioniza por completo en H₃O⁺ y Cl⁻: es un electrólito fuerte cuya solución conduce casi como una sal disuelta.",
      "En el cátodo (polo negativo) el agua se reduce liberando H₂ y dejando OH⁻ en exceso: se forma NaOH, y la fenolftaleína vuelve rosa esa zona.",
      "En el ánodo los Cl⁻ se oxidan a gas Cl₂ (amarillo-verdoso, olor irritante): por seguridad no debe olerse directamente y se trabaja en zona ventilada.",
      "La conductividad revela si la sustancia produce iones libres en agua: iónicas y ácidos fuertes conducen bien; covalentes neutras no conducen: es una clasificación directa del enlace.",
    ],
    elec: [
      "En el ánodo (polo positivo) los Cl⁻ pierden su electrón y se oxidan a Cl₂: gas amarillo-verdoso de olor irritante con burbujeo; la fenolftaleína no cambia ahí porque no hay OH⁻ en exceso.",
      "En el cátodo (polo negativo) el agua se reduce: se libera H₂ (incoloro, inodoro) y queda OH⁻ en exceso formando NaOH, que la fenolftaleína revela con el color rosa.",
      "La electrólisis de la salmuera descompone el agua y la sal: H₂ en el cátodo, Cl₂ en el ánodo y NaOH disuelto, según 2 NaCl + 2 H₂O → H₂↑ + Cl₂↑ + 2 NaOH.",
    ],
  },

  // ---------------------------------------------------------
  // PRÁCTICA 5
  // ---------------------------------------------------------
  5: {
    theory: [
      "Los cinco tipos básicos son: combinación (A+B→AB), descomposición (AB→A+B), sustitución simple (A+BC→AC+B), doble sustitución (AB+CD→AD+CB) y combustión (con O₂). En esta práctica se observan varios de ellos.",
      "Una sal es el compuesto iónico formado por el catión del metal y el anión del ácido (p. ej. Na⁺ y SO₄²⁻ → Na₂SO₄): es el producto típico de una neutralización.",
      "Un hidróxido combina un metal con el ion OH⁻ (p. ej. Cu(OH)₂, Mg(OH)₂); en solución libera OH⁻, es básico y tiñe de rosa la fenolftaleína.",
      "Un óxido es el compuesto binario de cualquier elemento con oxígeno (MgO, CuO, CO₂): se forma al combinar el elemento con el O₂, como al quemar magnesio.",
      "Arrhenius: ácido es lo que libera H⁺ en agua (como H₃O⁺); Brønsted-Lowry lo amplía: ácido es el donador de protones en cualquier reacción, no solo en agua.",
      "El MgO reacciona con el agua formando Mg(OH)₂: ese hidróxido libera OH⁻ y hace básica la solución, y la fenolftaleína responde volviéndose rosa.",
    ],
    material: [
      "La combustión del magnesio es muy exotérmica y luminosa: las pinzas aíslan el calor (sin quemaduras) y evitan tocar la muestra con dedos que dejarían grasas y contaminarían la reacción.",
      "La cucharilla de combustión sostiene la mezcla Zn+S dentro de la flama: permite calentarla en la zona correcta (oxidación) sin derramarla ni exponer la mano.",
      "La gradilla ordena los tubos con las reacciones: evita volcaduras, mantiene identificado cada ensayo y libera la mano para trabajar con pipetas y varillas.",
      "La zona de oxidación (cono exterior azul) es la más caliente y rica en oxígeno: ahí la combustión es completa y la reacción Zn+S avanza hasta el sulfuro.",
      "El AgNO₃ se reduce a plata metálica sobre la piel: deja manchas oscuras casi permanentes. Por eso se manipula con cuidado, sin contacto con la solución.",
    ],
    final: [
      "Los dos compuestos intercambian sus iones: Cu²⁺ se aparea con OH⁻ (precipita Cu(OH)₂ insoluble) y Na⁺ queda con SO₄²⁻ en solución (Na₂SO₄): ese intercambio define la doble sustitución.",
      "El cobre se oxida: Cu → Cu²⁺ + 2 e⁻. Los electrones que cede son los que reducen a la plata, por eso el Cu es el agente reductor.",
      "La semirreacción de reducción es Ag⁺ + e⁻ → Ag; el AgNO₃ acepta esos electrones, por eso actúa como agente oxidante (provoca la oxidación del cobre).",
      "La flama blanca intensa evidencia la combinación directa Mg + O₂ → MgO (óxido); el rosa posterior evidencia la hidratación MgO + H₂O → Mg(OH)₂, un medio básico que revela el indicador.",
      "El ZnS no contiene oxígeno: es un sulfuro (sal binaria metal + no metal) formado por combinación directa; un óxido, por definición, incorpora O₂ en su fórmula.",
      "Mg(OH)₂ es un hidróxido (metal + OH⁻), no una sal: las sales provienen de combinar el catión metálico con el anión de un ácido (Cl⁻, SO₄²⁻, NO₃⁻...).",
    ],
  },

  // ---------------------------------------------------------
  // PRÁCTICA 6
  // ---------------------------------------------------------
  6: {
    theory: [
      "El pH = −log[H₃O⁺] condensa diez órdenes de magnitud de concentración en una escala de 0 a 14: menor que 7 ácido, 7 neutro, mayor que 7 básico.",
      "La neutralización combina H₃O⁺ del ácido con OH⁻ de la base: se forman sal y agua. La esencia es H₃O⁺ + OH⁻ → 2 H₂O, por eso el pH tiende al neutro.",
      "Fenolftaleína (incolora → rosa, pH 8.2-10.0) para ácido titulado con base; anaranjado de metilo (rojo → amarillo, pH 3.1-4.4) para el rango ácido. El rango de transición debe cubrir el salto de pH del punto de equivalencia.",
      "En la titulación de ácidos con NaOH el salto de pH en la equivalencia va de ~4 a ~10: la fenolftaleína (8.2-10.0) cae dentro de ese salto, así que su vire coincide prácticamente con la equivalencia.",
      "Al titular un ácido débil con base fuerte, en la equivalencia queda el anión conjugado (acetato) que hidroliza y genera OH⁻: el pH final es mayor que 7.",
      "El inciso a del manual neutraliza HCl con NaOH: HCl + NaOH → NaCl + H₂O. Relación molar 1:1 (mono-prótico con mono-hidróxido).",
    ],
    material: [
      "La bureta entrega el NaOH con precisión de ±0.05 mL y su llave permite control fino del goteo cerca del vire: la probeta no ofrece ni control ni precisión.",
      "La pinza fija la bureta verticalmente sobre el matraz, a la altura donde las gotas caen dentro del cuello del Erlenmeyer sin tocar las paredes externas.",
      "El enjuague con NaOH elimina el agua residual que diluiría la base: si quedara agua, la concentración real sería menor a 0.1 M y el cálculo saldría errado.",
      "Un Erlenmeyer por inciso evita mezclar muestras: HCl, vinagre y naranjada requieren titulaciones independientes, y cada duplicado debe repetirse en matraz limpio.",
      "Si se enjuaga con la muestra, quedan moles extra de ácido adheridos al vidrio: el volumen de NaOH gastado sería mayor que el correspondiente a la alícuota y el cálculo sobreestimaría la concentración.",
    ],
    final: [
      "Ca = Cb·Vb/Va con relación 1:1: Ca = 0.1 × 18.50 / 20 = 0.0925 M. La bureta da Vb y el volumen de alícuota Va es conocido: ese es el cálculo central de la titulación.",
      "El salto de pH en la equivalencia atraviesa de ~4 a ~10: cualquier indicador cuya zona esté dentro de ese salto (como la fenolftaleína) vira prácticamente en la equivalencia.",
      "El acetato de sodio es la sal de un ácido débil: el anión CH₃COO⁻ hidroliza consumiendo H₃O⁺ y liberando OH⁻, elevando el pH por encima de 7 en la equivalencia.",
      "El duplicado permite promediar volúmenes y detectar errores aleatorios (goteo, lectura del menisco): si ambos virens difieren mucho, hay que repetir antes de calcular.",
      "n(NaOH) = 0.1 × 17.50 mL = 1.75 mmol; el ácido cítrico es tri-prótico pero la neutralización completa por estequio del manual da m = 1.75 mmol × 192.12 mg/mmol ≈ 336 mg de ácido en la muestra.",
      "El anaranjado vira a pH 3.1-4.4, mucho antes de la equivalencia del ácido débil (pH > 7): se gastaría menos NaOH del real y el resultado subestimaría la concentración.",
    ],
  },

  // ---------------------------------------------------------
  // PRÁCTICA 7
  // ---------------------------------------------------------
  7: {
    theory: [
      "La estequiometría aplica las leyes ponderales a la ecuación balanceada: con moles de reactivos y los coeficientes se predicen cuantitativamente moles y masas de producto. Es el corazón de esta práctica.",
      "Proust: un compuesto puro tiene proporción másica constante de sus elementos, sin importar su origen: por eso 3 mL de CuSO₄ con proporciones variables de sosa dan masas predecibles de Cu(OH)₂.",
      "Dalton: si dos elementos forman varios compuestos, las masas de uno que se unen a masa fija del otro guardan relaciones de números enteros sencillos (CO 1.33 : CO₂ 2.66 = 1 : 2).",
      "El limitante se consume primero y su moles × estequiometría fijan la cantidad máxima de producto; el otro reactivo sobra. En la serie de tubos, quien de menos producto dé es el limitante.",
      "Rendimiento = eficiencia real del proceso: %R = (masa real obtenida / masa teórica calculada) × 100. Real < teórico por pérdidas en transferencias, filtrado y ligera solubilidad.",
      "Se balancea con 1 CuSO₄ + 2 NaOH → 1 Cu(OH)₂↓ + 1 Na₂SO₄: los 2 OH⁻ del NaOH forman el hidróxido y los 2 Na⁺ acompañan al SO₄²⁻: proporción molar 1:2.",
    ],
    material: [
      "Con pipetas separadas no hay arrastre de residuos: una traza de sosa en la pipeta del CuSO₄ alteraría la concentración efectiva y con ella el cálculo estequiométrico de todos los tubos.",
      "El papel retiene el Cu(OH)₂ mientras escurre el filtrado; pesado seco junto con la muestra y restado su peso inicial (pesado por diferencia) entrega la masa real del precipitado.",
      "Las masas involucradas son de 2-15 mg: la granataria (±0.1 g) no resolvería esa diferencia; la analítica (±0.001 g) sí permite un % de rendimiento confiable.",
      "La estufa a ~105 °C evapora el agua residual del papel y del precipitado: si se pesara húmedo, el 'agua' contaría como producto y el % de rendimiento saldría inflado.",
      "La regla mide la altura del precipitado asentado en cada tubo: es la evidencia cualitativa (proporcional a los moles) de cuánto Cu(OH)₂ formó cada relación de volúmenes.",
    ],
    final: [
      "n(Cu²⁺)=0.05×3=0.15 mmol y n(OH⁻)=0.05×2=0.10 mmol: la proporción 1:2 pediría 0.30 mmol de OH⁻, así que la sosa se agota primero; producto = 0.10/2 = 0.05 mmol × 97.56 = 4.88 mg.",
      "A partir de 6 mL la sosa ya no limita: el CuSO₄ fijo (0.15 mmol) manda. El exceso de OH⁻ queda en solución (por eso el sobrenadante se ve incoloro) y el producto se estanca en 14.63 mg.",
      "%R = (12.95/14.63) × 100 = 88.5 %: se compara lo realmente recuperado contra lo que la estequiometría predice como máximo.",
      "Sin la masa inicial del papel no se puede hacer la resta por diferencia (papel+muestra − papel): la masa real queda indeterminada y el % de rendimiento no se puede calcular.",
      "n(Cu²⁺)=0.15 mmol consume 0.30 mmol de OH⁻; se añadieron 0.05×7=0.35 mmol: el exceso es de 0.05 mmol de NaOH que queda en el sobrenadante (incoloro).",
      "Aunque la técnica sea impecable, hay pérdidas mecánicas al transferir y lavar, y el Cu(OH)₂ tiene ligera solubilidad que se va con el filtrado: el %R real siempre queda algo por debajo de 100 %.",
    ],
  },
};
