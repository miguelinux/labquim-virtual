"use client";

// ============================================================
// P2 ART — Ilustraciones vectoriales de la Práctica 2
// (Espectros de emisión · color de la llama).
// Nivel: ilustración científica profesional (tesis de maestría).
// Mismo lenguaje visual que LabArt: degradados de vidrio/metal,
// brillos especulares, sombras de contacto y trazos #334155.
// ============================================================

import { HYDROGEN_SERIES, wavelengthToRGB } from "@/lib/chemistry/spectra";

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
      <linearGradient id={`p2glass${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a9d7ef" stopOpacity="0.62" />
        <stop offset="0.16" stopColor="#eaf6fd" stopOpacity="0.34" />
        <stop offset="0.46" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="0.8" stopColor="#d5ecfa" stopOpacity="0.4" />
        <stop offset="1" stopColor="#8cc8e8" stopOpacity="0.62" />
      </linearGradient>
      <linearGradient id={`p2acid${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eef7d8" stopOpacity="0.85" />
        <stop offset="1" stopColor="#c7dc8e" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id={`p2metal${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4d5d74" />
        <stop offset="0.28" stopColor="#b7c3d2" />
        <stop offset="0.52" stopColor="#eaeff5" />
        <stop offset="0.78" stopColor="#8c9cb1" />
        <stop offset="1" stopColor="#46566c" />
      </linearGradient>
      <linearGradient id={`p2metalv${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#aebbc9" />
        <stop offset="1" stopColor="#5b6b80" />
      </linearGradient>
      {/* mango del asa (baquelita) */}
      <linearGradient id={`p2handle${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5a5f6b" />
        <stop offset="0.4" stopColor="#2e3340" />
        <stop offset="1" stopColor="#191d26" />
      </linearGradient>
      <radialGradient id={`p2porc${uid}`} cx="0.38" cy="0.28" r="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.65" stopColor="#f3f6f9" />
        <stop offset="1" stopColor="#c9d3de" />
      </radialGradient>
      <radialGradient id={`p2shade${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#1e293b" stopOpacity="0.18" />
        <stop offset="1" stopColor="#1e293b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`p2nucleus${uid}`} cx="0.35" cy="0.32" r="1">
        <stop offset="0" stopColor="#fecaca" />
        <stop offset="0.55" stopColor="#ef4444" />
        <stop offset="1" stopColor="#b91c1c" />
      </radialGradient>
      <radialGradient id={`p2glow${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#c4b5fd" stopOpacity="0.75" />
        <stop offset="1" stopColor="#c4b5fd" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`p2flame${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#93c5fd" stopOpacity="0.5" />
        <stop offset="1" stopColor="#3b82f6" stopOpacity="0.92" />
      </linearGradient>
    </defs>
  );
}

const Shadow = ({ uid, cx, cy, rx, ry = 4.5 }: { uid: string; cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#p2shade${uid})`} />
);

const Gloss = ({ d, w = 2.2, o = 0.7 }: { d: string; w?: number; o?: number }) => (
  <path d={d} fill="none" stroke="#ffffff" strokeWidth={w} strokeLinecap="round" opacity={o} />
);

// ============================================================
// Asa de nicromo — mango de baquelita, virola metálica,
// alambre de nicromo y aro esférico.
// ============================================================
export function NichromeLoopArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} role="img" aria-label="Asa de nicromo">
      <Defs uid="loop" />
      <Shadow uid="loop" cx={80} cy={104} rx={58} ry={5} />
      {/* mango de baquelita */}
      <rect x={10} y={52} width={62} height={16} rx={8} fill={`url(#p2handleloop)`} stroke={OUT} strokeWidth={1.6} />
      {[20, 30, 40, 50].map((x) => (
        <line key={x} x1={x} y1={54.5} x2={x} y2={65.5} stroke="#6b7280" strokeWidth={1.4} opacity={0.75} />
      ))}
      <Gloss d="M16 56 Q40 53.5 66 56" w={2} o={0.4} />
      {/* virola metálica */}
      <rect x={72} y={53.5} width={12} height={13} rx={2} fill={`url(#p2metalloop)`} stroke={OUT} strokeWidth={1.3} />
      {/* alambre de nicromo */}
      <path
        d="M84 60 Q104 60 116 55 Q132 48 132 60 Q132 72 116 65"
        fill="none"
        stroke={`url(#p2metalloop)`}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <path d="M84 59.2 Q104 59.2 116 54.2" fill="none" stroke="#ffffff" strokeWidth={0.9} opacity={0.7} strokeLinecap="round" />
      {/* aro */}
      <circle cx={116} cy={60} r={9.5} fill="none" stroke={`url(#p2metalloop)`} strokeWidth={3} />
      <circle cx={116} cy={60} r={9.5} fill="none" stroke={OUT} strokeWidth={0.9} opacity={0.55} />
      <circle cx={113} cy={56.5} r={1.6} fill="#ffffff" opacity={0.85} />
      <text x={80} y={92} textAnchor="middle" fontSize={9.5} fill={FINE} fontFamily="system-ui, sans-serif">
        mango · alambre Ni-Cr · aro
      </text>
    </svg>
  );
}

// ============================================================
// Vaso de precipitados con HCl y el asa sumergida (limpieza).
// ============================================================
export function HclWashArt({ className, withLoop = true }: { className?: string; withLoop?: boolean }) {
  return (
    <svg viewBox="0 0 160 120" className={className} role="img" aria-label="Limpieza del asa con HCl">
      <Defs uid="hcl" />
      <Shadow uid="hcl" cx={70} cy={106} rx={40} ry={5} />
      {/* vaso */}
      <path {...S1} d="M42 26 L40 94 Q40 101 48 101 L92 101 Q100 101 100 94 L98 26" />
      <path {...S1} d="M42 26 Q33 24 35 17" />
      <ellipse cx={70} cy={26} rx={28} ry={4.6} fill={`url(#p2glasshcl)`} stroke={OUT} strokeWidth={1.6} />
      {/* ácido */}
      <path
        d="M41.4 58 L40.4 93 Q40.5 98.6 47.6 98.6 L92.4 98.6 Q99.5 98.6 99.6 93 L98.6 58 Q70 63.4 41.4 58 Z"
        fill={`url(#p2acidhcl)`}
      />
      <ellipse cx={70} cy={58} rx={28.5} ry={2.8} fill="#f3fadf" opacity={0.95} />
      <path d="M41.4 58 Q70 63 98.6 58" fill="none" stroke="#84a34a" strokeWidth={1.1} opacity={0.5} />
      {[46, 56, 66, 76, 86].map((y) => (
        <line key={y} x1={90} y1={y} x2={98.2} y2={y} stroke={OUT} strokeWidth={1.1} opacity={0.75} />
      ))}
      <Gloss d="M49 32 L47.4 88" />
      {/* etiqueta */}
      <rect x={52} y={70} width={36} height={15} rx={2.5} fill="#ffffff" stroke={OUT} strokeWidth={1.1} />
      <text x={70} y={80.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#3f6212" fontFamily="system-ui, sans-serif">
        HCl
      </text>
      {/* asa sumergida con burbujas */}
      {withLoop && (
        <g>
          <path d="M128 8 Q112 20 100 40 Q94 50 92 62" fill="none" stroke={`url(#p2metalhcl)`} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M128 7 Q112 19 100 39" fill="none" stroke="#ffffff" strokeWidth={0.9} opacity={0.7} strokeLinecap="round" />
          <circle cx={92} cy={68} r={8} fill="none" stroke={`url(#p2metalhcl)`} strokeWidth={2.8} />
          <circle cx={92} cy={68} r={8} fill="none" stroke={OUT} strokeWidth={0.9} opacity={0.5} />
          {[
            [88, 74, 1.6],
            [95, 78, 1.2],
            [90, 84, 1],
            [97, 72, 0.9],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#ffffff" opacity={0.85} stroke="#84a34a" strokeWidth={0.5} />
          ))}
        </g>
      )}
    </svg>
  );
}

// ============================================================
// Vidrio de reloj con la sal (polvo cristalino blanco) —
// etiqueta parametrizable con la fórmula de la sal.
// ============================================================
export function SaltWatchGlassArt({ className, label = "NaCl" }: { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} role="img" aria-label={`Vidrio de reloj con ${label}`}>
      <Defs uid="salt" />
      <Shadow uid="salt" cx={80} cy={100} rx={48} ry={5.5} />
      {/* plato shallow (vidrio de reloj en escorzo) */}
      <path {...S1} d="M30 66 Q30 44 80 44 Q130 44 130 66 Q130 86 80 86 Q30 86 30 66 Z" fill="#ffffff" />
      <ellipse cx={80} cy={66} rx={50} ry={21} fill={`url(#p2glasssalt)`} stroke={OUT} strokeWidth={1.8} />
      <ellipse cx={80} cy={65} rx={43.5} ry={16.8} fill="#f4fafd" stroke={OUT} strokeWidth={0.7} opacity={0.8} />
      {/* polvo cristalino */}
      <path d="M52 68 Q60 56 80 56 Q100 56 108 68 Q100 76 80 76 Q60 76 52 68 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth={1} />
      {[
        [64, 66],
        [73, 62],
        [82, 64],
        [90, 61],
        [97, 66],
        [78, 69],
        [69, 70],
        [88, 69],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} l2.4 -1.4 l2.4 1.4 l-2.4 1.6 z`} fill="#e2e8f0" stroke="#94a3b8" strokeWidth={0.6} />
      ))}
      <Gloss d="M42 58 Q60 47 84 47.5" w={2} o={0.65} />
      {/* etiqueta de la sal */}
      <g transform="rotate(-4 118 36)">
        <rect x={92} y={22} width={52} height={20} rx={3} fill="#ffffff" stroke={OUT} strokeWidth={1.2} />
        <circle cx={98.5} cy={32} r={1.7} fill={OUT} />
        <text x={121} y={36} textAnchor="middle" fontSize={11} fontWeight={700} fill={OUT} fontFamily="system-ui, sans-serif">
          {label}
        </text>
      </g>
    </svg>
  );
}

// ============================================================
// Diagrama de Bohr — niveles cuantizados, salto del electrón
// y emisión del fotón (ΔE = E₃ − E₂ = h·f).
// ============================================================
export function BohrArt({ className }: { className?: string }) {
  const cx = 108;
  const cy = 104;
  const orbits = [
    { r: 34, n: 1 },
    { r: 56, n: 2 },
    { r: 78, n: 3 },
    { r: 100, n: 4 },
  ];
  return (
    <svg viewBox="0 0 340 226" className={className} role="img" aria-label="Diagrama de Bohr con emisión de fotón">
      <Defs uid="bohr" />
      {/* órbitas con etiquetas en diagonal superior izquierda */}
      {orbits.map(({ r, n }) => {
        const lx = cx - r * Math.cos(-Math.PI / 4) - 8;
        const ly = cy + r * Math.sin(-Math.PI / 4) - 8;
        return (
          <g key={n}>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke={FINE} strokeWidth={1.1} strokeDasharray="4 3.4" opacity={0.8} />
            <text x={lx} y={ly} fontSize={10} fontWeight={600} fill={FINE} fontFamily="system-ui, sans-serif">
              n={n}
            </text>
          </g>
        );
      })}
      {/* halo del fotón */}
      <circle cx={252} cy={38} r={30} fill={`url(#p2glowbohr)`} />
      {/* núcleo */}
      <circle cx={cx} cy={cy} r={17} fill={`url(#p2nucleusbohr)`} stroke="#7f1d1d" strokeWidth={1.4} />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize={9} fontWeight={700} fill="#fff1f1" fontFamily="system-ui, sans-serif">
        p⁺ n⁰
      </text>
      <text x={cx} y={cy + 30} textAnchor="middle" fontSize={9} fill={FINE} fontFamily="system-ui, sans-serif">
        núcleo
      </text>
      {/* electrón en n=3 (ángulo 210°) y su caída a n=2 (240°) */}
      {(() => {
        const a3 = (210 * Math.PI) / 180;
        const x3 = cx + 78 * Math.cos(a3);
        const y3 = cy + 78 * Math.sin(a3);
        const a2 = (240 * Math.PI) / 180;
        const x2 = cx + 56 * Math.cos(a2);
        const y2 = cy + 56 * Math.sin(a2);
        return (
          <g>
            {/* flecha de caída n=3 → n=2 */}
            <path d={`M${x3} ${y3} Q${(x3 + x2) / 2 + 6} ${(y3 + y2) / 2 - 14} ${x2} ${y2}`} fill="none" stroke="#7c3aed" strokeWidth={2.2} strokeLinecap="round" />
            <path d={`M${x2} ${y2} l7 -0.6 l-4.4 5.6 z`} fill="#7c3aed" />
            {/* electrón inicial (n=3) */}
            <circle cx={x3} cy={y3} r={5.5} fill="#1d4ed8" stroke="#172554" strokeWidth={1} />
            <circle cx={x3 - 1.6} cy={y3 - 1.8} r={1.5} fill="#ffffff" opacity={0.85} />
            <text x={x3 - 4} y={y3 + 20} fontSize={10} fontWeight={600} fill="#1e3a8a" fontFamily="system-ui, sans-serif">
              e⁻ excitado (n=3)
            </text>
            {/* electrón final (n=2) */}
            <circle cx={x2} cy={y2} r={5} fill="#1d4ed8" stroke="#172554" strokeWidth={1} />
          </g>
        );
      })()}
      {/* fotón emitido (flecha ondulada) */}
      {(() => {
        const wave = "M216 60 q6 -8 12 0 q6 8 12 0 q6 -8 12 0 q6 8 12 0";
        return (
          <g>
            <path d="M198 72 L212 61" stroke="#7c3aed" strokeWidth={1.8} strokeLinecap="round" />
            <path d={wave} fill="none" stroke="#7c3aed" strokeWidth={2} strokeLinecap="round" />
            <path d="M276 56 l9 -4.5 l-4 8.5 z" fill="#7c3aed" />
            <text x={244} y={22} textAnchor="middle" fontSize={10} fontWeight={700} fill="#6d28d9" fontFamily="system-ui, sans-serif">
              fotón emitido
            </text>
            <text x={244} y={35} textAnchor="middle" fontSize={9.5} fill="#6d28d9" fontFamily="system-ui, sans-serif">
              ΔE = E₃ − E₂ = h·f
            </text>
          </g>
        );
      })()}
      {/* leyenda */}
      <g transform="translate(12 168)">
        <rect x={0} y={0} width={318} height={50} rx={7} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={1} />
        <text x={10} y={15} fontSize={9.4} fill="#334155" fontFamily="system-ui, sans-serif">
          Al absorber energía (el calor de la flama) el electrón salta
        </text>
        <text x={10} y={28} fontSize={9.4} fill="#334155" fontFamily="system-ui, sans-serif">
          a un nivel superior; al regresar emite un fotón definido:
        </text>
        <text x={10} y={43} fontSize={9.4} fontWeight={700} fill="#6d28d9" fontFamily="system-ui, sans-serif">
          ΔE = h·f → color (λ) característico del elemento.
        </text>
      </g>
    </svg>
  );
}

// ============================================================
// Series espectrales del hidrógeno — banda visible con las
// líneas de Balmer y las regiones UV/IR (Lyman, Paschen…).
// ============================================================
export function HydrogenSeriesArt({ className }: { className?: string }) {
  const X0 = 58;
  const X1 = 402;
  const NM0 = 380;
  const NM1 = 750;
  const y0 = 74;
  const h = 22;
  const xOf = (nm: number) => X0 + ((nm - NM0) / (NM1 - NM0)) * (X1 - X0);

  const balmer = [
    { nm: 410.2, label: "Hδ 410" },
    { nm: 434.0, label: "Hγ 434" },
    { nm: 486.1, label: "Hβ 486" },
    { nm: 656.3, label: "Hα 656" },
  ];
  return (
    <svg viewBox="0 0 460 186" className={className} role="img" aria-label="Series espectrales del hidrógeno">
      <Defs uid="series" />
      {/* regiones extremas */}
      <rect x={16} y={y0} width={X0 - 16} height={h} fill="#0f172a" opacity={0.92} rx={2} />
      <rect x={X1} y={y0} width={442 - X1} height={h} fill="#7c2d12" opacity={0.85} rx={2} />
      <text x={18} y={y0 - 30} fontSize={9.6} fontWeight={700} fill="#4c1d95" fontFamily="system-ui, sans-serif">
        ULTRAVIOLETA
      </text>
      <text x={18} y={y0 - 18} fontSize={9} fill="#4c1d95" fontFamily="system-ui, sans-serif">
        Serie Lyman (n→1)
      </text>
      <text x={444} y={y0 - 30} textAnchor="end" fontSize={9.6} fontWeight={700} fill="#9a3412" fontFamily="system-ui, sans-serif">
        INFRARROJO
      </text>
      <text x={444} y={y0 - 18} textAnchor="end" fontSize={9} fill="#9a3412" fontFamily="system-ui, sans-serif">
        Paschen·Brackett·Pfund
      </text>
      <text x={444} y={y0 - 7} textAnchor="end" fontSize={8.4} fill="#9a3412" fontFamily="system-ui, sans-serif">
        (n→3,4,5)
      </text>
      {/* banda visible */}
      <rect x={X0} y={y0} width={X1 - X0} height={h} fill="#0f172a" />
      <defs>
        <linearGradient id="p2vis2" x1="0" y1="0" x2="1" y2="0">
          {Array.from({ length: 32 }, (_, i) => {
            const nm = NM0 + (i / 31) * (NM1 - NM0);
            const [r, g, b] = wavelengthToRGB(nm);
            return <stop key={i} offset={`${((i / 31) * 100).toFixed(1)}%`} stopColor={`rgb(${r},${g},${b})`} />;
          })}
        </linearGradient>
      </defs>
      <rect x={X0} y={y0} width={X1 - X0} height={h} fill="url(#p2vis2)" stroke={OUT} strokeWidth={1.2} />
      {/* líneas de Balmer */}
      {balmer.map(({ nm, label }) => {
        const x = xOf(nm);
        return (
          <g key={nm}>
            <line x1={x} y1={y0 - 8} x2={x} y2={y0 + h + 8} stroke="#0f172a" strokeWidth={1.7} />
            <text x={x} y={y0 + h + 21} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif" transform={nm < 450 ? `rotate(-58 ${x} ${y0 + h + 18})` : undefined}>
              {label}
            </text>
          </g>
        );
      })}
      {/* etiqueta Balmer */}
      <text x={(X0 + X1) / 2} y={y0 + h + 38} textAnchor="middle" fontSize={10} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
        Serie de Balmer — transiciones que terminan en n = 2 (región visible)
      </text>
      {/* eje nm */}
      {[400, 500, 600, 700].map((nm) => (
        <g key={nm}>
          <line {...THIN} x1={xOf(nm)} y1={y0 + h} x2={xOf(nm)} y2={y0 + h + 4} />
          <text x={xOf(nm)} y={y0 + h + 4} dy={9} textAnchor="middle" fontSize={8.4} fill={FINE} fontFamily="system-ui, sans-serif">
            {nm}
          </text>
        </g>
      ))}
      <text x={446} y={y0 + h + 13} textAnchor="end" fontSize={8.4} fill={FINE} fontFamily="system-ui, sans-serif">
        nm
      </text>
      {/* series del hidrógeno (leyenda) */}
      <g transform="translate(20 158)">
        {HYDROGEN_SERIES.map((s, i) => (
          <g key={s.name} transform={`translate(${(i % 3) * 145} ${Math.floor(i / 3) * 14})`}>
            <circle cx={4} cy={-3} r={2.6} fill={s.region === "Ultravioleta" ? "#4c1d95" : s.region === "Visible" ? "#166534" : "#9a3412"} />
            <text x={11} y={0} fontSize={8.8} fill="#334155" fontFamily="system-ui, sans-serif">
              <tspan fontWeight={700}>{s.name}</tspan> · {s.region} (n→{s.nFinal})
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

// ============================================================
// Escenas de técnica (apartado C) — 6 mini-escenas 160×120.
// ============================================================
function MiniBurner({ x = 62, y = 108, flame = "azul" }: { x?: number; y?: number; flame?: "azul" | "amarilla" }) {
  const bottom = y - 46;
  return (
    <g>
      <rect x={x - 24} y={y - 7} width={48} height={7} rx={2.4} fill={`url(#p2metalscn)`} stroke={OUT} strokeWidth={1.3} />
      <rect x={x - 8} y={y - 16} width={16} height={9} rx={1.6} fill={`url(#p2metalvscn)`} stroke={OUT} strokeWidth={1.1} />
      <rect x={x - 5.5} y={y - 46} width={11} height={30} fill={`url(#p2metalscn)`} stroke={OUT} strokeWidth={1.2} />
      {flame === "azul" ? (
        <g>
          <path d={`M${x - 13} ${bottom} Q${x - 16} ${bottom - 22} ${x} ${bottom - 40} Q${x + 16} ${bottom - 22} ${x + 13} ${bottom}`} fill={`url(#p2flamescn)`} stroke="#1d4ed8" strokeWidth={0.8} opacity={0.95} />
          <path d={`M${x - 6} ${bottom} Q${x - 7.5} ${bottom - 11} ${x} ${bottom - 19} Q${x + 7.5} ${bottom - 11} ${x + 6} ${bottom}`} fill="#bfdbfe" stroke="#1d4ed8" strokeWidth={0.7} opacity={0.95} />
        </g>
      ) : (
        <g>
          <path d={`M${x - 15} ${bottom} Q${x - 18} ${bottom - 16} ${x} ${bottom - 30} Q${x + 18} ${bottom - 16} ${x + 15} ${bottom}`} fill="#fbbf24" stroke="#b45309" strokeWidth={0.8} opacity={0.9} />
          <path d={`M${x - 9} ${bottom} Q${x - 10} ${bottom - 9} ${x} ${bottom - 15} Q${x + 10} ${bottom - 9} ${x + 9} ${bottom}`} fill="#fde68a" stroke="#b45309" strokeWidth={0.6} opacity={0.9} />
        </g>
      )}
    </g>
  );
}

function MiniLoop({ path, loopX, loopY, bead }: { path: string; loopX: number; loopY: number; bead?: string }) {
  return (
    <g>
      <path d={path} fill="none" stroke={`url(#p2metalscn)`} strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={loopX} cy={loopY} r={6.5} fill="none" stroke={`url(#p2metalscn)`} strokeWidth={2.2} />
      {bead && <circle cx={loopX} cy={loopY} r={3.4} fill={bead} opacity={0.95} />}
    </g>
  );
}

export function P2SceneArt({ scene, className }: { scene: string; className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} role="img" aria-label={`Escena ${scene}`}>
      <Defs uid="scn" />
      {scene === "flama-azul" && (
        <g>
          <Shadow uid="scn" cx={50} cy={112} rx={34} />
          <MiniBurner x={50} y={110} flame="azul" />
          <path d="M78 66 L66 72" stroke="#0f172a" strokeWidth={1.2} strokeDasharray="3 2.4" />
          <circle cx={78} cy={66} r={2.4} fill="#0f172a" />
          <text x={158} y={48} textAnchor="end" fontSize={7.6} fontWeight={700} fill="#1e3a8a" fontFamily="system-ui, sans-serif">
            Zona de oxidación
          </text>
          <text x={158} y={57} textAnchor="end" fontSize={7.2} fill="#1e3a8a" fontFamily="system-ui, sans-serif">
            cono exterior · 1500 °C
          </text>
          <text x={80} y={14} textAnchor="middle" fontSize={9.6} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
            Flama azul · dos conos
          </text>
        </g>
      )}
      {scene === "hcl" && (
        <g>
          <Shadow uid="scn" cx={66} cy={110} rx={40} />
          <path {...S1} d="M44 34 L42 98 Q42 104.5 49.5 104.5 L82.5 104.5 Q90 104.5 90 98 L88 34" />
          <ellipse cx={66} cy={34} rx={22} ry={3.8} fill={`url(#p2glassscn)`} stroke={OUT} strokeWidth={1.4} />
          <path d="M43.4 62 L42.4 96 Q42.5 101.4 49 101.4 L83 101.4 Q89.5 101.4 89.6 96 L88.6 62 Q66 66.8 43.4 62 Z" fill={`url(#p2acidscn)`} />
          <ellipse cx={66} cy={62} rx={22.6} ry={2.4} fill="#f3fadf" />
          <rect x={50} y={72} width={32} height={14} rx={2} fill="#ffffff" stroke={OUT} strokeWidth={1} />
          <text x={66} y={82} textAnchor="middle" fontSize={9} fontWeight={700} fill="#3f6212" fontFamily="system-ui, sans-serif">
            HCl
          </text>
          <MiniLoop path="M128 10 Q104 28 88 48 Q82 56 80 64" loopX={80} loopY={70} />
          {[76, 82, 87, 92].map((x, i) => (
            <circle key={i} cx={x} cy={78 + (i % 2) * 6} r={1.4} fill="#ffffff" stroke="#84a34a" strokeWidth={0.5} />
          ))}
          <text x={80} y={14} textAnchor="middle" fontSize={9.6} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
            Limpieza del asa en HCl
          </text>
        </g>
      )}
      {scene === "sucia" && (
        <g>
          <Shadow uid="scn" cx={62} cy={104} rx={42} ry={5} />
          <ellipse cx={62} cy={82} rx={44} ry={17} fill="#ffffff" stroke={OUT} strokeWidth={1.7} />
          <ellipse cx={62} cy={81} rx={38} ry={13.6} fill="#f4fafd" stroke={OUT} strokeWidth={0.6} opacity={0.85} />
          <path d="M40 82 Q48 72 62 72 Q76 72 84 82 Q76 89 62 89 Q48 89 40 82 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth={0.9} />
          <MiniLoop path="M120 16 Q96 30 80 44 Q72 50 66 56" loopX={64} loopY={62} bead="#fb7185" />
          {[
            [58, 60],
            [66, 55],
            [61, 66],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.7} fill="#fb7185" opacity={0.9} />
          ))}
          <text x={80} y={14} textAnchor="middle" fontSize={9.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
            ¡Residuos de la sal anterior!
          </text>
        </g>
      )}
      {scene === "borde" && (
        <g>
          <Shadow uid="scn" cx={62} cy={112} rx={34} />
          <MiniBurner x={62} y={110} flame="azul" />
          <MiniLoop path="M126 34 Q104 44 88 58 Q84 62 80 66" loopX={79} loopY={67} bead="#a5f3fc" />
          <circle cx={79} cy={67} r={10} fill="#22d3ee" opacity={0.28} />
          <path d="M98 80 L84 72" stroke="#0f172a" strokeWidth={1.1} strokeDasharray="2.8 2.2" />
          <text x={156} y={86} textAnchor="end" fontSize={7.8} fontWeight={700} fill="#1e3a8a" fontFamily="system-ui, sans-serif">
            Borde de la flama
          </text>
          <text x={156} y={95} textAnchor="end" fontSize={7.4} fontWeight={700} fill="#1e3a8a" fontFamily="system-ui, sans-serif">
            = zona de oxidación
          </text>
          <text x={80} y={14} textAnchor="middle" fontSize={9.6} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
            Asa al borde de la flama
          </text>
        </g>
      )}
      {scene === "cono-interior" && (
        <g>
          <Shadow uid="scn" cx={62} cy={112} rx={34} />
          <MiniBurner x={62} y={110} flame="azul" />
          <MiniLoop path="M128 52 Q104 58 82 70" loopX={62} loopY={80} bead="#cbd5e1" />
          <text x={80} y={14} textAnchor="middle" fontSize={9.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
            ¡Dentro del cono interior!
          </text>
          <text x={156} y={92} textAnchor="end" fontSize={7.8} fontWeight={700} fill="#b45309" fontFamily="system-ui, sans-serif">
            zona de reducción
          </text>
          <path d="M88 88 L70 80" stroke="#b45309" strokeWidth={1} strokeDasharray="2.8 2.2" />
        </g>
      )}
      {scene === "registro" && (
        <g>
          <rect x={18} y={44} width={124} height={62} rx={5} fill="#ffffff" stroke={OUT} strokeWidth={1.6} />
          <rect x={18} y={44} width={124} height={13} rx={5} fill="#e2e8f0" stroke={OUT} strokeWidth={1.4} />
          <text x={80} y={53.5} textAnchor="middle" fontSize={8.4} fontWeight={700} fill="#334155" fontFamily="system-ui, sans-serif">
            RESULTADOS
          </text>
          {["ELEMENTO", "COLOR", "λ (nm)"].map((h, i) => (
            <text key={h} x={24 + i * 42} y={68} fontSize={5.6} fontWeight={700} fill={FINE} fontFamily="system-ui, sans-serif">
              {h}
            </text>
          ))}
          {[
            ["Na", "Amarillo", "589"],
            ["Li", "Rojo carmesí", "670"],
            ["Cu", "Verde azulado", "530"],
          ].map((row, r) => (
            <g key={r}>
              <line x1={24} y1={73 + r * 10} x2={136} y2={73 + r * 10} stroke="#e2e8f0" strokeWidth={0.8} />
              {row.map((cell, c) => (
                <text key={c} x={24 + c * 42} y={81 + r * 10} fontSize={6.4} fill="#334155" fontFamily="system-ui, sans-serif">
                  {cell}
                </text>
              ))}
            </g>
          ))}
          <path d="M118 34 L132 20" stroke="#92400e" strokeWidth={2.4} strokeLinecap="round" />
          <path d="M132 20 l4 -4" stroke="#92400e" strokeWidth={2.4} strokeLinecap="round" />
          <text x={80} y={16} textAnchor="middle" fontSize={8.4} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
            Registro en la tabla del manual
          </text>
        </g>
      )}
    </svg>
  );
}
