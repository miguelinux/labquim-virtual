"use client";

// ============================================================
// LAB ART — Ilustraciones vectoriales del material de laboratorio.
// Nivel: ilustración científica profesional (tesis de maestría).
// Técnica: degradados de vidrio y metal, brillos especulares,
// meniscos curvos, sombras de contacto suaves y proporciones
// realistas basadas en el manual oficial (lista de 20 artículos).
// Equipo: viewBox "0 0 120 120" · Escenas: "0 0 160 120".
// ============================================================

const OUT = "#334155";
const FINE = "#64748b";

const S1 = {
  fill: "none",
  stroke: OUT,
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const TICK = { stroke: OUT, strokeWidth: 1.3 } as const;

/**
 * Degradados compartidos. Se declaran dentro de cada <svg>; si el
 * mismo id aparece dos veces en el documento, las definiciones son
 * idénticas y el render es consistente.
 */
function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      {/* vidrio: bordes azulados, centro transparente */}
      <linearGradient id={`glass${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a9d7ef" stopOpacity="0.62" />
        <stop offset="0.16" stopColor="#eaf6fd" stopOpacity="0.34" />
        <stop offset="0.46" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="0.8" stopColor="#d5ecfa" stopOpacity="0.4" />
        <stop offset="1" stopColor="#8cc8e8" stopOpacity="0.62" />
      </linearGradient>
      {/* agua / disolución */}
      <linearGradient id={`water${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8fd6f7" stopOpacity="0.82" />
        <stop offset="1" stopColor="#2e9fd6" stopOpacity="0.88" />
      </linearGradient>
      {/* metal cilíndrico (brillo horizontal) */}
      <linearGradient id={`metal${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4d5d74" />
        <stop offset="0.28" stopColor="#b7c3d2" />
        <stop offset="0.52" stopColor="#eaeff5" />
        <stop offset="0.78" stopColor="#8c9cb1" />
        <stop offset="1" stopColor="#46566c" />
      </linearGradient>
      {/* metal vertical */}
      <linearGradient id={`metalv${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#aebbc9" />
        <stop offset="1" stopColor="#5b6b80" />
      </linearGradient>
      {/* porcelana */}
      <radialGradient id={`porc${uid}`} cx="0.38" cy="0.28" r="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.65" stopColor="#f3f6f9" />
        <stop offset="1" stopColor="#c9d3de" />
      </radialGradient>
      {/* sombra de contacto */}
      <radialGradient id={`shade${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#1e293b" stopOpacity="0.18" />
        <stop offset="1" stopColor="#1e293b" stopOpacity="0" />
      </radialGradient>
      {/* flama */}
      <linearGradient id={`flame${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#93c5fd" stopOpacity="0.5" />
        <stop offset="1" stopColor="#3b82f6" stopOpacity="0.92" />
      </linearGradient>
    </defs>
  );
}

const Shadow = ({
  uid,
  cx = 60,
  cy = 107,
  rx = 32,
  ry = 5,
}: {
  uid: string;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
}) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#shade${uid})`} />;

const Gloss = ({ d, w = 2.4, o = 0.75 }: { d: string; w?: number; o?: number }) => (
  <path d={d} fill="none" stroke="#ffffff" strokeWidth={w} strokeLinecap="round" opacity={o} />
);

// ============================================================
// 1-20 · MATERIAL DEL MANUAL (estilo profesional)
// ============================================================

/* 7 · Vaso de precipitados */
function Vaso() {
  return (
    <g>
      <Shadow uid="x" cy={105} rx={31} />
      <path {...S1} d="M37 21 L35 91 Q35 98.5 43 98.5 L77 98.5 Q85 98.5 85 91 L83 21" />
      <path {...S1} d="M37 21 Q28.5 19.5 30.5 12.5" />
      <ellipse cx={60} cy={21} rx={23} ry={4.4} fill="url(#glassx)" stroke={OUT} strokeWidth={1.6} />
      <path
        d="M36.2 60 L35.3 90 Q35.4 95.6 42.5 95.6 L77.5 95.6 Q84.6 95.6 84.7 90 L83.8 60 Q60 65.2 36.2 60 Z"
        fill="url(#waterx)"
      />
      <ellipse cx={60} cy={60} rx={23.8} ry={2.6} fill="#c5e9fb" opacity={0.9} />
      <path d="M36.2 60 Q60 64.8 83.8 60" fill="none" stroke="#0284c7" strokeWidth={1.1} opacity={0.55} />
      {[42, 52, 62, 72].map((y) => (
        <line key={y} {...TICK} x1={75} y1={y} x2={83.4} y2={y} />
      ))}
      {[47, 57, 67].map((y) => (
        <line key={y} {...TICK} x1={79} y1={y} x2={83.4} y2={y} opacity={0.6} />
      ))}
      <Gloss d="M43.5 27.5 L41.8 84" />
      <Gloss d="M79.5 30 L80.3 56" w={1.6} o={0.4} />
    </g>
  );
}

/* 12 · Tubo de ensayo */
function TuboEnsaye() {
  return (
    <g>
      <Shadow uid="x" cy={104} rx={17} />
      <path {...S1} d="M49 16 L49 81 Q49 98.5 60 98.5 Q71 98.5 71 81 L71 16" />
      <path {...S1} d="M45.5 16 L49 12.5 M74.5 16 L71 12.5" />
      <ellipse cx={60} cy={16} rx={11} ry={2.2} fill="url(#glassx)" stroke={OUT} strokeWidth={1.6} />
      <path
        d="M49.4 58 L49.2 79.5 Q49.5 95 60 95 Q70.5 95 70.8 79.5 L70.6 58 Q60 61.4 49.4 58 Z"
        fill="url(#waterx)"
      />
      <ellipse cx={60} cy={58} rx={10.6} ry={2} fill="#c5e9fb" opacity={0.9} />
      <path d="M49.4 58 Q60 61.2 70.6 58" fill="none" stroke="#0284c7" strokeWidth={1} opacity={0.55} />
      <Gloss d="M53.5 24 L52.8 76" w={2} o={0.7} />
      <Gloss d="M66.5 26 L66.8 44" w={1.4} o={0.4} />
    </g>
  );
}

/* 6 · Matraz Erlenmeyer */
function Erlenmeyer() {
  return (
    <g>
      <Shadow uid="x" cy={103} rx={30} />
      <path {...S1} d="M53 15 L53 40 L36.5 87 Q34 95.5 43 95.5 L77 95.5 Q86 95.5 83.5 87 L67 40 L67 15" />
      <path {...S1} d="M53 15 L49.5 12 M67 15 L70.5 12" />
      <ellipse cx={60} cy={15} rx={7} ry={1.7} fill="url(#glassx)" stroke={OUT} strokeWidth={1.4} />
      <path
        d="M45.3 62 L38.6 86.5 Q37.5 92.6 43.5 92.6 L76.5 92.6 Q82.5 92.6 81.4 86.5 L74.7 62 Q60 66.4 45.3 62 Z"
        fill="url(#waterx)"
      />
      <ellipse cx={60} cy={62} rx={14.7} ry={2.4} fill="#c5e9fb" opacity={0.9} />
      <path d="M45.3 62 Q60 66.2 74.7 62" fill="none" stroke="#0284c7" strokeWidth={1} opacity={0.55} />
      <Gloss d="M50.5 21 L50.5 40 L41.5 76" w={2.2} o={0.55} />
      <Gloss d="M69.5 24 L64 42" w={1.5} o={0.35} />
    </g>
  );
}

/* 5 · Matraz aforado (líquido exactamente en la línea de aforo) */
function MatrazAforado() {
  return (
    <g>
      <Shadow uid="x" cy={102} rx={27} />
      <path
        {...S1}
        d="M55 12 L55 37 C47.5 47 40 56.5 40 69 C40 84.5 48.5 94.5 60 94.5 C71.5 94.5 80 84.5 80 69 C80 56.5 72.5 47 65 37 L65 12"
      />
      <path {...S1} d="M55 12 L51.5 8.5 M65 12 L68.5 8.5" />
      <ellipse cx={60} cy={12} rx={5} ry={1.3} fill="url(#glassx)" stroke={OUT} strokeWidth={1.3} />
      <line x1={55} y1={27} x2={65} y2={27} stroke={OUT} strokeWidth={1.5} />
      <line x1={57} y1={24.6} x2={63} y2={24.6} stroke={FINE} strokeWidth={0.9} opacity={0.7} />
      <path
        d="M55.7 27 L55.6 38.5 C48.8 48 42.4 57.2 42.4 69 C42.4 82.8 50.2 91.6 60 91.6 C69.8 91.6 77.6 82.8 77.6 69 C77.6 57.2 71.2 48 64.4 38.5 L64.3 27 Z"
        fill="url(#waterx)"
      />
      <ellipse cx={60} cy={27} rx={4.4} ry={1.1} fill="#c5e9fb" opacity={0.95} />
      <Gloss d="M52.5 19 L52.3 33" w={1.7} o={0.7} />
      <Gloss d="M47.5 54 C45 61 44.6 72 47.6 80" w={2.1} o={0.55} />
    </g>
  );
}

/* 2 · Probeta graduada */
function Probeta() {
  return (
    <g>
      <Shadow uid="x" cy={106} rx={28} ry={4.5} />
      <path d="M36.5 101 L83.5 101 L79 92.5 L48.5 92.5 Z" fill="url(#glassx)" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx={60} cy={101} rx={23.5} ry={3} fill="#dbeafe" opacity={0.55} stroke={OUT} strokeWidth={1.4} />
      <path {...S1} d="M46 25 L45.6 92.5 M74 25 L74.4 92.5" />
      <path {...S1} d="M46 25 Q40.5 23 42 16.5" />
      <ellipse cx={60} cy={25} rx={14} ry={2.4} fill="url(#glassx)" stroke={OUT} strokeWidth={1.6} />
      <path d="M46.4 64 L46 91.5 L74 91.5 L73.6 64 Q60 67.6 46.4 64 Z" fill="url(#waterx)" />
      <ellipse cx={60} cy={64} rx={13.8} ry={2.2} fill="#c5e9fb" opacity={0.9} />
      <path d="M46.4 64 Q60 67.4 73.6 64" fill="none" stroke="#0284c7" strokeWidth={1} opacity={0.55} />
      {[38, 50, 62, 74, 86].map((y) => (
        <line key={y} {...TICK} x1={45.8} y1={y} x2={54} y2={y} />
      ))}
      {[44, 56, 68, 80].map((y) => (
        <line key={y} {...TICK} x1={45.8} y1={y} x2={50.5} y2={y} opacity={0.65} />
      ))}
      <Gloss d="M52 30 L51.4 88" w={2} o={0.7} />
    </g>
  );
}

/* 3 · Bureta con llave y gota colgante */
function Bureta() {
  const majors = [18, 30, 42, 54, 66];
  const minors = [24, 36, 48, 60];
  return (
    <g>
      <Shadow uid="x" cy={111} rx={13} ry={3.2} />
      <path {...S1} d="M55 14 L55 74 M65 14 L65 74" />
      <path {...S1} d="M55 14 L52.5 10.5 M65 14 L67.5 10.5" />
      <ellipse cx={60} cy={14} rx={5} ry={1.2} fill="url(#glassx)" stroke={OUT} strokeWidth={1.2} />
      <path d="M55.8 22 L55.7 74 L64.3 74 L64.2 22 Z" fill="url(#waterx)" />
      <ellipse cx={60} cy={22} rx={4.3} ry={1.1} fill="#c5e9fb" opacity={0.95} />
      {majors.map((y) => (
        <line key={y} {...TICK} x1={55} y1={y} x2={63.2} y2={y} />
      ))}
      {minors.map((y) => (
        <line key={y} {...TICK} x1={55} y1={y} x2={60.4} y2={y} opacity={0.65} />
      ))}
      <path d="M55 74 L65 74 L67.6 80.5 L60 85 L52.4 80.5 Z" fill="url(#glassx)" stroke={OUT} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={60} cy={79.6} r={4.1} fill="#f8fafc" stroke={OUT} strokeWidth={1.7} />
      <line x1={60} y1={76.4} x2={60} y2={82.8} stroke={OUT} strokeWidth={1.5} />
      <path {...S1} d="M58.6 85 L59.5 99.5 Q60 101.3 60.5 99.5 L61.4 85" strokeWidth={1.7} />
      <path d="M60 103.5 Q57.5 106.6 58.8 108.6 Q60 110.3 61.2 108.6 Q62.5 106.6 60 103.5 Z" fill="url(#waterx)" stroke="#0284c7" strokeWidth={0.7} />
      <Gloss d="M57.3 20 L57.1 70" w={1.4} o={0.7} />
    </g>
  );
}

/* 4 · Pipeta graduada con perilla no mostrada */
function PipetaGraduada() {
  const majors = [32, 42, 52, 62];
  const minors = [37, 47, 57];
  return (
    <g>
      <Shadow uid="x" cy={108} rx={12} ry={3} />
      <path {...S1} d="M55.8 27 L55.8 15 Q55.8 10.5 60 10.5 Q64.2 10.5 64.2 15 L64.2 27" />
      <path d="M55.8 27 L64.2 27" stroke={OUT} strokeWidth={1.4} strokeLinecap="round" />
      <path {...S1} d="M57 27 L57 71 M63 27 L63 71" />
      <path d="M57.7 42 L57.6 71 L62.4 71 L62.3 42 Z" fill="url(#waterx)" />
      <ellipse cx={60} cy={42} rx={2.4} ry={0.8} fill="#c5e9fb" opacity={0.95} />
      {majors.map((y) => (
        <line key={y} {...TICK} x1={57} y1={y} x2={63} y2={y} />
      ))}
      {minors.map((y) => (
        <line key={y} {...TICK} x1={57} y1={y} x2={60.2} y2={y} opacity={0.65} />
      ))}
      <path {...S1} d="M57 71 L59.5 96 Q60 97.8 60.5 96 L63 71" strokeWidth={1.7} />
      <path d="M60 99.5 Q58.2 101.8 59.2 103.4 Q60 104.7 60.8 103.4 Q61.8 101.8 60 99.5 Z" fill="url(#waterx)" stroke="#0284c7" strokeWidth={0.6} />
      <Gloss d="M58.4 31 L58.3 66" w={1.2} o={0.7} />
    </g>
  );
}

/* 13 · Embudo cónico con papel filtro insinuado */
function EmbudoConico() {
  return (
    <g>
      <Shadow uid="x" cy={104} rx={11} ry={2.6} />
      <ellipse cx={60} cy={16} rx={26} ry={3.6} fill="url(#glassx)" stroke={OUT} strokeWidth={1.8} />
      <path d="M34.4 17.5 L58 53 L62 53 L85.6 17.5 Q60 22 34.4 17.5 Z" fill="url(#glassx)" opacity={0.85} stroke="none" />
      <path {...S1} d="M34.4 17.5 L58 53 M85.6 17.5 L62 53" />
      <path {...S1} d="M58 53 L58.3 97 Q60 99.2 61.7 97 L62 53" />
      <path d="M41 23 L58.6 49 M79 23 L61.4 49" fill="none" stroke={FINE} strokeWidth={1.1} strokeDasharray="3 2.4" opacity={0.6} />
      <Gloss d="M43 24 L55.5 45" w={2} o={0.6} />
    </g>
  );
}

/* 15 · Pera de decantación (dos fases inmiscibles) */
function PeraDecantacion() {
  return (
    <g>
      <Shadow uid="x" cy={100} rx={24} />
      <path d="M59 6 L61 6 L63.5 13.5 L56.5 13.5 Z" fill="url(#glassx)" stroke={OUT} strokeWidth={1.6} strokeLinejoin="round" />
      <path {...S1} d="M57.5 13.5 L57.5 21 M62.5 13.5 L62.5 21" strokeWidth={1.8} />
      <path
        {...S1}
        d="M57.5 21 C49 27.5 41.5 34.5 41.5 47.5 C41.5 60.5 48.5 68.5 56.5 69 L63.5 69 C71.5 68.5 78.5 60.5 78.5 47.5 C78.5 34.5 71 27.5 62.5 21"
      />
      <path d="M44.4 33.5 Q60 29.5 75.6 33.5 L76.9 42.5 Q60 47.5 43.1 42.5 Z" fill="#fcd34d" opacity={0.6} />
      <path d="M43.2 43 Q60 48 76.8 43 L76 53 Q75 66.5 63.2 66.3 L56.8 66.3 Q45 66.5 44 53 Z" fill="url(#waterx)" />
      <path d="M43.2 43 Q60 48 76.8 43" fill="none" stroke="#b45309" strokeWidth={1.3} opacity={0.85} />
      <path {...S1} d="M56.5 69 L56.5 74.5 M63.5 69 L63.5 74.5" strokeWidth={1.8} />
      <path d="M54.5 74.5 L65.5 74.5 L64 81 L56 81 Z" fill="url(#glassx)" stroke={OUT} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M64 77.8 L71 77.8" stroke={OUT} strokeWidth={2} strokeLinecap="round" />
      <circle cx={73} cy={77.8} r={2.3} fill="#f8fafc" stroke={OUT} strokeWidth={1.4} />
      <path {...S1} d="M58 81 L59.4 91 Q60 92.6 60.6 91 L62 81" strokeWidth={1.6} />
      <Gloss d="M49.5 31 C46.5 39 46.8 52 50.5 59" w={2} o={0.6} />
    </g>
  );
}

/* 14 · Matraz de destilación (balón con tubo lateral) */
function MatrazDestilacion() {
  return (
    <g>
      <Shadow uid="x" cy={100} rx={31} ry={4.6} />
      <circle cx={60} cy={68} r={27} fill="url(#glassx)" stroke={OUT} strokeWidth={2.2} />
      <path {...S1} d="M54.5 14 L54.5 43 M65.5 14 L65.5 43" />
      <path {...S1} d="M54.5 14 L51 10.5 M65.5 14 L69 10.5" />
      <ellipse cx={60} cy={14} rx={5.5} ry={1.4} fill="url(#glassx)" stroke={OUT} strokeWidth={1.2} />
      <path
        d="M64.9 33.5 L91.5 24.6 L95.5 26 L95.9 28.8 L93.2 27.8 L65.2 37.2 Q62.2 35.6 64.9 33.5 Z"
        fill="url(#glassx)"
        opacity={0.95}
        stroke="none"
      />
      <path {...S1} d="M64.9 33.5 L91.5 24.6 M65.2 37.2 L93.2 27.8 M91.5 24.6 L95.5 26 L95.9 28.8 L93.2 27.8" strokeWidth={1.9} />
      <path d="M34.3 72 A27 27 0 0 0 85.7 72 Q60 68.2 34.3 72 Z" fill="#fb923c" opacity={0.55} />
      <ellipse cx={60} cy={72} rx={25.6} ry={2.6} fill="#fed7aa" opacity={0.9} />
      <path d="M34.3 72 Q60 68.4 85.7 72" fill="none" stroke="#c2410c" strokeWidth={1} opacity={0.6} />
      <circle cx={52} cy={80} r={2} fill="#fff" opacity={0.55} />
      <circle cx={63} cy={86} r={1.5} fill="#fff" opacity={0.5} />
      <circle cx={70} cy={79} r={2.3} fill="#fff" opacity={0.45} />
      <Gloss d="M45 52 C41.5 58 41 66 44 73.5" w={2.2} o={0.6} />
      <Gloss d="M70.5 49 C74.5 52 77 57 77.5 62" w={1.6} o={0.4} />
    </g>
  );
}

/* 16 · Refrigerante (condensador Liebig, agua contra-corriente) */
function Refrigerante() {
  return (
    <g>
      <Shadow uid="x" cy={95} rx={50} ry={4} />
      <rect x={32} y={49} width={60} height={22} rx={9} fill="url(#waterx)" opacity={0.6} />
      <line x1={12} y1={60} x2={112} y2={60} stroke={OUT} strokeWidth={2.3} strokeLinecap="round" />
      <rect x={30} y={47} width={64} height={26} rx={10} fill="url(#glassx)" opacity={0.75} stroke={OUT} strokeWidth={2.2} />
      <path {...S1} d="M40 47 L35.5 35.5 M45.5 47 L41 35.5" strokeWidth={1.9} />
      <path {...S1} d="M76 73 L80.5 84.5 M81.5 73 L86 84.5" strokeWidth={1.9} />
      <line x1={22} y1={30} x2={33} y2={35.4} stroke="#0284c7" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M33 35.4 L26.8 34.2 L30 29.4 Z" fill="#0284c7" />
      <line x1={87} y1={84.8} x2={98} y2={90} stroke="#0284c7" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M98 90 L91.8 88.8 L95 84 Z" fill="#0284c7" />
      <Gloss d="M36 52.5 Q36.4 61.5 41 66" w={2} o={0.55} />
    </g>
  );
}

/* 18 · Cápsula de porcelana (evaporación) */
function CapsulaPorcelana() {
  return (
    <g>
      <Shadow uid="x" cy={95} rx={36} ry={4.4} />
      <path d="M96 54 L104 49.5" stroke={OUT} strokeWidth={2} strokeLinecap="round" />
      <path
        d="M24 54 Q27.5 76 43 83.5 Q60 89.5 77 83.5 Q92.5 76 96 54"
        fill="url(#porcx)"
        stroke={OUT}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />
      <ellipse cx={60} cy={54} rx={36} ry={8.6} fill="#eef2f6" stroke={OUT} strokeWidth={1.8} />
      <ellipse cx={60} cy={54.6} rx={31} ry={6.9} fill="#dde5ec" stroke={FINE} strokeWidth={1} opacity={0.9} />
      <path d="M42 57.5 Q60 63.5 78 57.5 Q60 69.5 42 57.5 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth={0.9} />
      <circle cx={38} cy={64} r={0.8} fill="#94a3b8" opacity={0.6} />
      <circle cx={71} cy={76} r={0.8} fill="#94a3b8" opacity={0.6} />
      <circle cx={52} cy={81} r={0.8} fill="#94a3b8" opacity={0.5} />
      <Gloss d="M32 58 Q40 66 52 69.5" w={2} o={0.5} />
    </g>
  );
}

/* 17 · Vidrio de reloj con cristales */
function VidrioReloj() {
  return (
    <g>
      <Shadow uid="x" cy={88} rx={36} ry={4} />
      {/* cuerpo curvo del plato */}
      <path d="M20 50 Q27 76 60 78 Q93 76 100 50 Q60 62 20 50 Z" fill="url(#glassx)" stroke={OUT} strokeWidth={2.1} strokeLinejoin="round" />
      {/* borde superior (elipse de la boca) */}
      <ellipse cx={60} cy={50} rx={40} ry={7.5} fill="#eaf6fd" opacity={0.75} stroke={OUT} strokeWidth={1.7} />
      <ellipse cx={60} cy={50.5} rx={33.5} ry={5.4} fill="none" stroke={FINE} strokeWidth={1} opacity={0.75} />
      {/* cristales sobre la superficie */}
      <path d="M53 55 L58 53.5 L61 58 L55.5 60 Z" fill="#c7d2fe" stroke="#6366f1" strokeWidth={0.9} strokeLinejoin="round" />
      <path d="M63 52.5 L68.5 52 L70 56.5 L64.5 57.5 Z" fill="#c7d2fe" stroke="#6366f1" strokeWidth={0.9} strokeLinejoin="round" />
      <circle cx={59} cy={63} r={2} fill="#c7d2fe" stroke="#6366f1" strokeWidth={0.8} />
      <Gloss d="M28 55 Q40 66 55 71.5" w={2} o={0.6} />
    </g>
  );
}

/* 20 · Mortero con mano y sustancia pulverizada */
function Mortero() {
  return (
    <g>
      <Shadow uid="x" cy={97} rx={33} ry={4.4} />
      <g transform="rotate(26 58 40)">
        <path d="M53.5 20 Q52 36 56 55 L64.5 55 Q68.5 36 67 20 Z" fill="url(#porcx)" stroke={OUT} strokeWidth={1.9} strokeLinejoin="round" />
        <ellipse cx={60.2} cy={15} rx={9.2} ry={7.2} fill="url(#porcx)" stroke={OUT} strokeWidth={1.9} />
      </g>
      <path d="M26 58 Q29.5 84 45 89 Q60 92.8 75 89 Q90.5 84 94 58" fill="url(#porcx)" stroke={OUT} strokeWidth={2.1} strokeLinejoin="round" />
      <ellipse cx={60} cy={58} rx={34} ry={8.8} fill="#f1f5f9" stroke={OUT} strokeWidth={1.9} />
      <ellipse cx={60} cy={58.6} rx={28.6} ry={6.9} fill="#e2e8f0" stroke={FINE} strokeWidth={1} opacity={0.85} />
      <path d="M40 61 Q60 68 80 61 Q60 74 40 61 Z" fill="#d6d3d1" stroke="#a8a29e" strokeWidth={0.9} />
      <Gloss d="M33 62 Q38 76 47 82.5" w={2} o={0.5} />
    </g>
  );
}

/* 19 · Tela de asbesto con centro cerámico */
function TelaAsbesto() {
  const vs = [32, 40, 48, 56, 64, 72, 80, 88];
  const hs = [38, 46, 54, 62, 70, 78, 86];
  return (
    <g>
      <Shadow uid="x" cy={100} rx={36} ry={4} />
      <path d="M24 91 L96 91 L96 95 L24 95 Z" fill="#94a3b8" stroke={OUT} strokeWidth={1.4} strokeLinejoin="round" />
      <rect x={24} y={29} width={72} height={62} rx={2.5} fill="url(#metalx)" opacity={0.55} stroke={OUT} strokeWidth={2} />
      {vs.map((x) => (
        <line key={x} x1={x} y1={31} x2={x} y2={89} stroke={FINE} strokeWidth={0.8} opacity={0.7} />
      ))}
      {hs.map((y) => (
        <line key={y} x1={26} y1={y} x2={94} y2={y} stroke={FINE} strokeWidth={0.8} opacity={0.7} />
      ))}
      <circle cx={60} cy={60} r={19} fill="url(#porcx)" stroke={OUT} strokeWidth={1.5} />
      <path d="M47 51 Q55 46.5 66 48" stroke="#b45309" strokeWidth={1.4} fill="none" opacity={0.35} />
      <path d="M49 71 Q58 75 69 70" stroke="#b45309" strokeWidth={1.2} fill="none" opacity={0.3} />
    </g>
  );
}

/* 9 · Soporte universal con nuez y aro de adherencia */
function SoporteUniversal() {
  return (
    <g>
      <Shadow uid="x" cy={104} rx={48} ry={4.4} />
      <path d="M10 82 L20 74 L86 74 L76 82 Z" fill="#dbe3ec" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
      <rect x={10} y={82} width={66} height={16} rx={2.5} fill="url(#metalx)" stroke={OUT} strokeWidth={2.1} />
      <rect x={38} y={13} width={9} height={62} rx={4} fill="url(#metalx)" stroke={OUT} strokeWidth={2} />
      <rect x={45} y={33} width={21} height={12} rx={2.5} fill="url(#metalvx)" stroke={OUT} strokeWidth={1.9} />
      <circle cx={51} cy={39} r={3.2} fill="#f1f5f9" stroke={OUT} strokeWidth={1.4} />
      <line x1={49} y1={39} x2={53} y2={39} stroke={OUT} strokeWidth={1.2} />
      <rect x={66} y={36} width={14} height={6} rx={3} fill="url(#metalvx)" stroke={OUT} strokeWidth={1.7} />
      <circle cx={92} cy={39} r={16} fill="none" stroke={OUT} strokeWidth={3.4} />
      <circle cx={92} cy={39} r={16} fill="none" stroke="#9fb0c2" strokeWidth={1.4} />
      <Gloss d="M14 86 L36 86" w={2} o={0.5} />
      <Gloss d="M41 18 L41 66" w={1.6} o={0.55} />
    </g>
  );
}

/* 10 · Pinzas para bureta (doble mordaza con muelle) */
function PinzaBureta() {
  return (
    <g>
      <Shadow uid="x" cy={100} rx={44} ry={4} />
      <rect x={14} y={28} width={7.5} height={58} rx={3.5} fill="url(#metalx)" stroke={OUT} strokeWidth={1.9} />
      <circle cx={29} cy={57} r={9} fill="url(#metalvx)" stroke={OUT} strokeWidth={2} />
      <circle cx={29} cy={57} r={3.4} fill="#f1f5f9" stroke={OUT} strokeWidth={1.4} />
      <rect x={36} y={40} width={50} height={7.5} rx={3.7} fill="url(#metalx)" stroke={OUT} strokeWidth={1.8} />
      <rect x={36} y={67} width={50} height={7.5} rx={3.7} fill="url(#metalx)" stroke={OUT} strokeWidth={1.8} />
      {[44, 53, 62, 71].map((x) => (
        <path key={x} d={`M${x} 47.5 Q${x + 4.5} 57.5 ${x} 67`} fill="none" stroke={OUT} strokeWidth={1.7} strokeLinecap="round" />
      ))}
      <path d="M86 43.5 Q103 44 103.5 53.5 Q103.5 60 96 62" fill="none" stroke={OUT} strokeWidth={4.4} strokeLinecap="round" />
      <path d="M86 71 Q98 73.5 99.5 64" fill="none" stroke={OUT} strokeWidth={4.4} strokeLinecap="round" />
      <line x1={99} y1={30} x2={99} y2={78} stroke={FINE} strokeWidth={2.4} opacity={0.35} strokeDasharray="5 4" />
      <rect x={89} y={75} width={4.5} height={10} fill="url(#metalvx)" stroke={OUT} strokeWidth={1.4} />
      <circle cx={91.2} cy={88} r={4.4} fill="#f1f5f9" stroke={OUT} strokeWidth={1.6} />
      <line x1={88.6} y1={88} x2={93.8} y2={88} stroke={OUT} strokeWidth={1.3} />
    </g>
  );
}

/* 11 · Pinzas para tubo de ensayo (tenazas con anillos) */
function PinzaTubo() {
  return (
    <g>
      <Shadow uid="x" cy={108} rx={40} ry={4} />
      <path d="M22 84 L56 54" stroke={OUT} strokeWidth={5.2} strokeLinecap="round" />
      <path d="M34 98 L60 62" stroke={OUT} strokeWidth={5.2} strokeLinecap="round" />
      <circle cx={58} cy={57} r={5.2} fill="url(#metalvx)" stroke={OUT} strokeWidth={2} />
      <circle cx={58} cy={57} r={1.7} fill="#f1f5f9" />
      <path
        d="M56 54 Q76 38 92 36 Q101 35.5 103 42 Q104 49 96 50"
        fill="none"
        stroke={OUT}
        strokeWidth={4.6}
        strokeLinecap="round"
      />
      <path
        d="M60 62 Q80 52 96 50 Q105 50.5 105 57.5 Q104 64 97 64.5"
        fill="none"
        stroke={OUT}
        strokeWidth={4.6}
        strokeLinecap="round"
      />
      <circle cx={19} cy={87} r={8} fill="none" stroke={OUT} strokeWidth={4} />
      <circle cx={31} cy={101} r={8} fill="none" stroke={OUT} strokeWidth={4} />
      <path d="M38 76 Q46 70 52 63" fill="none" stroke={OUT} strokeWidth={2} strokeLinecap="round" opacity={0.8} />
      <line x1={99} y1={40} x2={99} y2={62} stroke={FINE} strokeWidth={3.4} opacity={0.3} />
    </g>
  );
}

/* 1 · Balanza granataria con cursores y perilla de tara */
function BalanzaGranataria() {
  return (
    <g>
      <Shadow uid="x" cy={101} rx={46} ry={4.4} />
      <path d="M14 79 L24 71 L88 71 L78 79 Z" fill="#dbe3ec" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
      <rect x={14} y={79} width={64} height={15} rx={2.5} fill="url(#metalx)" stroke={OUT} strokeWidth={2.1} />
      <circle cx={46} cy={86.5} r={2.6} fill="#f1f5f9" stroke={OUT} strokeWidth={1.2} />
      <circle cx={46} cy={86.5} r={0.8} fill={OUT} />
      <rect x={40} y={57} width={9} height={15} fill="url(#metalx)" stroke={OUT} strokeWidth={1.9} />
      <ellipse cx={44.5} cy={53} rx={17} ry={5.4} fill="url(#porcx)" stroke={OUT} strokeWidth={2} />
      <ellipse cx={44.5} cy={53} rx={12.5} ry={3.6} fill="none" stroke={FINE} strokeWidth={1} opacity={0.8} />
      <rect x={42} y={44} width={60} height={5.6} rx={2.8} fill="url(#metalx)" stroke={OUT} strokeWidth={1.8} />
      {[54, 63, 72, 81, 90].map((x) => (
        <line key={x} x1={x} y1={44.5} x2={x} y2={49.2} stroke={FINE} strokeWidth={1} />
      ))}
      <rect x={65} y={41.5} width={5} height={7} rx={1.5} fill="#64748b" stroke={OUT} strokeWidth={1.2} />
      <rect x={83} y={41.5} width={5} height={7} rx={1.5} fill="#64748b" stroke={OUT} strokeWidth={1.2} />
      <path d="M36 60 Q44.5 64.5 53 60" fill="none" stroke={OUT} strokeWidth={1.3} />
      <path d="M44.5 50.5 L41.8 60.5 L47.2 60.5 Z" fill="#64748b" stroke={OUT} strokeWidth={1} strokeLinejoin="round" />
      <circle cx={104} cy={46.8} r={5.2} fill="url(#metalvx)" stroke={OUT} strokeWidth={1.9} />
      <line x1={104} y1={44} x2={104} y2={49.6} stroke={OUT} strokeWidth={1.3} />
      <Gloss d="M18 83 L40 83" w={1.8} o={0.5} />
    </g>
  );
}

/* 8 · Mechero Bunsen (equipo, sin flama) */
function MecheroArt() {
  return (
    <g>
      <Shadow uid="x" cy={110} rx={34} ry={4.2} />
      <rect x={53} y={34} width={14} height={50} rx={2} fill="url(#metalx)" stroke={OUT} strokeWidth={2} />
      <rect x={49.5} y={64} width={21} height={15} rx={2.5} fill="url(#metalvx)" stroke={OUT} strokeWidth={2} />
      <circle cx={60} cy={71} r={3.4} fill="#0f172a" />
      <rect x={51} y={79} width={18} height={7.5} rx={2} fill="#64748b" stroke={OUT} strokeWidth={1.8} />
      {[55, 59, 63, 67].map((x) => (
        <line key={x} x1={x} y1={80} x2={x} y2={85.5} stroke="#e2e8f0" strokeWidth={1} opacity={0.85} />
      ))}
      <path d="M70.5 87 L87 87 M70.5 93 L87 93 M87 87 L87 93" fill="none" stroke={OUT} strokeWidth={2} strokeLinecap="round" />
      <rect x={72} y={85.2} width={6} height={9.6} rx={1} fill="url(#metalx)" stroke={OUT} strokeWidth={1.5} />
      <path d="M36 108 L84 108 L73 95.5 Q60 92 47 95.5 Z" fill="url(#metalx)" stroke={OUT} strokeWidth={2.1} strokeLinejoin="round" />
      <Gloss d="M56 40 L56 62" w={1.7} o={0.6} />
      <Gloss d="M43 101 L58 98.5" w={1.6} o={0.4} />
    </g>
  );
}

export const EQUIPMENT_ART: Record<string, () => React.JSX.Element> = {
  balanza: BalanzaGranataria,
  probeta: Probeta,
  bureta: Bureta,
  "pipeta-graduada": PipetaGraduada,
  aforado: MatrazAforado,
  erlenmeyer: Erlenmeyer,
  vaso: Vaso,
  mechero: MecheroArt,
  soporte: SoporteUniversal,
  "pinza-bureta": PinzaBureta,
  "pinza-tubo": PinzaTubo,
  "tubo-ensaye": TuboEnsaye,
  "embudo-conico": EmbudoConico,
  "matraz-destilacion": MatrazDestilacion,
  pera: PeraDecantacion,
  refrigerante: Refrigerante,
  "vidrio-reloj": VidrioReloj,
  capsula: CapsulaPorcelana,
  tela: TelaAsbesto,
  mortero: Mortero,
};

export function EquipmentArt({ art, className }: { art: string; className?: string }) {
  const Cmp = EQUIPMENT_ART[art];
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden>
      <Defs uid="x" />
      {Cmp ? <Cmp /> : null}
    </svg>
  );
}

// ============================================================
// Mechero Bunsen con partes numeradas (apartado B)
// ============================================================

export function BunsenBurnerArt({ className }: { className?: string }) {
  const badge = (n: number, x: number, y: number) => (
    <g key={n}>
      <circle cx={x} cy={y} r={11} fill="#0f172a" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#fff">
        {n}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 170 210" className={className} role="img" aria-hidden>
      <Defs uid="b" />
      <ellipse cx={86} cy={200} rx={46} ry={5} fill="url(#shadeb)" />
      {/* cañón (tubo vertical) */}
      <rect x={79} y={54} width={14} height={112} rx={2} fill="url(#metalb)" stroke={OUT} strokeWidth={2.3} />
      <Gloss d="M83 60 L83 160" w={1.8} o={0.55} />
      {/* collar (regulador de aire) */}
      <rect x={74} y={122} width={24} height={26} rx={3} fill="url(#metalvb)" stroke={OUT} strokeWidth={2.3} />
      {/* orificio de aire */}
      <circle cx={86} cy={135} r={4} fill="#0f172a" />
      {/* anillo del collar (ruedita) */}
      <rect x={72} y={148} width={28} height={10} rx={3} fill="#64748b" stroke={OUT} strokeWidth={2.3} />
      {[78, 84, 90, 96].map((x) => (
        <line key={x} x1={x} y1={149} x2={x} y2={157} stroke="#e2e8f0" strokeWidth={1.2} />
      ))}
      {/* entrada de gas */}
      <path d="M93 156 L110 156 L110 164 L96 164" fill="none" stroke={OUT} strokeWidth={2.3} strokeLinecap="round" />
      <circle cx={112} cy={160} r={4} fill="#334155" />
      {/* base */}
      <path d="M58 196 L114 196 L102 176 Q86 170 70 176 Z" fill="url(#metalb)" stroke={OUT} strokeWidth={2.3} strokeLinejoin="round" />
      {/* badges numerados */}
      {badge(1, 140, 188)}
      {badge(2, 52, 100)}
      {badge(3, 122, 122)}
      {badge(4, 52, 135)}
      {badge(5, 124, 153)}
      {badge(6, 136, 166)}
    </svg>
  );
}

// ============================================================
// Flama del mechero con zonas etiquetadas (apartado B)
// ============================================================

export function BurnerFlameArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 240" className={className} role="img" aria-hidden>
      <Defs uid="f" />
      {/* halo cálido */}
      <ellipse cx={100} cy={112} rx={54} ry={96} fill="url(#flamef)" opacity={0.22} />
      {/* cono exterior — zona de OXIDACIÓN (~1500 °C, la más caliente) */}
      <path
        d="M100 22 C64 92 60 148 63 170 L137 170 C140 148 136 92 100 22 Z"
        fill="url(#flamef)"
        stroke="#3b82f6"
        strokeWidth={2}
      />
      {/* cono interior — zona de REDUCCIÓN (~300 °C) */}
      <path
        d="M100 94 C86 126 84 150 86 168 L114 168 C116 150 114 126 100 94 Z"
        fill="rgba(30,64,175,0.55)"
        stroke="#1d4ed8"
        strokeWidth={1.6}
      />
      {/* mechero */}
      <rect x={88} y={170} width={24} height={44} rx={3} fill="url(#metalf)" stroke={OUT} strokeWidth={2.5} />
      <rect x={82} y={188} width={36} height={16} rx={3} fill="url(#metalvf)" stroke={OUT} strokeWidth={2.5} />
      <circle cx={90} cy={196} r={3.2} fill="#0f172a" />
      <path d="M118 202 L136 202 L136 210 L120 210" fill="none" stroke={OUT} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M62 226 L138 226 L124 210 Q100 204 76 210 Z" fill="url(#metalf)" stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />

      {/* etiquetas a la derecha */}
      <line x1={100} y1={24} x2={148} y2={34} stroke={OUT} strokeWidth={1.4} />
      <text x={152} y={32} fontSize={11.5} fontWeight="bold" fill="#0f172a">
        Punta de la flama
      </text>
      <line x1={132} y1={112} x2={148} y2={106} stroke="#1d4ed8" strokeWidth={1.4} />
      <text x={152} y={104} fontSize={11.5} fontWeight="bold" fill="#1d4ed8">
        Zona de oxidación
      </text>
      <text x={152} y={118} fontSize={10} fill="#1d4ed8">
        cono exterior · ≈1500 °C
      </text>
      <text x={152} y={131} fontSize={9.5} fill="#1d4ed8">
        la más caliente
      </text>
      <line x1={100} y1={144} x2={148} y2={150} stroke="#1e40af" strokeWidth={1.4} />
      <text x={152} y={148} fontSize={11.5} fontWeight="bold" fill="#1e40af">
        Zona de reducción
      </text>
      <text x={152} y={162} fontSize={10} fill="#1e40af">
        cono interior · ≈300 °C
      </text>

      {/* nota inferior derecha */}
      <text x={152} y={190} fontSize={10} fill="#475569">
        Flama azul no luminosa
      </text>
      <text x={152} y={203} fontSize={10} fill="#475569">
        (combustión completa)
      </text>
    </svg>
  );
}

// ============================================================
// Escenas: calentar líquidos y medir volúmenes (apartado C)
// ============================================================

const GLASS = "url(#glasss)";
const WATER = "url(#waters)";
const METAL = "url(#metals)";

const flame = (x: number, y: number, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 C-9 -12 -7 -22 0 -30 C7 -22 9 -12 0 0 Z" fill="url(#flames)" stroke="#2563eb" strokeWidth={1.3} />
    <path d="M0 -3 C-4 -9 -3.5 -14 0 -19 C3.5 -14 4 -9 0 -3 Z" fill="#1d4ed8" opacity={0.75} />
  </g>
);

function SceneDefs() {
  return <Defs uid="s" />;
}

function HeatTubeOk() {
  return (
    <svg viewBox="0 0 160 120" className="w-full" role="img" aria-hidden>
      <SceneDefs />
      <rect x={14} y={14} width={7} height={100} rx={2} fill={METAL} stroke={OUT} strokeWidth={2} />
      <rect x={8} y={108} width={44} height={7} rx={2} fill={METAL} stroke={OUT} strokeWidth={2} />
      <line x1={21} y1={38} x2={62} y2={54} stroke={OUT} strokeWidth={4} strokeLinecap="round" />
      <g transform="rotate(32 70 62)">
        <rect x={52} y={54} width={64} height={16} rx={7} fill={GLASS} stroke={OUT} strokeWidth={2.4} />
        <path d="M56 62 L56 66 Q64 70 76 68 L108 66 L108 62 Z" fill={WATER} stroke="none" />
      </g>
      {flame(92, 96, 0.9)}
      <rect x={86} y={96} width={13} height={14} fill={METAL} stroke={OUT} strokeWidth={2} />
      <text x={80} y={16} fontSize={8.5} fontWeight="bold" fill="#059669" textAnchor="middle">
        45° · boca alejada
      </text>
    </svg>
  );
}

function HeatTubeVertical() {
  return (
    <svg viewBox="0 0 160 120" className="w-full" role="img" aria-hidden>
      <SceneDefs />
      <rect x={14} y={14} width={7} height={100} rx={2} fill={METAL} stroke={OUT} strokeWidth={2} />
      <rect x={8} y={108} width={44} height={7} rx={2} fill={METAL} stroke={OUT} strokeWidth={2} />
      <line x1={21} y1={46} x2={58} y2={46} stroke={OUT} strokeWidth={4} strokeLinecap="round" />
      <rect x={62} y={24} width={17} height={68} rx={8} fill={GLASS} stroke={OUT} strokeWidth={2.4} />
      <path d="M63.5 36 L63 84 Q63.4 88 68 88 Q74.6 88 74 84 L73.5 36 Q68.5 39 63.5 36 Z" fill={WATER} stroke="none" />
      {flame(70.5, 102, 0.9)}
      <rect x={64} y={102} width={13} height={13} fill={METAL} stroke={OUT} strokeWidth={2} />
      <path d="M56 30 Q52 24 54 18 M80 28 Q84 22 82 16" stroke="#dc2626" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <text x={80} y={14} fontSize={8.5} fontWeight="bold" fill="#dc2626" textAnchor="middle">
        Muy lleno y vertical
      </text>
    </svg>
  );
}

function HeatTubeBad() {
  return (
    <svg viewBox="0 0 160 120" className="w-full" role="img" aria-hidden>
      <SceneDefs />
      <rect x={14} y={14} width={7} height={100} rx={2} fill={METAL} stroke={OUT} strokeWidth={2} />
      <rect x={8} y={108} width={44} height={7} rx={2} fill={METAL} stroke={OUT} strokeWidth={2} />
      <line x1={21} y1={52} x2={54} y2={52} stroke={OUT} strokeWidth={4} strokeLinecap="round" />
      <rect x={54} y={44} width={56} height={16} rx={7} fill={GLASS} stroke={OUT} strokeWidth={2.4} />
      <path d="M58 52 L58 56 Q72 60 88 57 L106 56 L106 52 Z" fill={WATER} stroke="none" />
      <circle cx={134} cy={52} r={11} fill="#fde68a" stroke={OUT} strokeWidth={2} />
      <circle cx={131} cy={49} r={1.4} fill="#0f172a" />
      <circle cx={137} cy={49} r={1.4} fill="#0f172a" />
      <path d="M130 57 Q134 54 138 57" fill="none" stroke="#0f172a" strokeWidth={1.4} />
      {flame(88, 96, 0.9)}
      <rect x={82} y={96} width={13} height={14} fill={METAL} stroke={OUT} strokeWidth={2} />
      <text x={80} y={16} fontSize={8.5} fontWeight="bold" fill="#dc2626" textAnchor="middle">
        Boca apuntando a alguien
      </text>
    </svg>
  );
}

function HeatVasoOk() {
  return (
    <svg viewBox="0 0 160 120" className="w-full" role="img" aria-hidden>
      <SceneDefs />
      <path d="M52 108 L80 58 L108 108" fill="none" stroke={OUT} strokeWidth={3} strokeLinecap="round" />
      <line x1={62} y1={70} x2={98} y2={70} stroke={OUT} strokeWidth={4} />
      <line x1={62} y1={68} x2={98} y2={68} stroke="#f59e0b" strokeWidth={2} />
      <path d="M66 36 L64 66 Q64 69 68 69 L92 69 Q96 69 96 66 L94 36" fill={GLASS} stroke={OUT} strokeWidth={2.4} />
      <path d="M66 34 L64 20 M94 34 L96 20" fill="none" stroke={OUT} strokeWidth={2} strokeLinecap="round" />
      <path d="M66.5 52 L65 65 Q65 67 68 67 L92 67 Q95 67 95 65 L93.5 52 Q80 55 66.5 52 Z" fill={WATER} stroke="none" />
      {flame(80, 106, 1)}
      <text x={80} y={16} fontSize={8.5} fontWeight="bold" fill="#059669" textAnchor="middle">
        Con tela de asbesto
      </text>
    </svg>
  );
}

function HeatVasoBad() {
  return (
    <svg viewBox="0 0 160 120" className="w-full" role="img" aria-hidden>
      <SceneDefs />
      <path d="M52 24 Q50 12 62 12 Q76 10 78 22 L78 34 Q66 40 54 34 Z" fill="#fde68a" stroke={OUT} strokeWidth={2} />
      <path d="M60 30 L64 38 M70 31 L68 39" stroke={OUT} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M60 40 L58 66 Q58 70 62 70 L88 70 Q92 70 92 66 L90 40" fill={GLASS} stroke={OUT} strokeWidth={2.4} />
      <path d="M61 54 L60 65 Q60 68 63 68 L87 68 Q90 68 90 65 L89 54 Q75 57 61 54 Z" fill={WATER} stroke="none" />
      {flame(75, 104, 1.15)}
      <path d="M96 74 L104 80" stroke="#dc2626" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M97 82 L106 76" stroke="#dc2626" strokeWidth={2.4} strokeLinecap="round" />
      <text x={80} y={16} fontSize={8.5} fontWeight="bold" fill="#dc2626" textAnchor="middle">
        Sujeto a mano, sin tela
      </text>
    </svg>
  );
}

function MeasureOk() {
  return (
    <svg viewBox="0 0 160 120" className="w-full" role="img" aria-hidden>
      <SceneDefs />
      <line x1={20} y1={104} x2={140} y2={104} stroke={OUT} strokeWidth={3} strokeLinecap="round" />
      <path d="M86 100 L86 26 M106 100 L106 26" fill="none" stroke={OUT} strokeWidth={2.4} />
      <path d="M86 26 L83 20 M106 26 L109 20" stroke={OUT} strokeWidth={2} strokeLinecap="round" />
      <path d="M82 100 L110 100 L106 96 L86 96 Z" fill={METAL} stroke={OUT} strokeWidth={2} />
      <path d="M87 62 L86.5 96 L105.5 96 L105 62 Q96 64 87 62 Z" fill={WATER} stroke="none" />
      <ellipse cx={48} cy={62} rx={13} ry={8} fill="#fff" stroke={OUT} strokeWidth={2.4} />
      <circle cx={48} cy={62} r={4} fill="#0f172a" />
      <line x1={63} y1={62} x2={92} y2={62} stroke="#059669" strokeWidth={2} strokeDasharray="4 3" />
      <text x={112} y={60} fontSize={9.5} fontWeight="bold" fill={OUT}>
        40
      </text>
      <text x={112} y={84} fontSize={9.5} fontWeight="bold" fill={OUT}>
        30
      </text>
      <text x={113} y={72} fontSize={7.5} fill="#475569">
        menisco
      </text>
      <text x={80} y={16} fontSize={8.5} fontWeight="bold" fill="#059669" textAnchor="middle">
        A la altura del menisco
      </text>
    </svg>
  );
}

function MeasureBad() {
  return (
    <svg viewBox="0 0 160 120" className="w-full" role="img" aria-hidden>
      <SceneDefs />
      <line x1={20} y1={112} x2={140} y2={112} stroke={OUT} strokeWidth={3} strokeLinecap="round" />
      <g transform="rotate(18 95 45)">
        <path d="M88 78 L88 18 M104 78 L104 18" fill="none" stroke={OUT} strokeWidth={2.4} />
        <path d="M88 18 L85 12 M104 18 L107 12" stroke={OUT} strokeWidth={2} strokeLinecap="round" />
        <path d="M89 48 L88.5 78 L103.5 78 L103 48 Q96 50 89 48 Z" fill={WATER} stroke="none" />
      </g>
      <path d="M112 60 Q118 50 124 58 Q128 64 120 68 Q112 68 112 60 Z" fill="#fde68a" stroke={OUT} strokeWidth={2} />
      <ellipse cx={38} cy={94} rx={13} ry={8} fill="#fff" stroke={OUT} strokeWidth={2.4} />
      <circle cx={38} cy={94} r={4} fill="#0f172a" />
      <line x1={51} y1={92} x2={92} y2={62} stroke="#dc2626" strokeWidth={2} strokeDasharray="4 3" />
      <text x={80} y={16} fontSize={8.5} fontWeight="bold" fill="#dc2626" textAnchor="middle">
        Lectura de reojo (paralaje)
      </text>
    </svg>
  );
}

function PipetaPerilla() {
  return (
    <svg viewBox="0 0 160 120" className="w-full" role="img" aria-hidden>
      <SceneDefs />
      <path d="M52 74 L50 104 Q50 108 55 108 L85 108 Q90 108 90 104 L88 74" fill={GLASS} stroke={OUT} strokeWidth={2.4} />
      <path d="M53 92 L51 103 Q51 105 55 105 L85 105 Q89 105 89 103 L87 92 Q70 96 53 92 Z" fill={WATER} stroke="none" />
      <line x1={69} y1={28} x2={69} y2={96} stroke={OUT} strokeWidth={2.2} />
      <line x1={73} y1={28} x2={73} y2={96} stroke={OUT} strokeWidth={2.2} />
      {[40, 52, 64].map((y) => (
        <line key={y} stroke={OUT} strokeWidth={1.2} x1={69} y1={y} x2={75} y2={y} />
      ))}
      <ellipse cx={71} cy={18} rx={12} ry={9} fill="#dc2626" stroke={OUT} strokeWidth={2} />
      <path d="M84 12 Q96 6 102 14 Q106 20 98 24 Q88 26 84 20 Z" fill="#fde68a" stroke={OUT} strokeWidth={2} />
      <text x={80} y={46} fontSize={8.5} fontWeight="bold" fill="#059669" textAnchor="middle">
        Con perilla (propipeta)
      </text>
    </svg>
  );
}

export const SCENE_ART: Record<string, () => React.JSX.Element> = {
  "tubo-ok": HeatTubeOk,
  "tubo-vertical": HeatTubeVertical,
  "tubo-mal": HeatTubeBad,
  "vaso-ok": HeatVasoOk,
  "vaso-mal": HeatVasoBad,
  "medir-ok": MeasureOk,
  "medir-mal": MeasureBad,
  "pipeta-perilla": PipetaPerilla,
};

export function SceneArt({ scene, className }: { scene: string; className?: string }) {
  const Cmp = SCENE_ART[scene];
  return (
    <svg viewBox="0 0 160 120" className={className} role="img" aria-hidden>
      {Cmp ? <Cmp /> : null}
    </svg>
  );
}
