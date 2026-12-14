"use client";

// ============================================================
// P5 ART — Ilustraciones vectoriales de la Práctica 5
// (Reacciones químicas y sales).
// Nivel: ilustración científica profesional (tesis de maestría).
// Mismo lenguaje visual que LabArt/p2Art/p3Art/p4Art: degradados
// de vidrio y metal, brillos especulares, sombras de contacto,
// trazo #334155.
// ============================================================

import type { ReactElement } from "react";

const OUT = "#334155";
const FINE = "#64748b";

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`p5glass${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a9d7ef" stopOpacity="0.62" />
        <stop offset="0.16" stopColor="#eaf6fd" stopOpacity="0.34" />
        <stop offset="0.46" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="0.8" stopColor="#d5ecfa" stopOpacity="0.4" />
        <stop offset="1" stopColor="#8cc8e8" stopOpacity="0.62" />
      </linearGradient>
      <linearGradient id={`p5metalv${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e2e8f0" />
        <stop offset="0.45" stopColor="#b8c4d2" />
        <stop offset="1" stopColor="#8493a6" />
      </linearGradient>
      <linearGradient id={`p5brass${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f5d99b" />
        <stop offset="0.45" stopColor="#d9a94e" />
        <stop offset="1" stopColor="#a97c2f" />
      </linearGradient>
      <linearGradient id={`p5wood${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d8c9ab" />
        <stop offset="1" stopColor="#b3a184" />
      </linearGradient>
      <radialGradient id={`p5shade${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#1e293b" stopOpacity="0.16" />
        <stop offset="1" stopColor="#1e293b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`p5flame${uid}`} cx="0.5" cy="0.85" r="0.85">
        <stop offset="0" stopColor="#93c5fd" stopOpacity="0.9" />
        <stop offset="0.55" stopColor="#3b82f6" stopOpacity="0.55" />
        <stop offset="1" stopColor="#2563eb" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`p5white${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.98" />
        <stop offset="0.4" stopColor="#fefce8" stopOpacity="0.6" />
        <stop offset="1" stopColor="#fef9c3" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`p5mg${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#f1f5f9" />
        <stop offset="1" stopColor="#94a3b8" />
      </radialGradient>
      <radialGradient id={`p5cu${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#fdba74" />
        <stop offset="1" stopColor="#c2410c" />
      </radialGradient>
      <radialGradient id={`p5s${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#fef08a" />
        <stop offset="1" stopColor="#ca8a04" />
      </radialGradient>
      <radialGradient id={`p5ag${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#f8fafc" />
        <stop offset="1" stopColor="#94a3b8" />
      </radialGradient>
      <radialGradient id={`p5cl${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#d1fae5" />
        <stop offset="1" stopColor="#6ee7b7" />
      </radialGradient>
      <radialGradient id={`p5o${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#fecaca" />
        <stop offset="1" stopColor="#f87171" />
      </radialGradient>
    </defs>
  );
}

const Shadow = ({ uid, cx, cy, rx, ry = 4 }: { uid: string; cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#p5shade${uid})`} />
);

const Gloss = ({ d, w = 2, o = 0.65 }: { d: string; w?: number; o?: number }) => (
  <path d={d} fill="none" stroke="#ffffff" strokeWidth={w} strokeLinecap="round" opacity={o} />
);

/** Etiqueta con línea guía */
function Leader({ x1, y1, x2, y2, tx, text, color = "#334155", anchor = "start" }: { x1: number; y1: number; x2: number; y2: number; tx: number; text: string; color?: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={FINE} strokeWidth={0.9} strokeDasharray="2.5 2.5" />
      <text x={tx} y={y2 + 3.2} textAnchor={anchor} fontSize={9} fontWeight={600} fill={color} fontFamily="system-ui, sans-serif">
        {text}
      </text>
    </g>
  );
}

/** Tubo de ensayo reutilizable con contenido */
function Tube({
  uid,
  x,
  y,
  fill,
  h,
  label,
  sub,
  precip,
}: {
  uid: string;
  x: number;
  y: number;
  fill: string;
  h: number;
  label: string;
  sub?: string;
  precip?: boolean;
}) {
  const w = 26;
  return (
    <g>
      <rect x={x - w / 2} y={y - h} width={w} height={h} rx={4} fill={`url(#p5glass${uid})`} stroke={OUT} strokeWidth={1.5} />
      {h > 6 && (
        <path
          d={`M ${x - w / 2 + 1.4} ${y - h + 1.4} h ${w - 2.8} v ${h - 8} q 0 6.5 -${(w - 2.8) / 2} 6.5 q -${(w - 2.8) / 2} 0 -${(w - 2.8) / 2} -6.5 Z`}
          fill={fill}
          opacity={0.92}
        />
      )}
      {precip &&
        Array.from({ length: 9 }).map((_, i) => (
          <circle key={i} cx={x - 9 + (i % 5) * 4.6} cy={y - 4 - Math.floor(i / 5) * 5.5} r={1.7} fill="#0ea5e9" opacity={0.85} />
        ))}
      <Gloss d={`M ${x - w / 2 + 4.5} ${y - h + 6} v ${h - 18}`} w={1.8} o={0.7} />
      <text x={x} y={y + 14} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">
        {label}
      </text>
      {sub && (
        <text x={x} y={y + 24} textAnchor="middle" fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">
          {sub}
        </text>
      )}
    </g>
  );
}

// ============================================================
// TIPOS DE REACCIÓN — panel comparativo de 4 esquemas
// ============================================================
export function TypesArt({ className }: { className?: string }) {
  const uid = "ty";
  const atom = (x: number, y: number, r: number, grad: string, label: string) => (
    <g>
      <circle cx={x} cy={y} r={r} fill={`url(#p5${grad}${uid})`} stroke={OUT} strokeWidth={1.3} />
      <text x={x} y={y + 3.4} textAnchor="middle" fontSize={10} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">
        {label}
      </text>
    </g>
  );
  const arrow = (x: number, y: number) => (
    <g>
      <line x1={x} y1={y} x2={x + 26} y2={y} stroke={OUT} strokeWidth={1.6} markerEnd="url(#p5arr)" />
      <path d={`M ${x + 26} ${y} l -5 -3 v 6 Z`} fill={OUT} />
    </g>
  );
  const plus = (x: number, y: number) => (
    <text x={x} y={y + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill={FINE} fontFamily="system-ui, sans-serif">
      +
    </text>
  );
  const panel = (ox: number, title: string, equation: string, example: string) => (
    <g transform={`translate(${ox},0)`}>
      <rect x={0} y={0} width={150} height={196} rx={10} fill="#ffffff" stroke="#e2e8f0" />
      <text x={75} y={20} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#0f172a" fontFamily="system-ui, sans-serif">
        {title}
      </text>
      <text x={75} y={34} textAnchor="middle" fontSize={8} fill={FINE} fontFamily="system-ui, sans-serif">
        {equation}
      </text>
      {example && (
        <text x={75} y={184} textAnchor="middle" fontSize={8} fontWeight={600} fill="#047857" fontFamily="system-ui, sans-serif">
          {example}
        </text>
      )}
    </g>
  );
  return (
    <svg viewBox="0 0 640 220" className={className} role="img" aria-label="Los cuatro tipos de reacciones inorgánicas esquematizados con esferas">
      <Defs uid={uid} />
      {panel(0, "Combinación", "A + B → AB", "2 Mg + O₂ → 2 MgO · Zn + S → ZnS")}
      <g transform="translate(18,78)">
        {atom(14, 14, 13, "mg", "A")}
        {plus(40, 14)}
        {atom(64, 14, 13, "s", "B")}
        {arrow(92, 14)}
        {atom(132, 14, 14, "cu", "AB")}
      </g>
      {panel(160, "Descomposición", "AB → A + B", "2 H₂O → 2 H₂ + O₂ (electrólisis)")}
      <g transform="translate(178,78)">
        {atom(16, 14, 14, "cu", "AB")}
        {arrow(44, 14)}
        {atom(86, 14, 13, "mg", "A")}
        {plus(112, 14)}
        {atom(136, 14, 13, "s", "B")}
      </g>
      {panel(320, "Sustitución simple", "A + BC → AC + B", "2 AgNO₃ + Cu → Cu(NO₃)₂ + 2 Ag")}
      <g transform="translate(338,78)">
        {atom(12, 14, 13, "mg", "A")}
        {plus(38, 14)}
        <circle cx={62} cy={14} r={11} fill={`url(#p5cu${uid})`} stroke={OUT} strokeWidth={1.3} />
        <text x={62} y={17.4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">B</text>
        <circle cx={84} cy={14} r={11} fill={`url(#p5s${uid})`} stroke={OUT} strokeWidth={1.3} />
        <text x={84} y={17.4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">C</text>
        {arrow(104, 14)}
        {atom(132, 4, 11, "cu", "A")}
        <circle cx={132} cy={26} r={11} fill={`url(#p5s${uid})`} stroke={OUT} strokeWidth={1.3} />
        <text x={132} y={29.4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">C</text>
        <text x={152} y={18} fontSize={10} fontWeight={700} fill={FINE} fontFamily="system-ui, sans-serif">+ B</text>
      </g>
      {panel(480, "Doble sustitución", "AB + CD → AD + CB", "CuSO₄ + 2 NaOH → Cu(OH)₂↓ + Na₂SO₄")}
      <g transform="translate(498,78)">
        {atom(14, 8, 10.5, "cu", "A")}
        <circle cx={14} cy={30} r={10.5} fill={`url(#p5s${uid})`} stroke={OUT} strokeWidth={1.3} />
        <text x={14} y={33.4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">B</text>
        {plus(36, 20)}
        <circle cx={58} cy={8} r={10.5} fill={`url(#p5ag${uid})`} stroke={OUT} strokeWidth={1.3} />
        <text x={58} y={11.4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">C</text>
        <circle cx={58} cy={30} r={10.5} fill={`url(#p5mg${uid})`} stroke={OUT} strokeWidth={1.3} />
        <text x={58} y={33.4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">D</text>
        {arrow(78, 20)}
        {atom(104, 8, 10.5, "cu", "A")}
        <circle cx={104} cy={30} r={10.5} fill={`url(#p5mg${uid})`} stroke={OUT} strokeWidth={1.3} />
        <text x={104} y={33.4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">D</text>
        {plus(126, 20)}
        <circle cx={140} cy={19} r={10.5} fill={`url(#p5ag${uid})`} stroke={OUT} strokeWidth={1.3} />
        <text x={140} y={22.4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">C</text>
        <circle cx={140} cy={41} r={10.5} fill={`url(#p5s${uid})`} stroke={OUT} strokeWidth={1.3} />
        <text x={140} y={44.4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">B</text>
      </g>
      <line x1={0} y1={206} x2={640} y2={206} stroke="#e2e8f0" strokeWidth={1} />
      <text x={320} y={218} textAnchor="middle" fontSize={8.4} fill={FINE} fontFamily="system-ui, sans-serif">
        La práctica 5 reproduce los cuatro tipos: síntesis (ensayos 1 y 5), doble sustitución (2 y 3) y sustitución simple (ensayo 4)
      </text>
    </svg>
  );
}

// ============================================================
// SAL · HIDRÓXIDO · ÓXIDO — tríptico molecular
// ============================================================
export function SaltHydroxideOxideArt({ className }: { className?: string }) {
  const uid = "sho";
  const ion = (x: number, y: number, r: number, grad: string, label: string, fs = 10) => (
    <g>
      <circle cx={x} cy={y} r={r} fill={`url(#p5${grad}${uid})`} stroke={OUT} strokeWidth={1.4} />
      <text x={x} y={y + 3.4} textAnchor="middle" fontSize={fs} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">
        {label}
      </text>
    </g>
  );
  const card = (ox: number, title: string, sub: string) => (
    <g transform={`translate(${ox},0)`}>
      <rect x={0} y={0} width={200} height={168} rx={10} fill="#ffffff" stroke="#e2e8f0" />
      <text x={100} y={19} textAnchor="middle" fontSize={11} fontWeight={800} fill="#0f172a" fontFamily="system-ui, sans-serif">
        {title}
      </text>
      <text x={100} y={32} textAnchor="middle" fontSize={7.8} fill={FINE} fontFamily="system-ui, sans-serif">
        {sub}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 640 190" className={className} role="img" aria-label="Comparación estructural de sal, hidróxido y óxido">
      <Defs uid={uid} />
      {card(0, "SAL — NaCl", "catión metálico + anión de un ácido")}
      <g transform="translate(24,48)">
        {ion(14, 14, 15, "mg", "Na⁺")}
        {ion(58, 14, 15, "cl", "Cl⁻")}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={94 + c * 17 + (r % 2) * 8.5} y={2 + r * 17} width={13} height={13} rx={2} fill={c === r ? "#cbd5e1" : "#94a3b8"} stroke={OUT} strokeWidth={0.8} opacity={0.9} />
          ))
        )}
        <text x={136} y={62} textAnchor="middle" fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">
          red cristalina
        </text>
        <line x1={29} y1={14} x2={43} y2={14} stroke="#ef4444" strokeWidth={1.6} strokeDasharray="3 2.5" />
      </g>
      <text x={100} y={158} textAnchor="middle" fontSize={8} fontWeight={600} fill="#047857" fontFamily="system-ui, sans-serif">
        Na₂SO₄, BaSO₄, Cu(NO₃)₂ y ZnS del manual
      </text>
      {card(220, "HIDRÓXIDO — Mg(OH)₂", "catión metálico + ion OH⁻ (básico)")}
      <g transform="translate(244,48)">
        {ion(16, 18, 16, "mg", "Mg²⁺")}
        {ion(66, 6, 13, "cl", "OH⁻", 8.4)}
        {ion(66, 32, 13, "cl", "OH⁻", 8.4)}
        <line x1={32} y1={12} x2={52} y2={7} stroke="#ef4444" strokeWidth={1.6} strokeDasharray="3 2.5" />
        <line x1={32} y1={24} x2={52} y2={31} stroke="#ef4444" strokeWidth={1.6} strokeDasharray="3 2.5" />
        <circle cx={92} cy={14} r={6} fill="#f9a8d4" opacity={0.75} />
        <text x={104} y={17} fontSize={8} fontWeight={600} fill="#be185d" fontFamily="system-ui, sans-serif">
          fenolftaleína rosa
        </text>
      </g>
      <text x={320} y={158} textAnchor="middle" fontSize={8} fontWeight={600} fill="#047857" fontFamily="system-ui, sans-serif">
        Mg(OH)₂ formado en el ensayo 1 del manual
      </text>
      {card(440, "ÓXIDO — MgO", "elemento + oxígeno (combinación)")}
      <g transform="translate(464,48)">
        {ion(18, 18, 16, "mg", "Mg²⁺")}
        {ion(64, 18, 16, "o", "O²⁻")}
        <line x1={34} y1={18} x2={48} y2={18} stroke="#ef4444" strokeWidth={1.6} strokeDasharray="3 2.5" />
        <path d="M 96 30 q 10 -22 22 -2 q 8 14 -8 16 q -16 2 -14 -14 Z" fill={`url(#p5flame${uid})`} stroke={FINE} strokeWidth={1} />
        <text x={107} y={60} textAnchor="middle" fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">
          nace en la flama
        </text>
      </g>
      <text x={540} y={158} textAnchor="middle" fontSize={8} fontWeight={600} fill="#047857" fontFamily="system-ui, sans-serif">
        MgO obtenido al quemar la cinta
      </text>
    </svg>
  );
}

// ============================================================
// MECHERO BUNSEN — zonas de la flama
// ============================================================
export function BunsenZonesArt({ className }: { className?: string }) {
  const uid = "bz";
  return (
    <svg viewBox="0 0 300 300" className={className} role="img" aria-label="Mechero Bunsen con las zonas de la flama: reducción, oxidación y punta">
      <Defs uid={uid} />
      <Shadow uid={uid} cx={130} cy={272} rx={62} ry={7} />
      {/* base y tubo */}
      <ellipse cx={130} cy={264} rx={54} ry={12} fill={`url(#p5metalv${uid})`} stroke={OUT} strokeWidth={1.6} />
      <rect x={118} y={182} width={24} height={80} fill={`url(#p5metalv${uid})`} stroke={OUT} strokeWidth={1.5} />
      <rect x={113} y={252} width={34} height={12} rx={3} fill="#9aa6b5" stroke={OUT} strokeWidth={1.3} />
      <circle cx={155} cy={250} r={7} fill={`url(#p5brass${uid})`} stroke={OUT} strokeWidth={1.2} />
      <text x={178} y={254} fontSize={7.6} fill={FINE} fontFamily="system-ui, sans-serif">collar de aire</text>
      {/* manguera */}
      <path d="M 118 258 C 70 262 48 246 40 224" fill="none" stroke="#57534e" strokeWidth={5.5} strokeLinecap="round" />
      {/* flama: cono exterior (oxidación) + cono interior (reducción) */}
      <path d="M 130 182 C 112 150 112 122 130 96 C 148 122 148 150 130 182 Z" fill={`url(#p5flame${uid})`} stroke="#2563eb" strokeWidth={1} strokeOpacity={0.55} />
      <path d="M 130 182 C 122 164 122 148 130 132 C 138 148 138 164 130 182 Z" fill="#93c5fd" opacity={0.8} />
      <circle cx={130} cy={96} r={4} fill="#dbeafe" />
      <Leader x1={143} y1={116} x2={196} y2={98} tx={200} text="zona de oxidación" color="#1d4ed8" />
      <text x={200} y={108} fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif">exterior azul · la más caliente</text>
      <Leader x1={120} y1={158} x2={54} y2={150} tx={8} text="zona de reducción" color="#475569" anchor="start" />
      <Leader x1={130} y1={96} x2={196} y2={62} tx={200} text="punta (≈1500 °C)" color="#0f172a" />
      {/* flechas de oxígeno (entrada de aire) */}
      {[0, 1, 2].map((i) => (
        <text key={i} x={192} y={172 + i * 16} fontSize={9} fontWeight={700} fill="#1d4ed8" fontFamily="system-ui, sans-serif">
          O₂ →
        </text>
      ))}
      <text x={150} y={292} textAnchor="middle" fontSize={8.2} fill={FINE} fontFamily="system-ui, sans-serif">
        La cucharilla con Zn + S se calienta en la zona de oxidación (manual, ensayo 5)
      </text>
    </svg>
  );
}

// ============================================================
// PINZAS PARA CRISOL con cinta de magnesio
// ============================================================
export function CrucibleTongsArt({ className }: { className?: string }) {
  const uid = "ct";
  return (
    <svg viewBox="0 0 300 210" className={className} role="img" aria-label="Pinzas para crisol sujetando una cinta de magnesio sobre la flama">
      <Defs uid={uid} />
      <Shadow uid={uid} cx={150} cy={196} rx={90} ry={5} />
      {/* pinzas */}
      <path d="M 58 178 C 96 150 132 108 158 62" fill="none" stroke={`url(#p5metalv${uid})`} strokeWidth={7} strokeLinecap="round" />
      <path d="M 92 188 C 126 164 156 126 172 62" fill="none" stroke={`url(#p5metalv${uid})`} strokeWidth={7} strokeLinecap="round" />
      <circle cx={75} cy={182} r={5} fill="#64748b" stroke={OUT} strokeWidth={1} />
      {/* cinta de Mg (zigzag) */}
      <path d="M 158 62 L 170 54 L 180 62 L 192 54 L 202 62" fill="none" stroke="#e2e8f0" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      <text x={226} y={44} fontSize={8} fontWeight={700} fill="#475569" fontFamily="system-ui, sans-serif">cinta de Mg</text>
      <line x1={222} y1={41} x2={206} y2={54} stroke={FINE} strokeWidth={0.8} strokeDasharray="2 2" />
      {/* flama pequeña abajo */}
      <path d="M 172 178 C 160 160 160 146 172 130 C 184 146 184 160 172 178 Z" fill={`url(#p5flame${uid})`} stroke="#2563eb" strokeWidth={0.8} strokeOpacity={0.5} />
      <path d="M 172 178 C 168 168 168 158 172 150 C 176 158 176 168 172 178 Z" fill="#93c5fd" opacity={0.85} />
      <Leader x1={180} y1={140} x2={228} y2={124} tx={232} text="zona de oxidación" color="#1d4ed8" />
      <text x={150} y={206} textAnchor="middle" fontSize={8.2} fill={FINE} fontFamily="system-ui, sans-serif">
        Nunca con la mano: la combustión del Mg es muy exotérmica
      </text>
    </svg>
  );
}

// ============================================================
// CUCHARILLA DE COMBUSTIÓN con mezcla Zn + S
// ============================================================
export function CombustionSpoonArt({ className }: { className?: string }) {
  const uid = "cs";
  return (
    <svg viewBox="0 0 300 190" className={className} role="img" aria-label="Cucharilla de combustión con la mezcla de zinc y azufre">
      <Defs uid={uid} />
      <Shadow uid={uid} cx={150} cy={172} rx={80} ry={5} />
      {/* mango */}
      <line x1={36} y1={150} x2={182} y2={78} stroke={`url(#p5metalv${uid})`} strokeWidth={6.5} strokeLinecap="round" />
      <rect x={24} y={144} width={26} height={11} rx={5} fill={`url(#p5wood${uid})`} stroke={OUT} strokeWidth={1.2} />
      {/* cuchara */}
      <path d="M 182 78 C 186 62 206 52 224 58 C 240 64 244 82 232 92 C 220 100 196 96 182 78 Z" fill={`url(#p5metalv${uid})`} stroke={OUT} strokeWidth={1.5} />
      {/* mezcla */}
      <path d="M 190 80 C 196 70 214 64 226 70 C 234 75 234 84 226 88 C 214 92 198 88 190 80 Z" fill="#e7e5e4" />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={196 + (i % 7) * 5} cy={72 + Math.floor(i / 7) * 8} r={2.3} fill={(i % 3 === 0 ? `url(#p5s${uid})` : `url(#p5mg${uid})`)} stroke="#57534e" strokeWidth={0.5} />
      ))}
      <Leader x1={228} y1={54} x2={252} y2={38} tx={256} text="Zn (gris) + S (amarillo)" color="#0f172a" />
      <text x={256} y={48} fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif">mezcla en proporción 1 : 1</text>
      <text x={150} y={184} textAnchor="middle" fontSize={8.2} fill={FINE} fontFamily="system-ui, sans-serif">
        Al calentarla en la zona de oxidación reacciona con destello: Zn + S → ZnS
      </text>
    </svg>
  );
}

// ============================================================
// GRADILLA con tubos de ensayo
// ============================================================
export function RackArt({ className }: { className?: string }) {
  const uid = "rk";
  const tubes: { x: number; fill: string; h: number; label: string; precip?: boolean }[] = [
    { x: 96, fill: "#f9a8d4", h: 44, label: "Mg(OH)₂", precip: false },
    { x: 150, fill: "#7dd3fc", h: 52, label: "Cu(OH)₂", precip: true },
    { x: 204, fill: "#f1f5f9", h: 48, label: "BaSO₄", precip: false },
  ];
  return (
    <svg viewBox="0 0 300 210" className={className} role="img" aria-label="Gradilla de madera con tres tubos de ensayo y sus productos">
      <Defs uid={uid} />
      <Shadow uid={uid} cx={150} cy={192} rx={105} ry={6} />
      {tubes.map((t) => (
        <g key={t.x}>
          <rect x={t.x - 14} y={44} width={28} height={116} rx={4} fill={`url(#p5glass${uid})`} stroke={OUT} strokeWidth={1.4} />
          <path d={`M ${t.x - 12.6} ${160 - t.h} h 25.2 v ${t.h - 7} q 0 7 -12.6 7 q -12.6 0 -12.6 -7 Z`} fill={t.fill} opacity={0.92} />
          {t.precip &&
            Array.from({ length: 10 }).map((_, i) => (
              <circle key={i} cx={t.x - 9 + (i % 5) * 4.6} cy={150 - Math.floor(i / 5) * 6} r={1.8} fill="#0ea5e9" opacity={0.85} />
            ))}
          <Gloss d={`M ${t.x - 9} 54 v 90`} w={1.7} o={0.7} />
        </g>
      ))}
      {/* cuerpo de la gradilla */}
      <rect x={64} y={96} width={172} height={22} rx={4} fill={`url(#p5wood${uid})`} stroke={OUT} strokeWidth={1.5} />
      <rect x={64} y={152} width={172} height={30} rx={4} fill={`url(#p5wood${uid})`} stroke={OUT} strokeWidth={1.5} />
      {[96, 150, 204].map((x) => (
        <circle key={x} cx={x} cy={107} r={8} fill="#8b7355" stroke={OUT} strokeWidth={1} opacity={0.55} />
      ))}
      <text x={96} y={196} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#7c2d92" fontFamily="system-ui, sans-serif" opacity={0.9}>rosa</text>
      <text x={150} y={196} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#0369a1" fontFamily="system-ui, sans-serif">azul gelatinoso</text>
      <text x={204} y={196} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#475569" fontFamily="system-ui, sans-serif">blanco lechoso</text>
      <text x={150} y={206} textAnchor="middle" fontSize={7.8} fill={FINE} fontFamily="system-ui, sans-serif">
        Gradilla: sostiene los tubos y evita volcaduras
      </text>
    </svg>
  );
}

// ============================================================
// ESCENAS del procedimiento (correcto / incorrecto)
// ============================================================
const sceneUid = "sc";
function SceneDefs() {
  return <Defs uid={sceneUid} />;
}
function SceneTube({ x, y, fill, h, tilt = 0, w = 30 }: { x: number; y: number; fill: string; h: number; tilt?: number; w?: number }) {
  return (
    <g transform={`rotate(${tilt} ${x} ${y})`}>
      <rect x={x - w / 2} y={y - h} width={w} height={h} rx={4.5} fill={`url(#p5glass${sceneUid})`} stroke={OUT} strokeWidth={1.5} />
      {h > 8 && (
        <path
          d={`M ${x - w / 2 + 1.6} ${y - h + 1.6} h ${w - 3.2} v ${h - 9} q 0 7.4 -${(w - 3.2) / 2} 7.4 q -${(w - 3.2) / 2} 0 -${(w - 3.2) / 2} -7.4 Z`}
          fill={fill}
          opacity={0.92}
        />
      )}
      <Gloss d={`M ${x - w / 2 + 5} ${y - h + 7} v ${h - 20}`} w={2} o={0.7} />
    </g>
  );
}
function SceneFlame({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M 0 0 C -16 -30 -16 -56 0 -80 C 16 -56 16 -30 0 0 Z" fill={`url(#p5flame${sceneUid})`} stroke="#2563eb" strokeWidth={0.9} strokeOpacity={0.5} />
      <path d="M 0 0 C -7 -17 -7 -32 0 -46 C 7 -32 7 -17 0 0 Z" fill="#93c5fd" opacity={0.8} />
    </g>
  );
}
function SceneBunsen({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={44} ry={9} fill={`url(#p5metalv${sceneUid})`} stroke={OUT} strokeWidth={1.4} />
      <rect x={-10} y={-62} width={20} height={62} fill={`url(#p5metalv${sceneUid})`} stroke={OUT} strokeWidth={1.3} />
      <rect x={-14} y={-8} width={28} height={9} rx={2.5} fill="#9aa6b5" stroke={OUT} strokeWidth={1.1} />
    </g>
  );
}
function Head({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r={15} fill="#fde9d9" stroke={OUT} strokeWidth={1.4} />
      <path d="M -15 -2 A 15 15 0 0 1 15 -2 L 12 -14 A 14 10 0 0 0 -12 -14 Z" fill="#4b3832" />
      <circle cx={-5} cy={2} r={2.2} fill="#1e293b" />
      <circle cx={5} cy={2} r={2.2} fill="#1e293b" />
    </g>
  );
}

const SCENES: Record<string, ReactElement> = {
  "mirar-flama-bad": (
    <svg viewBox="0 0 320 190" role="img" aria-label="Incorrecto: mirar directamente la flama blanca del magnesio">
      <SceneDefs />
      <rect width={320} height={190} fill="#fffbeb" rx={8} />
      <SceneBunsen x={90} y={162} />
      <SceneFlame x={90} y={106} s={1.05} />
      {/* resplandor blanco intenso */}
      <circle cx={90} cy={64} r={44} fill={`url(#p5white${sceneUid})`} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1={90 + 30 * Math.cos((a * Math.PI) / 180)} y1={64 + 30 * Math.sin((a * Math.PI) / 180)} x2={90 + 42 * Math.cos((a * Math.PI) / 180)} y2={64 + 42 * Math.sin((a * Math.PI) / 180)} stroke="#fde047" strokeWidth={2.4} strokeLinecap="round" />
      ))}
      {/* alumno mirando de frente */}
      <Head x={250} y={78} />
      <path d="M 236 96 C 240 130 260 130 264 96" fill="#334155" opacity={0.9} />
      <text x={250} y={160} textAnchor="middle" fontSize={9} fontWeight={700} fill="#991b1b" fontFamily="system-ui, sans-serif">
        ¡radiación UV daña la retina!
      </text>
    </svg>
  ),
  "pinzas-crisol-ok": (
    <svg viewBox="0 0 320 190" role="img" aria-label="Correcto: cinta de magnesio sujetada con pinzas para crisol">
      <SceneDefs />
      <rect width={320} height={190} fill="#f0fdf4" rx={8} />
      <SceneBunsen x={110} y={162} />
      <SceneFlame x={110} y={112} s={1} />
      {/* pinzas + cinta */}
      <path d="M 210 158 C 180 128 156 96 142 60" fill="none" stroke={`url(#p5metalv${sceneUid})`} strokeWidth={6} strokeLinecap="round" />
      <path d="M 232 150 C 202 124 178 96 158 60" fill="none" stroke={`url(#p5metalv${sceneUid})`} strokeWidth={6} strokeLinecap="round" />
      <path d="M 142 60 L 154 52 L 164 60 L 176 52 L 186 60" fill="none" stroke="#f8fafc" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <text x={252} y={44} fontSize={8} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">pinzas para crisol</text>
      <line x1={248} y1={41} x2={192} y2={54} stroke={FINE} strokeWidth={0.8} strokeDasharray="2 2" />
    </svg>
  ),
  "residuos-tubo-ok": (
    <svg viewBox="0 0 320 190" role="img" aria-label="Correcto: residuos de MgO en tubo con agua y fenolftaleína">
      <SceneDefs />
      <rect width={320} height={190} fill="#f0fdf4" rx={8} />
      <SceneTube x={130} y={168} fill="#f9a8d4" h={104} w={44} />
      {/* residuos blancos */}
      {Array.from({ length: 9 }).map((_, i) => (
        <circle key={i} cx={116 + (i % 5) * 7.5} cy={158 - Math.floor(i / 5) * 6} r={3.4} fill="#f1f5f9" stroke="#94a3b8" strokeWidth={0.7} />
      ))}
      {/* gotero */}
      <rect x={218} y={40} width={13} height={62} rx={6} fill={`url(#p5glass${sceneUid})`} stroke={OUT} strokeWidth={1.3} />
      <path d="M 224.5 102 L 224.5 122" stroke="#f472b6" strokeWidth={4} strokeLinecap="round" />
      <circle cx={224.5} cy={132} r={4.5} fill="#f472b6" stroke="#be185d" strokeWidth={0.8} />
      <text x={224} y={30} textAnchor="middle" fontSize={8} fontWeight={700} fill="#be185d" fontFamily="system-ui, sans-serif">fenolftaleína</text>
      <text x={130} y={186} textAnchor="middle" fontSize={7.8} fill={FINE} fontFamily="system-ui, sans-serif">MgO + 5 mL H₂O + 1 gota → rosa (Mg(OH)₂)</text>
    </svg>
  ),
  "orden-bad": (
    <svg viewBox="0 0 320 190" role="img" aria-label="Incorrecto: verter el NaOH antes que el sulfato cúprico">
      <SceneDefs />
      <rect width={320} height={190} fill="#fef2f2" rx={8} />
      {/* tubo vacío con NaOH vertiéndose primero */}
      <SceneTube x={120} y={168} fill="#e2e8f0" h={38} w={44} />
      <g transform="rotate(38 214 76)">
        <rect x={200} y={22} width={28} height={104} rx={5} fill={`url(#p5glass${sceneUid})`} stroke={OUT} strokeWidth={1.4} />
        <path d="M 202 60 h 24 v 58 q 0 7 -12 7 q -12 0 -12 -7 Z" fill="#e2e8f0" opacity={0.9} />
      </g>
      <path d="M 226 116 C 210 128 176 130 142 130" fill="none" stroke="#cbd5e1" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
      <text x={232} y={18} textAnchor="middle" fontSize={8.4} fontWeight={800} fill="#991b1b" fontFamily="system-ui, sans-serif">1º NaOH primero (orden incorrecto)</text>
      <text x={62} y={40} textAnchor="middle" fontSize={8.4} fontWeight={800} fill="#991b1b" fontFamily="system-ui, sans-serif">CuSO₄ al final</text>
      <text x={62} y={52} textAnchor="middle" fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif">(el manual: 1º CuSO₄ 2 mL,</text>
      <text x={62} y={61} textAnchor="middle" fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif">después NaOH 1 mL)</text>
    </svg>
  ),
  "agno-bad": (
    <svg viewBox="0 0 320 190" role="img" aria-label="Incorrecto: tocar la solución de nitrato de plata con el dedo">
      <SceneDefs />
      <rect width={320} height={190} fill="#fef2f2" rx={8} />
      <SceneTube x={130} y={168} fill="#f1f5f9" h={100} w={44} tilt={24} />
      {/* dedo */}
      <path d="M 216 92 C 232 88 244 96 246 108 C 248 120 238 128 226 126 C 216 124 210 114 212 104 Z" fill="#fde9d9" stroke={OUT} strokeWidth={1.3} />
      <circle cx={228} cy={112} r={5.5} fill="#44403c" />
      <circle cx={233} cy={118} r={3} fill="#44403c" opacity={0.7} />
      <text x={256} y={142} textAnchor="middle" fontSize={7.6} fontWeight={700} fill="#991b1b" fontFamily="system-ui, sans-serif">manchas de Ag</text>
      <text x={160} y={186} textAnchor="middle" fontSize={7.8} fill={FINE} fontFamily="system-ui, sans-serif">AgNO₃ se reduce a plata metálica sobre la piel</text>
    </svg>
  ),
  "zona-ok": (
    <svg viewBox="0 0 320 190" role="img" aria-label="Correcto: cucharilla de combustión en la zona de oxidación">
      <SceneDefs />
      <rect width={320} height={190} fill="#f0fdf4" rx={8} />
      <SceneBunsen x={120} y={162} />
      <SceneFlame x={120} y={110} s={1.05} />
      {/* cucharilla dentro del cono exterior */}
      <line x1={226} y1={148} x2={136} y2={78} stroke={`url(#p5metalv${sceneUid})`} strokeWidth={5.5} strokeLinecap="round" />
      <path d="M 136 78 C 138 66 152 60 164 66 C 174 71 174 82 164 87 C 152 91 140 86 136 78 Z" fill={`url(#p5metalv${sceneUid})`} stroke={OUT} strokeWidth={1.2} />
      {Array.from({ length: 8 }).map((_, i) => (
        <circle key={i} cx={142 + (i % 4) * 7} cy={70 + Math.floor(i / 4) * 8} r={2.2} fill={i % 2 ? `url(#p5s${sceneUid})` : `url(#p5mg${sceneUid})`} stroke="#57534e" strokeWidth={0.5} />
      ))}
      <text x={236} y={96} textAnchor="middle" fontSize={8.2} fontWeight={700} fill="#1d4ed8" fontFamily="system-ui, sans-serif">cono azul exterior</text>
      <text x={236} y={106} textAnchor="middle" fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif">zona de oxidación</text>
    </svg>
  ),
};

export function P5SceneArt({ scene, className }: { scene: string; className?: string }) {
  return (
    <svg viewBox="0 0 320 190" className={className} role="img">
      {SCENES[scene] ?? SCENES["pinzas-crisol-ok"]}
    </svg>
  );
}
