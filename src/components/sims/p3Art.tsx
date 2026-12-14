"use client";

// ============================================================
// P3 ART — Ilustraciones vectoriales de la Práctica 3
// (Identificación física de elementos y periodicidad ·
//  reactividad de metales con agua).
// Nivel: ilustración científica profesional (tesis de maestría).
// Mismo lenguaje visual que LabArt/p2Art: degradados de vidrio
// y metal, brillos especulares, sombras de contacto, trazo #334155.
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
const THIN = {
  fill: "none",
  stroke: OUT,
  strokeWidth: 1.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`p3glass${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a9d7ef" stopOpacity="0.62" />
        <stop offset="0.16" stopColor="#eaf6fd" stopOpacity="0.34" />
        <stop offset="0.46" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="0.8" stopColor="#d5ecfa" stopOpacity="0.4" />
        <stop offset="1" stopColor="#8cc8e8" stopOpacity="0.62" />
      </linearGradient>
      <linearGradient id={`p3water${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bfdcf0" stopOpacity="0.85" />
        <stop offset="1" stopColor="#7fb8dd" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id={`p3ker${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f5e3b8" stopOpacity="0.9" />
        <stop offset="1" stopColor="#dcb966" stopOpacity="0.95" />
      </linearGradient>
      <linearGradient id={`p3metalv${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e2e8f0" />
        <stop offset="0.45" stopColor="#b8c4d2" />
        <stop offset="1" stopColor="#8493a6" />
      </linearGradient>
      <linearGradient id={`p3zinc${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9fb3c8" />
        <stop offset="0.4" stopColor="#cdd9e5" />
        <stop offset="1" stopColor="#7e94ab" />
      </linearGradient>
      <radialGradient id={`p3shade${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#1e293b" stopOpacity="0.16" />
        <stop offset="1" stopColor="#1e293b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`p3glowAmber${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fbbf24" stopOpacity="0.85" />
        <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`p3glowLilac${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#a78bfa" stopOpacity="0.85" />
        <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

const Shadow = ({ uid, cx, cy, rx, ry = 4 }: { uid: string; cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#p3shade${uid})`} />
);

const Gloss = ({ d, w = 2, o = 0.65 }: { d: string; w?: number; o?: number }) => (
  <path d={d} fill="none" stroke="#ffffff" strokeWidth={w} strokeLinecap="round" opacity={o} />
);

// ============================================================
// Tabla periódica moderna (esquema) — Na, K, Ca y Zn destacados
// ============================================================
export function PeriodicTableArt({ className }: { className?: string }) {
  const cell = 15;
  const gx = 22;
  const gy = 14;
  // [col, row, symbol, highlighted?]
  const cells: [number, number, string, boolean][] = [
    [1, 1, "H", false],
    [18, 1, "He", false],
    [1, 2, "Li", false],
    [2, 2, "Be", false],
    [13, 2, "B", false],
    [14, 2, "C", false],
    [15, 2, "N", false],
    [16, 2, "O", false],
    [17, 2, "F", false],
    [18, 2, "Ne", false],
    [1, 3, "Na", true],
    [2, 3, "Mg", false],
    [13, 3, "Al", false],
    [14, 3, "Si", false],
    [15, 3, "P", false],
    [16, 3, "S", false],
    [17, 3, "Cl", false],
    [18, 3, "Ar", false],
    [1, 4, "K", true],
    [2, 4, "Ca", true],
    [3, 4, "Sc", false],
    [4, 4, "Ti", false],
    [5, 4, "V", false],
    [6, 4, "Cr", false],
    [7, 4, "Mn", false],
    [8, 4, "Fe", false],
    [9, 4, "Co", false],
    [10, 4, "Ni", false],
    [11, 4, "Cu", false],
    [12, 4, "Zn", true],
    [13, 4, "Ga", false],
    [14, 4, "Ge", false],
    [15, 4, "As", false],
    [16, 4, "Se", false],
    [17, 4, "Br", false],
    [18, 4, "Kr", false],
  ];
  const hlFill = (sym: string) =>
    sym === "Zn" ? "#c7d2fe" : sym === "Ca" ? "#bae6fd" : "#fde68a"; // Na, K, Ca, Zn
  return (
    <svg viewBox="0 0 312 118" className={className} role="img" aria-label="Tabla periódica con Na, K, Ca y Zn destacados">
      <Defs uid="pt" />
      {/* filas 5-7 insinuadas */}
      {[5, 6, 7].map((r) => (
        <g key={r} opacity={0.35}>
          {[1, 2].map((c) => (
            <rect key={c} x={gx + (c - 1) * cell} y={gy + (r - 1) * cell} width={cell - 1.5} height={cell - 1.5} rx={2} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={0.6} />
          ))}
          {Array.from({ length: 10 }, (_, i) => i + 3).map((c) => (
            <rect key={c} x={gx + (c - 1) * cell} y={gy + (r - 1) * cell} width={cell - 1.5} height={cell - 1.5} rx={2} fill="#f8fafc" stroke="#e2e8f0" strokeWidth={0.5} />
          ))}
          {Array.from({ length: 6 }, (_, i) => i + 13).map((c) => (
            <rect key={c} x={gx + (c - 1) * cell} y={gy + (r - 1) * cell} width={cell - 1.5} height={cell - 1.5} rx={2} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={0.6} />
          ))}
        </g>
      ))}
      {cells.map(([c, r, sym, hl]) => (
        <g key={sym}>
          <rect
            x={gx + (c - 1) * cell}
            y={gy + (r - 1) * cell}
            width={cell - 1.5}
            height={cell - 1.5}
            rx={2.5}
            fill={hl ? hlFill(sym) : "#ffffff"}
            stroke={hl ? "#0f766e" : "#cbd5e1"}
            strokeWidth={hl ? 1.6 : 0.9}
          />
          <text
            x={gx + (c - 1) * cell + (cell - 1.5) / 2}
            y={gy + (r - 1) * cell + 10.4}
            textAnchor="middle"
            fontSize={sym.length > 2 ? 6.4 : 7.4}
            fontWeight={hl ? 800 : 500}
            fill={hl ? "#134e4a" : "#475569"}
            fontFamily="system-ui, sans-serif"
          >
            {sym}
          </text>
        </g>
      ))}
      {/* ejes */}
      <text x={12} y={gy + 14} fontSize={7.5} fill={FINE} textAnchor="end" fontFamily="system-ui, sans-serif">1</text>
      <text x={12} y={gy + 58} fontSize={7.5} fill={FINE} textAnchor="end" fontFamily="system-ui, sans-serif">4</text>
      <text x={12} y={gy + 88} fontSize={7.5} fill={FINE} textAnchor="end" fontFamily="system-ui, sans-serif">7</text>
      <text x={gx + cell / 2} y={112} fontSize={7.5} fill={FINE} textAnchor="middle" fontFamily="system-ui, sans-serif">IA</text>
      <text x={gx + 1.5 * cell} y={112} fontSize={7.5} fill={FINE} textAnchor="middle" fontFamily="system-ui, sans-serif">IIA</text>
      <text x={gx + 11.5 * cell} y={112} fontSize={7.5} fill={FINE} textAnchor="middle" fontFamily="system-ui, sans-serif">IIB</text>
      {/* leyenda del ensayo */}
      <rect x={206} y={2} width={7} height={7} rx={1.5} fill="#fde68a" stroke="#0f766e" strokeWidth={1.2} />
      <text x={216} y={8.5} fontSize={7.6} fill="#334155" fontFamily="system-ui, sans-serif">ensayados con agua</text>
    </svg>
  );
}

// ============================================================
// Propiedades periódicas — flechas de tendencia por grupo/periodo
// ============================================================
export function PeriodicTrendsArt({ className }: { className?: string }) {
  const rows: [string, string, string][] = [
    ["Radio atómico", "aumenta ↓", "disminuye →"],
    ["Energía de ionización", "disminuye ↓", "aumenta →"],
    ["Electronegatividad", "disminuye ↓", "aumenta →"],
    ["Afinidad electrónica", "disminuye ↓", "aumenta →"],
    ["Carácter metálico", "aumenta ↓", "aumenta ←"],
  ];
  const y0 = 22;
  return (
    <svg viewBox="0 0 320 132" className={className} role="img" aria-label="Tendencias de las propiedades periódicas">
      <Defs uid="tr" />
      <rect x={4} y={4} width={312} height={124} rx={8} fill="#f8fafc" stroke="#e2e8f0" strokeWidth={1.2} />
      <text x={160} y={14} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">
        PROPIEDADES PERIÓDICAS — tendencias en la tabla
      </text>
      <text x={205} y={26} fontSize={7.6} fontWeight={700} fill={FINE} textAnchor="middle" fontFamily="system-ui, sans-serif">en un grupo ↓</text>
      <text x={273} y={26} fontSize={7.6} fontWeight={700} fill={FINE} textAnchor="middle" fontFamily="system-ui, sans-serif">en un periodo →</text>
      {rows.map(([name, down, across], i) => {
        const y = y0 + 14 + i * 18;
        const downGrows = down.startsWith("aumenta");
        const leftGrows = across.startsWith("aumenta") && across.endsWith("←");
        return (
          <g key={name}>
            <rect x={10} y={y - 11} width={128} height={15} rx={4} fill="#eef2f7" stroke="#e2e8f0" strokeWidth={0.8} />
            <text x={16} y={y} fontSize={8.4} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">
              {name}
            </text>
            {/* flecha vertical (grupo): siempre hacia abajo, color = crece/decrece */}
            <line x1={172} y1={y - 7.5} x2={172} y2={y + 2.5} stroke={downGrows ? "#059669" : "#0284c7"} strokeWidth={2} />
            <path d={`M172 ${y + 6.5} l-3.5 -4.5 h7 z`} fill={downGrows ? "#059669" : "#0284c7"} />
            <text x={180} y={y} fontSize={7.8} fill="#475569" fontFamily="system-ui, sans-serif">{down.replace(" ↓", "")}</text>
            {/* flecha horizontal (periodo) */}
            {leftGrows ? (
              <g>
                <line x1={250} y1={y - 2} x2={292} y2={y - 2} stroke="#059669" strokeWidth={2} />
                <path d={`M246 ${y - 2} l4.5 -3.5 v7 z`} fill="#059669" />
              </g>
            ) : (
              <g>
                <line x1={250} y1={y - 2} x2={292} y2={y - 2} stroke="#0284c7" strokeWidth={2} />
                <path d={`M296 ${y - 2} l-4.5 -3.5 v7 z`} fill="#0284c7" />
              </g>
            )}
            <text x={250} y={y + 8} fontSize={7.8} fill="#475569" fontFamily="system-ui, sans-serif">{across.replace(/ [→←]$/, "")}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ============================================================
// Frascos de reactivos — Na y K en queroseno; Ca y Zn secos
// ============================================================
export function MetalSamplesArt({ className }: { className?: string }) {
  const jar = (x: number, label: string, kerosene: boolean, accent: string) => (
    <g>
      <Shadow uid="ms" cx={x + 17} cy={92} rx={20} ry={3.2} />
      {/* frasco de reactivo (boca estrecha) */}
      <rect x={x + 6} y={38} width={22} height={8} rx={2} fill="#d7e3ef" stroke={OUT} strokeWidth={1.2} />
      <rect x={x + 2} y={46} width={30} height={42} rx={5} fill={`url(#p3glassms)`} stroke={OUT} strokeWidth={1.5} />
      {kerosene ? (
        <rect x={x + 5} y={56} width={24} height={28} rx={3} fill={`url(#p3kerms)`} />
      ) : (
        <rect x={x + 5} y={56} width={24} height={28} rx={3} fill={`url(#p3waterms)`} opacity={0.25} />
      )}
      {kerosene ? (
        // trozo metálico sumergido
        <g>
          <path d={`M${x + 11} 70 l7 -3.4 6.6 4 -2.4 6.6 -8.4 1.6 -5 -5 z`} fill={`url(#p3metalvms)`} stroke={OUT} strokeWidth={0.9} />
          <Gloss d={`M${x + 12.5} 68.5 l5.6 -2.6`} w={1.4} o={0.8} />
          <path d={`M${x + 6} 56.5 h20`} stroke="#ffffff" strokeWidth={1.5} opacity={0.5} strokeLinecap="round" />
        </g>
      ) : (
        // granulos / láminas secas
        <g>
          <rect x={x + 7} y={76} width={20} height={5} rx={1.5} fill={`url(#p3zincms)`} stroke={OUT} strokeWidth={0.9} />
          <circle cx={x + 10} cy={68} r={2.8} fill={`url(#p3metalvms)`} stroke={OUT} strokeWidth={0.7} />
          <circle cx={x + 17} cy={66} r={2.2} fill={`url(#p3metalvms)`} stroke={OUT} strokeWidth={0.7} />
          <circle cx={x + 23} cy={70} r={2.5} fill={`url(#p3metalvms)`} stroke={OUT} strokeWidth={0.7} />
        </g>
      )}
      {/* etiqueta */}
      <rect x={x + 3} y={74} width={28} height={11} rx={2} fill="#ffffff" stroke={OUT} strokeWidth={0.9} />
      <text x={x + 17} y={82.5} textAnchor="middle" fontSize={7.8} fontWeight={800} fill={accent} fontFamily="system-ui, sans-serif">
        {label}
      </text>
      <text x={x + 17} y={101} textAnchor="middle" fontSize={6.2} fill={FINE} fontFamily="system-ui, sans-serif">
        {kerosene ? "queroseno" : "frasco seco"}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 172 112" className={className} role="img" aria-label="Frascos de metales: sodio y potasio en queroseno, calcio y zinc en frasco seco">
      <Defs uid="ms" />
      {jar(4, "Na", true, "#b45309")}
      {jar(48, "K", true, "#7c3aed")}
      {jar(92, "Ca", false, "#0369a1")}
      {jar(136, "Zn", false, "#475569")}
    </svg>
  );
}

// ============================================================
// Pinzas metálicas (instrumento clave)
// ============================================================
export function TweezersArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} role="img" aria-label="Pinzas metálicas">
      <Defs uid="tw" />
      <Shadow uid="tw" cx={80} cy={104} rx={52} ry={5} />
      {/* brazos */}
      <path d="M56 96 Q30 66 46 24 Q52 10 66 16 Q84 24 96 22" fill="none" stroke={`url(#p3metalvtw)`} strokeWidth={7} strokeLinecap="round" />
      <path d="M104 96 Q128 62 110 22 Q104 8 90 14 Q76 22 66 24" fill="none" stroke={`url(#p3metalvtw)`} strokeWidth={7} strokeLinecap="round" />
      <path d="M56 96 Q30 66 46 24" fill="none" stroke={OUT} strokeWidth={1} opacity={0.5} />
      <path d="M104 96 Q128 62 110 22" fill="none" stroke={OUT} strokeWidth={1} opacity={0.5} />
      {/* agarre estriado */}
      {[68, 74, 80].map((y) => (
        <line key={y} x1={y - 12} y1={y} x2={y - 4} y2={y + 3} stroke={OUT} strokeWidth={1} opacity={0.55} />
      ))}
      {/* pieza de metal sujeta */}
      <path d="M70 12 l10 -6 9 6 -4 8 -11 1.6 -6 -5 z" fill={`url(#p3metalvtw)`} stroke={OUT} strokeWidth={1.1} />
      <Gloss d="M73 10 l6 -3" w={1.5} o={0.85} />
      <text x={80} y={116} textAnchor="middle" fontSize={7.6} fontWeight={600} fill={FINE} fontFamily="system-ui, sans-serif">
        contacto seguro con la muestra
      </text>
    </svg>
  );
}

// ============================================================
// Vaso de precipitados con agua destilada (material básico)
// ============================================================
export function BeakerWaterArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} role="img" aria-label="Vaso de precipitados con agua destilada">
      <Defs uid="bw" />
      <Shadow uid="bw" cx={80} cy={104} rx={40} ry={5} />
      <path d="M46 28 L46 88 Q46 98 56 98 L104 98 Q114 98 114 88 L114 28" fill={`url(#p3glassbw)`} stroke={OUT} strokeWidth={2} strokeLinecap="round" />
      <path d="M50 56 L50 88 Q50 94 56 94 L104 94 Q110 94 110 88 L110 56" fill={`url(#p3waterbw)`} />
      <path d="M50 56 L110 56" stroke="#e0f2fe" strokeWidth={2} strokeLinecap="round" opacity={0.9} />
      <Gloss d="M54 34 L54 82" w={2.4} o={0.7} />
      {[30, 55, 80].map((y) => (
        <line key={y} x1={118} y1={y} x2={110} y2={y} stroke={OUT} strokeWidth={1.4} />
      ))}
      <text x={124} y={33} fontSize={7.6} fill={FINE} fontFamily="system-ui, sans-serif">250 mL</text>
      <text x={80} y={114} textAnchor="middle" fontSize={7.6} fontWeight={600} fill={FINE} fontFamily="system-ui, sans-serif">
        agua destilada · un vaso por metal
      </text>
    </svg>
  );
}

// ============================================================
// Escenas de técnica (apartado C) — 180×96 cada una
// ============================================================
function SceneHand({ x, y, withTweezers }: { x: number; y: number; withTweezers: boolean }) {
  return (
    <g>
      {/* brazo */}
      <path d={`M${x - 30} ${y + 26} Q${x - 12} ${y + 6} ${x + 2} ${y - 2}`} fill="none" stroke="#f0b27d" strokeWidth={9} strokeLinecap="round" />
      {/* mano / pinza */}
      {withTweezers ? (
        <g>
          <path d={`M${x + 2} ${y - 2} L${x + 16} ${y - 10}`} stroke="#8493a6" strokeWidth={4.6} strokeLinecap="round" />
          <path d={`M${x + 2} ${y - 6} L${x + 18} ${y - 2}`} stroke="#a5b1c2" strokeWidth={4.6} strokeLinecap="round" />
          <path d={`M${x + 17} ${y - 9} l5 -2 4 3 -3 4 -5 -1 z`} fill={`url(#p3metalvsc)`} stroke={OUT} strokeWidth={0.9} />
        </g>
      ) : (
        <g>
          <circle cx={x + 6} cy={y - 4} r={6.4} fill="#f0b27d" stroke="#c68a54" strokeWidth={1} />
          <circle cx={x + 13} cy={y - 9} r={5.6} fill="#f0b27d" stroke="#c68a54" strokeWidth={1} />
          <path d={`M${x + 6} ${y - 16} q7 -3 12 2`} fill="none" stroke="#f0b27d" strokeWidth={5} strokeLinecap="round" />
          <path d={`M${x + 5} ${y - 8} l8 -3 7 4 -3 6 -9 1.4 -5 -4 z`} fill={`url(#p3metalvsc)`} stroke={OUT} strokeWidth={0.9} />
        </g>
      )}
    </g>
  );
}

function SceneBeaker({ x, water, cloudy, flame }: { x: number; water: string; cloudy?: boolean; flame?: string }) {
  return (
    <g>
      <path d={`M${x} 44 L${x} 78 Q${x} 86 ${x + 7} 86 L${x + 36} 86 Q${x + 43} 86 ${x + 43} 78 L${x + 43} 44`} fill={`url(#p3glasssc)`} stroke={OUT} strokeWidth={1.8} strokeLinecap="round" />
      <path d={`M${x + 3} 58 L${x + 3} 78 Q${x + 3} 83 ${x + 8} 83 L${x + 35} 83 Q${x + 40} 83 ${x + 40} 78 L${x + 40} 58 Z`} fill={cloudy ? "#e8e4d8" : water} />
      {cloudy && (
        <g opacity={0.8}>
          {[14, 22, 30].map((dx, i) => (
            <circle key={dx} cx={x + dx} cy={66 + (i % 2) * 8} r={2.2} fill="#f5f0e1" stroke="#d6cfc0" strokeWidth={0.6} />
          ))}
        </g>
      )}
      {flame && (
        <g>
          <ellipse cx={x + 21.5} cy={52} rx={16} ry={13} fill={`url(#p3glow${flame === "lila" ? "Lilac" : "Amber"}sc)`} />
          <path d={`M${x + 15} 60 Q${x + 18} 44 ${x + 21.5} 38 Q${x + 25} 44 ${x + 28} 60 Q${x + 25} 65 ${x + 21.5} 65 Q${x + 18} 65 ${x + 15} 60 z`} fill={flame === "lila" ? "#c4b5fd" : "#fcd34d"} opacity={0.92} />
        </g>
      )}
    </g>
  );
}

function SceneFace({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={13} fill="#f0b27d" stroke="#c68a54" strokeWidth={1.1} />
      <path d={`M${x - 13} ${y - 3} q13 -14 26 0`} fill="#4a3728" />
      <circle cx={x - 5} cy={y - 1} r={1.7} fill="#1e293b" />
      <circle cx={x + 5} cy={y - 1} r={1.7} fill="#1e293b" />
      <path d={`M${x - 4} ${y + 7} q4 3 8 0`} fill="none" stroke="#8b5e3c" strokeWidth={1.2} strokeLinecap="round" />
    </g>
  );
}

export function P3SceneArt({ scene, className }: { scene: string; className?: string }) {
  return (
    <svg viewBox="0 0 180 96" className={className} role="img" aria-label={`Escena ${scene}`}>
      <Defs uid="sc" />
      {/* banca */}
      <rect x={0} y={82} width={180} height={14} fill="#e8eef4" />
      <line x1={0} y1={82.5} x2={180} y2={82.5} stroke="#b6c4d4" strokeWidth={1.4} />

      {scene === "pinza-ok" && (
        <g>
          <SceneBeaker x={104} water="#bfdcf0" />
          <Shadow uid="sc" cx={58} cy={82} rx={24} ry={3} />
          <rect x={40} y={76} width={38} height={6} rx={2} fill="#dbe4ee" stroke={OUT} strokeWidth={1} />
          <SceneHand x={62} y={38} withTweezers />
          <text x={90} y={16} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
            pinza metálica · sin contacto
          </text>
          <path d="M84 44 L106 62" stroke="#94a3b8" strokeWidth={1} strokeDasharray="2.6 2.2" />
        </g>
      )}
      {scene === "mano-bad" && (
        <g>
          <SceneBeaker x={104} water="#bfdcf0" />
          <SceneHand x={62} y={40} withTweezers={false} />
          <text x={90} y={16} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
            ¡ contacto de la piel con el metal !
          </text>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${52 + i * 8} ${26 - i * 3} l3 5 -5 1 3 4`} stroke="#dc2626" strokeWidth={1.6} fill="none" strokeLinecap="round" />
          ))}
        </g>
      )}
      {scene === "rostro-bad" && (
        <g>
          <SceneBeaker x={112} water="#bfdcf0" flame="lila" />
          <SceneFace x={52} y={38} />
          <text x={88} y={14} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
            ¡ rostro sobre el vaso con K !
          </text>
          <path d="M66 34 Q92 30 108 40" stroke="#dc2626" strokeWidth={1.5} strokeDasharray="3 2.4" fill="none" />
          <text x={176} y={30} textAnchor="end" fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">H₂ + chasquido</text>
        </g>
      )}
      {scene === "pieza-bad" && (
        <g>
          <SceneBeaker x={74} water="#bfdcf0" />
          <path d="M96 30 l11 -7 10 7 -4 9 -12 1.8 -6.5 -6 z" fill={`url(#p3metalvsc)`} stroke={OUT} strokeWidth={1.1} />
          <path d="M101 42 q6 8 3 14" fill="none" stroke="#94a3b8" strokeWidth={1.4} strokeDasharray="2.6 2" />
          <text x={90} y={16} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
            ¡ pieza grande · proyección !
          </text>
          <path d="M74 50 l-7 8 M78 48 l-2 9" stroke="#dc2626" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      )}
      {scene === "lateral-ok" && (
        <g>
          <SceneBeaker x={118} water="#bfdcf0" flame="amber" />
          <SceneFace x={44} y={44} />
          <path d="M31 38 h26 v6 h-26 z" fill="#a5d8ff" stroke={OUT} strokeWidth={1} opacity={0.9} />
          <text x={90} y={14} textAnchor="middle" fontSize={7.2} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
            observación lateral · lentes de seguridad
          </text>
          <line x1={58} y1={48} x2={112} y2={52} stroke="#16a34a" strokeWidth={1.3} strokeDasharray="3 2.2" />
          <text x={82} y={62} fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">≈ 30 cm</text>
        </g>
      )}
      {scene === "agua-bad" && (
        <g>
          <SceneBeaker x={112} water="#bfdcf0" cloudy />
          <SceneBeaker x={58} water="#cfe7f5" />
          <path d="M70 48 Q92 34 108 48" fill="none" stroke="#94a3b8" strokeWidth={1.3} strokeDasharray="2.8 2.2" />
          <path d="M96 22 l8 8 M104 22 l-8 8" stroke="#dc2626" strokeWidth={1.8} strokeLinecap="round" />
          <text x={90} y={14} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
            ¡ agua del ensayo anterior !
          </text>
          <text x={132} y={94} fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif" textAnchor="middle">NaOH disuelto</text>
        </g>
      )}
    </svg>
  );
}
