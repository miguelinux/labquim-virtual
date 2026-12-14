"use client";

// ============================================================
// P6 ART — Ilustraciones vectoriales de la Práctica 6
// (Neutralización ácido-base · Volumetría).
// Nivel: ilustración científica profesional (tesis de maestría).
// Mismo lenguaje visual que LabArt/p2Art/p3Art/p4Art/p5Art:
// degradados de vidrio y metal, brillos especulares, sombras de
// contacto, trazo #334155.
// ============================================================

import type { ReactElement } from "react";

const OUT = "#334155";
const FINE = "#64748b";

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`p6glass${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a9d7ef" stopOpacity="0.62" />
        <stop offset="0.16" stopColor="#eaf6fd" stopOpacity="0.34" />
        <stop offset="0.46" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="0.8" stopColor="#d5ecfa" stopOpacity="0.4" />
        <stop offset="1" stopColor="#8cc8e8" stopOpacity="0.62" />
      </linearGradient>
      <linearGradient id={`p6metalv${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e2e8f0" />
        <stop offset="0.45" stopColor="#b8c4d2" />
        <stop offset="1" stopColor="#8493a6" />
      </linearGradient>
      <linearGradient id={`p6metalh${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#e2e8f0" />
        <stop offset="0.5" stopColor="#b8c4d2" />
        <stop offset="1" stopColor="#8493a6" />
      </linearGradient>
      <linearGradient id={`p6acid${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fecaca" />
        <stop offset="1" stopColor="#f87171" />
      </linearGradient>
      <linearGradient id={`p6water${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bfdbfe" />
        <stop offset="1" stopColor="#60a5fa" />
      </linearGradient>
      <linearGradient id={`p6pink${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fce7f3" />
        <stop offset="1" stopColor="#f472b6" />
      </linearGradient>
      <linearGradient id={`p6pinksol${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fdf2f8" stopOpacity="0.9" />
        <stop offset="1" stopColor="#f9a8d4" />
      </linearGradient>
      <linearGradient id={`p6brass${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f5d99b" />
        <stop offset="0.45" stopColor="#d9a94e" />
        <stop offset="1" stopColor="#a97c2f" />
      </linearGradient>
      <linearGradient id={`p6mo${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#dc2626" />
        <stop offset="1" stopColor="#facc15" />
      </linearGradient>
      <linearGradient id={`p6ph${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#dc2626" />
        <stop offset="0.14" stopColor="#f97316" />
        <stop offset="0.29" stopColor="#facc15" />
        <stop offset="0.43" stopColor="#a3e635" />
        <stop offset="0.5" stopColor="#22c55e" />
        <stop offset="0.64" stopColor="#14b8a6" />
        <stop offset="0.79" stopColor="#3b82f6" />
        <stop offset="1" stopColor="#7c3aed" />
      </linearGradient>
      <radialGradient id={`p6shade${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#1e293b" stopOpacity="0.16" />
        <stop offset="1" stopColor="#1e293b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`p6drop${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#bae6fd" />
      </radialGradient>
    </defs>
  );
}

const Shadow = ({ uid, cx, cy, rx, ry = 4 }: { uid: string; cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#p6shade${uid})`} />
);

const Gloss = ({ d, w = 2, o = 0.65 }: { d: string; w?: number; o?: number }) => (
  <path d={d} fill="none" stroke="#ffffff" strokeWidth={w} strokeLinecap="round" opacity={o} />
);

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

/** Vaso de precipitados simplificado con líquido */
function Cup({ uid, x, y, w, h, fill, label, sub }: { uid: string; x: number; y: number; w: number; h: number; fill: string; label: string; sub?: string }) {
  return (
    <g>
      <Shadow uid={uid} cx={x} cy={y + 3} rx={w / 2 + 6} ry={3.5} />
      <path
        d={`M ${x - w / 2} ${y - h} v ${h - 4} q 0 4 4 4 h ${w - 8} q 4 0 4 -4 v ${-(h - 4)}`}
        fill={`url(#p6glass${uid})`}
        stroke={OUT}
        strokeWidth={1.5}
      />
      <path
        d={`M ${x - w / 2 + 1.6} ${y - h + 6} v ${h - 12} q 0 3.4 3.4 3.4 h ${w - 6.8} q 3.4 0 3.4 -3.4 v ${-(h - 12)}`}
        fill={fill}
        opacity={0.92}
      />
      <Gloss d={`M ${x - w / 2 + 5} ${y - h + 8} v ${h - 22}`} w={1.8} o={0.7} />
      <text x={x} y={y + 14} textAnchor="middle" fontSize={8.8} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">
        {label}
      </text>
      {sub && (
        <text x={x} y={y + 24} textAnchor="middle" fontSize={7.6} fill={FINE} fontFamily="system-ui, sans-serif">
          {sub}
        </text>
      )}
    </g>
  );
}

/** Ion o molécula como esfera etiquetada */
function Ion({ uid, x, y, label, ring }: { uid: string; x: number; y: number; label: string; ring: string }) {
  void uid;
  return (
    <g>
      <circle cx={x} cy={y} r={13.5} fill="#ffffff" stroke={ring} strokeWidth={1.6} />
      <circle cx={x} cy={y} r={13.5} fill={ring} opacity={0.12} />
      <text x={x} y={y + 3.4} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">
        {label}
      </text>
    </g>
  );
}


// ------------------------------------------------------------
// 1) Escala de pH con sustancias cotidianas del manual
// ------------------------------------------------------------
export function PHScaleArt({ className }: { className?: string }): ReactElement {
  const uid = "ph";
  const X0 = 58;
  const X1 = 722;
  const xFor = (ph: number) => X0 + (ph / 14) * (X1 - X0);
  const samples: { ph: number; name: string; up: boolean }[] = [
    { ph: 1.0, name: "HCl (pH 1)", up: true },
    { ph: 2.4, name: "Refresco lima-limón (2.4)", up: false },
    { ph: 2.9, name: "Vinagre (2.9)", up: true },
    { ph: 3.7, name: "Naranjada (3.7)", up: false },
    { ph: 6.7, name: "Leche (6.7)", up: true },
    { ph: 7.0, name: "Agua pura (7)", up: false },
    { ph: 13.0, name: "NaOH 0.1 M (13)", up: true },
  ];
  return (
    <svg viewBox="0 0 780 252" className={className} role="img" aria-label="Escala de pH con sustancias cotidianas">
      <Defs uid={uid} />
      <rect x={X0} y={118} width={X1 - X0} height={24} rx={4} fill={`url(#p6ph${uid})`} stroke={OUT} strokeWidth={1.4} />
      {Array.from({ length: 15 }).map((_, i) => (
        <g key={i}>
          <line x1={xFor(i)} y1={118} x2={xFor(i)} y2={142} stroke="#ffffff" strokeWidth={1} opacity={0.55} />
          <text x={xFor(i)} y={157} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={FINE} fontFamily="system-ui, sans-serif">
            {i}
          </text>
        </g>
      ))}
      <text x={X0 - 10} y={134} textAnchor="end" fontSize={10} fontWeight={700} fill="#dc2626" fontFamily="system-ui, sans-serif">
        ácido
      </text>
      <text x={xFor(7)} y={112} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#15803d" fontFamily="system-ui, sans-serif">
        neutro
      </text>
      <text x={X1 + 10} y={134} textAnchor="start" fontSize={10} fontWeight={700} fill="#7c3aed" fontFamily="system-ui, sans-serif">
        básico
      </text>
      {samples.map((s, i) => {
        const yTop = s.up ? 42 : 66;
        return (
          <g key={i}>
            <line x1={xFor(s.ph)} y1={yTop + 8} x2={xFor(s.ph)} y2={116} stroke={FINE} strokeWidth={0.9} strokeDasharray="2.5 2.5" />
            <circle cx={xFor(s.ph)} cy={yTop + 8} r={3} fill="#0ea5e9" stroke={OUT} strokeWidth={1} />
            <text
              x={xFor(s.ph) + (s.ph < 12 ? 5 : -5)}
              y={yTop + 2}
              textAnchor={s.ph < 12 ? (s.up ? "start" : "start") : "end"}
              fontSize={8.8}
              fontWeight={600}
              fill="#1e293b"
              fontFamily="system-ui, sans-serif"
            >
              {s.name}
            </text>
          </g>
        );
      })}
      {/* zona de transición del anaranjado de metilo */}
      <rect x={xFor(3.1)} y={172} width={xFor(4.4) - xFor(3.1)} height={13} rx={3} fill={`url(#p6mo${uid})`} stroke={OUT} strokeWidth={1.1} />
      <text x={xFor(3.1)} y={199} textAnchor="start" fontSize={8.8} fontWeight={600} fill="#1e293b" fontFamily="system-ui, sans-serif">
        Anaranjado de metilo · 3.1 – 4.4 (rojo → amarillo)
      </text>
      {/* zona de transición de la fenolftaleína */}
      <rect x={xFor(8.2)} y={218} width={xFor(10) - xFor(8.2)} height={13} rx={3} fill="#f9a8d4" stroke={OUT} strokeWidth={1.1} />
      <text x={xFor(8.2)} y={245} textAnchor="start" fontSize={8.8} fontWeight={600} fill="#1e293b" fontFamily="system-ui, sans-serif">
        Fenolftaleína · 8.2 – 10.0 (incolora → rosa)
      </text>
    </svg>
  );
}

// ------------------------------------------------------------
// 2) Neutralización: ácido + base → sal + agua
// ------------------------------------------------------------
export function NeutralizationArt({ className }: { className?: string }): ReactElement {
  const uid = "neu";
  return (
    <svg viewBox="0 0 760 292" className={className} role="img" aria-label="Neutralización ácido-base a nivel iónico">
      <Defs uid={uid} />
      {/* panel ácido */}
      <text x={120} y={22} textAnchor="middle" fontSize={11} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
        HCl · ácido
      </text>
      <Cup uid={uid} x={120} y={148} w={128} h={96} fill="#eef2f7" label="" />
      <Ion uid={uid} x={88} y={118} label="H₃O⁺" ring="#ef4444" />
      <Ion uid={uid} x={128} y={126} label="H₃O⁺" ring="#ef4444" />
      <Ion uid={uid} x={152} y={112} label="Cl⁻" ring="#22c55e" />
      <Ion uid={uid} x={110} y={100} label="Cl⁻" ring="#22c55e" />
      <text x={120} y={176} textAnchor="middle" fontSize={8.6} fill={FINE} fontFamily="system-ui, sans-serif">
        dona H⁺ (H₃O⁺ en agua)
      </text>
      {/* símbolo más */}
      <text x={236} y={112} textAnchor="middle" fontSize={26} fontWeight={700} fill={OUT} fontFamily="system-ui, sans-serif">
        +
      </text>
      {/* panel base */}
      <text x={352} y={22} textAnchor="middle" fontSize={11} fontWeight={700} fill="#6d28d9" fontFamily="system-ui, sans-serif">
        NaOH · base
      </text>
      <Cup uid={uid} x={352} y={148} w={128} h={96} fill="#eef2f7" label="" />
      <Ion uid={uid} x={320} y={118} label="Na⁺" ring="#8b5cf6" />
      <Ion uid={uid} x={360} y={126} label="OH⁻" ring="#0ea5e9" />
      <Ion uid={uid} x={392} y={108} label="OH⁻" ring="#0ea5e9" />
      <Ion uid={uid} x={340} y={98} label="Na⁺" ring="#8b5cf6" />
      <text x={352} y={176} textAnchor="middle" fontSize={8.6} fill={FINE} fontFamily="system-ui, sans-serif">
        aporta OH⁻
      </text>
      {/* flecha */}
      <g>
        <line x1={436} y1={104} x2={496} y2={104} stroke={OUT} strokeWidth={2.4} />
        <path d="M 496 104 l -11 -5.5 v 11 Z" fill={OUT} />
      </g>
      {/* panel neutralizado */}
      <text x={618} y={22} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0f766e" fontFamily="system-ui, sans-serif">
        Sal + agua
      </text>
      <Cup uid={uid} x={618} y={148} w={148} h={96} fill={`url(#p6pinksol${uid})`} label="" />
      <Ion uid={uid} x={576} y={118} label="Na⁺" ring="#8b5cf6" />
      <Ion uid={uid} x={610} y={126} label="Cl⁻" ring="#22c55e" />
      {/* molécula de agua */}
      <g>
        <circle cx={652} cy={112} r={12.5} fill="#dbeafe" stroke="#2563eb" strokeWidth={1.5} />
        <text x={652} y={115.6} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#1e3a8a" fontFamily="system-ui, sans-serif">
          H₂O
        </text>
        <circle cx={676} cy={120} r={12.5} fill="#dbeafe" stroke="#2563eb" strokeWidth={1.5} />
        <text x={676} y={123.6} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#1e3a8a" fontFamily="system-ui, sans-serif">
          H₂O
        </text>
      </g>
      <text x={618} y={176} textAnchor="middle" fontSize={8.6} fill={FINE} fontFamily="system-ui, sans-serif">
        H₃O⁺ + OH⁻ → 2 H₂O (el resto queda como Na⁺ y Cl⁻)
      </text>
      {/* ecuación */}
      <rect x={150} y={196} width={460} height={44} rx={8} fill="#f8fafc" stroke={OUT} strokeWidth={1.3} />
      <text x={380} y={224} textAnchor="middle" fontSize={15.5} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">
        HCl + NaOH → NaCl + H₂O
      </text>
      <text x={380} y={262} textAnchor="middle" fontSize={9} fill={FINE} fontFamily="system-ui, sans-serif">
        En la bureta se mide cuántos moles de NaOH (Cb × Vb) neutralizan los moles de ácido de la alícuota (Ca × Va)
      </text>
    </svg>
  );
}

// ------------------------------------------------------------
// 3) Indicadores: fenolftaleína y anaranjado de metilo
// ------------------------------------------------------------
export function IndicatorsArt({ className }: { className?: string }): ReactElement {
  const uid = "ind";
  return (
    <svg viewBox="0 0 760 248" className={className} role="img" aria-label="Rangos de transición de los indicadores de pH">
      <Defs uid={uid} />
      {/* fila fenolftaleína */}
      <text x={14} y={26} fontSize={11} fontWeight={700} fill="#be185d" fontFamily="system-ui, sans-serif">
        Fenolftaleína
      </text>
      <Cup uid={uid} x={96} y={86} w={62} h={48} fill="#f8fafc" label="" />
      <text x={96} y={104} textAnchor="middle" fontSize={8} fill={FINE} fontFamily="system-ui, sans-serif">
        pH &lt; 8.2
      </text>
      <text x={96} y={116} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#334155" fontFamily="system-ui, sans-serif">
        incolora
      </text>
      <g>
        <line x1={134} y1={62} x2={186} y2={62} stroke={OUT} strokeWidth={2} />
        <path d="M 186 62 l -10 -5 v 10 Z" fill={OUT} />
        <text x={160} y={54} textAnchor="middle" fontSize={8.2} fill={FINE} fontFamily="system-ui, sans-serif">
          + OH⁻
        </text>
      </g>
      <Cup uid={uid} x={226} y={86} w={62} h={48} fill={`url(#p6pink${uid})`} label="" />
      <text x={226} y={104} textAnchor="middle" fontSize={8} fill={FINE} fontFamily="system-ui, sans-serif">
        pH &gt; 10
      </text>
      <text x={226} y={116} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#be185d" fontFamily="system-ui, sans-serif">
        rosa
      </text>
      <rect x={292} y={44} width={300} height={26} rx={6} fill="#fdf2f8" stroke={OUT} strokeWidth={1.2} />
      <rect x={322} y={44} width={240} height={26} rx={6} fill="#f9a8d4" opacity={0.85} />
      <text x={292} y={38} fontSize={9} fontWeight={700} fill={FINE} fontFamily="system-ui, sans-serif">
        pH
      </text>
      <text x={322} y={62} textAnchor="middle" fontSize={9.4} fontWeight={700} fill="#831843" fontFamily="system-ui, sans-serif">
        8.2
      </text>
      <text x={562} y={62} textAnchor="middle" fontSize={9.4} fontWeight={700} fill="#831843" fontFamily="system-ui, sans-serif">
        10.0
      </text>
      <text x={612} y={62} fontSize={8.8} fill="#1e293b" fontFamily="system-ui, sans-serif">
        zona de transición
      </text>
      <text x={612} y={40} fontSize={8.8} fill={FINE} fontFamily="system-ui, sans-serif">
        ideal para titular ácidos con NaOH
      </text>
      {/* fila anaranjado de metilo */}
      <text x={14} y={148} fontSize={11} fontWeight={700} fill="#b45309" fontFamily="system-ui, sans-serif">
        Anaranjado de metilo
      </text>
      <Cup uid={uid} x={96} y={208} w={62} h={48} fill={`url(#p6acid${uid})`} label="" />
      <text x={96} y={226} textAnchor="middle" fontSize={8} fill={FINE} fontFamily="system-ui, sans-serif">
        pH &lt; 3.1
      </text>
      <text x={96} y={238} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
        rojo
      </text>
      <g>
        <line x1={134} y1={184} x2={186} y2={184} stroke={OUT} strokeWidth={2} />
        <path d="M 186 184 l -10 -5 v 10 Z" fill={OUT} />
        <text x={160} y={176} textAnchor="middle" fontSize={8.2} fill={FINE} fontFamily="system-ui, sans-serif">
          + OH⁻
        </text>
      </g>
      <Cup uid={uid} x={226} y={208} w={62} h={48} fill="#fde047" label="" />
      <text x={226} y={226} textAnchor="middle" fontSize={8} fill={FINE} fontFamily="system-ui, sans-serif">
        pH &gt; 4.4
      </text>
      <text x={226} y={238} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#a16207" fontFamily="system-ui, sans-serif">
        amarillo
      </text>
      <rect x={292} y={166} width={300} height={26} rx={6} fill="#fefce8" stroke={OUT} strokeWidth={1.2} />
      <rect x={307} y={166} width={75} height={26} rx={6} fill={`url(#p6mo${uid})`} opacity={0.9} />
      <text x={292} y={160} fontSize={9} fontWeight={700} fill={FINE} fontFamily="system-ui, sans-serif">
        pH
      </text>
      <text x={307} y={184} textAnchor="middle" fontSize={9.4} fontWeight={700} fill="#7c2d12" fontFamily="system-ui, sans-serif">
        3.1
      </text>
      <text x={382} y={184} textAnchor="middle" fontSize={9.4} fontWeight={700} fill="#7c2d12" fontFamily="system-ui, sans-serif">
        4.4
      </text>
      <text x={612} y={184} fontSize={8.8} fill="#1e293b" fontFamily="system-ui, sans-serif">
        útil solo en medios muy ácidos
      </text>
      <text x={612} y={162} fontSize={8.8} fill={FINE} fontFamily="system-ui, sans-serif">
        vira antes de la equivalencia con NaOH
      </text>
    </svg>
  );
}

// ------------------------------------------------------------
// 4) Montaje completo: soporte, bureta y Erlenmeyer
// ------------------------------------------------------------
export function BuretteSetupArt({ className }: { className?: string }): ReactElement {
  const uid = "setup";
  const bx = 268;
  const topY = 36;
  const botY = 300;
  const yFor = (v: number) => topY + 12 + (v / 20) * (botY - topY - 24);
  const liqTop = yFor(6.5);
  return (
    <svg viewBox="0 0 560 470" className={className} role="img" aria-label="Montaje de titulación: soporte universal, bureta de 20 mL y matraz Erlenmeyer">
      <Defs uid={uid} />
      {/* soporte universal */}
      <rect x={26} y={392} width={150} height={14} rx={4} fill={`url(#p6metalh${uid})`} stroke={OUT} strokeWidth={1.5} />
      <rect x={94} y={60} width={11} height={332} rx={3} fill={`url(#p6metalh${uid})`} stroke={OUT} strokeWidth={1.3} />
      <Shadow uid={uid} cx={101} cy={410} rx={86} ry={6} />
      {/* pinza para bureta (doble mordaza) */}
      <rect x={100} y={128} width={92} height={9} rx={3} fill={`url(#p6metalh${uid})`} stroke={OUT} strokeWidth={1.2} />
      <rect x={182} y={118} width={26} height={30} rx={5} fill={`url(#p6metalv${uid})`} stroke={OUT} strokeWidth={1.2} />
      <path d="M 208 124 h 40" stroke={OUT} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M 208 142 h 40" stroke={OUT} strokeWidth={3.4} strokeLinecap="round" />
      <circle cx={248} cy={124} r={4.4} fill="#94a3b8" stroke={OUT} strokeWidth={1.1} />
      <circle cx={248} cy={142} r={4.4} fill="#94a3b8" stroke={OUT} strokeWidth={1.1} />
      <Leader x1={190} y1={112} x2={136} y2={104} tx={14} text="Pinza para bureta" />
      {/* bureta */}
      <rect x={bx - 13} y={topY} width={26} height={botY - topY} rx={3} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.6} />
      <rect x={bx - 11} y={liqTop} width={22} height={botY - liqTop - 2} fill="#eef6fb" opacity={0.85} />
      <ellipse cx={bx} cy={liqTop} rx={11} ry={2.6} fill="none" stroke="#64748b" strokeWidth={1.2} />
      <ellipse cx={bx} cy={liqTop} rx={11} ry={2.6} fill="#93c5fd" opacity={0.4} />
      {Array.from({ length: 21 }).map((_, v) => {
        const major = v % 5 === 0;
        return (
          <g key={v}>
            <line x1={bx + 13} y1={yFor(v)} x2={bx + (major ? 24 : 19)} y2={yFor(v)} stroke={OUT} strokeWidth={major ? 1.3 : 0.9} />
            {major && (
              <text x={bx + 28} y={yFor(v) + 3.2} fontSize={8.4} fontWeight={600} fill={FINE} fontFamily="system-ui, sans-serif">
                {v}
              </text>
            )}
          </g>
        );
      })}
      {/* llave de paso */}
      <rect x={bx - 12} y={botY} width={24} height={16} rx={3} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.4} />
      <rect x={bx + 12} y={botY + 5} width={20} height={6} rx={3} fill={`url(#p6brass${uid})`} stroke={OUT} strokeWidth={1.1} />
      <circle cx={bx + 32} cy={botY + 8} r={4.6} fill="#f5d99b" stroke={OUT} strokeWidth={1.1} />
      {/* punta */}
      <path d={`M ${bx - 5} ${botY + 16} h 10 l -3.4 22 h -3.2 Z`} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.3} />
      <Gloss d={`M ${bx - 8} ${topY + 8} v ${botY - topY - 18}`} w={1.8} o={0.7} />
      <Leader x1={bx + 44} y1={topY + 6} x2={bx + 96} y2={topY - 8} tx={bx + 100} text="Bureta de 20 mL (±0.05 mL)" />
      <Leader x1={bx + 33} y1={botY + 8} x2={bx + 88} y2={botY - 4} tx={bx + 92} text="Llave de paso" />
      <text x={bx - 88} y={topY + 10} textAnchor="end" fontSize={9.4} fontWeight={700} fill="#0e7490" fontFamily="system-ui, sans-serif">
        NaOH 0.1 M
      </text>
      {/* gota */}
      <path d={`M ${bx} ${botY + 38} q 4 7 0 11 q -4 -4 0 -11`} fill={`url(#p6drop${uid})`} stroke="#7dd3fc" strokeWidth={0.8} />
      {/* matraz Erlenmeyer */}
      <path
        d={`M ${bx - 17} 384 v 26 L ${bx - 74} 404 L ${bx - 74} 404 q 0 0 0 0`}
        fill="none"
      />
      <path
        d={`M ${bx - 17} 384 v 24 l -57 34 q -3 3 2 3 h 144 q 5 0 2 -3 l -57 -34 v -24`}
        fill={`url(#p6glass${uid})`}
        stroke={OUT}
        strokeWidth={1.6}
      />
      <path
        d={`M ${bx - 15.4} 386 v 22.4 l -52.6 31.4 q -2 2.6 1.6 2.6 h 132.8 q 3.6 0 1.6 -2.6 l -52.6 -31.4 v -22.4 Z`}
        fill="#fdf2f8"
        opacity={0.95}
      />
      <Gloss d={`M ${bx - 58} 428 q 10 -12 16 -16`} w={2} o={0.7} />
      <Shadow uid={uid} cx={bx} cy={446} rx={78} ry={6} />
      <Leader x1={bx - 74} y1={438} x2={bx - 120} y2={422} tx={bx - 214} text="Matraz Erlenmeyer de 250 mL" />
      <text x={bx - 214} y={436} fontSize={8.6} fill={FINE} fontFamily="system-ui, sans-serif">
        20 mL de alícuota +
      </text>
      <text x={bx - 214} y={446} fontSize={8.6} fill={FINE} fontFamily="system-ui, sans-serif">
        2 gotas de fenolftaleína
      </text>
      {/* frasco de fenolftaleína */}
      <rect x={452} y={356} width={34} height={56} rx={6} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.3} />
      <rect x={456} y={384} width={26} height={24} rx={3} fill={`url(#p6pink${uid})`} opacity={0.9} />
      <rect x={462} y={346} width={14} height={12} rx={2} fill="#d9a94e" stroke={OUT} strokeWidth={1.1} />
      <text x={469} y={378} textAnchor="middle" fontSize={7.2} fontWeight={700} fill="#831843" fontFamily="system-ui, sans-serif">
        fenol
      </text>
      <text x={469} y={426} textAnchor="middle" fontSize={8.2} fill={FINE} fontFamily="system-ui, sans-serif">
        indicador
      </text>
      <Leader x1={100} y1={400} x2={62} y2={376} tx={14} text="Soporte universal" />
    </svg>
  );
}

// ------------------------------------------------------------
// 5) Curva de titulación: fuerte vs débil con NaOH
// ------------------------------------------------------------
export function TitrationCurveArt({ className }: { className?: string }): ReactElement {
  const uid = "cur";
  const X0 = 62;
  const Y0 = 26;
  const W = 640;
  const H = 240;
  const xFor = (v: number) => X0 + (v / 25) * W;
  const yFor = (ph: number) => Y0 + (1 - ph / 14) * H;
  const strong: [number, number][] = [
    [0, 1.0], [4, 1.3], [8, 1.75], [12, 2.5], [14, 3.0], [16, 3.7], [17, 4.15], [17.7, 5.0], [17.9, 6.0], [18, 7.0], [18.1, 8.0], [18.35, 9.5], [19, 10.65], [20, 11.3], [22, 11.9], [25, 12.3],
  ];
  const weak: [number, number][] = [
    [0, 2.9], [4, 3.8], [8, 4.6], [9, 4.74], [12, 5.35], [14, 5.75], [16, 6.35], [17, 6.75], [17.7, 7.6], [18, 8.8], [18.3, 10.2], [19, 11.0], [20, 11.5], [22, 12.0], [25, 12.4],
  ];
  const path = (pts: [number, number][]) => pts.map((p, i) => `${i === 0 ? "M" : "L"} ${xFor(p[0]).toFixed(1)} ${yFor(p[1]).toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 760 320" className={className} role="img" aria-label="Curvas de titulación de ácido fuerte y ácido débil con NaOH">
      <Defs uid={uid} />
      {/* rejilla */}
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={`h${i}`} x1={X0} y1={yFor(i * 2)} x2={X0 + W} y2={yFor(i * 2)} stroke="#e2e8f0" strokeWidth={1} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={`v${i}`} x1={xFor(i * 5)} y1={Y0} x2={xFor(i * 5)} y2={Y0 + H} stroke="#e2e8f0" strokeWidth={1} />
      ))}
      {/* bandas de indicadores */}
      <rect x={X0} y={yFor(4.4)} width={W} height={yFor(3.1) - yFor(4.4)} fill="#fde047" opacity={0.28} />
      <rect x={X0} y={yFor(10)} width={W} height={yFor(8.2) - yFor(10)} fill="#f9a8d4" opacity={0.4} />
      <text x={X0 + W - 6} y={yFor(9.1) + 3} textAnchor="end" fontSize={8.6} fontWeight={700} fill="#be185d" fontFamily="system-ui, sans-serif">
        fenolftaleína 8.2–10.0 ✓ cruza el salto
      </text>
      <text x={X0 + W - 6} y={yFor(3.75) + 3} textAnchor="end" fontSize={8.6} fontWeight={700} fill="#a16207" fontFamily="system-ui, sans-serif">
        anaranjado 3.1–4.4 ✗ vira antes
      </text>
      {/* equivalencia */}
      <line x1={xFor(18)} y1={Y0} x2={xFor(18)} y2={Y0 + H} stroke="#059669" strokeWidth={1.6} strokeDasharray="5 4" />
      <text x={xFor(18) + 6} y={Y0 + 12} fontSize={9} fontWeight={700} fill="#047857" fontFamily="system-ui, sans-serif">
        punto de equivalencia
      </text>
      {/* ejes */}
      <rect x={X0} y={Y0} width={W} height={H} fill="none" stroke={OUT} strokeWidth={1.4} />
      {Array.from({ length: 8 }).map((_, i) => (
        <text key={`t${i}`} x={X0 - 6} y={yFor(i * 2) + 3} textAnchor="end" fontSize={9} fill={FINE} fontFamily="system-ui, sans-serif">
          {i * 2}
        </text>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <text key={`n${i}`} x={xFor(i * 5)} y={Y0 + H + 14} textAnchor="middle" fontSize={9} fill={FINE} fontFamily="system-ui, sans-serif">
          {i * 5}
        </text>
      ))}
      <text x={X0 + W / 2} y={Y0 + H + 30} textAnchor="middle" fontSize={10} fontWeight={700} fill={OUT} fontFamily="system-ui, sans-serif">
        V de NaOH 0.1 M añadido (mL)
      </text>
      <text x={16} y={Y0 + H / 2} textAnchor="middle" fontSize={10} fontWeight={700} fill={OUT} fontFamily="system-ui, sans-serif" transform={`rotate(-90 16 ${Y0 + H / 2})`}>
        pH
      </text>
      {/* curvas */}
      <path d={path(weak)} fill="none" stroke="#ea580c" strokeWidth={2.2} strokeDasharray="7 4" />
      <path d={path(strong)} fill="none" stroke="#0f172a" strokeWidth={2.4} />
      {/* leyenda */}
      <line x1={X0 + 12} y1={Y0 + 16} x2={X0 + 44} y2={Y0 + 16} stroke="#0f172a" strokeWidth={2.4} />
      <text x={X0 + 50} y={Y0 + 19.5} fontSize={9} fontWeight={600} fill="#0f172a" fontFamily="system-ui, sans-serif">
        HCl (fuerte) · equivalencia pH 7
      </text>
      <line x1={X0 + 12} y1={Y0 + 32} x2={X0 + 44} y2={Y0 + 32} stroke="#ea580c" strokeWidth={2.2} strokeDasharray="7 4" />
      <text x={X0 + 50} y={Y0 + 35.5} fontSize={9} fontWeight={600} fill="#9a3412" fontFamily="system-ui, sans-serif">
        Vinagre (débil) · equivalencia pH &gt; 7
      </text>
    </svg>
  );
}

// ------------------------------------------------------------
// 6) Mini-escenas del procedimiento (6)
// ------------------------------------------------------------
function Eye({ x, y, angle = 0, color = "#334155" }: { x: number; y: number; angle?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M -13 0 q 13 -9 26 0 q -13 9 -26 0 Z" fill="#ffffff" stroke={color} strokeWidth={1.4} />
      <circle cx={0} cy={0} r={4.6} fill="#0ea5e9" stroke={color} strokeWidth={1.1} />
      <circle cx={0} cy={0} r={1.8} fill="#0f172a" />
    </g>
  );
}

function Hand({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path
        d="M -14 -2 q -4 -12 6 -14 l 16 -3 q 7 -1 8 5 l 2 10 q 1 7 -6 8 l -14 3 q -9 1 -12 -9 Z"
        fill="#fcd9b8"
        stroke="#b45309"
        strokeWidth={1.3}
      />
      <path d="M -10 -6 q 8 -4 18 -5" fill="none" stroke="#d97706" strokeWidth={1} opacity={0.7} />
    </g>
  );
}

export function P6SceneArt({ scene, className }: { scene: string; className?: string }): ReactElement {
  const uid = `sc-${scene}`;
  const common = { viewBox: "0 0 320 190", className, role: "img" as const };
  const label = (x: number, y: number, text: string, color = "#334155", anchor: "start" | "middle" | "end" = "middle", size = 8.8, weight = 600) => (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color} fontFamily="system-ui, sans-serif">
      {text}
    </text>
  );

  if (scene === "dilucion-bad") {
    return (
      <svg {...common} aria-label="Dilución incorrecta: agua vertida sobre el ácido">
        <Defs uid={uid} />
        <Cup uid={uid} x={110} y={158} w={92} h={86} fill={`url(#p6acid${uid})`} label="" />
        {label(110, 26, "Ácido concentrado", "#b91c1c")}
        {label(110, 176, "HCl", "#7f1d1d", "middle", 9, 700)}
        <Cup uid={uid} x={252} y={158} w={80} h={74} fill={`url(#p6water${uid})`} label="" />
        {label(252, 176, "agua destilada", "#1d4ed8")}
        {/* flecha errónea: agua hacia el ácido */}
        <path d="M 218 96 q -42 -22 -66 8" fill="none" stroke="#dc2626" strokeWidth={2.6} strokeDasharray="6 4" />
        <path d="M 152 104 l 10 -9 l 1 12 Z" fill="#dc2626" />
        {label(160, 60, "¡agua sobre el ácido!", "#dc2626", "middle", 9, 700)}
        {/* salpicaduras */}
        {[
          [128, 92], [146, 78], [96, 86], [112, 72],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.4} fill="#f87171" />
        ))}
      </svg>
    );
  }

  if (scene === "llenado-ok") {
    const bx = 130;
    return (
      <svg {...common} aria-label="Llenado correcto de la bureta con la llave cerrada">
        <Defs uid={uid} />
        <rect x={bx - 12} y={30} width={24} height={104} rx={3} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.5} />
        <rect x={bx - 10} y={52} width={20} height={80} fill="#eef6fb" opacity={0.9} />
        <ellipse cx={bx} cy={52} rx={10} ry={2.4} fill="none" stroke="#64748b" strokeWidth={1.1} />
        {label(bx + 40, 46, "0", FINE, "start", 8.4)}
        <line x1={bx + 12} y1={46} x2={bx + 36} y2={46} stroke={OUT} strokeWidth={1.1} />
        <rect x={bx - 11} y={134} width={22} height={13} rx={3} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.2} />
        <rect x={bx + 11} y={138} width={18} height={5.5} rx={2.7} fill="#d9a94e" stroke={OUT} strokeWidth={1} />
        {label(bx + 62, 145, "llave cerrada", "#16a34a", "start", 9, 700)}
        {/* vertido desde arriba */}
        <path d={`M ${bx} 8 q 3 6 0 12 q -3 -6 0 -12`} fill={`url(#p6drop${uid})`} stroke="#7dd3fc" strokeWidth={0.8} />
        <path d={`M ${bx} 16 v 12`} stroke="#7dd3fc" strokeWidth={1.6} strokeDasharray="3 3" />
        <Hand x={bx - 34} y={16} scale={0.9} />
        {label(bx - 52, 20, "por encima del cero", FINE, "end", 8.4)}
        {label(160, 172, "Abre un instante la llave para llenar la punta y expulsar el aire", FINE, "middle", 8.2, 400)}
      </svg>
    );
  }

  if (scene === "menisco-ok") {
    const bx = 150;
    return (
      <svg {...common} aria-label="Lectura del menisco a la altura de los ojos">
        <Defs uid={uid} />
        <rect x={bx - 14} y={22} width={28} height={130} rx={3} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.5} />
        <rect x={bx - 12} y={70} width={24} height={80} fill="#eef6fb" opacity={0.9} />
        <ellipse cx={bx} cy={70} rx={12} ry={3} fill="none" stroke="#64748b" strokeWidth={1.4} />
        <line x1={bx + 14} y1={70} x2={bx + 66} y2={70} stroke="#059669" strokeWidth={1.4} strokeDasharray="4 3" />
        <Eye x={246} y={70} />
        {label(246, 54, "vista a la altura", "#047857", "middle", 8.8, 700)}
        {label(246, 92, "del menisco", "#047857", "middle", 8.8, 700)}
        {label(bx - 24, 74, "parte inferior", FINE, "end", 8.2)}
        {label(bx - 24, 84, "del menisco", FINE, "end", 8.2)}
        {label(160, 172, "Lee siempre de frente: evita el error de paralaje", FINE, "middle", 8.2, 400)}
      </svg>
    );
  }

  if (scene === "chorro-bad") {
    const bx = 150;
    return (
      <svg {...common} aria-label="Chorro grueso cerca del vire: incorrecto">
        <Defs uid={uid} />
        <rect x={bx - 12} y={18} width={24} height={78} rx={3} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.5} />
        <rect x={bx - 10} y={44} width={20} height={50} fill="#eef6fb" opacity={0.9} />
        <rect x={bx - 11} y={96} width={22} height={13} rx={3} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.2} />
        <rect x={bx + 11} y={100} width={18} height={5.5} rx={2.7} fill="#d9a94e" stroke={OUT} strokeWidth={1} />
        {/* chorro grueso */}
        <path d={`M ${bx} 109 v 34`} stroke="#7dd3fc" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
        <path d={`M ${bx - 2} 109 v 34`} stroke="#bae6fd" strokeWidth={3} strokeLinecap="round" />
        {/* matraz con rosa intenso */}
        <path
          d={`M ${bx - 15} 148 v 12 l -40 22 q -3 3 2 3 h 106 q 5 0 2 -3 l -40 -22 v -12`}
          fill={`url(#p6glass${uid})`}
          stroke={OUT}
          strokeWidth={1.5}
        />
        <path d={`M ${bx - 13.6} 150 v 10.6 l -36.6 21 q -2 2.6 1.6 2.6 h 96.4 q 3.6 0 1.6 -2.6 l -36.6 -21 v -10.6 Z`} fill={`url(#p6pink${uid})`} opacity={0.95} />
        {label(bx + 62, 172, "¡rosa intenso!", "#be185d", "start", 9, 700)}
        {/* salpicaduras */}
        {[
          [bx - 30, 146], [bx + 30, 144], [bx - 22, 152],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.2} fill="#7dd3fc" />
        ))}
        {label(160, 24, "cerca del vire: solo gota a gota", "#dc2626", "middle", 9.2, 700)}
      </svg>
    );
  }

  if (scene === "agitar-ok") {
    const cx = 150;
    return (
      <svg {...common} aria-label="Agitación circular del matraz durante la titulación">
        <Defs uid={uid} />
        <path
          d={`M ${cx - 14} 66 v 26 l -48 32 q -3 3 2 3 h 120 q 5 0 2 -3 l -48 -32 v -26`}
          fill={`url(#p6glass${uid})`}
          stroke={OUT}
          strokeWidth={1.5}
        />
        <path d={`M ${cx - 12.6} 82 v 10 l -44 29 q -2 2.6 1.6 2.6 h 108.8 q 3.6 0 1.6 -2.6 l -44 -29 v -10 Z`} fill="#fdf2f8" opacity={0.95} />
        {/* remolino */}
        <ellipse cx={cx} cy={112} rx={34} ry={9} fill="none" stroke="#f472b6" strokeWidth={1.4} opacity={0.75} />
        <ellipse cx={cx} cy={112} rx={20} ry={5.4} fill="none" stroke="#ec4899" strokeWidth={1.2} opacity={0.6} />
        {/* flechas circulares */}
        <path d={`M ${cx - 52} 112 a 52 14 0 1 1 20 11`} fill="none" stroke="#0ea5e9" strokeWidth={2} />
        <path d={`M ${cx - 32} 124 l -9 -1 l 5 -8 Z`} fill="#0ea5e9" />
        <Hand x={cx + 10} y={56} scale={1.05} />
        {label(160, 172, "Movimiento circular suave y constante", "#047857", "middle", 8.6, 600)}
        {label(160, 30, "Cada gota se mezcla con toda la solución", FINE, "middle", 8.2, 400)}
      </svg>
    );
  }

  // punta-bad
  return (
    <svg {...common} aria-label="Lectura inmediata sin esperar el escurrimiento: incorrecta">
      <Defs uid={uid} />
      <rect x={150 - 14} y={26} width={28} height={126} rx={3} fill={`url(#p6glass${uid})`} stroke={OUT} strokeWidth={1.5} />
      <rect x={150 - 12} y={70} width={24} height={80} fill="#eef6fb" opacity={0.9} />
      <ellipse cx={150} cy={70} rx={12} ry={3} fill="none" stroke="#64748b" strokeWidth={1.4} />
      {/* gotas escurriendo en las paredes */}
      {[
        [141, 88], [159, 100], [141, 112], [159, 124],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.8} fill="#93c5fd" />
      ))}
      {/* lectura errónea desde arriba */}
      <Eye x={236} y={44} angle={26} color="#dc2626" />
      <line x1={224} y1={50} x2={158} y2={72} stroke="#dc2626" strokeWidth={1.5} strokeDasharray="4 3" />
      <line x1={136} y1={70} x2={150} y2={70} stroke={OUT} strokeWidth={1.2} />
      {label(236, 30, "lectura desde arriba", "#dc2626", "middle", 8.8, 700)}
      {label(236, 96, "error de paralaje", "#dc2626", "middle", 8.2)}
      {label(160, 172, "Espera ~30 s a que escurra y lee con la bureta vertical", FINE, "middle", 8.2, 400)}
    </svg>
  );
}
