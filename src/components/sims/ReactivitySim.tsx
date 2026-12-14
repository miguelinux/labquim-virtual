"use client";

// ============================================================
// PRÁCTICA 3 — IDENTIFICACIÓN FÍSICA DE ELEMENTOS Y PERIODICIDAD
// Taller integral basado en el manual oficial:
// Intro · A) Marco teórico (tabla periódica y propiedades
// periódicas) · B) Material y reactivos · C) Técnica del
// procedimiento · D) Experimento virtual (Na, K, Ca, Zn con
// agua en vasos de precipitados) · E) Cuestionario MCQ.
// Puntaje total /100. Telemetría socrática vía apiFetch.
// ============================================================

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Atom,
  Play,
  Save,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  FileDown,
  Loader2,
  BookOpen,
  ListChecks,
  Info,
  CircleDot,
  FlaskConical,
  Grid3x3,
  Hand,
  Droplets,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import type { PracticeWithState } from "@/lib/types";
import { REACTIVITY_METALS, METAL_TREND_TABLE, type MetalSpec } from "@/lib/chemistry/reactivity";
import { apiFetch } from "@/lib/api";
import { PeriodicTableArt, PeriodicTrendsArt, MetalSamplesArt, TweezersArt, BeakerWaterArt, P3SceneArt } from "@/components/sims/p3Art";
import { THEORY_QUIZ, MATERIAL_QUIZ, P3_SCENES, FINAL_QUIZ } from "@/components/sims/p3Data";
import { buildOptions } from "@/components/sims/p1Data";
import { LabRulesGate, SocraticTutor, QuizItem } from "@/components/sims/LearningTools";
import { QUIZ_WHY } from "@/components/sims/quizFeedback";
import { HINTS_P3 } from "@/components/sims/tutorHints";

const SCENE_OPTS = ["CORRECTO", "INCORRECTO"];

const P3_HAZARDS = [
  "Metales alcalinos (Na, K) reaccionan violentamente con agua y humedad: se conservan en queroseno y se manipulan solo con pinzas.",
  "La demostración con potasio la realiza el profesor: gases inflamables (H₂) y posible encendido de chispas; gafas y bata siempre.",
  "La humedad de la piel basta para iniciar la reacción: nunca tome los metales con la mano.",
];

type Phase = "BANCO" | "TOMADO" | "EN_AGUA";

interface MetalRow {
  tool: "PINZA" | "MANO";
  beaker: number;
  fresh: boolean;
  obsOk: boolean | null;
  prodOk: boolean | null;
  posOk: boolean | null;
  obsSel?: string | null;
  prodSel?: string | null;
  posSel?: string | null;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  v: number;
  w: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface Smoke {
  x: number;
  y: number;
  r: number;
  alpha: number;
  vy: number;
  drift: number;
  w: number;
}

interface Ripple {
  x: number;
  r: number;
  alpha: number;
}

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

// Geometría del banco de trabajo (compartida por el bucle de física y el render)
const BEAKER_X = [200, 300, 400, 500];
const WATER_TOP = 250; // nivel del agua en el vaso (2/3 de capacidad)
const FLOAT_Y = 247; // centro de una pieza flotante (Na 0.97 y K 0.86 g/cm³ < 1)
const FLOOR_Y = 296; // fondo del vaso para piezas densas (Ca 1.55 y Zn 7.14 g/cm³)

/** Cinética de cada ensayo según el manual: flotación, ignición, duración y estallido */
const KINETICS: Record<
  string,
  { floats: boolean; sinkV: number; skimV: number; ignite: number; duration: number; pop: boolean; meltBall: boolean }
> = {
  // Na: flota, se funde en esfera plateada, arde con flama amarilla estable
  Na: { floats: true, sinkV: 0, skimV: 0.5, ignite: 0.45, duration: 3.8, pop: false, meltBall: true },
  // K: flota y se desliza velozmente, se enciende al contacto, chasquido final
  K: { floats: true, sinkV: 0, skimV: 1.9, ignite: 0.12, duration: 3.4, pop: true, meltBall: false },
  // Ca: se hunde y burbujea de forma sostenida con turbidez blanca
  Ca: { floats: false, sinkV: 0.8, skimV: 0, ignite: 0, duration: 8.5, pop: false, meltBall: false },
  // Zn: se hunde y no reacciona con agua fría
  Zn: { floats: false, sinkV: 2.1, skimV: 0, ignite: 0, duration: 0, pop: false, meltBall: false },
};

const PIECE_COLORS: Record<string, [string, string]> = {
  Na: ["#e8eef6", "#94a3b8"],
  K: ["#d5dfe9", "#8493a6"],
  Ca: ["#d9d3c8", "#948b7a"],
  Zn: ["#c3d0dc", "#64748b"],
};

export default function ReactivitySim({ practice }: { practice: PracticeWithState }) {
  const setView = useAppStore((s) => s.setView);
  const [session, setSession] = useState<{ id: string; seed: number } | null>(null);
  const [activeTab, setActiveTab] = useState("intro");

  // A · teoría — B · material — C · procedimiento — E · cuestionario
  const [teoriaAnswers, setTeoriaAnswers] = useState<Record<number, number>>({});
  const [materialAnswers, setMaterialAnswers] = useState<Record<number, number>>({});
  const [sceneAnswers, setSceneAnswers] = useState<Record<string, string>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // D · experimento
  const [phase, setPhase] = useState<Phase>("BANCO");
  const [selectedMetalId, setSelectedMetalId] = useState<string>("");
  const [rows, setRows] = useState<Record<string, MetalRow>>({});
  const rowsRef = useRef<Record<string, MetalRow>>({}); // espejo para el bucle de animación (closure estable)
  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);
  const [qStep, setQStep] = useState(0); // 0 comportamiento · 1 productos · 2 posición periódica
  const [socratic, setSocratic] = useState<{ title: string; msg: string; danger?: boolean } | null>(null);
  const usedBeakersRef = useRef<Set<number>>(new Set());
  const [usedBeakers, setUsedBeakers] = useState<number[]>([]);
  const beakerTintRef = useRef<Record<number, number>>({}); // turbidez progresiva (hidróxido formado) por vaso
  const safetyErrorsRef = useRef(0); // errores de técnica (mano / pieza grande) para el bonus
  const toolRef = useRef<"PINZA" | "MANO">("PINZA");

  // cierre
  const [conclusions, setConclusions] = useState(practice.session?.conclusions ?? "");
  const [saving, setSaving] = useState(false);
  const lastSaveRef = useRef(Date.now());

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef({
    t: 0,
    tweezerPos: { x: 300, y: 70 },
    tweezerTarget: { x: 300, y: 70 },
    holding: null as MetalSpec | null,
    pieceState: "held" as "held" | "falling" | "sinking" | "reacting",
    piece: { x: 0, y: 0, scale: 1, phase: 0 },
    skimVX: 0,
    skimTimer: 0,
    reactionStart: 0,
    reactionMetal: null as MetalSpec | null,
    popped: false,
    popFlash: 0,
    popRing: { x: 0, r: 5, alpha: 0 },
    shakeT: 0,
    bubbles: [] as Bubble[],
    sparks: [] as Spark[],
    smoke: [] as Smoke[],
    ripples: [] as Ripple[],
    droplets: [] as Droplet[],
    glow: 0,
    cloudiness: 0,
    activeBeaker: -1,
  });

  const selectedMetal = REACTIVITY_METALS.find((m) => m.id === selectedMetalId) ?? null;

  // ---------- Sesión ----------
  useEffect(() => {
    (async () => {
      const res = await apiFetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ practiceId: practice.id }),
      });
      const data = await res.json();
      if (res.ok) setSession({ id: data.session.id, seed: data.session.seed });
    })();
  }, [practice.id]);

  // ---------- Bucle de animación (solo en el apartado D) ----------
  useEffect(() => {
    if (activeTab !== "experimento") return;
    let raf = 0;
    const loop = (t: number) => {
      animRef.current.t = t;
      const A = animRef.current;
      A.tweezerPos.x += (A.tweezerTarget.x - A.tweezerPos.x) * 0.085;
      A.tweezerPos.y += (A.tweezerTarget.y - A.tweezerPos.y) * 0.085;
      const bx = A.activeBeaker >= 0 ? BEAKER_X[A.activeBeaker] : 300;

      // ---- física de la pieza ----
      if (A.pieceState === "falling" && A.reactionMetal) {
        A.piece.y += 3.2;
        if (A.piece.y >= WATER_TOP) {
          // impacto en la superficie: salpicadura + onda
          for (let d = 0; d < 9; d++) {
            A.droplets.push({
              x: A.piece.x + (Math.random() * 12 - 6),
              y: WATER_TOP + 2,
              vx: Math.random() * 2.6 - 1.3,
              vy: -(1.6 + Math.random() * 2.2),
              life: 26 + Math.random() * 14,
            });
          }
          A.ripples.push({ x: A.piece.x, r: 3, alpha: 0.55 });
          A.holding = null;
          A.tweezerTarget = { x: 300, y: 70 };
          const kin = KINETICS[A.reactionMetal.id];
          if (kin.floats) {
            A.piece.y = FLOAT_Y;
            A.pieceState = "reacting";
            A.reactionStart = t;
            A.skimVX = (Math.random() < 0.5 ? -1 : 1) * kin.skimV * (0.6 + Math.random() * 0.8);
            A.skimTimer = 24;
          } else {
            A.pieceState = "sinking";
          }
        }
      } else if (A.pieceState === "sinking" && A.reactionMetal) {
        const kin = KINETICS[A.reactionMetal.id];
        A.piece.y += kin.sinkV;
        // el calcio ya desprendiendo H₂ mientras desciende
        if (A.reactionMetal.fx === "MODERATE" && A.piece.y - 4 > WATER_TOP + 4 && Math.random() < 0.22) {
          A.bubbles.push({ x: A.piece.x + (Math.random() * 10 - 5), y: A.piece.y - 4, r: 1.3 + Math.random() * 1.5, v: 0.5 + Math.random() * 0.5, w: Math.random() * Math.PI * 2 });
        }
        if (A.piece.y >= FLOOR_Y) {
          A.piece.y = FLOOR_Y;
          A.pieceState = "reacting";
          A.reactionStart = t;
        }
      }

      // ---- dinámica de la reacción ----
      if (A.reactionMetal && A.pieceState === "reacting") {
        const M = A.reactionMetal;
        const kin = KINETICS[M.id];
        const el = (t - A.reactionStart) / 1000;
        const burning = el >= kin.ignite && el < kin.duration;

        // desplazamiento sobre la superficie (Na y K flotan: densidad < 1)
        if (kin.floats && el < kin.duration) {
          A.skimTimer -= 1;
          if (A.skimTimer <= 0) {
            A.skimVX = (Math.random() < 0.5 ? -1 : 1) * kin.skimV * (0.5 + Math.random());
            A.skimTimer = 16 + Math.random() * 38;
          }
          A.piece.x += A.skimVX;
          const lo = bx - 24;
          const hi = bx + 24;
          if (A.piece.x < lo) {
            A.piece.x = lo;
            A.skimVX = Math.abs(A.skimVX);
          }
          if (A.piece.x > hi) {
            A.piece.x = hi;
            A.skimVX = -Math.abs(A.skimVX);
          }
          A.piece.phase += 0.09;
          A.piece.y = FLOAT_Y + Math.sin(A.piece.phase) * 1.3;
        }

        A.glow = burning ? Math.min(1, A.glow + 0.055) : Math.max(0, A.glow - 0.04);

        // el agua se enturbia conforme se forma el hidróxido (KOH / NaOH / Ca(OH)₂)
        if (M.fx !== "NONE" && A.activeBeaker >= 0) {
          beakerTintRef.current[A.activeBeaker] = Math.min(0.85, (el / kin.duration) * 0.9);
        }

        // burbujas de H₂ desprendidas
        if (M.fx === "MODERATE" && el < kin.duration && Math.random() < 0.45) {
          A.bubbles.push({ x: A.piece.x + (Math.random() * 12 - 6), y: A.piece.y - 4, r: 1.4 + Math.random() * 1.8, v: 0.55 + Math.random() * 0.7, w: Math.random() * Math.PI * 2 });
        }
        if ((M.fx === "VIOLENT" || M.fx === "VERY_VIOLENT") && burning && Math.random() < 0.72) {
          A.bubbles.push({ x: A.piece.x + (Math.random() * 16 - 8), y: FLOAT_Y + 7, r: 0.9 + Math.random() * 1.8, v: 0.9 + Math.random(), w: Math.random() * Math.PI * 2 });
        }

        // chispas del chasquido (el H₂ se enciende)
        if ((M.fx === "VIOLENT" || M.fx === "VERY_VIOLENT") && A.glow > 0.45 && el < kin.duration && Math.random() < (M.fx === "VERY_VIOLENT" ? 0.85 : 0.3)) {
          const n = M.fx === "VERY_VIOLENT" ? 2 + Math.floor(Math.random() * 2) : 1;
          for (let s = 0; s < n; s++) {
            const maxLife = 26 + Math.random() * 20;
            A.sparks.push({
              x: A.piece.x + (Math.random() * 10 - 5),
              y: FLOAT_Y - 4 - Math.random() * 12,
              vx: Math.random() * 3.6 - 1.8,
              vy: -(1.4 + Math.random() * 2.4),
              life: maxLife,
              maxLife,
            });
          }
        }

        // humo de la combustión
        if (A.glow > 0.3 && el < kin.duration && Math.random() < 0.3) {
          A.smoke.push({
            x: A.piece.x + (Math.random() * 8 - 4),
            y: FLOAT_Y - 16,
            r: 2.2 + Math.random() * 2,
            alpha: 0.3,
            vy: -(0.35 + Math.random() * 0.3),
            drift: (Math.random() - 0.5) * 0.4,
            w: Math.random() * Math.PI * 2,
          });
        }

        // ondas que deja la pieza al desplazarse
        if (kin.floats && Math.random() < 0.14) {
          A.ripples.push({ x: A.piece.x + (Math.random() * 8 - 4), r: 2, alpha: 0.4 });
        }

        // estallido final del potasio: el H₂ acumulado detona con chasquido
        if (kin.pop && !A.popped && el >= 2.55) {
          A.popped = true;
          A.popFlash = 1;
          A.popRing = { x: A.piece.x, r: 5, alpha: 0.85 };
          A.shakeT = 16;
          for (let s = 0; s < 14; s++) {
            const ang = Math.random() * Math.PI * 2;
            const sp = 1.2 + Math.random() * 2.6;
            const maxLife = 22 + Math.random() * 18;
            A.sparks.push({ x: A.piece.x, y: FLOAT_Y - 6, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1.4, life: maxLife, maxLife });
          }
        }

        // consumo de la pieza
        if (M.fx === "VIOLENT" || M.fx === "VERY_VIOLENT") {
          if (el < kin.duration) A.piece.scale = Math.max(0.1, 1 - (el / kin.duration) * 0.85);
          else A.piece.scale = Math.max(0, A.piece.scale - 0.02);
        } else if (M.fx === "MODERATE") {
          A.cloudiness = Math.min(0.8, el * 0.22);
          A.piece.scale = Math.max(0.55, 1 - el * 0.045);
        }
      }

      // ---- decaimientos y partículas (viven aunque la reacción termine) ----
      A.popFlash = Math.max(0, A.popFlash - 0.055);
      if (A.popRing.alpha > 0) A.popRing = { ...A.popRing, r: A.popRing.r + 1.9, alpha: A.popRing.alpha - 0.045 };
      if (A.shakeT > 0) A.shakeT -= 1;
      A.bubbles = A.bubbles.filter((b) => {
        b.y -= b.v;
        b.w += 0.1;
        if (b.y <= WATER_TOP + 1) {
          A.ripples.push({ x: b.x, r: 1.2, alpha: 0.22 }); // la burbuja estalla en la superficie
          return false;
        }
        return true;
      });
      A.sparks = A.sparks.filter((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.13;
        s.life -= 1;
        return s.life > 0 && s.y < 316;
      });
      A.smoke = A.smoke.filter((sm) => {
        sm.w += 0.03;
        sm.x += sm.drift + Math.sin(sm.w) * 0.3;
        sm.y += sm.vy;
        sm.r += 0.07;
        sm.alpha *= 0.982;
        return sm.alpha > 0.02 && sm.y > 40;
      });
      A.ripples = A.ripples.filter((r) => {
        r.r += 0.65;
        r.alpha -= 0.012;
        return r.alpha > 0.01;
      });
      A.droplets = A.droplets.filter((d) => {
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.22;
        d.life -= 1;
        return d.life > 0 && d.y < 314;
      });

      draw(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [activeTab]);

  function telemetry(type: string, payload: Record<string, unknown>) {
    if (!session) return;
    apiFetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: session.id, practiceId: practice.id, type, payload }),
    }).catch(() => {});
  }

  // ---------- Dibujo del banco de trabajo ----------
  function draw(t: number) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const W = 560;
    const H = 420;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const A = animRef.current;
    // sacudida de cámara durante el estallido del potasio
    if (A.shakeT > 0) ctx.translate((Math.random() - 0.5) * 3.6, (Math.random() - 0.5) * 2.6);

    // fondo: laboratorio iluminado (banca clara)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#eef3f8");
    bg.addColorStop(1, "#dde6ee");
    ctx.fillStyle = bg;
    ctx.fillRect(-6, -6, W + 12, H + 12);
    // banca
    ctx.fillStyle = "#c7d3e0";
    ctx.fillRect(-6, 318, W + 12, H - 318 + 6);
    ctx.fillStyle = "#aebbcc";
    ctx.fillRect(0, 318, W, 5);
    ctx.strokeStyle = "#98a7bb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 318.5);
    ctx.lineTo(W, 318.5);
    ctx.stroke();

    // ---- Bandeja de muestras (vidrio de reloj) ----
    ctx.fillStyle = "#1e293b22";
    ctx.beginPath();
    ctx.ellipse(84, 316, 52, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8eef5";
    ctx.beginPath();
    ctx.ellipse(84, 310, 50, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8fa1b5";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // piezas disponibles (las ya usadas desaparecen)
    const remaining = REACTIVITY_METALS.filter((m) => !rowsRef.current[m.id]);
    remaining.forEach((m, i) => {
      const px = 56 + i * 20;
      const py = 306 + (i % 2) * 3;
      const [f, s] = PIECE_COLORS[m.id];
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(0.72, 0.72);
      ctx.fillStyle = f;
      ctx.strokeStyle = s;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-3, -6.4);
      ctx.lineTo(6, -4.4);
      ctx.lineTo(9, 1.6);
      ctx.lineTo(2, 6.4);
      ctx.lineTo(-6, 4.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffffcc";
      ctx.fillRect(-6, -5, 3, 8);
      ctx.restore();
    });
    ctx.fillStyle = "#5b6b80";
    ctx.font = "600 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("muestras metálicas", 84, 340);

    // ---- Vasos de precipitados ----
    const beakerX = [200, 300, 400, 500];
    const topY = 210;
    const botY = 312;
    beakerX.forEach((bx, i) => {
      const used = usedBeakersRef.current.has(i);
      const active = A.activeBeaker === i;
      // sombra
      ctx.fillStyle = "#1e293b18";
      ctx.beginPath();
      ctx.ellipse(bx, botY + 4, 46, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // agua
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bx - 38, WATER_TOP);
      ctx.lineTo(bx - 38, botY - 12);
      ctx.quadraticCurveTo(bx - 38, botY, bx - 26, botY);
      ctx.lineTo(bx + 26, botY);
      ctx.quadraticCurveTo(bx + 38, botY, bx + 38, botY - 12);
      ctx.lineTo(bx + 38, WATER_TOP);
      ctx.closePath();
      ctx.clip();
      const wl = ctx.createLinearGradient(0, WATER_TOP, 0, botY);
      wl.addColorStop(0, "rgba(191,220,240,0.9)");
      wl.addColorStop(1, "rgba(127,184,221,0.95)");
      ctx.fillStyle = wl;
      ctx.fillRect(bx - 40, topY + 14, 80, botY - topY);
      // el hidróxido formado enturbia el agua de forma progresiva
      const tint = beakerTintRef.current[i] ?? 0;
      if (tint > 0.01) {
        ctx.fillStyle = `rgba(224,216,186,${tint})`;
        ctx.fillRect(bx - 40, topY + 14, 80, botY - topY);
      }
      if (A.cloudiness > 0 && active) {
        ctx.fillStyle = `rgba(235,230,215,${A.cloudiness})`;
        ctx.fillRect(bx - 40, topY + 14, 80, botY - topY);
      }
      // turbidez residual en vasos ya reaccionados
      if (tint > 0.5) {
        ctx.fillStyle = "#f5f0e1";
        for (let d = 0; d < 7; d++) {
          ctx.beginPath();
          ctx.arc(bx - 24 + ((d * 13) % 44), 272 + ((d * 11) % 30), 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // burbujas
      A.bubbles.forEach((b) => {
        if (Math.abs(b.x - bx) < 40) {
          ctx.beginPath();
          ctx.arc(b.x + Math.sin(b.w) * 2.4, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffffd5";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      });
      // luz de la reacción proyectada dentro del agua + reflejo en la superficie
      const Mr = A.reactionMetal;
      if (Mr && active && A.glow > 0.02) {
        const [r, g, b] = Mr.flameRGB;
        ctx.globalCompositeOperation = "lighter";
        const lg = ctx.createRadialGradient(A.piece.x, A.piece.y + 8, 2, A.piece.x, A.piece.y + 8, 42);
        lg.addColorStop(0, `rgba(${r},${g},${b},${0.4 * A.glow})`);
        lg.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = lg;
        ctx.fillRect(bx - 40, WATER_TOP, 80, botY - WATER_TOP);
        const rg = ctx.createRadialGradient(A.piece.x, WATER_TOP + 3, 1, A.piece.x, WATER_TOP + 3, 30);
        rg.addColorStop(0, `rgba(${r},${g},${b},${0.3 * A.glow})`);
        rg.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(A.piece.x, WATER_TOP + 3, 30, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
      }
      // ondas en la superficie del agua
      A.ripples.forEach((rp) => {
        if (Math.abs(rp.x - bx) < 42) {
          ctx.strokeStyle = `rgba(255,255,255,${rp.alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(rp.x, WATER_TOP + 2, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      ctx.restore();
      // línea del menisco en el nivel del agua
      if (tint < 0.5) {
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bx - 36, WATER_TOP);
        ctx.lineTo(bx + 36, WATER_TOP);
        ctx.stroke();
      }
      // vidrio
      ctx.strokeStyle = "#7c8ba1";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx - 38, topY + 14);
      ctx.lineTo(bx - 38, botY - 12);
      ctx.quadraticCurveTo(bx - 38, botY, bx - 26, botY);
      ctx.lineTo(bx + 26, botY);
      ctx.quadraticCurveTo(bx + 38, botY, bx + 38, botY - 12);
      ctx.lineTo(bx + 38, topY + 14);
      ctx.stroke();
      // boca + pico
      ctx.beginPath();
      ctx.moveTo(bx - 38, topY + 14);
      ctx.lineTo(bx - 44, topY + 8);
      ctx.stroke();
      // brillo especular
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(bx - 30, topY + 30);
      ctx.lineTo(bx - 30, botY - 18);
      ctx.stroke();
      ctx.globalAlpha = 1;
      // etiqueta
      ctx.fillStyle = used ? "#92400e" : "#334155";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Vaso ${i + 1}${used ? " · usado" : ""}`, bx, botY + 22);
      // reacción: flama de combustión multicapa sobre la pieza
      const M = A.reactionMetal;
      if (M && active && (M.fx === "VIOLENT" || M.fx === "VERY_VIOLENT") && A.glow > 0.02) {
        const flick = Math.sin(t / 33) * 3.2 + Math.sin(t / 87) * 2.2 + Math.sin(t / 17) * 1.2;
        const [r, g, b] = M.flameRGB;
        const fx0 = A.piece.x;
        const fy = A.piece.y - 6;
        const big = M.fx === "VERY_VIOLENT" ? 1.18 : 1; // la reacción del K es más enérgica
        const h = (26 + flick) * big * (0.55 + 0.45 * A.glow);
        // aureola exterior (aditiva)
        ctx.globalCompositeOperation = "lighter";
        const aura = ctx.createRadialGradient(fx0, fy - h * 0.35, 2, fx0, fy - h * 0.35, (44 + flick * 2) * big);
        aura.addColorStop(0, `rgba(${r},${g},${b},${0.34 * A.glow})`);
        aura.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = aura;
        ctx.fillRect(fx0 - 70, fy - 82, 140, 108);
        ctx.globalCompositeOperation = "source-over";
        // lengua exterior con el color característico (lila para K, amarilla para Na)
        const gOut = ctx.createLinearGradient(fx0, fy, fx0, fy - h);
        gOut.addColorStop(0, `rgba(${r},${g},${b},${0.9 * A.glow})`);
        gOut.addColorStop(0.7, `rgba(${r},${g},${b},${0.55 * A.glow})`);
        gOut.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.beginPath();
        ctx.moveTo(fx0 - 10 * big, fy);
        ctx.bezierCurveTo(fx0 - 13 * big, fy - h * 0.42, fx0 - 5, fy - h * 0.72, fx0 + flick * 0.4, fy - h);
        ctx.bezierCurveTo(fx0 + 5, fy - h * 0.72, fx0 + 13 * big, fy - h * 0.42, fx0 + 10 * big, fy);
        ctx.closePath();
        ctx.fillStyle = gOut;
        ctx.fill();
        // núcleo interior blanco-caliente
        ctx.beginPath();
        ctx.moveTo(fx0 - 5, fy);
        ctx.bezierCurveTo(fx0 - 6, fy - h * 0.28, fx0 - 2, fy - h * 0.4, fx0 + flick * 0.22, fy - h * 0.52);
        ctx.bezierCurveTo(fx0 + 2, fy - h * 0.4, fx0 + 6, fy - h * 0.28, fx0 + 5, fy);
        ctx.closePath();
        ctx.fillStyle = `rgba(255,255,244,${0.88 * A.glow})`;
        ctx.fill();
        // base azul de la combustión del H₂
        ctx.beginPath();
        ctx.ellipse(fx0, fy - 1, 7, 3, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(130,170,255,${0.55 * A.glow})`;
        ctx.fill();
      }
      if (M && active && M.fx === "NONE" && (t - A.reactionStart) / 1000 > 1.2) {
        ctx.fillStyle = "#475569";
        ctx.font = "600 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("sin cambio observable", bx, WATER_TOP - 14);
      }
    });

    // ---- pieza metálica (cayendo / hundiéndose / reaccionando) ----
    if (A.reactionMetal && A.pieceState !== "held" && A.piece.scale > 0.06) {
      const M2 = A.reactionMetal;
      const kin2 = KINETICS[M2.id];
      ctx.save();
      ctx.translate(A.piece.x, A.piece.y);
      ctx.scale(A.piece.scale, A.piece.scale);
      if (kin2.meltBall && A.glow > 0.25) {
        // el sodio se funde en una esfera plateada brillante
        const mg = ctx.createRadialGradient(-1.5, -1.5, 0.5, 0, 0, 7);
        mg.addColorStop(0, "#ffffff");
        mg.addColorStop(0.45, "#e6ecf3");
        mg.addColorStop(1, "#9aa8b8");
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = mg;
        ctx.fill();
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        const cols = PIECE_COLORS[M2.id] ?? ["#e8eef6", "#64748b"];
        ctx.fillStyle = cols[0];
        ctx.strokeStyle = cols[1];
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(-3, -7);
        ctx.lineTo(7, -4.6);
        ctx.lineTo(10, 2);
        ctx.lineTo(2, 7);
        ctx.lineTo(-7, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffffb3";
        ctx.fillRect(-6, -5, 3, 8);
      }
      ctx.restore();
    }

    // ---- humo de la combustión ----
    A.smoke.forEach((sm) => {
      const sg = ctx.createRadialGradient(sm.x, sm.y, 0.5, sm.x, sm.y, sm.r * 2.2);
      sg.addColorStop(0, `rgba(228,224,240,${sm.alpha})`);
      sg.addColorStop(1, "rgba(228,224,240,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // ---- chispas (render aditivo) ----
    ctx.globalCompositeOperation = "lighter";
    A.sparks.forEach((s) => {
      const k = 1 - s.life / s.maxLife;
      const [r0, g0, b0] = A.reactionMetal?.flameRGB ?? [255, 255, 255];
      const cr = Math.round(255 + (r0 - 255) * k);
      const cg = Math.round(255 + (g0 - 255) * k);
      const cb = Math.round(255 + (b0 - 255) * k);
      ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(s.life / s.maxLife) * 0.95})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 2.2, s.y - s.vy * 2.2);
      ctx.stroke();
    });
    // destello del estallido del potasio
    if (A.popFlash > 0.02 && A.reactionMetal) {
      const [r0, g0, b0] = A.reactionMetal.flameRGB;
      const fl = ctx.createRadialGradient(A.popRing.x, FLOAT_Y - 10, 2, A.popRing.x, FLOAT_Y - 10, 64);
      fl.addColorStop(0, `rgba(255,255,255,${0.8 * A.popFlash})`);
      fl.addColorStop(0.35, `rgba(${r0},${g0},${b0},${0.5 * A.popFlash})`);
      fl.addColorStop(1, `rgba(${r0},${g0},${b0},0)`);
      ctx.fillStyle = fl;
      ctx.fillRect(A.popRing.x - 70, FLOAT_Y - 84, 140, 116);
    }
    ctx.globalCompositeOperation = "source-over";
    // anillo de la onda de choque
    if (A.popRing.alpha > 0) {
      ctx.strokeStyle = `rgba(233,228,255,${A.popRing.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(A.popRing.x, WATER_TOP + 2, A.popRing.r, A.popRing.r * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // gotas de la salpicadura
    A.droplets.forEach((d) => {
      ctx.fillStyle = `rgba(190,222,242,${Math.min(0.85, d.life / 30)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    });

    // ---- Pinza ----
    const { tweezerPos: P, holding } = A;
    ctx.save();
    ctx.translate(P.x, P.y);
    ctx.strokeStyle = "#8493a6";
    ctx.lineWidth = 5.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-12, 26);
    ctx.quadraticCurveTo(-14, 6, -4, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 26);
    ctx.quadraticCurveTo(14, 6, 4, -8);
    ctx.stroke();
    ctx.strokeStyle = "#a5b1c2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, 20);
    ctx.quadraticCurveTo(-11, 6, -4, -6);
    ctx.stroke();
    if (holding) {
      // pieza sujeta entre las puntas (color según el metal)
      const hc = PIECE_COLORS[holding.id] ?? ["#e8eef6", "#64748b"];
      ctx.fillStyle = hc[0];
      ctx.strokeStyle = hc[1];
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7, -12);
      ctx.lineTo(0, -18);
      ctx.lineTo(8, -13);
      ctx.lineTo(10, -7);
      ctx.lineTo(2, -4);
      ctx.lineTo(-6, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    // pieza cayendo desde la pinza (render global unificado más arriba)
  }

  // ---------- Flujo del experimento ----------
  function takeWithTool(tool: "PINZA" | "MANO") {
    if (phase !== "BANCO" || !selectedMetal) return;
    if (tool === "MANO") {
      safetyErrorsRef.current += 1;
      setSocratic({
        title: "Error de seguridad",
        msg: "Nunca tome el metal con la mano: la humedad de la piel inicia 2 Na + 2 H₂O → 2 NaOH + H₂↑ sobre la piel y causa quemadura química. Use siempre las pinzas metálicas.",
        danger: true,
      });
      telemetry("SAFETY_ERROR", { metal: selectedMetal.id, tool: "mano" });
      toast({ title: "Use las pinzas metálicas", variant: "destructive" });
      return;
    }
    toolRef.current = "PINZA";
    const A = animRef.current;
    A.holding = selectedMetal;
    A.tweezerTarget = { x: 84, y: 288 };
    setPhase("TOMADO");
    setSocratic({
      title: "Muestra tomada con pinza ✓",
      msg:
        selectedMetal.storedIn.includes("queroseno")
          ? "El trozo salió del queroseno: observe su brillo metálico momentáneo antes de ensayar. Ahora elija un vaso con agua destilada limpia."
          : "Muestra sostenida con pinza. Ahora elija un vaso con agua destilada limpia (un vaso distinto por metal).",
    });
    telemetry("TOOL_CHOICE", { metal: selectedMetal.id, tool: "pinza" });
  }

  function dropInBeaker(beaker: number) {
    if (phase !== "TOMADO" || !selectedMetal) return;
    if (usedBeakersRef.current.has(beaker)) {
      setSocratic({
        title: "Vaso contaminado",
        msg: "Ese vaso ya se usó: contiene hidróxido disuelto del ensayo anterior y falsearía la reacción. Elija un vaso con agua destilada limpia.",
        danger: true,
      });
      telemetry("CONTAMINATION", { metal: selectedMetal.id, beaker });
      toast({ title: "Elija un vaso limpio", variant: "destructive" });
      return;
    }
    const A = animRef.current;
    const bx = BEAKER_X[beaker];
    A.activeBeaker = beaker;
    A.tweezerTarget = { x: bx, y: 196 };
    A.holding = null; // la pinza suelta la pieza
    A.piece = { x: bx, y: 216, scale: 1, phase: 0 };
    A.pieceState = "falling";
    A.skimVX = 0;
    A.skimTimer = 0;
    A.reactionMetal = selectedMetal;
    A.reactionStart = 0;
    A.popped = false;
    A.popFlash = 0;
    A.popRing = { x: bx, r: 5, alpha: 0 };
    A.shakeT = 0;
    A.bubbles = [];
    A.sparks = [];
    A.smoke = [];
    A.ripples = [];
    A.droplets = [];
    A.glow = 0;
    A.cloudiness = 0;
    beakerTintRef.current[beaker] = 0;
    usedBeakersRef.current.add(beaker);
    setUsedBeakers((u) => [...u, beaker]);
    setQStep(0);
    setPhase("EN_AGUA");
    telemetry("OBSERVATION", { metal: selectedMetal.id, beaker, freshWater: true });
    setTimeout(() => {
      toast({
        title: `Reacción con ${selectedMetal.name}`,
        description: selectedMetal.reaction,
      });
    }, 1600);
  }

  // ---------- Cuestionario dentro de la observación ----------
  const obsOpts = useMemo(() => {
    if (!selectedMetal) return [];
    const wrongs = REACTIVITY_METALS.filter((m) => m.id !== selectedMetal.id).map((m) => m.reaction);
    return buildOptions(selectedMetal.reaction, wrongs, REACTIVITY_METALS.findIndex((m) => m.id === selectedMetal.id), 4);
  }, [selectedMetal]);

  const prodOpts = useMemo(() => {
    if (!selectedMetal) return [];
    const wrongs = REACTIVITY_METALS.filter((m) => m.id !== selectedMetal.id).map((m) => m.product);
    return buildOptions(selectedMetal.product, wrongs, REACTIVITY_METALS.findIndex((m) => m.id === selectedMetal.id) + 2, 4);
  }, [selectedMetal]);

  const posOpts = useMemo(() => {
    if (!selectedMetal) return [];
    const wrongs = REACTIVITY_METALS.filter((m) => m.id !== selectedMetal.id).map((m) => m.position);
    return buildOptions(selectedMetal.position, wrongs, REACTIVITY_METALS.findIndex((m) => m.id === selectedMetal.id) + 1, 4);
  }, [selectedMetal]);

  function answerObs(field: "obsOk" | "prodOk" | "posOk", choice: string, correct: string) {
    if (!selectedMetal) return;
    const ok = choice === correct;
    telemetry(ok ? "QUIZ_RIGHT" : "QUIZ_WRONG", { metal: selectedMetal.id, field, choice });
    setRows((r) => {
      const prev: MetalRow = r[selectedMetal.id] ?? { tool: toolRef.current, beaker: animRef.current.activeBeaker, fresh: true, obsOk: null, prodOk: null, posOk: null };
      const selField = field === "obsOk" ? "obsSel" : field === "prodOk" ? "prodSel" : "posSel";
      return { ...r, [selectedMetal.id]: { ...prev, [field]: ok, [selField]: choice } };
    });
    if (field === "posOk") {
      if (ok) toast({ title: "Posición periódica correcta", description: `${selectedMetal.name}: ${selectedMetal.position}` });
      else toast({ title: "Incorrecto", description: `${selectedMetal.name} se ubica en ${selectedMetal.position}`, variant: "destructive" });
    }
    if (qStep < 2) {
      setQStep((s) => s + 1);
    } else {
      // fin del ensayo
      const A = animRef.current;
      A.reactionMetal = null;
      A.pieceState = "held";
      A.glow = 0;
      A.bubbles = [];
      A.sparks = [];
      A.smoke = [];
      A.ripples = [];
      A.droplets = [];
      A.cloudiness = 0;
      A.popped = false;
      A.popFlash = 0;
      A.popRing = { x: 0, r: 5, alpha: 0 };
      A.shakeT = 0;
      A.piece.scale = 1;
      if (selectedMetal.fx !== "NONE") beakerTintRef.current[A.activeBeaker] = 0.85;
      A.activeBeaker = -1;
      setQStep(0);
      setPhase("BANCO");
      setSelectedMetalId("");
      telemetry("ATTEMPT_DONE", { metal: selectedMetal.id, tool: toolRef.current });
      toast({ title: "Ensayo registrado", description: "Seleccione el siguiente metal del manual (Na, K, Ca, Zn)." });
    }
  }

  // ---------- Puntajes por apartado ----------
  const teoriaOk = useMemo(() => THEORY_QUIZ.filter((q, i) => teoriaAnswers[i] === q.answer).length, [teoriaAnswers]);
  const materialOk = useMemo(() => MATERIAL_QUIZ.filter((q, i) => materialAnswers[i] === q.answer).length, [materialAnswers]);
  const escenasOk = useMemo(() => P3_SCENES.filter((s) => sceneAnswers[s.key] === s.correct).length, [sceneAnswers]);
  const quizOk = useMemo(() => FINAL_QUIZ.filter((q, i) => quizAnswers[i] === q.answer).length, [quizAnswers]);

  const metalScore = (id: string) => {
    const r = rows[id];
    if (!r) return 0;
    return (
      (r.tool === "PINZA" ? 2 : 0) +
      (r.fresh ? 1 : 0) +
      (r.obsOk ? 2 : 0) +
      (r.prodOk ? 2 : 0) +
      (r.posOk ? 2 : 0)
    );
  };
  const experimentoScore = useMemo(
    () => REACTIVITY_METALS.reduce((acc, m) => acc + metalScore(m.id), 0) + (safetyErrorsRef.current === 0 && Object.keys(rows).length > 0 ? 4 : 0),
    [rows]
  );

  const totalScore = Math.round(teoriaOk * 2.5 + materialOk * 3 + escenasOk * 2.5 + experimentoScore + quizOk * 2.5);

  // ---------- Progreso por apartado ----------
  const teoriaDone = Object.keys(teoriaAnswers).length === THEORY_QUIZ.length;
  const materialDone = Object.keys(materialAnswers).length === MATERIAL_QUIZ.length;
  const escenasDone = Object.keys(sceneAnswers).length === P3_SCENES.length;
  const experimentoDone = REACTIVITY_METALS.every((m) => rows[m.id]);
  const quizDone = Object.keys(quizAnswers).length === FINAL_QUIZ.length;
  const sectionDone: Record<string, boolean> = {
    teoria: teoriaDone,
    material: materialDone,
    procedimiento: escenasDone,
    experimento: experimentoDone,
    cuestionario: quizDone,
  };

  // ---------- Guardado ----------
  async function saveAll() {
    if (!session) return;
    setSaving(true);
    try {
      const timeSpentMs = Date.now() - lastSaveRef.current;
      lastSaveRef.current = Date.now();
      const res = await apiFetch(`/api/sessions/${session.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_ATTEMPT",
          attemptNo: 1,
          score: totalScore, // solo informativo: el servidor recalifica
          timeSpentMs,
          answers: {
            teoria: teoriaAnswers,
            material: materialAnswers,
            escenas: sceneAnswers,
            quiz: quizAnswers,
            tecnicaSegura: safetyErrorsRef.current === 0,
            metales: Object.fromEntries(
              REACTIVITY_METALS.map((m) => {
                const r = rows[m.id];
                return [
                  m.id,
                  r
                    ? { tool: r.tool, fresh: r.fresh, obsSel: r.obsSel ?? null, prodSel: r.prodSel ?? null, posSel: r.posSel ?? null }
                    : null,
                ];
              })
            ),
          },
          data: {
            teoria: THEORY_QUIZ.map((q, i) => ({ q: q.q, respuesta: teoriaAnswers[i] ?? null, ok: teoriaAnswers[i] === q.answer })),
            material: MATERIAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: materialAnswers[i] ?? null, ok: materialAnswers[i] === q.answer })),
            procedimiento: P3_SCENES.map((s) => ({ escena: s.key, respuesta: sceneAnswers[s.key] ?? null, ok: sceneAnswers[s.key] === s.correct })),
            experimento: {
              tecnicaSegura: safetyErrorsRef.current === 0,
              metales: REACTIVITY_METALS.map((m) => {
                const r = rows[m.id];
                return r
                  ? {
                      metal: m.name,
                      herramienta: r.tool,
                      vaso: r.beaker + 1,
                      reaccion: r.obsOk,
                      producto: r.prodOk,
                      posicion: r.posOk,
                      puntos: metalScore(m.id),
                    }
                  : { metal: m.name, pendiente: true };
              }),
            },
            quiz: FINAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: quizAnswers[i] ?? null, ok: quizAnswers[i] === q.answer })),
          },
        }),
      });
      const rd = (await res.json()) as { score?: number; error?: string };
      if (!res.ok) throw new Error(rd.error ?? "Error al guardar");
      if (conclusions.trim())
        await apiFetch(`/api/sessions/${session.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "SAVE_CONCLUSIONS", conclusions, timeSpentMs: 0 }),
        });
      toast({ title: "Resultados guardados", description: `Puntaje verificado: ${rd.score ?? totalScore}/100` });
    } catch (e) {
      toast({
        title: "No se pudo guardar",
        description: e instanceof Error ? e.message : "Error de red",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  async function completePractice() {
    if (!session) return;
    const pendiente =
      (!teoriaDone && "A · Marco teórico") ||
      (!materialDone && "B · Material y reactivos") ||
      (!escenasDone && "C · Técnica del procedimiento") ||
      (!experimentoDone && "D · Experimento virtual") ||
      (!quizDone && "E · Cuestionario");
    if (pendiente) {
      toast({ title: "Apartado pendiente", description: `Falta completar: ${pendiente}.`, variant: "destructive" });
      return;
    }
    await saveAll();
    await apiFetch(`/api/sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "COMPLETE", timeSpentMs: Date.now() - lastSaveRef.current }),
    });
    lastSaveRef.current = Date.now();
    toast({ title: "Práctica completada" });
    setView("REPORT");
  }

  function SectionBadge({ tab }: { tab: string }) {
    return sectionDone[tab] ? (
      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
    ) : (
      <CircleDot className="h-3.5 w-3.5 text-slate-300" />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <LabRulesGate
        practiceNumber={3}
        practiceId={practice.id}
        title="Identificación de elementos y periodicidad"
        hazards={P3_HAZARDS}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Atom className="h-5 w-5 text-sky-600" /> Práctica 3 · Identificación física de elementos químicos y periodicidad
          </h1>
          <p className="text-sm text-slate-500">
            Reactividad de metales con agua · tabla periódica · propiedades periódicas
          </p>
        </div>
        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-sm px-3 py-1.5">
          Puntaje: {totalScore}/100
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="intro" className="gap-1.5"><BookOpen className="h-3.5 w-3.5" />Introducción</TabsTrigger>
          <TabsTrigger value="teoria" className="gap-1.5"><SectionBadge tab="teoria" />A · Marco teórico</TabsTrigger>
          <TabsTrigger value="material" className="gap-1.5"><SectionBadge tab="material" />B · Material y reactivos</TabsTrigger>
          <TabsTrigger value="procedimiento" className="gap-1.5"><SectionBadge tab="procedimiento" />C · Procedimiento</TabsTrigger>
          <TabsTrigger value="experimento" className="gap-1.5"><SectionBadge tab="experimento" />D · Experimento</TabsTrigger>
          <TabsTrigger value="cuestionario" className="gap-1.5"><SectionBadge tab="cuestionario" />E · Cuestionario</TabsTrigger>
        </TabsList>

        {/* ---------- INTRO ---------- */}
        <TabsContent value="intro" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><BookOpen className="h-4 w-4 text-emerald-600" />{practice.title}</CardTitle>
              <CardDescription>{practice.subtitle}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                En esta práctica identificarás físicamente los elementos <strong>sodio, potasio, calcio y zinc</strong> por su
                apariencia (brillo, dureza, forma de conservación) y comprobarás su <strong>reactividad con el agua</strong> en
                vasos de precipitados: el sodio reacciona con violencia y flama amarilla, el potasio con flama lila y chasquido,
                el calcio con burbujeo y turbidez blanca, y el zinc no reacciona con agua fría. Después ubicarás cada elemento
                en la <strong>tabla periódica</strong> y relacionarás su comportamiento con las <strong>propiedades
                periódicas</strong>.
              </p>
              <Alert className="border-emerald-200 bg-emerald-50">
                <Info className="h-4 w-4 text-emerald-600" />
                <AlertTitle className="text-sm">Objetivo (manual)</AlertTitle>
                <AlertDescription>{practice.objectives}</AlertDescription>
              </Alert>
              <Alert className="border-amber-200 bg-amber-50">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                <AlertTitle className="text-sm">Seguridad (manual)</AlertTitle>
                <AlertDescription>{practice.safetyNotes}</AlertDescription>
              </Alert>
              <div className="rounded-lg border p-4 space-y-2">
                <p className="font-medium text-slate-800 flex items-center gap-2"><ListChecks className="h-4 w-4 text-emerald-600" />Actividades de la sesión</p>
                <ol className="list-decimal list-inside space-y-1 text-xs">
                  <li><strong>A · Marco teórico:</strong> tabla periódica moderna y propiedades periódicas (15 pts).</li>
                  <li><strong>B · Material y reactivos:</strong> metales, queroseno y pinzas del manual (15 pts).</li>
                  <li><strong>C · Procedimiento:</strong> clasifica 6 escenas de técnica según el manual (15 pts).</li>
                  <li><strong>D · Experimento virtual:</strong> ensaya Na, K, Ca y Zn con agua; registra reacción, productos y posición periódica (40 pts).</li>
                  <li><strong>E · Cuestionario:</strong> 6 preguntas de opción múltiple (15 pts).</li>
                </ol>
              </div>
              <Button onClick={() => setActiveTab("teoria")} className="bg-emerald-600 hover:bg-emerald-500 gap-2">
                Comenzar con el apartado A <ListChecks className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- A · MARCO TEÓRICO ---------- */}
        <TabsContent value="teoria" className="mt-4 space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Grid3x3 className="h-4 w-4 text-sky-600" />La tabla periódica moderna</CardTitle>
                <CardDescription>Orden por número atómico · grupos y periodos · los 4 metales del ensayo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <PeriodicTableArt className="w-full max-w-lg" />
                </div>
                <p className="text-xs text-slate-500">
                  El sodio y el potasio comparten el grupo IA (un solo electrón de valencia en el orbital s); el calcio
                  pertenece al IIA y el zinc al IIB (metales de transición).
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Sparkles className="h-4 w-4 text-sky-600" />Propiedades periódicas</CardTitle>
                <CardDescription>Tendencias al bajar en un grupo y al recorrer un periodo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-2">
                  <PeriodicTrendsArt className="w-full" />
                </div>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Comparativa periódica de los metales del ensayo</CardTitle>
              <CardDescription>Valores de referencia que explicarían su distinta reactividad</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Propiedad</TableHead>
                    <TableHead>Sodio (Na)</TableHead>
                    <TableHead>Potasio (K)</TableHead>
                    <TableHead>Calcio (Ca)</TableHead>
                    <TableHead>Zinc (Zn)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {METAL_TREND_TABLE.map((r) => (
                    <TableRow key={r.prop}>
                      <TableCell className="font-medium">{r.prop}</TableCell>
                      <TableCell>{r.Na}</TableCell>
                      <TableCell>{r.K}</TableCell>
                      <TableCell>{r.Ca}</TableCell>
                      <TableCell>{r.Zn}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Responde el marco teórico del manual</CardTitle>
              <CardDescription>{teoriaOk}/{THEORY_QUIZ.length} respuestas correctas · 2.5 pts c/u</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {THEORY_QUIZ.map((q, i) => (
                <QuizItem
                  key={i}
                  idKey={`t${i}`}
                  question={`${i + 1}. ${q.q}`}
                  options={q.options}
                  correctIndex={q.answer}
                  explanation={QUIZ_WHY[3].theory[i]}
                  pts={2.5}
                  committed={teoriaAnswers[i] ?? null}
                  onCommit={(sel) => setTeoriaAnswers((a) => ({ ...a, [i]: sel }))}
                />
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- B · MATERIAL Y REACTIVOS ---------- */}
        <TabsContent value="material" className="mt-4 space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Atom className="h-4 w-4 text-emerald-600" />Metales del ensayo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-40">
                  <MetalSamplesArt className="h-32" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Na y K en queroseno · Ca y Zn en frasco seco (conservación según reactividad)
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Hand className="h-4 w-4 text-emerald-600" />Instrumento clave</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-40">
                  <TweezersArt className="h-32" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Droplets className="h-4 w-4 text-emerald-600" />Medio de reacción</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-40">
                  <BeakerWaterArt className="h-32" />
                </div>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Material y reactivos del manual</CardTitle>
              <CardDescription>{materialOk}/{MATERIAL_QUIZ.length} respuestas correctas · 3 pts c/u</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {MATERIAL_QUIZ.map((q, i) => (
                <QuizItem
                  key={i}
                  idKey={`m${i}`}
                  question={`${i + 1}. ${q.q}`}
                  options={q.options}
                  correctIndex={q.answer}
                  explanation={QUIZ_WHY[3].material[i]}
                  pts={3}
                  committed={materialAnswers[i] ?? null}
                  onCommit={(sel) => setMaterialAnswers((a) => ({ ...a, [i]: sel }))}
                />
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- C · PROCEDIMIENTO ---------- */}
        <TabsContent value="procedimiento" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><ListChecks className="h-4 w-4 text-emerald-600" />Técnica según el procedimiento del manual</CardTitle>
              <CardDescription>
                {escenasOk}/{P3_SCENES.length} escenas correctas · Clasifique cada paso y reciba la explicación
              </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {P3_SCENES.map((s) => {
                const answered = sceneAnswers[s.key] !== undefined;
                const ok = sceneAnswers[s.key] === s.correct;
                const committed = answered ? SCENE_OPTS.indexOf(sceneAnswers[s.key]) : null;
                return (
                  <div key={s.key} className={`rounded-xl border-2 p-3 space-y-2 ${answered ? (ok ? "border-emerald-300 bg-emerald-50/50" : "border-red-200") : "border-slate-200"}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-400">{s.title}</span>
                      {answered && <Badge className={`text-[10px] ${ok ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-red-100 text-red-700 border-red-200"}`}>{ok ? "Acertada" : "Incorrecta"}</Badge>}
                    </div>
                    <div className="rounded-lg bg-white border overflow-hidden">
                      <P3SceneArt scene={s.art} className="w-full" />
                    </div>
                    <QuizItem
                      idKey={`s${s.key}`}
                      question={s.prompt}
                      options={["Es una técnica CORRECTA", "Es una técnica INCORRECTA"]}
                      correctIndex={s.correct === "CORRECTO" ? 0 : 1}
                      explanation={s.explanation}
                      committed={committed}
                      onCommit={(sel) => setSceneAnswers((a) => ({ ...a, [s.key]: SCENE_OPTS[sel] }))}
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- D · EXPERIMENTO ---------- */}
        <TabsContent value="experimento" className="mt-4 space-y-6">
          <div className="grid lg:grid-cols-5 gap-6">
            <Card className="lg:col-span-3">
              <CardContent className="pt-4">
                <canvas ref={canvasRef} style={{ width: "100%" }} className="rounded-lg border bg-slate-100" />
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Flujo del procedimiento (manual)</CardTitle>
                  <CardDescription>Seleccionar → tomar con pinza → vaso limpio → registrar</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Metal a ensayar (bandeja de muestras)</Label>
                    <Select value={selectedMetalId} onValueChange={setSelectedMetalId} disabled={phase !== "BANCO"}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione el metal…" />
                      </SelectTrigger>
                      <SelectContent>
                        {REACTIVITY_METALS.map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.name} ({m.symbol}) {rows[m.id] ? "✓" : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {phase === "BANCO" && selectedMetal && (
                    <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-amber-800">¿Con qué toma la muestra? (paso 1 del manual)</p>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => takeWithTool("PINZA")} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                          <Hand className="h-3.5 w-3.5" /> Pinza metálica
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => takeWithTool("MANO")}>
                          Con la mano
                        </Button>
                      </div>
                    </div>
                  )}
                  {phase === "TOMADO" && (
                    <div className="rounded-lg border border-sky-300 bg-sky-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-sky-800">¿En qué vaso coloca la muestra? (paso 2 del manual)</p>
                      <div className="flex flex-wrap gap-2">
                        {[0, 1, 2, 3].map((i) => (
                          <Button key={i} size="sm" variant="outline" onClick={() => dropInBeaker(i)} className={usedBeakers.includes(i) ? "opacity-50 line-through" : ""}>
                            <Droplets className="h-3.5 w-3.5" /> Vaso {i + 1}{usedBeakers.includes(i) ? " · usado" : ""}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                  <ol className="text-xs text-slate-500 space-y-1 list-decimal list-inside pt-1">
                    <li>Identifique físicamente el metal (brillo, dureza, conservación).</li>
                    <li>Tomar la pieza SIEMPRE con pinza metálica.</li>
                    <li>Soltarla en un vaso con agua destilada limpia.</li>
                    <li>Observar de lado a distancia segura: flama, chasquido, burbujeo, turbidez.</li>
                    <li>Registrar reacción, productos y posición periódica.</li>
                    <li>Repetir con agua limpia para cada metal.</li>
                  </ol>
                </CardContent>
              </Card>

              {socratic && (
                <Alert className={socratic.danger ? "border-red-300 bg-red-50" : "border-emerald-300 bg-emerald-50"}>
                  <ShieldAlert className={`h-4 w-4 ${socratic.danger ? "text-red-600" : "text-emerald-600"}`} />
                  <AlertTitle className={socratic.danger ? "text-red-800" : "text-emerald-800"}>{socratic.title}</AlertTitle>
                  <AlertDescription className={socratic.danger ? "text-red-700" : "text-emerald-700"}>{socratic.msg}</AlertDescription>
                </Alert>
              )}

              {phase === "EN_AGUA" && selectedMetal && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-500" /> Observe la reacción y registre ({qStep + 1}/3)
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {qStep === 0 ? "¿Qué comportamiento observa?" : qStep === 1 ? "¿Qué productos se forman?" : "¿Cuál es su posición en la tabla periódica?"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {qStep === 0 &&
                      obsOpts.map((opt) => (
                        <Button key={opt} variant="outline" className="w-full justify-start text-xs" onClick={() => answerObs("obsOk", opt, selectedMetal.reaction)}>
                          {opt}
                        </Button>
                      ))}
                    {qStep === 1 &&
                      prodOpts.map((opt) => (
                        <Button key={opt} variant="outline" className="w-full justify-start text-xs" onClick={() => answerObs("prodOk", opt, selectedMetal.product)}>
                          {opt}
                        </Button>
                      ))}
                    {qStep === 2 &&
                      posOpts.map((opt) => (
                        <Button key={opt} variant="outline" className="w-full justify-start text-xs" onClick={() => answerObs("posOk", opt, selectedMetal.position)}>
                          {opt}
                        </Button>
                      ))}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Tabla de resultados (formato del manual) */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Resultados ({Object.keys(rows).length}/4 metales ensayados)</CardTitle>
              <CardDescription>Registre reacción observada, productos y posición periódica — como el cuadro del manual</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metal</TableHead>
                    <TableHead>Símbolo</TableHead>
                    <TableHead>Reacción con agua</TableHead>
                    <TableHead>Producto(s)</TableHead>
                    <TableHead>Posición periódica</TableHead>
                    <TableHead>Técnica</TableHead>
                    <TableHead>Pts</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {REACTIVITY_METALS.map((m) => {
                    const r = rows[m.id];
                    if (!r)
                      return (
                        <TableRow key={m.id}>
                          <TableCell className="font-medium">{m.name}</TableCell>
                          <TableCell>{m.symbol}</TableCell>
                          <TableCell colSpan={5} className="text-center text-sm text-slate-300">
                            — pendiente de ensayar —
                          </TableCell>
                        </TableRow>
                      );
                    const pts = metalScore(m.id);
                    return (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">{m.name}</TableCell>
                        <TableCell>{m.symbol}</TableCell>
                        <TableCell className="text-xs">{m.reaction}</TableCell>
                        <TableCell className="text-xs">{m.product}</TableCell>
                        <TableCell className="text-xs">{m.position}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            <Badge variant="outline" className={`text-[9px] ${r.tool === "PINZA" ? "text-emerald-700 border-emerald-300" : "text-red-600 border-red-300"}`}>
                              {r.tool === "PINZA" ? "pinza ✓" : "mano ✗"}
                            </Badge>
                            <Badge variant="outline" className={`text-[9px] ${r.fresh ? "text-emerald-700 border-emerald-300" : "text-red-600 border-red-300"}`}>
                              vaso {r.beaker + 1} {r.fresh ? "limpio" : "usado"}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className={`font-semibold ${pts === 9 ? "text-emerald-600" : "text-amber-600"}`}>{pts}/9</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- E · CUESTIONARIO ---------- */}
        <TabsContent value="cuestionario" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Cuestionario final de opción múltiple</CardTitle>
              <CardDescription>{quizOk}/{FINAL_QUIZ.length} respuestas correctas</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {FINAL_QUIZ.map((q, i) => (
                <QuizItem
                  key={i}
                  idKey={`q${i}`}
                  question={`${i + 1}. ${q.q}`}
                  options={q.options}
                  correctIndex={q.answer}
                  explanation={QUIZ_WHY[3].final[i]}
                  pts={2.5}
                  committed={quizAnswers[i] ?? null}
                  onCommit={(sel) => setQuizAnswers((a) => ({ ...a, [i]: sel }))}
                  practiceId={practice.id}
                  practiceNumber={3}
                  section="cuestionario"
                />
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Conclusiones y cierre · Puntaje: {totalScore}/100</CardTitle>
          <CardDescription>Apartados completos: {Object.values(sectionDone).filter(Boolean).length}/5</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            rows={4}
            placeholder="Describa la tabla periódica moderna, cuatro propiedades periódicas y cómo la posición de Na, K, Ca y Zn explica su reactividad con el agua…"
            value={conclusions}
            onChange={(e) => setConclusions(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={saveAll} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Guardar resultados
            </Button>
            <Button onClick={completePractice} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
              <CheckCircle2 className="h-4 w-4" /> Completar práctica
            </Button>
            <Button variant="outline" onClick={() => setView("REPORT")} className="gap-2">
              <FileDown className="h-4 w-4" /> Reporte PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      <SocraticTutor practiceNumber={3} title="Periodicidad y reactividad" sections={HINTS_P3} activeKey={activeTab} practiceId={practice.id} />
    </div>
  );
}
