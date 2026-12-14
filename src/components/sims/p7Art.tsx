"use client";

// ============================================================
// P7 ART — Ilustraciones vectoriales de la Práctica 7
// (Estequiometría y rendimiento de reacción).
// Nivel: ilustración científica profesional (tesis de maestría).
// Mismo lenguaje visual que LabArt/p5Art/p6Art: degradados de
// vidrio y metal, brillos especulares, sombras de contacto,
// trazo #334155.
// ============================================================

import type { ReactElement } from "react";

const OUT = "#334155";
const FINE = "#64748b";

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`p7glass${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a9d7ef" stopOpacity="0.62" />
        <stop offset="0.16" stopColor="#eaf6fd" stopOpacity="0.34" />
        <stop offset="0.46" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="0.8" stopColor="#d5ecfa" stopOpacity="0.4" />
        <stop offset="1" stopColor="#8cc8e8" stopOpacity="0.62" />
      </linearGradient>
      <linearGradient id={`p7metal${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e2e8f0" />
        <stop offset="0.45" stopColor="#b8c4d2" />
        <stop offset="1" stopColor="#8493a6" />
      </linearGradient>
      <linearGradient id={`p7metalh${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#e2e8f0" />
        <stop offset="0.5" stopColor="#b8c4d2" />
        <stop offset="1" stopColor="#8493a6" />
      </linearGradient>
      <linearGradient id={`p7cus${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bae6fd" />
        <stop offset="1" stopColor="#38bdf8" />
      </linearGradient>
      <linearGradient id={`p7ppt${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7dd3fc" />
        <stop offset="1" stopColor="#0ea5e9" />
      </linearGradient>
      <linearGradient id={`p7naoh${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f0f9ff" />
        <stop offset="1" stopColor="#dbeafe" />
      </linearGradient>
      <linearGradient id={`p7wood${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d8c9ab" />
        <stop offset="1" stopColor="#b3a184" />
      </linearGradient>
      <linearGradient id={`p7oven${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#cbd5e1" />
        <stop offset="0.5" stopColor="#94a3b8" />
        <stop offset="1" stopColor="#64748b" />
      </linearGradient>
      <linearGradient id={`p7door${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#bae6fd" stopOpacity="0.75" />
        <stop offset="0.5" stopColor="#e0f2fe" stopOpacity="0.45" />
        <stop offset="1" stopColor="#7dd3fc" stopOpacity="0.7" />
      </linearGradient>
      <radialGradient id={`p7shade${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#1e293b" stopOpacity="0.16" />
        <stop offset="1" stopColor="#1e293b" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

const Shadow = ({ uid, cx, cy, rx, ry = 4 }: { uid: string; cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#p7shade${uid})`} />
);

const Gloss = ({ d, w = 2, o = 0.65 }: { d: string; w?: number; o?: number }) => (
  <path d={d} fill="none" stroke="#ffffff" strokeWidth={w} strokeLinecap="round" opacity={o} />
);

function Leader({ x1, y1, x2, y2, tx, text, color = "#334155", anchor = "start", fs = 9 }: { x1: number; y1: number; x2: number; y2: number; tx: number; text: string; color?: string; anchor?: "start" | "middle" | "end"; fs?: number }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={FINE} strokeWidth={0.9} strokeDasharray="2.5 2.5" />
      <text x={tx} y={y2 + 3.2} textAnchor={anchor} fontSize={fs} fontWeight={600} fill={color} fontFamily="system-ui, sans-serif">
        {text}
      </text>
    </g>
  );
}

/** Tubo de ensayo vertical con líquido, precipitado y etiqueta */
function Tube({ uid, x, y, h, w, liquid, liquidH, pptH, blue, label, sub }: { uid: string; x: number; y: number; h: number; w: number; liquid: boolean; liquidH: number; pptH: number; blue: boolean; label: string; sub?: string }) {
  const top = y - h;
  const bot = y;
  const pptTop = bot - 4 - pptH;
  return (
    <g>
      <Shadow uid={uid} cx={x} cy={y + 2} rx={w / 2 + 3} ry={2.5} />
      {liquid && (
        <>
          <rect x={x - w / 2 + 1.6} y={bot - 3 - liquidH} width={w - 3.2} height={liquidH} rx={2} fill={blue ? `url(#p7cus${uid})` : `url(#p7naoh${uid})`} opacity={0.85} />
          <line x1={x - w / 2 + 1.6} y1={bot - 3 - liquidH} x2={x + w / 2 - 1.6} y2={bot - 3 - liquidH} stroke="#0369a1" strokeWidth={0.8} opacity={0.5} />
        </>
      )}
      {pptH > 0 && (
        <path d={`M ${x - w / 2 + 1.6} ${pptTop} q ${w / 4} -3 ${w / 2 - 3.2} 0 v ${pptTop - bot < 0 ? pptH + 4 : 0} q 0 3 3 3 h ${w - 9.2} q 3 0 3 -3 v -${pptH} z`} fill={`url(#p7ppt${uid})`} opacity={0.95} />
      )}
      <path d={`M ${x - w / 2} ${top} v ${h - 4} q 0 4 4 4 h ${w - 8} q 4 0 4 -4 v ${-(h - 4)}`} fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.4} />
      <ellipse cx={x} cy={top} rx={w / 2} ry={2.6} fill="none" stroke={OUT} strokeWidth={1.2} />
      <Gloss d={`M ${x - w / 2 + 4} ${top + 7} v ${h - 18}`} w={1.6} o={0.7} />
      <text x={x} y={y + 13} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">
        {label}
      </text>
      {sub && (
        <text x={x} y={y + 23} textAnchor="middle" fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">
          {sub}
        </text>
      )}
    </g>
  );
}

// ------------------------------------------------------------
// Leyes ponderales: Proust (definidas) y Dalton (múltiples)
// ------------------------------------------------------------
export function StoichLawsArt({ className }: { className?: string }): ReactElement {
  const uid = "A";
  return (
    <svg viewBox="0 0 760 250" className={className} role="img" aria-label="Ley de las proporciones definidas y ley de las proporciones múltiples">
      <Defs uid={uid} />
      <rect x={0} y={0} width={760} height={250} fill="#f8fafc" rx={10} />
      <text x={380} y={22} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">
        Las dos leyes ponderales que fundamentan la estequiometría
      </text>

      {/* Proust */}
      <rect x={22} y={38} width={340} height={182} rx={8} fill="#ffffff" stroke="#cbd5e1" />
      <text x={192} y={58} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1d4ed8" fontFamily="system-ui, sans-serif">
        Proporciones DEFINIDAS (Proust, 1799)
      </text>
      <text x={192} y={72} textAnchor="middle" fontSize={8.6} fill={FINE} fontFamily="system-ui, sans-serif">
        el agua siempre es 11.2 % H y 88.8 % O en masa
      </text>
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={54 + i * 156} y={88} width={116} height={54} rx={5} fill={i === 0 ? "#e0f2fe" : "#ecfdf5"} stroke={i === 0 ? "#38bdf8" : "#34d399"} strokeWidth={1.3} />
          <text x={112 + i * 156} y={104} textAnchor="middle" fontSize={8.4} fontWeight={700} fill="#334155" fontFamily="system-ui, sans-serif">
            {i === 0 ? "Hielo glaciar" : "Agua de mar"}
          </text>
          <text x={112 + i * 156} y={116} textAnchor="middle" fontSize={7.6} fill={FINE} fontFamily="system-ui, sans-serif">
            {i === 0 ? "Andes · destilada" : "Pacífico · salada"}
          </text>
          <rect x={66 + i * 156} y={124} width={92} height={7} rx={3} fill="#f87171" />
          <rect x={66 + i * 156} y={131} width={92 * 0.126} height={6} rx={2.5} fill="#60a5fa" />
          <text x={112 + i * 156} y={148} textAnchor="middle" fontSize={7.2} fontWeight={600} fill="#475569" fontFamily="system-ui, sans-serif">
            O 88.8 % · H 11.2 %
          </text>
        </g>
      ))}
      <text x={192} y={168} textAnchor="middle" fontSize={9} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">
        ⇒ misma proporción másica, origen distinto
      </text>
      <text x={192} y={186} textAnchor="middle" fontSize={8.4} fill={FINE} fontFamily="system-ui, sans-serif">
        2 H₂ + O₂ → 2 H₂O: 4 g de H con 32 g de O, siempre
      </text>
      <text x={192} y={204} textAnchor="middle" fontSize={8.4} fill={FINE} fontFamily="system-ui, sans-serif">
        En esta práctica: Cu(OH)₂ siempre 65.1 % Cu · 32.8 % O · 2.1 % H
      </text>

      {/* Dalton */}
      <rect x={396} y={38} width={342} height={182} rx={8} fill="#ffffff" stroke="#cbd5e1" />
      <text x={567} y={58} textAnchor="middle" fontSize={11} fontWeight={700} fill="#7c3aed" fontFamily="system-ui, sans-serif">
        Proporciones MÚLTIPLES (Dalton, 1803)
      </text>
      <text x={567} y={72} textAnchor="middle" fontSize={8.6} fill={FINE} fontFamily="system-ui, sans-serif">
        C y O forman dos compuestos: 1 : 1 y 1 : 2
      </text>
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={418 + i * 156} y={86} width={120} height={66} rx={5} fill={i === 0 ? "#fef9f3" : "#f0fdf4"} stroke={i === 0 ? "#f59e0b" : "#22c55e"} strokeWidth={1.3} />
          <circle cx={448 + i * 156} cy={112} r={11} fill="#78716c" stroke={OUT} strokeWidth={1.1} />
          <text x={448 + i * 156} y={115.5} textAnchor="middle" fontSize={8.4} fontWeight={700} fill="#fff" fontFamily="system-ui, sans-serif">C</text>
          {[0, 1].slice(0, i + 1).map((j) => (
            <g key={j}>
              <circle cx={486 + j * 24 + i * 156} cy={112} r={9.4} fill="#f87171" stroke={OUT} strokeWidth={1.1} />
              <text x={486 + j * 24 + i * 156} y={115.5} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#fff" fontFamily="system-ui, sans-serif">O</text>
            </g>
          ))}
          <text x={478 + i * 156} y={142} textAnchor="middle" fontSize={9.4} fontWeight={800} fill="#0f172a" fontFamily="system-ui, sans-serif">
            {i === 0 ? "CO · 1.33 g O / g C" : "CO₂ · 2.66 g O / g C"}
          </text>
        </g>
      ))}
      <text x={567} y={168} textAnchor="middle" fontSize={9} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">
        ⇒ 2.66 / 1.33 = 2 · número entero sencillo
      </text>
      <text x={567} y={186} textAnchor="middle" fontSize={8.4} fill={FINE} fontFamily="system-ui, sans-serif">
        Análogo en esta práctica: CuSO₄ : NaOH = 1 : 2
      </text>
      <text x={567} y={204} textAnchor="middle" fontSize={8.4} fill={FINE} fontFamily="system-ui, sans-serif">
        y Cu : O : H en el Cu(OH)₂, siempre igual
      </text>
    </svg>
  );
}

// ------------------------------------------------------------
// La ruta estequiométrica (mapa de conversiones)
// ------------------------------------------------------------
export function MoleRoadArt({ className }: { className?: string }): ReactElement {
  const uid = "B";
  const nodes = [
    { x: 96, t: "MASA", f: "gramos (g)", sub: "balanza analítica" },
    { x: 292, t: "MOLES", f: "n = m / M", sub: "n = C × V (soluciones)" },
    { x: 488, t: "RAZÓN MOLAR", f: "coeficientes", sub: "CuSO₄ : NaOH = 1 : 2" },
    { x: 684, t: "PRODUCTO", f: "masa teórica", sub: "m = n × M(Cu(OH)₂)" },
  ];
  return (
    <svg viewBox="0 0 780 132" className={className} role="img" aria-label="Ruta de conversión estequiométrica de masa a producto">
      <Defs uid={uid} />
      <rect x={0} y={0} width={780} height={132} fill="#f8fafc" rx={10} />
      {nodes.map((n, i) => (
        <g key={n.t}>
          <rect x={n.x - 78} y={26} width={156} height={62} rx={9} fill={i === 3 ? "#dcfce7" : i === 2 ? "#fef3c7" : "#ffffff"} stroke={i === 3 ? "#16a34a" : i === 2 ? "#d97706" : "#94a3b8"} strokeWidth={1.5} />
          <text x={n.x} y={46} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="#0f172a" fontFamily="system-ui, sans-serif">{n.t}</text>
          <text x={n.x} y={63} textAnchor="middle" fontSize={9.6} fontWeight={600} fill="#1d4ed8" fontFamily="system-ui, sans-serif">{n.f}</text>
          <text x={n.x} y={78} textAnchor="middle" fontSize={7.8} fill={FINE} fontFamily="system-ui, sans-serif">{n.sub}</text>
          {i < 3 && (
            <g>
              <line x1={n.x + 80} y1={57} x2={n.x + 96} y2={57} stroke="#475569" strokeWidth={2} markerEnd="url(#p7arrB)" />
              <text x={n.x + 88} y={48} textAnchor="middle" fontSize={7.6} fill={FINE} fontFamily="system-ui, sans-serif">÷ / ×</text>
            </g>
          )}
        </g>
      ))}
      <defs>
        <marker id="p7arrB" markerWidth="7" markerHeight="7" refX="5.6" refY="2.8" orient="auto">
          <path d="M0,0 L6,2.8 L0,5.6 z" fill="#475569" />
        </marker>
      </defs>
      <text x={390} y={116} textAnchor="middle" fontSize={9} fontWeight={600} fill="#475569" fontFamily="system-ui, sans-serif">
        La tabla del manual recorre esta ruta por cada tubo: C × V → moles → limitante → teórico → real → % de rendimiento
      </text>
    </svg>
  );
}

// ------------------------------------------------------------
// Reactivo limitante — analogía + la proporción 1:2 de la práctica
// ------------------------------------------------------------
export function LimitingArt({ className }: { className?: string }): ReactElement {
  const uid = "C";
  return (
    <svg viewBox="0 0 760 236" className={className} role="img" aria-label="Diagrama del reactivo limitante con la proporción 1:2 de la práctica">
      <Defs uid={uid} />
      <rect x={0} y={0} width={760} height={236} fill="#f8fafc" rx={10} />
      <text x={380} y={20} textAnchor="middle" fontSize={12} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">
        Reactivo limitante: el que se agota primero fija el producto (proporción CuSO₄ : NaOH = 1 : 2)
      </text>

      {/* tubo 2: NaOH limitante */}
      <g>
        <rect x={40} y={40} width={330} height={160} rx={8} fill="#fff" stroke="#cbd5e1" />
        <text x={205} y={60} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#1d4ed8" fontFamily="system-ui, sans-serif">Tubo 2 · 3 mL CuSO₄ + 2 mL sosa</text>
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={64 + i * 156} y={78} width={128} height={22} rx={4} fill={i === 0 ? "#dbeafe" : "#f1f5f9"} stroke={i === 0 ? "#3b82f6" : "#64748b"} strokeWidth={1.2} />
            <text x={128 + i * 156} y={93} textAnchor="middle" fontSize={8.8} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">
              {i === 0 ? "0.15 mmol Cu²⁺" : "0.10 mmol OH⁻"}
            </text>
          </g>
        ))}
        <text x={128} y={118} textAnchor="middle" fontSize={8.6} fill={FINE} fontFamily="system-ui, sans-serif">necesitan 0.30 mmol de OH⁻</text>
        <text x={284} y={118} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">solo hay 0.10 ⇒ SE AGOTA</text>
        <rect x={88} y={132} width={234} height={26} rx={5} fill="#dcfce7" stroke="#16a34a" strokeWidth={1.3} />
        <text x={205} y={149} textAnchor="middle" fontSize={9.2} fontWeight={800} fill="#14532d" fontFamily="system-ui, sans-serif">producto = min(0.15, 0.10/2) = 0.05 mmol → 4.88 mg</text>
        <text x={205} y={176} textAnchor="middle" fontSize={8.8} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">LIMITANTE: la sosa · EXCESO: Cu²⁺ (solución azul)</text>
        <text x={205} y={190} textAnchor="middle" fontSize={8} fill={FINE} fontFamily="system-ui, sans-serif">el sobrenadante queda azul por el Cu²⁺ sin precipitar</text>
      </g>

      {/* tubo 7: CuSO₄ limitante */}
      <g>
        <rect x={392} y={40} width={330} height={160} rx={8} fill="#fff" stroke="#cbd5e1" />
        <text x={557} y={60} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#7c3aed" fontFamily="system-ui, sans-serif">Tubo 7 · 3 mL CuSO₄ + 7 mL sosa</text>
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={416 + i * 156} y={78} width={128} height={22} rx={4} fill={i === 0 ? "#f1f5f9" : "#dbeafe"} stroke={i === 0 ? "#64748b" : "#3b82f6"} strokeWidth={1.2} />
            <text x={480 + i * 156} y={93} textAnchor="middle" fontSize={8.8} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">
              {i === 0 ? "0.15 mmol Cu²⁺" : "0.35 mmol OH⁻"}
            </text>
          </g>
        ))}
        <text x={480} y={118} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">solo hay 0.15 ⇒ SE AGOTA</text>
        <text x={636} y={118} textAnchor="middle" fontSize={8.6} fill={FINE} fontFamily="system-ui, sans-serif">necesita solo 0.30 mmol</text>
        <rect x={440} y={132} width={234} height={26} rx={5} fill="#dcfce7" stroke="#16a34a" strokeWidth={1.3} />
        <text x={557} y={149} textAnchor="middle" fontSize={9.2} fontWeight={800} fill="#14532d" fontFamily="system-ui, sans-serif">producto = min(0.15, 0.35/2) = 0.15 mmol → 14.63 mg</text>
        <text x={557} y={176} textAnchor="middle" fontSize={8.8} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">LIMITANTE: el CuSO₄ · EXCESO: 0.05 mmol de NaOH</text>
        <text x={557} y={190} textAnchor="middle" fontSize={8} fill={FINE} fontFamily="system-ui, sans-serif">el sobrenadante queda incoloro: ya no hay Cu²⁺ libre</text>
      </g>
      <text x={380} y={222} textAnchor="middle" fontSize={9} fontWeight={600} fill="#475569" fontFamily="system-ui, sans-serif">
        Del tubo 6 en adelante el precipitado ya no crece: más sosa no puede fabricar más Cu(OH)₂ sin cobre
      </text>
    </svg>
  );
}

// ------------------------------------------------------------
// Rendimiento de reacción — fórmula y fuentes de pérdida
// ------------------------------------------------------------
export function YieldArt({ className }: { className?: string }): ReactElement {
  const uid = "D";
  return (
    <svg viewBox="0 0 760 190" className={className} role="img" aria-label="Cálculo del porcentaje de rendimiento">
      <Defs uid={uid} />
      <rect x={0} y={0} width={760} height={190} fill="#f8fafc" rx={10} />
      <rect x={26} y={22} width={300} height={146} rx={8} fill="#fff" stroke="#cbd5e1" />
      <text x={176} y={44} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">Rendimiento de reacción</text>
      <rect x={52} y={56} width={248} height={40} rx={6} fill="#ecfdf5" stroke="#16a34a" strokeWidth={1.4} />
      <text x={176} y={74} textAnchor="middle" fontSize={10.6} fontWeight={800} fill="#14532d" fontFamily="system-ui, sans-serif">%R = ( m real / m teórica ) × 100</text>
      <text x={176} y={88} textAnchor="middle" fontSize={7.8} fill={FINE} fontFamily="system-ui, sans-serif">real: balanza · teórica: cálculo estequiométrico</text>
      <text x={176} y={116} textAnchor="middle" fontSize={8.8} fontWeight={600} fill="#334155" fontFamily="system-ui, sans-serif">Ejemplo del tubo 6: real 12.95 mg / teórico 14.63 mg</text>
      <text x={176} y={132} textAnchor="middle" fontSize={10.4} fontWeight={800} fill="#16a34a" fontFamily="system-ui, sans-serif">= 88.5 % de rendimiento</text>
      <text x={176} y={154} textAnchor="middle" fontSize={8} fill={FINE} fontFamily="system-ui, sans-serif">R &lt; 100 % normal · R &gt; 100 % ⇒ producto húmedo</text>

      <rect x={352} y={22} width={382} height={146} rx={8} fill="#fff" stroke="#cbd5e1" />
      <text x={543} y={44} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0f172a" fontFamily="system-ui, sans-serif">¿Por qué se pierde producto?</text>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={376} y={58 + i * 34} width={74} height={26} rx={4} fill="#eff6ff" stroke="#3b82f6" strokeWidth={1.2} />
          <text x={413} y={74 + i * 34} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#1e3a8a" fontFamily="system-ui, sans-serif">
            {["Transferencia", "Filtrado", "Lavado"][i]}
          </text>
          <line x1={456} y1={71 + i * 34} x2={474} y2={71 + i * 34} stroke={FINE} strokeWidth={1} strokeDasharray="2.5 2.5" />
          <text x={482} y={68 + i * 34} fontSize={8.6} fontWeight={600} fill="#334155" fontFamily="system-ui, sans-serif">
            {["residuos en paredes del tubo y vasos", "partículas finas que atraviesan el papel", "ligera solubilidad del Cu(OH)₂ en el filtrado"][i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ------------------------------------------------------------
// Pipeta graduada 10 mL con perilla (material)
// ------------------------------------------------------------
export function PipetteArt({ className }: { className?: string }): ReactElement {
  const uid = "E";
  return (
    <svg viewBox="0 0 150 220" className={className} role="img" aria-label="Pipeta graduada de 10 mL con perilla propipeta">
      <Defs uid={uid} />
      {/* perilla */}
      <circle cx={75} cy={26} r={13} fill={`url(#p7metal${uid})`} stroke={OUT} strokeWidth={1.5} />
      <circle cx={75} cy={26} r={6.5} fill="#94a3b8" stroke={OUT} strokeWidth={1} />
      <rect x={70} y={38} width={10} height={14} fill={`url(#p7metalh${uid})`} stroke={OUT} strokeWidth={1.2} />
      {/* tubo */}
      <path d={`M ${75 - 5.4} 52 v 138 q 0 7 5.4 7 q 5.4 0 5.4 -7 v -138 z`} fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.4} />
      <rect x={70} y={118} width={10} height={62} fill={`url(#p7cus${uid})`} opacity={0.85} />
      <ellipse cx={75} cy={118} rx={5} ry={1.8} fill="#0284c7" opacity={0.65} />
      <Gloss d={`M ${75 - 3} 60 v 120`} w={1.3} o={0.75} />
      {/* graduaciones */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => (
        <g key={k}>
          <line x1={80.4} y1={180 - k * 6.2} x2={k % 5 === 0 ? 88.5 : 85} y2={180 - k * 6.2} stroke={OUT} strokeWidth={k % 5 === 0 ? 1.2 : 0.8} />
          {k % 5 === 0 && (
            <text x={91} y={183 - k * 6.2} fontSize={6.8} fill={FINE} fontFamily="system-ui, sans-serif">{k}</text>
          )}
        </g>
      ))}
      <Leader x1={80} y1={118} x2={112} y2={108} tx={114} text="menisco a la altura de los ojos" fs={7} />
      <text x={75} y={214} textAnchor="middle" fontSize={8.4} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">Pipeta 10 mL + perilla</text>
    </svg>
  );
}

// ------------------------------------------------------------
// Filtración: embudo + papel + varilla + erlenmeyer
// ------------------------------------------------------------
export function FiltrationArt({ className }: { className?: string }): ReactElement {
  const uid = "F";
  return (
    <svg viewBox="0 0 190 230" className={className} role="img" aria-label="Equipo de filtración: embudo con papel filtro, varilla de vidrio y matraz Erlenmeyer">
      <Defs uid={uid} />
      {/* aro y soporte */}
      <rect x={168} y={18} width={7} height={186} fill={`url(#p7metal${uid})`} stroke={OUT} strokeWidth={1} />
      <rect x={60} y={30} width={112} height={5} rx={2} fill={`url(#p7metalh${uid})`} stroke={OUT} strokeWidth={1} />
      {/* embudo */}
      <path d="M 62 38 L 122 38 L 96 106 L 88 106 z" fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.5} />
      <path d="M 88 106 h 8 l -1.6 26 h -4.8 z" fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.2} />
      {/* papel filtro plegado */}
      <path d="M 64 40 L 92 96 L 120 40 q -28 14 -56 0 z" fill="#f8fafc" stroke={OUT} strokeWidth={1.2} />
      <path d="M 70 44 L 92 90 L 114 44" fill="none" stroke="#cbd5e1" strokeWidth={0.9} />
      <path d="M 78 47 L 92 84 L 106 47" fill="none" stroke="#cbd5e1" strokeWidth={0.9} />
      {/* precipitado sobre el papel */}
      <path d="M 74 52 q 18 8 36 0 q -6 14 -18 14 q -12 0 -18 -14 z" fill={`url(#p7ppt${uid})`} opacity={0.92} />
      {/* varilla */}
      <line x1={140} y1={22} x2={93} y2={78} stroke="#bae6fd" strokeWidth={3.4} strokeOpacity={0.85} />
      <line x1={140} y1={22} x2={93} y2={78} stroke={OUT} strokeWidth={0.6} strokeOpacity={0.7} />
      {/* erlenmeyer receptor */}
      <Shadow uid={uid} cx={92} cy={206} rx={34} />
      <path d={`M 70 206 l 10 -50 q 10 -8 24 0 l 10 50 z`} fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.5} />
      <path d={`M 76 204 l 7 -36 q 9 -6 18 0 l 7 36 z`} fill="#dbeafe" opacity={0.85} />
      <Gloss d={`M 76 160 l 8 -14`} w={1.6} />
      {/* chorro escurriendo */}
      <line x1={92} y1={106} x2={92} y2={160} stroke="#bae6fd" strokeWidth={2.6} strokeOpacity={0.8} />
      <Leader x1={120} y1={46} x2={148} y2={42} tx={150} text="papel filtro" fs={7.4} />
      <Leader x1={96} y1={96} x2={148} y2={96} tx={150} text="varilla guía" fs={7.4} />
      <text x={95} y={224} textAnchor="middle" fontSize={8.4} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">Embudo · papel · varilla · matraz</text>
    </svg>
  );
}

// ------------------------------------------------------------
// Estufa + balanza analítica (material)
// ------------------------------------------------------------
export function OvenBalanceArt({ className }: { className?: string }): ReactElement {
  const uid = "G";
  return (
    <svg viewBox="0 0 300 210" className={className} role="img" aria-label="Estufa de secado y balanza analítica">
      <Defs uid={uid} />
      {/* estufa */}
      <rect x={16} y={30} width={118} height={128} rx={8} fill={`url(#p7oven${uid})`} stroke={OUT} strokeWidth={1.5} />
      <rect x={28} y={44} width={72} height={98} rx={4} fill={`url(#p7door${uid})`} stroke={OUT} strokeWidth={1.3} />
      {[0, 1].map((i) => (
        <line key={i} x1={30} y1={78 + i * 34} x2={98} y2={78 + i * 34} stroke={OUT} strokeWidth={1} opacity={0.6} />
      ))}
      <rect x={38} y={58} width={26} height={18} rx={2} fill="#f8fafc" stroke={OUT} strokeWidth={1} />
      <path d="M 40 70 q 9 -8 18 0 q -4 6 -9 6 q -5 0 -9 -6 z" fill={`url(#p7ppt${uid})`} opacity={0.9} />
      <rect x={38} y={92} width={26} height={18} rx={2} fill="#f8fafc" stroke={OUT} strokeWidth={1} />
      <path d="M 40 104 q 9 -8 18 0 q -4 6 -9 6 q -5 0 -9 -6 z" fill={`url(#p7ppt${uid})`} opacity={0.9} />
      <rect x={104} y={44} width={22} height={26} rx={3} fill="#0f172a" />
      <text x={115} y={61} textAnchor="middle" fontSize={9} fontWeight={700} fill="#4ade80" fontFamily="monospace">105°</text>
      <circle cx={115} cy={86} r={7.5} fill="#e2e8f0" stroke={OUT} strokeWidth={1.1} />
      <line x1={115} y1={86} x2={119} y2={81} stroke="#b91c1c" strokeWidth={1.4} strokeLinecap="round" />
      <text x={75} y={176} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">Estufa · 105 °C</text>
      <text x={75} y={187} textAnchor="middle" fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">evapora el agua de humedad</text>

      {/* balanza analítica */}
      <Shadow uid={uid} cx={225} cy={168} rx={62} ry={5} />
      <rect x={168} y={140} width={114} height={24} rx={5} fill={`url(#p7metal${uid})`} stroke={OUT} strokeWidth={1.4} />
      <rect x={182} y={118} width={86} height={24} rx={4} fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.2} opacity={0.85} />
      <rect x={186} y={96} width={78} height={24} rx={3} fill="#0f172a" />
      <text x={225} y={113} textAnchor="middle" fontSize={10} fontWeight={700} fill="#4ade80" fontFamily="monospace">0.8741 g</text>
      <ellipse cx={225} cy={118} rx={26} ry={5} fill={`url(#p7metalh${uid})`} stroke={OUT} strokeWidth={1.1} />
      <rect x={196} y={146} width={26} height={14} rx={2.5} fill="#0f172a" />
      <text x={209} y={156} textAnchor="middle" fontSize={6.4} fontWeight={700} fill="#4ade80" fontFamily="monospace">TARE</text>
      <circle cx={248} cy={153} r={5.5} fill="#e2e8f0" stroke={OUT} strokeWidth={1} />
      <text x={225} y={182} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">Balanza analítica · ±0.001 g</text>
    </svg>
  );
}

// ------------------------------------------------------------
// Gradilla con los 7 tubos del manual (resultado de la serie)
// ------------------------------------------------------------
export function Rack7Art({ className }: { className?: string }): ReactElement {
  const uid = "H";
  const heights = [5, 10, 15, 20, 25, 30, 30]; // altura del precipitado ∝ mmol
  const blues = [true, true, true, true, true, false, false];
  return (
    <svg viewBox="0 0 560 210" className={className} role="img" aria-label="Gradilla con 7 tubos: el precipitado crece hasta el tubo 6 y se estanca en el 7">
      <Defs uid={uid} />
      <rect x={0} y={0} width={560} height={210} fill="#f8fafc" rx={10} />
      {heights.map((h, i) => {
        const x = 62 + i * 62;
        return <Tube key={i} uid={uid} x={x} y={158} h={86} w={34} liquid liquidH={52 - heights[i] * 0.55} pptH={h} blue={blues[i]} label={`${i + 1}`} sub={blues[i] ? "azul: Cu²⁺" : "incoloro"} />;
      })}
      {/* gradilla madera */}
      <rect x={22} y={70} width={508} height={10} rx={4} fill={`url(#p7wood${uid})`} stroke={OUT} strokeWidth={1.2} />
      <rect x={22} y={158} width={508} height={22} rx={4} fill={`url(#p7wood${uid})`} stroke={OUT} strokeWidth={1.2} />
      <text x={276} y={200} textAnchor="middle" fontSize={9} fontWeight={600} fill="#475569" fontFamily="system-ui, sans-serif">
        3 mL de CuSO₄ 0.05 M en todos · sosa creciente 1→7 mL · la altura del Cu(OH)₂ se estanca a partir del tubo 6
      </text>
    </svg>
  );
}

// ------------------------------------------------------------
// Mini-escenas ✓ / ✗ del procedimiento
// ------------------------------------------------------------
export function P7SceneArt({ scene, className }: { scene: string; className?: string }): ReactElement {
  const uid = scene;
  const tube = (x: number, y: number, fill: string, h = 40) => (
    <g>
      <path d={`M ${x - 11} ${y - h} v ${h - 4} q 0 4 4 4 h 14 q 4 0 4 -4 v ${-(h - 4)}`} fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.3} />
      <rect x={x - 9.4} y={y - h / 2 - 4} width={18.8} height={h / 2} rx={2} fill={fill} opacity={0.85} />
    </g>
  );
  return (
    <svg viewBox="0 0 180 120" className={className} role="img" aria-label={`Escena de técnica: ${scene}`}>
      <Defs uid={uid} />
      <rect x={0} y={0} width={180} height={120} fill="#f1f5f9" />
      <rect x={0} y={100} width={180} height={20} fill="#cbd5e1" />
      {scene === "pipeta-mix-bad" && (
        <g>
          <path d="M 26 96 l 8 -30 q 12 -8 24 0 l 8 30 z" fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.2} />
          <rect x={33} y={82} width={26} height={13} rx={2} fill={`url(#p7cus${uid})`} opacity={0.8} />
          <path d="M 118 96 l 8 -30 q 12 -8 24 0 l 8 30 z" fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.2} />
          <rect x={125} y={82} width={26} height={13} rx={2} fill={`url(#p7naoh${uid})`} opacity={0.9} />
          <line x1={90} y1={12} x2={90} y2={66} stroke="#bae6fd" strokeWidth={4} />
          <circle cx={90} cy={12} r={7} fill={`url(#p7metal${uid})`} stroke={OUT} strokeWidth={1.2} />
          <path d="M 60 30 q 20 8 26 34" fill="none" stroke="#38bdf8" strokeWidth={1.6} strokeDasharray="3 2.4" />
          <text x={90} y={84} textAnchor="middle" fontSize={7.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">¡mima pipeta en ambas!</text>
        </g>
      )}
      {scene === "perilla-ok" && (
        <g>
          <circle cx={90} cy={26} r={12} fill={`url(#p7metal${uid})`} stroke={OUT} strokeWidth={1.4} />
          <rect x={86} y={38} width={8} height={12} fill={`url(#p7metalh${uid})`} stroke={OUT} strokeWidth={1.1} />
          <line x1={90} y1={50} x2={90} y2={94} stroke="#bae6fd" strokeWidth={4.4} />
          <rect x={88} y={62} width={4} height={30} fill={`url(#p7cus${uid})`} opacity={0.8} />
          <line x1={90} y1={62} x2={90} y2={62} stroke="#0369a1" strokeWidth={1} />
          <Leader x1={95} y1={62} x2={132} y2={56} tx={134} text="menisco en la marca" fs={7} />
        </g>
      )}
      {scene === "vertido-ok" && (
        <g>
          <line x1={78} y1={14} x2={82} y2={48} stroke="#bae6fd" strokeWidth={4} strokeOpacity={0.9} />
          {tube(84, 100, `url(#p7cus${uid})`, 46)}
          <line x1={82} y1={48} x2={82} y2={74} stroke="#bae6fd" strokeWidth={1.8} strokeOpacity={0.85} />
          <Leader x1={86} y1={52} x2={130} y2={44} tx={132} text="punta toca la pared" fs={7} />
          <Leader x1={86} y1={68} x2={130} y2={70} tx={132} text="escurre sola" fs={7} />
        </g>
      )}
      {scene === "dedo-bad" && (
        <g>
          {tube(90, 100, `url(#p7cus${uid})`, 46)}
          <ellipse cx={90} cy={54} rx={9} ry={5.5} fill="#fbbf77" stroke={OUT} strokeWidth={1.1} />
          <rect x={83} y={30} width={14} height={22} rx={6} fill="#fbbf77" stroke={OUT} strokeWidth={1.1} />
          <path d="M 74 66 q 8 6 16 0 M 82 72 q 8 5 16 -1" fill="none" stroke="#38bdf8" strokeWidth={1.4} opacity={0.7} />
          <text x={90} y={24} textAnchor="middle" fontSize={7.6} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">sosa + piel = quemadura</text>
        </g>
      )}
      {scene === "varilla-ok" && (
        <g>
          <path d="M 96 44 L 134 44 L 116 84 L 110 84 z" fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1.3} />
          <path d="M 112 84 h 4 l -1 12 h -2 z" fill={`url(#p7glass${uid})`} stroke={OUT} strokeWidth={1} />
          <path d="M 98 46 L 113 80 L 130 46 q -16 8 -32 0 z" fill="#f8fafc" stroke={OUT} strokeWidth={1} />
          <path d="M 102 52 q 11 6 24 0 q -4 9 -12 9 q -8 0 -12 -9 z" fill={`url(#p7ppt${uid})`} opacity={0.9} />
          <line x1={152} y1={22} x2={112} y2={62} stroke="#bae6fd" strokeWidth={3} strokeOpacity={0.9} />
          {tube(52, 92, `url(#p7cus${uid})`, 40)}
          <path d="M 62 58 q 26 2 46 0" fill="none" stroke="#38bdf8" strokeWidth={1.4} strokeDasharray="3 2.4" opacity={0.8} />
          <Leader x1={134} y1={52} x2={158} y2={92} tx={159} text="sin rebasar" fs={7} />
        </g>
      )}
      {scene === "caliente-bad" && (
        <g>
          <rect x={168} y={110} width={114} height={24} rx={5} fill={`url(#p7metal${uid})`} stroke={OUT} strokeWidth={1.3} />
          <rect x={186} y={96} width={78} height={24} rx={3} fill="#0f172a" transform="translate(-96 0)" />
          <text x={137} y={113} textAnchor="middle" fontSize={10} fontWeight={700} fill="#4ade80" fontFamily="monospace" transform="translate(-96 0)">?.??? g</text>
          <ellipse cx={116} cy={110} rx={22} ry={4.6} fill={`url(#p7metalh${uid})`} stroke={OUT} strokeWidth={1} />
          <rect x={104} y={94} width={24} height={16} rx={2} fill="#f8fafc" stroke={OUT} strokeWidth={1} />
          <path d="M 107 102 q 9 -7 18 0 q -4 6 -9 6 q -5 0 -9 -6 z" fill={`url(#p7ppt${uid})`} opacity={0.9} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${106 + i * 9} 88 q 3 -6 0 -12 q -3 -6 1 -10`} fill="none" stroke="#94a3b8" strokeWidth={1.2} opacity={0.75} />
          ))}
          <text x={116} y={128} textAnchor="middle" fontSize={7.4} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">convección: lectura errática</text>
        </g>
      )}
    </svg>
  );
}
