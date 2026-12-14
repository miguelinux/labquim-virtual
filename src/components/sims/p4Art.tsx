"use client";

// ============================================================
// P4 ART — Ilustraciones vectoriales de la Práctica 4
// (Enlaces químicos y conductividad eléctrica).
// Nivel: ilustración científica profesional (tesis de maestría).
// Mismo lenguaje visual que LabArt/p2Art/p3Art: degradados de
// vidrio y metal, brillos especulares, sombras de contacto,
// trazo #334155.
// ============================================================

import type { ReactElement } from "react";

const OUT = "#334155";
const FINE = "#64748b";

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`p4glass${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a9d7ef" stopOpacity="0.62" />
        <stop offset="0.16" stopColor="#eaf6fd" stopOpacity="0.34" />
        <stop offset="0.46" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="0.8" stopColor="#d5ecfa" stopOpacity="0.4" />
        <stop offset="1" stopColor="#8cc8e8" stopOpacity="0.62" />
      </linearGradient>
      <linearGradient id={`p4metalv${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e2e8f0" />
        <stop offset="0.45" stopColor="#b8c4d2" />
        <stop offset="1" stopColor="#8493a6" />
      </linearGradient>
      <linearGradient id={`p4graph${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4b5563" />
        <stop offset="0.4" stopColor="#6b7280" />
        <stop offset="1" stopColor="#374151" />
      </linearGradient>
      <linearGradient id={`p4wood${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d8c9ab" />
        <stop offset="1" stopColor="#b3a184" />
      </linearGradient>
      <radialGradient id={`p4shade${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#1e293b" stopOpacity="0.16" />
        <stop offset="1" stopColor="#1e293b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`p4glow${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fde68a" stopOpacity="0.95" />
        <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`p4na${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#e7edf4" />
        <stop offset="1" stopColor="#9fb0c3" />
      </radialGradient>
      <radialGradient id={`p4cl${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#d1fae5" />
        <stop offset="1" stopColor="#6ee7b7" />
      </radialGradient>
      <radialGradient id={`p4o${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#fecaca" />
        <stop offset="1" stopColor="#f87171" />
      </radialGradient>
      <radialGradient id={`p4cu${uid}`} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#dbeafe" />
        <stop offset="1" stopColor="#93c5fd" />
      </radialGradient>
    </defs>
  );
}

const Shadow = ({ uid, cx, cy, rx, ry = 4 }: { uid: string; cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#p4shade${uid})`} />
);

const Gloss = ({ d, w = 2, o = 0.65 }: { d: string; w?: number; o?: number }) => (
  <path d={d} fill="none" stroke="#ffffff" strokeWidth={w} strokeLinecap="round" opacity={o} />
);

/** Átomo genérico con capa de valencia y electrones como puntos */
function Atom({
  uid,
  x,
  y,
  r,
  grad,
  label,
  valence,
  dots,
}: {
  uid: string;
  x: number;
  y: number;
  r: number;
  grad: string;
  label: string;
  valence: number;
  dots: [number, number][];
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={`url(#p4${grad}${uid})`} stroke={OUT} strokeWidth={1.6} />
      <circle cx={x} cy={y} r={r + 9} fill="none" stroke={FINE} strokeWidth={1} strokeDasharray="2.4 2.4" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={13} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">
        {label}
      </text>
      {dots.map(([dx, dy], i) => (
        <circle key={i} cx={x + dx} cy={y + dy} r={2.4} fill="#fbbf24" stroke="#92400e" strokeWidth={0.8} />
      ))}
      <text x={x} y={y - r - 13} textAnchor="middle" fontSize={7.6} fill={FINE} fontFamily="system-ui, sans-serif">
        {valence} e⁻ de valencia
      </text>
    </g>
  );
}

// ============================================================
// ENLACE IÓNICO — transferencia de e⁻ y retículo cristalino
// ============================================================
export function IonicBondArt({ className }: { className?: string }) {
  const uid = "io";
  return (
    <svg viewBox="0 0 320 168" className={className} role="img" aria-label="Enlace iónico: el sodio cede un electrón al cloro y forman una red cristalina">
      <Defs uid={uid} />
      <Atom uid={uid} x={56} y={52} r={22} grad="na" label="Na" valence={1} dots={[[0, -31]] as [number, number][]} />
      <Atom uid={uid} x={214} y={52} r={22} grad="cl" label="Cl" valence={7} dots={[[-31, 0], [31, 0], [0, 31], [-22, -22], [22, -22], [-22, 22], [22, 22]] as [number, number][]} />
      {/* transferencia */}
      <path d="M92 40 Q135 8 178 38" fill="none" stroke="#d97706" strokeWidth={2.2} markerEnd="none" />
      <path d="M178 38 l-7 -4.5 1.6 5.4 -4.6 3.4 z" fill="#d97706" transform="rotate(18 178 38)" />
      <circle cx={134} cy={17} r={2.8} fill="#fbbf24" stroke="#92400e" strokeWidth={0.8} />
      <text x={135} y={58} textAnchor="middle" fontSize={8.6} fontWeight={700} fill="#b45309" fontFamily="system-ui, sans-serif">
        transferencia de 1 e⁻
      </text>
      {/* iones resultantes */}
      <g>
        <circle cx={80} cy={104} r={16} fill={`url(#p4na${uid})`} stroke={OUT} strokeWidth={1.4} />
        <text x={80} y={108} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">Na⁺</text>
        <path d="M104 104 L132 104" stroke={OUT} strokeWidth={1.4} markerEnd="none" />
        <path d="M128 100 l6 4 -6 4" fill="none" stroke={OUT} strokeWidth={1.4} />
        <path d="M108 100 l-6 4 6 4" fill="none" stroke={OUT} strokeWidth={1.4} />
        <circle cx={160} cy={104} r={19} fill={`url(#p4cl${uid})`} stroke={OUT} strokeWidth={1.4} />
        <text x={160} y={108} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">Cl⁻</text>
        <text x={120} y={93} textAnchor="middle" fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">atracción electrostática</text>
      </g>
      {/* mini retículo */}
      <g>
        {(() => {
          const cells: ReactElement[] = [];
          const x0 = 218;
          const y0 = 88;
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++) {
              const cx = x0 + j * 20;
              const cy = y0 + i * 20;
              const cat = (i + j) % 2 === 0;
              cells.push(
                <g key={`${i}-${j}`}>
                  <circle cx={cx} cy={cy} r={8.4} fill={cat ? `url(#p4na${uid})` : `url(#p4cl${uid})`} stroke={OUT} strokeWidth={0.9} />
                  <text x={cx} y={cy + 3} textAnchor="middle" fontSize={7} fontWeight={700} fill="#1e293b" fontFamily="system-ui, sans-serif">
                    {cat ? "+" : "−"}
                  </text>
                </g>
              );
            }
          return cells;
        })()}
        <text x={268} y={158} textAnchor="middle" fontSize={7.6} fill={FINE} fontFamily="system-ui, sans-serif">red cristalina</text>
      </g>
    </svg>
  );
}

// ============================================================
// ENLACE COVALENTE — pares compartidos; no conduce disuelto
// ============================================================
export function CovalentBondArt({ className }: { className?: string }) {
  const uid = "cv";
  return (
    <svg viewBox="0 0 320 140" className={className} role="img" aria-label="Enlace covalente: moléculas de H₂ y H₂O con pares de electrones compartidos">
      <Defs uid={uid} />
      {/* H₂ */}
      <g>
        <circle cx={54} cy={62} r={15} fill="#f8fafc" stroke={OUT} strokeWidth={1.5} />
        <circle cx={104} cy={62} r={15} fill="#f8fafc" stroke={OUT} strokeWidth={1.5} />
        <rect x={72} y={55} width={14} height={14} rx={7} fill="#fde68a" stroke="#92400e" strokeWidth={0.9} />
        <text x={79} y={65.5} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">··</text>
        <text x={54} y={66} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">H</text>
        <text x={104} y={66} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">H</text>
        <text x={79} y={96} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#334155" fontFamily="system-ui, sans-serif">H₂</text>
        <text x={79} y={108} textAnchor="middle" fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">1 par compartido</text>
      </g>
      {/* H₂O */}
      <g>
        <circle cx={196} cy={58} r={20} fill={`url(#p4o${uid})`} stroke={OUT} strokeWidth={1.5} />
        <text x={196} y={63} textAnchor="middle" fontSize={11} fontWeight={800} fill="#7f1d1d" fontFamily="system-ui, sans-serif">O</text>
        <circle cx={172} cy={86} r={10.5} fill="#f8fafc" stroke={OUT} strokeWidth={1.3} />
        <text x={172} y={90} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">H</text>
        <circle cx={220} cy={86} r={10.5} fill="#f8fafc" stroke={OUT} strokeWidth={1.3} />
        <text x={220} y={90} textAnchor="middle" fontSize={9} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">H</text>
        {/* pares compartidos */}
        <rect x={177} y={67} width={11} height={11} rx={5.5} fill="#fde68a" stroke="#92400e" strokeWidth={0.8} transform="rotate(-32 182 72)" />
        <rect x={205} y={67} width={11} height={11} rx={5.5} fill="#fde68a" stroke="#92400e" strokeWidth={0.8} transform="rotate(32 210 72)" />
        {/* pares libres */}
        <rect x={186} y={40} width={10} height={10} rx={5} fill="#fbbf24" stroke="#92400e" strokeWidth={0.8} />
        <rect x={197} y={40} width={10} height={10} rx={5} fill="#fbbf24" stroke="#92400e" strokeWidth={0.8} />
        <text x={196} y={26} textAnchor="middle" fontSize={7.6} fill={FINE} fontFamily="system-ui, sans-serif">δ− O · δ+ H</text>
        <text x={196} y={112} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#334155" fontFamily="system-ui, sans-serif">H₂O</text>
        <text x={196} y={124} textAnchor="middle" fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">molécula polar, no se ioniza</text>
      </g>
      {/* nota */}
      <g>
        <rect x={252} y={44} width={60} height={54} rx={7} fill="#f8fafc" stroke="#e2e8f0" />
        <line x1={258} y1={58} x2={306} y2={58} stroke={OUT} strokeWidth={1.2} />
        <circle cx={282} cy={44} r={9} fill="#f8fafc" stroke={OUT} strokeWidth={1.4} />
        <text x={282} y={47.5} textAnchor="middle" fontSize={9} fill="#b91c1c" fontFamily="system-ui, sans-serif">Ø</text>
        <text x={282} y={74} textAnchor="middle" fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif">sin iones libres</text>
        <text x={282} y={84} textAnchor="middle" fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif">→ foco apagado</text>
      </g>
      <text x={160} y={136} textAnchor="middle" fontSize={8} fontWeight={700} fill="#0f766e" fontFamily="system-ui, sans-serif">
        los átomos COMPARTEN pares de electrones → moléculas
      </text>
    </svg>
  );
}

// ============================================================
// ENLACE METÁLICO — mar de electrones alrededor de cationes
// ============================================================
export function MetallicBondArt({ className }: { className?: string }) {
  const uid = "mt";
  return (
    <svg viewBox="0 0 320 142" className={className} role="img" aria-label="Enlace metálico: cationes ordenados en un mar de electrones libres">
      <Defs uid={uid} />
      <rect x={10} y={14} width={300} height={96} rx={9} fill="#f8fafc" stroke="#e2e8f0" strokeWidth={1.2} />
      {/* cationes 5×3 */}
      {(() => {
        const cations: ReactElement[] = [];
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 3; j++) {
            const cx = 52 + i * 54;
            const cy = 38 + j * 26;
            cations.push(
              <g key={`c${i}${j}`}>
                <circle cx={cx} cy={cy} r={10.5} fill={`url(#p4cu${uid})`} stroke={OUT} strokeWidth={1.2} />
                <text x={cx} y={cy + 3.6} textAnchor="middle" fontSize={8.4} fontWeight={800} fill="#1e3a8a" fontFamily="system-ui, sans-serif">+</text>
              </g>
            );
          }
        return cations;
      })()}
      {/* electrones libres */}
      {(() => {
        const dots: [number, number][] = [
          [30, 30], [76, 44], [122, 26], [166, 48], [216, 30], [262, 44], [292, 30],
          [40, 62], [98, 66], [150, 62], [200, 70], [246, 62], [288, 64],
          [34, 92], [84, 98], [136, 92], [186, 96], [238, 92], [286, 96],
        ];
        return dots.map(([x, y], i) => (
          <g key={`e${i}`}>
            <circle cx={x} cy={y} r={3.4} fill="#fbbf24" stroke="#92400e" strokeWidth={0.7} />
            <text x={x} y={y + 2.6} textAnchor="middle" fontSize={4.6} fontWeight={800} fill="#78350f" fontFamily="system-ui, sans-serif">−</text>
          </g>
        ));
      })()}
      {/* flechas de desplazamiento */}
      <path d="M116 30 h26 l-5 -4 m5 4 l-5 4" fill="none" stroke="#d97706" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M256 88 h26 l-5 -4 m5 4 l-5 4" fill="none" stroke="#d97706" strokeWidth={1.6} strokeLinecap="round" />
      <text x={160} y={122} textAnchor="middle" fontSize={8} fontWeight={700} fill="#0f766e" fontFamily="system-ui, sans-serif">
        cationes ordenados en un mar de electrones libres
      </text>
      <text x={160} y={133} textAnchor="middle" fontSize={8} fontWeight={700} fill="#0f766e" fontFamily="system-ui, sans-serif">
        → conduce el sólido · brillo · maleabilidad
      </text>
    </svg>
  );
}

// ============================================================
// PUENTES DE HIDRÓGENO — moléculas de agua enlazadas
// ============================================================
export function HBridgeArt({ className }: { className?: string }) {
  const uid = "hb";
  const water = (x: number, y: number, key: number) => (
    <g key={key}>
      <circle cx={x} cy={y} r={16} fill={`url(#p4o${uid})`} stroke={OUT} strokeWidth={1.4} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="#7f1d1d" fontFamily="system-ui, sans-serif">O</text>
      <circle cx={x - 17} cy={y + 13} r={8} fill="#f8fafc" stroke={OUT} strokeWidth={1.1} />
      <text x={x - 17} y={y + 16.4} textAnchor="middle" fontSize={7.6} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">H</text>
      <circle cx={x + 17} cy={y + 13} r={8} fill="#f8fafc" stroke={OUT} strokeWidth={1.1} />
      <text x={x + 17} y={y + 16.4} textAnchor="middle" fontSize={7.6} fontWeight={800} fill="#1e293b" fontFamily="system-ui, sans-serif">H</text>
      <text x={x - 21} y={y - 14} fontSize={7.4} fill={FINE} fontFamily="system-ui, sans-serif">δ−</text>
      <text x={x - 25} y={y + 30} fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif">δ+</text>
      <text x={x + 19} y={y + 30} fontSize={7.2} fill={FINE} fontFamily="system-ui, sans-serif">δ+</text>
    </g>
  );
  return (
    <svg viewBox="0 0 320 132" className={className} role="img" aria-label="Puentes de hidrógeno entre moléculas de agua">
      <Defs uid={uid} />
      {water(62, 56, 1)}
      {water(160, 42, 2)}
      {water(258, 60, 3)}
      {/* puentes H (discontinuos) */}
      <g stroke="#0284c7" strokeWidth={1.8} strokeDasharray="3 2.6">
        <line x1={79} y1={69} x2={147} y2={50} />
        <line x1={177} y1={55} x2={245} y2={73} />
      </g>
      <text x={113} y={47} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#0284c7" fontFamily="system-ui, sans-serif">puente H</text>
      <text x={211} y={44} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#0284c7" fontFamily="system-ui, sans-serif">puente H</text>
      <text x={160} y={114} textAnchor="middle" fontSize={8} fontWeight={700} fill="#0f766e" fontFamily="system-ui, sans-serif">
        El H enlazado a O · N · F atrae el par libre de otra molécula
      </text>
      <text x={160} y={125} textAnchor="middle" fontSize={8} fontWeight={700} fill="#0f766e" fontFamily="system-ui, sans-serif">
        (fuerza intermolecular, no un enlace químico interno)
      </text>
    </svg>
  );
}

// ============================================================
// APARATO DE CONDUCTIVIDAD — foco, pila 9 V, caimanes, grafito
// ============================================================
export function ApparatusArt({ className }: { className?: string }) {
  const uid = "ap";
  return (
    <svg viewBox="0 0 320 184" className={className} role="img" aria-label="Aparato de conductividad con foco indicador, pila de 9 V, cables con pinzas de caimán y electrodos de grafito">
      <Defs uid={uid} />
      <Shadow uid={uid} cx={158} cy={156} rx={130} ry={6} />
      {/* base de madera */}
      <rect x={24} y={128} width={272} height={24} rx={5} fill={`url(#p4wood${uid})`} stroke={OUT} strokeWidth={1.5} />
      <line x1={30} y1={140} x2={292} y2={140} stroke={OUT} strokeWidth={0.6} opacity={0.25} />
      {/* portalámparas + foco */}
      <rect x={44} y={104} width={34} height={26} rx={4} fill={`url(#p4metalv${uid})`} stroke={OUT} strokeWidth={1.4} />
      <circle cx={61} cy={86} r={17} fill="#f8fafc" stroke={OUT} strokeWidth={1.6} />
      <circle cx={61} cy={86} r={9} fill="#fef3c7" stroke="#d97706" strokeWidth={1} />
      <path d="M56 90 l3 -7 3 7 M58.5 83 v7" stroke="#b45309" strokeWidth={0.9} fill="none" />
      {/* interruptor */}
      <rect x={92} y={112} width={26} height={16} rx={3} fill="#f1f5f9" stroke={OUT} strokeWidth={1.2} />
      <line x1={96} y1={120} x2={112} y2={114} stroke={OUT} strokeWidth={2.4} strokeLinecap="round" />
      {/* pila 9V */}
      <g>
        <rect x={132} y={100} width={52} height={30} rx={3.5} fill="#312e81" stroke={OUT} strokeWidth={1.3} />
        <text x={158} y={112} textAnchor="middle" fontSize={8.6} fontWeight={800} fill="#ffffff" fontFamily="system-ui, sans-serif">9 V</text>
        <rect x={140} y={96} width={7} height={5} fill="#e2e8f0" stroke={OUT} strokeWidth={0.8} />
        <rect x={168} y={96} width={7} height={5} fill="#e2e8f0" stroke={OUT} strokeWidth={0.8} />
      </g>
      {/* cables */}
      <path d="M168 100 C 176 70 210 62 240 70" fill="none" stroke="#dc2626" strokeWidth={2.6} />
      <path d="M140 100 C 132 78 196 44 252 62" fill="none" stroke="#1e293b" strokeWidth={2.6} />
      {/* caimanes */}
      <path d="M236 66 l10 -6 6 4 -3 8 -9 2 -5 -4 z" fill={`url(#p4metalv${uid})`} stroke={OUT} strokeWidth={1.1} />
      <path d="M248 58 l10 -5 6 4 -3 8 -9 2 -5 -4 z" fill={`url(#p4metalv${uid})`} stroke={OUT} strokeWidth={1.1} />
      {/* electrodos de grafito */}
      <rect x={238} y={74} width={7} height={40} rx={2} fill={`url(#p4graph${uid})`} stroke={OUT} strokeWidth={1.1} />
      <rect x={252} y={66} width={7} height={48} rx={2} fill={`url(#p4graph${uid})`} stroke={OUT} strokeWidth={1.1} />
      {/* leyendas en dos líneas centradas */}
      <text x={160} y={166} textAnchor="middle" fontSize={7.4} fontWeight={700} fill={FINE} fontFamily="system-ui, sans-serif">
        foco indicador · interruptor · pila de 9 V · electrodos de grafito
      </text>
      <text x={160} y={177} textAnchor="middle" fontSize={7.6} fontWeight={700} fill="#0f766e" fontFamily="system-ui, sans-serif">
        prueba positiva si el foco enciende
      </text>
    </svg>
  );
}

// ============================================================
// TUBO EN U — electrólisis del NaCl con fenolftaleína
// ============================================================
export function TuboUArt({ className }: { className?: string }) {
  const uid = "tu";
  return (
    <svg viewBox="0 0 320 190" className={className} role="img" aria-label="Tubo en U de vidrio con electrodos de grafito conectados a una pila de 9 V mediante cables con pinzas de caimán">
      <Defs uid={uid} />
      <Shadow uid={uid} cx={150} cy={182} rx={120} ry={5} />
      {/* tubo en U */}
      <path
        d="M92 30 L92 118 Q92 156 130 156 L170 156 Q208 156 208 118 L208 30"
        fill={`url(#p4glass${uid})`}
        stroke={OUT}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d="M97 34 L97 116 Q97 151 132 151 L168 151 Q203 151 203 116 L203 34"
        fill="none"
        stroke="#7fb8dd"
        strokeWidth={0}
      />
      {/* solución */}
      <path d="M97 52 L97 116 Q97 151 132 151 L168 151 Q203 151 203 116 L203 52 Q168 46 150 46 Q132 46 97 52 z" fill="#eaf4fb" opacity={0.92} />
      <path d="M97 52 Q132 46 150 46 Q168 46 203 52" fill="none" stroke="#bfdcf0" strokeWidth={2} strokeLinecap="round" />
      <Gloss d="M101 40 L101 96" w={2.2} o={0.7} />
      {/* electrodos de grafito */}
      <rect x={108} y={20} width={9} height={64} rx={2.5} fill={`url(#p4graph${uid})`} stroke={OUT} strokeWidth={1.2} />
      <rect x={184} y={20} width={9} height={64} rx={2.5} fill={`url(#p4graph${uid})`} stroke={OUT} strokeWidth={1.2} />
      {/* cables a la pila */}
      <path d="M112 20 C 112 6 150 4 158 6" fill="none" stroke="#1e293b" strokeWidth={2.4} />
      <path d="M188 20 C 196 10 216 6 228 8" fill="none" stroke="#dc2626" strokeWidth={2.4} />
      <path d="M154 8 l10 -6 6 4 -3 8 -9 2 -5 -4 z" fill={`url(#p4metalv${uid})`} stroke={OUT} strokeWidth={1} />
      <path d="M224 4 l10 -6 6 4 -3 8 -9 2 -5 -4 z" fill={`url(#p4metalv${uid})`} stroke={OUT} strokeWidth={1} />
      <g>
        <rect x={230} y={14} width={52} height={30} rx={3.5} fill="#312e81" stroke={OUT} strokeWidth={1.3} />
        <text x={256} y={26} textAnchor="middle" fontSize={8.6} fontWeight={800} fill="#ffffff" fontFamily="system-ui, sans-serif">9 V</text>
        <rect x={238} y={10} width={7} height={5} fill="#e2e8f0" stroke={OUT} strokeWidth={0.8} />
        <rect x={266} y={10} width={7} height={5} fill="#e2e8f0" stroke={OUT} strokeWidth={0.8} />
      </g>
      {/* etiquetas */}
      <text x={112} y={178} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#0891b2" fontFamily="system-ui, sans-serif">cátodo (−)</text>
      <text x={188} y={178} textAnchor="middle" fontSize={7.8} fontWeight={700} fill="#b45309" fontFamily="system-ui, sans-serif">ánodo (+)</text>
      <text x={150} y={47} textAnchor="middle" fontSize={7} fill={FINE} fontFamily="system-ui, sans-serif">NaCl(ac) + fenolftaleína</text>
    </svg>
  );
}

// ============================================================
// ESTANTERÍA DE SOLUCIONES — 8 vasos numerados del manual
// ============================================================
export function SolutionsShelfArt({ className }: { className?: string }) {
  const uid = "sh";
  const items: [string, string, string][] = [
    ["1", "H₂O", "#cfe8f7"],
    ["2", "C₂H₅OH", "#e6f0f5"],
    ["3", "NaCl", "#d8ecf8"],
    ["4", "C₁₂H₂₂O₁₁", "#eef4ea"],
    ["5", "HCl", "#f2f4e4"],
    ["6", "NaOH", "#e2f0fa"],
    ["7", "CuSO₄", "#8ec8ee"],
    ["8", "H₂O+azúcar", "#e9f1f3"],
  ];
  const beaker = (x: number, y: number, num: string, formula: string, liquid: string, key: number) => (
    <g key={key}>
      <Shadow uid={uid} cx={x + 19} cy={y + 44} rx={19} ry={2.6} />
      <path d={`M${x + 4} ${y + 8} L${x + 4} ${y + 36} Q${x + 4} ${y + 43} ${x + 10} ${y + 43} L${x + 28} ${y + 43} Q${x + 34} ${y + 43} ${x + 34} ${y + 36} L${x + 34} ${y + 8}`} fill={`url(#p4glass${uid})`} stroke={OUT} strokeWidth={1.4} strokeLinecap="round" />
      <path d={`M${x + 6} ${y + 22} L${x + 6} ${y + 36} Q${x + 6} ${y + 40} ${x + 11} ${y + 40} L${x + 27} ${y + 40} Q${x + 32} ${y + 40} ${x + 32} ${y + 36} L${x + 32} ${y + 22} Z`} fill={liquid} />
      <rect x={x + 2} y={y + 26} width={13} height={9} rx={1.6} fill="#ffffff" stroke={OUT} strokeWidth={0.8} />
      <text x={x + 8.5} y={y + 33.4} textAnchor="middle" fontSize={7.2} fontWeight={800} fill="#0f766e" fontFamily="system-ui, sans-serif">{num}</text>
      <text x={x + 19} y={y + 54} textAnchor="middle" fontSize={6} fill={FINE} fontFamily="system-ui, sans-serif">{formula}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 320 130" className={className} role="img" aria-label="Ocho vasos de precipitados numerados con las soluciones de la práctica">
      <Defs uid={uid} />
      <rect x={6} y={56} width={308} height={4} rx={2} fill="#cbd5e1" />
      <rect x={6} y={122} width={308} height={4} rx={2} fill="#cbd5e1" />
      {items.slice(0, 4).map(([num, formula, liquid], i) => beaker(18 + i * 78, 14, num, formula, liquid, i))}
      {items.slice(4).map(([num, formula, liquid], i) => beaker(18 + i * 78, 80, num, formula, liquid, i + 4))}
    </svg>
  );
}

// ============================================================
// ESCENAS DE TÉCNICA (apartado C) — 180×96 cada una
// ============================================================
function SceneBeaker4({ x, liquid, label }: { x: number; liquid: string; label?: string }) {
  return (
    <g>
      <path d={`M${x} 42 L${x} 74 Q${x} 82 ${x + 7} 82 L${x + 36} 82 Q${x + 43} 82 ${x + 43} 74 L${x + 43} 42`} fill="none" stroke={OUT} strokeWidth={1.7} strokeLinecap="round" />
      <path d={`M${x + 3} 56 L${x + 3} 74 Q${x + 3} 79 ${x + 8} 79 L${x + 35} 79 Q${x + 40} 79 ${x + 40} 74 L${x + 40} 56 Z`} fill={liquid} opacity={0.95} />
      {label && (
        <text x={x + 21.5} y={90} textAnchor="middle" fontSize={6.8} fill={FINE} fontFamily="system-ui, sans-serif">{label}</text>
      )}
    </g>
  );
}

/** Par de electrodos sumergidos; separados o juntos, con foco */
function SceneProbe({ x, y, joined, bulbOn, spark }: { x: number; y: number; joined: boolean; bulbOn: boolean; spark?: boolean }) {
  const gap = joined ? 0 : 12;
  return (
    <g>
      {/* foco */}
      {bulbOn && <circle cx={x} cy={y - 26} r={13} fill="url(#p4glowsc)" />}
      <circle cx={x} cy={y - 26} r={7.5} fill={bulbOn ? "#fde68a" : "#e2e8f0"} stroke={OUT} strokeWidth={1.2} />
      {bulbOn && <path d={`M${x - 3} ${y - 29} l2.4 -4 2.4 4 M${x} ${y - 29} v5`} stroke="#b45309" strokeWidth={0.8} fill="none" />}
      <rect x={x - 7} y={y - 19} width={14} height={6} rx={1.6} fill="#cbd5e1" stroke={OUT} strokeWidth={0.9} />
      {/* cables hacia arriba */}
      <path d={`M${x - 6} ${y - 19} C ${x - 14} ${y - 44} ${x - 26} ${y - 52} ${x - 34} ${y - 56}`} fill="none" stroke="#dc2626" strokeWidth={1.7} />
      <path d={`M${x + 6} ${y - 19} C ${x + 14} ${y - 44} ${x + 26} ${y - 52} ${x + 34} ${y - 56}`} fill="none" stroke="#1e293b" strokeWidth={1.7} />
      {/* electrodos (grafito) */}
      <rect x={x - 6 - gap / 2} y={y - 13} width={4.6} height={26} rx={1.6} fill="url(#p4graphsc)" stroke={OUT} strokeWidth={0.8} />
      <rect x={x + 1.4 + gap / 2} y={y - 13} width={4.6} height={26} rx={1.6} fill="url(#p4graphsc)" stroke={OUT} strokeWidth={0.8} />
      {spark && (
        <g stroke="#dc2626" strokeWidth={1.5} strokeLinecap="round">
          <path d={`M${x - 1.4 + gap / 2} ${y + 4} l-3.4 -2.6 M${x - 1.4 + gap / 2} ${y + 4} l-3.4 2.4`} />
          <path d={`M${x + 1.4 + gap / 2} ${y + 4} l3.4 -2.6 M${x + 1.4 + gap / 2} ${y + 4} l3.4 2.4`} />
        </g>
      )}
    </g>
  );
}

function SceneHand4({ x, y, pen }: { x: number; y: number; pen?: boolean }) {
  return (
    <g>
      <path d={`M${x - 26} ${y + 24} Q${x - 10} ${y + 8} ${x + 2} ${y}`} fill="none" stroke="#f0b27d" strokeWidth={8.4} strokeLinecap="round" />
      <circle cx={x + 6} cy={y - 2} r={5.6} fill="#f0b27d" stroke="#c68a54" strokeWidth={1} />
      {pen ? (
        <g>
          <line x1={x + 10} y1={y - 6} x2={x + 20} y2={y - 20} stroke="#8493a6" strokeWidth={2.6} strokeLinecap="round" />
          <path d={`M${x + 20} ${y - 20} l3.4 -3.2`} stroke="#334155" strokeWidth={1.6} strokeLinecap="round" />
        </g>
      ) : (
        <circle cx={x + 12} cy={y - 7} r={4.6} fill="#f0b27d" stroke="#c68a54" strokeWidth={0.9} />
      )}
    </g>
  );
}

function SceneFace4({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={12.4} fill="#f0b27d" stroke="#c68a54" strokeWidth={1.1} />
      <path d={`M${x - 12.4} ${y - 3} q12.4 -13 24.8 0`} fill="#4a3728" />
      <circle cx={x - 4.6} cy={y - 1} r={1.6} fill="#1e293b" />
      <circle cx={x + 4.6} cy={y - 1} r={1.6} fill="#1e293b" />
    </g>
  );
}

function SceneUTube4({ x, y, pinkSide, gas }: { x: number; y: number; pinkSide?: "left" | "right"; gas?: boolean }) {
  return (
    <g>
      <path d={`M${x} ${y} L${x} ${y + 44} Q${x} ${y + 62} ${x + 18} ${y + 62} L${x + 36} ${y + 62} Q${x + 54} ${y + 62} ${x + 54} ${y + 44} L${x + 54} ${y}`} fill="url(#p4glasssc)" stroke={OUT} strokeWidth={1.6} strokeLinecap="round" />
      <path d={`M${x + 3} ${y + 14} L${x + 3} ${y + 44} Q${x + 3} ${y + 58} ${x + 18} ${y + 58} L${x + 36} ${y + 58} Q${x + 51} ${y + 58} ${x + 51} ${y + 44} L${x + 51} ${y + 14} Q${x + 27} ${y + 10} ${x + 3} ${y + 14} z`} fill="#eaf4fb" />
      {pinkSide && (
        <path
          d={pinkSide === "left"
            ? `M${x + 3} ${y + 18} L${x + 3} ${y + 44} Q${x + 3} ${y + 58} ${x + 18} ${y + 58} L${x + 27} ${y + 58} L${x + 27} ${y + 14} Q${x + 15} ${y + 11} ${x + 3} ${y + 18} z`
            : `M${x + 27} ${y + 14} L${x + 27} ${y + 58} L${x + 36} ${y + 58} Q${x + 51} ${y + 58} ${x + 51} ${y + 44} L${x + 51} ${y + 18} Q${x + 39} ${y + 11} ${x + 27} ${y + 14} z`}
          fill="#f9a8d4"
          opacity={0.85}
        />
      )}
      <rect x={x + 6} y={y - 12} width={4.4} height={24} rx={1.6} fill="url(#p4graphsc)" stroke={OUT} strokeWidth={0.7} />
      <rect x={x + 44} y={y - 12} width={4.4} height={24} rx={1.6} fill="url(#p4graphsc)" stroke={OUT} strokeWidth={0.7} />
      {gas && (
        <g>
          <ellipse cx={x + 46} cy={y - 17} rx={9} ry={5.5} fill="#d9e8a6" opacity={0.75} />
          <ellipse cx={x + 42} cy={y - 21} rx={5.4} ry={3.4} fill="#d9e8a6" opacity={0.55} />
        </g>
      )}
    </g>
  );
}

export function P4SceneArt({ scene, className }: { scene: string; className?: string }) {
  return (
    <svg viewBox="0 0 180 96" className={className} role="img" aria-label={`Escena ${scene}`}>
      <Defs uid="sc" />
      {/* banca */}
      <rect x={0} y={82} width={180} height={14} fill="#e8eef4" />
      <line x1={0} y1={82.5} x2={180} y2={82.5} stroke="#b6c4d4" strokeWidth={1.4} />

      {scene === "numerar-ok" && (
        <g>
          <SceneBeaker4 x={34} liquid="#cfe8f7" />
          <SceneBeaker4 x={84} liquid="#d8ecf8" />
          <SceneBeaker4 x={134} liquid="#8ec8ee" />
          {[
            [51, 74, "1"],
            [101, 74, "2"],
            [151, 74, "3"],
          ].map(([lx, ly, t]) => (
            <g key={t as string}>
              <rect x={(lx as number) - 5} y={(ly as number) - 6} width={10} height={8.4} rx={1.4} fill="#ffffff" stroke={OUT} strokeWidth={0.7} />
              <text x={lx} y={ly} textAnchor="middle" fontSize={6.4} fontWeight={800} fill="#0f766e" fontFamily="system-ui, sans-serif">{t}</text>
            </g>
          ))}
          <SceneHand4 x={30} y={30} pen />
          <text x={90} y={13} textAnchor="middle" fontSize={7.2} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
            vasos numerados · ≈40 mL por solución
          </text>
        </g>
      )}

      {scene === "conectar-bad" && (
        <g>
          {/* base del aparato con terminales tocándose */}
          <rect x={54} y={66} width={72} height={14} rx={3} fill="#d8c9ab" stroke={OUT} strokeWidth={1.2} />
          <circle cx={90} cy={44} r={9} fill="#e2e8f0" stroke={OUT} strokeWidth={1.1} />
          <rect x={84} y={54} width={12} height={6} rx={1.6} fill="#cbd5e1" stroke={OUT} strokeWidth={0.8} />
          <path d="M84 52 C 76 32 96 22 112 26" fill="none" stroke="#dc2626" strokeWidth={1.6} />
          <path d="M96 52 C 104 32 92 20 78 24" fill="none" stroke="#1e293b" strokeWidth={1.6} />
          <rect x={74} y={58} width={4} height={9} rx={1.4} fill="url(#p4graphsc)" stroke={OUT} strokeWidth={0.7} />
          <rect x={80} y={58} width={4} height={9} rx={1.4} fill="url(#p4graphsc)" stroke={OUT} strokeWidth={0.7} />
          <g stroke="#dc2626" strokeWidth={1.5} strokeLinecap="round">
            <path d="M76 58 l-4 -3 M76 58 l-4 3" />
            <path d="M82 58 l4 -3 M82 58 l4 3" />
          </g>
          <text x={90} y={13} textAnchor="middle" fontSize={8.2} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
            ¡ terminales descubiertas tocándose !
          </text>
          <text x={90} y={22} textAnchor="middle" fontSize={6.6} fill={FINE} fontFamily="system-ui, sans-serif">
            cortocircuito sobre la base metálica
          </text>
        </g>
      )}

      {scene === "sumergir-ok" && (
        <g>
          <SceneBeaker4 x={66} liquid="#d8ecf8" label="NaCl(ac)" />
          <SceneProbe x={87.5} y={52} joined={false} bulbOn />
          <text x={90} y={13} textAnchor="middle" fontSize={8.2} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
            terminales separadas · foco encendido
          </text>
        </g>
      )}

      {scene === "juntas-bad" && (
        <g>
          <SceneBeaker4 x={66} liquid="#d8ecf8" label="NaCl(ac)" />
          <SceneProbe x={87.5} y={52} joined bulbOn={false} spark />
          <text x={90} y={13} textAnchor="middle" fontSize={8.2} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
            ¡ cables juntados en la solución !
          </text>
          <text x={90} y={22} textAnchor="middle" fontSize={6} fill={FINE} fontFamily="system-ui, sans-serif">
            la corriente pasa directo entre los cables
          </text>
        </g>
      )}

      {scene === "enjuagar-ok" && (
        <g>
          <SceneBeaker4 x={104} liquid="#cfe8f7" label="agua destilada" />
          <SceneProbe x={125.5} y={40} joined={false} bulbOn={false} />
          {/* gotas de enjuague */}
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${112 + i * 8} ${34 + (i % 2) * 6} q1.6 3 0 5 q-1.6 -2 0 -5`} fill="#7fb8dd" />
          ))}
          <text x={90} y={13} textAnchor="middle" fontSize={8.2} fontWeight={700} fill="#166534" fontFamily="system-ui, sans-serif">
            enjuague con agua destilada
          </text>
          <text x={90} y={21} textAnchor="middle" fontSize={6} fill={FINE} fontFamily="system-ui, sans-serif">
            entre muestra y muestra
          </text>
          <path d="M58 40 Q80 30 96 42" fill="none" stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="2.6 2.2" />
        </g>
      )}

      {scene === "nariz-bad" && (
        <g>
          <SceneUTube4 x={100} y={22} pinkSide="left" gas />
          <SceneFace4 x={50} y={36} />
          <path d="M64 32 Q84 24 96 30" stroke="#dc2626" strokeWidth={1.5} strokeDasharray="3 2.4" fill="none" />
          <text x={90} y={13} textAnchor="middle" fontSize={8.2} fontWeight={700} fill="#b91c1c" fontFamily="system-ui, sans-serif">
            ¡ nariz sobre la boca del tubo !
          </text>
          <text x={168} y={34} textAnchor="end" fontSize={7} fill={FINE} fontFamily="system-ui, sans-serif">Cl₂ irritante</text>
        </g>
      )}
    </svg>
  );
}
