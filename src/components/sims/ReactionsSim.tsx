"use client";

// ============================================================
// PRÁCTICA 5 — REACCIONES QUÍMICAS Y SALES
// Taller integral basado en el manual oficial:
// Intro · A) Marco teórico (tipos de reacciones, sal, hidróxido,
//   óxido, ácido) · B) Material y reactivos (mechero Bunsen con
//   zonas de la flama, pinzas para crisol, cucharilla de
//   combustión, gradilla) · C) Técnica del procedimiento ·
// D) Experimento: los 5 ensayos del manual en una sola escena
//   animada — 1) obtención de un hidróxido (Mg → MgO →
//   Mg(OH)₂ con fenolftaleína) · 2) CuSO₄ + NaOH (precipitado
//   azul) · 3) BaCl₂ + H₂SO₄ (blanco lechoso) · 4) AgNO₃ + Cu
//   (árbol de plata, redox) · 5) Zn + S en cucharilla de
//   combustión (combinación directa con destello) ·
// E) Cuestionario MCQ. Puntaje total /100.
// Telemetría socrática vía apiFetch (EQUIP_STEP, SAFETY_ERROR,
// OBSERVATION, REACTION_DONE, REGISTRATION, ATTEMPT_DONE,
// SESSION_COMPLETE).
// ============================================================

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  Flame,
  Beaker,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import type { PracticeWithState } from "@/lib/types";
import { apiFetch } from "@/lib/api";
import {
  TypesArt,
  SaltHydroxideOxideArt,
  BunsenZonesArt,
  CrucibleTongsArt,
  CombustionSpoonArt,
  RackArt,
  P5SceneArt,
} from "@/components/sims/p5Art";
import {
  THEORY_QUIZ,
  MATERIAL_QUIZ,
  P5_SCENES,
  P5_ESSAYS,
  FINAL_QUIZ,
  type P5Essay,
} from "@/components/sims/p5Data";
import { buildOptions } from "@/components/sims/p1Data";
import { LabRulesGate, SocraticTutor, QuizItem } from "@/components/sims/LearningTools";
import { QUIZ_WHY } from "@/components/sims/quizFeedback";
import { HINTS_P5 } from "@/components/sims/tutorHints";

const SCENE_OPTS = ["CORRECTO", "INCORRECTO"];

const P5_HAZARDS = [
  "La combustión del magnesio produce luz blanca intensa: NO mire directamente la flama y sujete la cinta solo con pinzas para crisol.",
  "El nitrato de plata (AgNO₃) mancha la piel de forma casi permanente: evite todo contacto con la solución.",
  "Los ácidos (H₂SO₄, HCl) y la sosa son corrosivos: lentes de seguridad y bata; los residuos van al contenedor señalizado.",
];

interface Smoke {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface Ppt {
  x: number;
  y: number;
  vy: number;
  r: number;
  c: string;
  tube: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface Dendrite {
  x: number;
  y: number;
  a: number;
  len: number;
}

interface Job {
  essay: string;
  key: string;
  t0: number;
  ms: number;
}

// Geometría del canvas (900×500)
const CW = 900;
const CH = 500;
const BENCH_Y = 428;
const BX = 148; // centro del mechero
const NOZ_Y = 318; // boca del mechero
const FLAME_TIP = 224; // punta de la flama
const RACK_X0 = 372;
const RACK_X1 = 792;
const TUBE_CX = [432, 528, 624, 720];
const TUBE_TOP = 206;
const TUBE_BOT = 408;
const TUBE_R = 27;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const easeOut = (u: number) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 2;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Trazo interior de un tubo de ensayo (para recortar líquidos). */
function tubePath(cx: number): Path2D {
  const p = new Path2D();
  p.moveTo(cx - TUBE_R, TUBE_TOP);
  p.lineTo(cx - TUBE_R, TUBE_BOT - 15);
  p.quadraticCurveTo(cx - TUBE_R, TUBE_BOT, cx, TUBE_BOT);
  p.quadraticCurveTo(cx + TUBE_R, TUBE_BOT, cx + TUBE_R, TUBE_BOT - 15);
  p.lineTo(cx + TUBE_R, TUBE_TOP);
  p.closePath();
  return p;
}

export default function ReactionsSim({ practice }: { practice: PracticeWithState }) {
  const setView = useAppStore((s) => s.setView);
  const [session, setSession] = useState<{ id: string; seed: number } | null>(null);
  const [activeTab, setActiveTab] = useState("intro");

  // A · teoría — B · material — C · procedimiento — E · cuestionario
  const [teoriaAnswers, setTeoriaAnswers] = useState<Record<number, number>>({});
  const [materialAnswers, setMaterialAnswers] = useState<Record<number, number>>({});
  const [sceneAnswers, setSceneAnswers] = useState<Record<string, string>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // D · experimento — los 5 ensayos del manual
  const [activeEssayId, setActiveEssayId] = useState<string>("hidroxido");
  const [essaysSteps, setEssaysSteps] = useState<Record<string, number>>({});
  const [regAnswers, setRegAnswers] = useState<Record<string, Record<string, string>>>({});
  const [regCommitted, setRegCommitted] = useState<Record<string, boolean>>({});
  const [socratic, setSocratic] = useState<{ title: string; msg: string; danger?: boolean } | null>(null);

  // cierre
  const [conclusions, setConclusions] = useState(practice.session?.conclusions ?? "");
  const [saving, setSaving] = useState(false);
  const lastSaveRef = useRef(Date.now());
  const [jobActive, setJobActive] = useState(false);

  const safetyErrorsRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const telemetryRef = useRef<(type: string, payload: Record<string, unknown>) => void>(() => {});

  // Espejos para el bucle de animación (closures estables)
  const activeEssayRef = useRef<string>("hidroxido");
  useEffect(() => {
    activeEssayRef.current = activeEssayId;
  }, [activeEssayId]);
  const stepsRef = useRef<Record<string, number>>({});
  useEffect(() => {
    stepsRef.current = essaysSteps;
  }, [essaysSteps]);

  // Opciones de los registros con posición determinista (buildOptions)
  const regOpts = useMemo(() => {
    const map: Record<string, { key: string; label: string; options: string[]; answer: number; pts: number; kind: string; feedback: string }[]> = {};
    let i = 0;
    for (const e of P5_ESSAYS) {
      map[e.id] = e.registers.map((r) => {
        const options = buildOptions(r.correct, r.wrongs, i++, 4);
        return { ...r, options, answer: options.indexOf(r.correct) };
      });
    }
    return map;
  }, []);

  const animRef = useRef({
    t: 0,
    job: null as Job | null,
    // ensayo 1 · hidróxido
    hLift: 0, // cinta llevada a la flama
    hGlow: 0, // resplandor de la combustión del Mg
    hMove: 0, // pinzas moviéndose hacia el tubo
    hAsh: 0, // caída de los residuos al tubo
    hWater: 0, // nivel de agua 0..1
    hDrop: -1, // y de la gota de fenolftaleína (-1 inactiva)
    hPink: 0, // difusión rosa 0..1
    hSmoke: [] as Smoke[],
    // ensayos 2-4 · vertidos y precipitados
    c2Level: 0,
    c2Naoh: 0,
    c3Level: 0,
    c3Milky: 0,
    c4Wire: 0,
    c4Level: 0,
    c4Rx: 0,
    c4Blue: 0,
    c4Dend: [] as Dendrite[],
    c4Spawned: false,
    ppt: [] as Ppt[],
    // ensayo 5 · cucharilla
    zMix: 0,
    zMove: 0,
    zFlash: 0,
    zResidue: 0,
    zSmoke: [] as Smoke[],
    sparks: [] as Spark[],
  });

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

  function telemetry(type: string, payload: Record<string, unknown>) {
    if (!session) return;
    apiFetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: session.id, practiceId: practice.id, type, payload }),
    }).catch(() => {});
  }
  useEffect(() => {
    telemetryRef.current = telemetry;
  });

  function stepCompleted(essayId: string, key: string) {
    const essay = P5_ESSAYS.find((e) => e.id === essayId);
    if (!essay) return;
    const idx = essay.steps.findIndex((s) => s.key === key);
    if (idx < 0) return;
    setEssaysSteps((prev) => ({ ...prev, [essayId]: Math.max(prev[essayId] ?? 0, idx + 1) }));
    setJobActive(false);
    if (essayId === "agno3" && key === "reposo") {
      telemetryRef.current("OBSERVATION", { essay: essayId, ms: essay.steps[idx].ms, visto: "cristales de Ag sobre el Cu y solución azulada" });
    }
    if (idx === essay.steps.length - 1) {
      telemetryRef.current("REACTION_DONE", { essay: essayId, ensayo: essay.n, titulo: essay.title });
      toast({ title: `Ensayo ${essay.n} terminado`, description: "Registre producto y tipo de reacción en la sección de resultados." });
    }
  }

  // ---------- Bucle de animación (solo en el apartado D) ----------
  useEffect(() => {
    if (activeTab !== "experimento") return;
    let raf = 0;
    const loop = (t: number) => {
      const A = animRef.current;
      A.t = t;

      const job = A.job;
      if (job) {
        const u = Math.min(1, (t - job.t0) / job.ms);
        const { essay: e, key: k } = job;
        if (e === "hidroxido") {
          if (k === "tomar") {
            A.hLift = easeOut(Math.min(1, u / 0.6));
          } else if (k === "quemar") {
            A.hLift = 1;
            A.hGlow = u < 0.12 ? u / 0.12 : u > 0.85 ? Math.max(0.1, (1 - u) / 0.15) : 0.92 + Math.sin(t / 90) * 0.08;
            if (u < 0.84 && Math.random() < 0.55) {
              A.hSmoke.push({ x: BX + rand(-5, 5), y: 248, r: rand(2, 5), vx: rand(-0.2, 0.5), vy: -(0.5 + Math.random() * 0.75), life: rand(70, 120), maxLife: 120 });
            }
          } else if (k === "depositar") {
            A.hGlow = Math.max(0, A.hGlow - 0.04);
            A.hMove = easeOut(Math.min(1, u / 0.42));
            if (u > 0.48) A.hAsh = Math.min(1, (u - 0.48) / 0.44);
          } else if (k === "agua") {
            A.hMove = 1;
            A.hWater = easeOut(u);
          } else if (k === "fenol") {
            const lvl = TUBE_BOT - 6 - A.hWater * 58;
            if (u < 0.42) A.hDrop = lerp(238, lvl + 8, u / 0.42);
            else {
              A.hDrop = -1;
              A.hPink = Math.min(1, (u - 0.42) / 0.4);
            }
          }
        } else if (e === "cuso4") {
          if (k === "cuso4") A.c2Level = easeOut(u);
          else if (k === "naoh") {
            A.c2Naoh = easeOut(u);
            if (u > 0.3 && u < 0.92 && Math.random() < 0.5) {
              A.ppt.push({ x: TUBE_CX[1] + rand(-14, 14), y: TUBE_BOT - 46 - 24 * A.c2Naoh, vy: rand(0.5, 1.1), r: rand(1.2, 2.6), c: "#7dd3fc", tube: 1 });
            }
          }
        } else if (e === "bacl2") {
          if (k === "bacl2") A.c3Level = easeOut(u);
          else if (k === "h2so4") {
            A.c3Milky = easeOut(u);
            if (u < 0.9 && Math.random() < 0.55) {
              A.ppt.push({ x: TUBE_CX[2] + rand(-16, 16), y: TUBE_BOT - 46 - rand(0, 30), vy: rand(0.3, 0.8), r: rand(1.6, 3.4), c: "#ffffff", tube: 2 });
            }
          }
        } else if (e === "agno3") {
          if (k === "cu") A.c4Wire = easeOut(u);
          else if (k === "agno3") A.c4Level = easeOut(u);
          else if (k === "reposo") {
            if (!A.c4Spawned) {
              for (let i = 0; i < 30; i++) {
                const yy = 262 + rand(0, 120);
                const xx = TUBE_CX[3] + Math.sin((yy - 258) * 0.55) * 12;
                A.c4Dend.push({ x: xx, y: yy, a: rand(-2.6, -0.5) + (Math.random() < 0.5 ? Math.PI : 0), len: rand(7, 17) });
              }
              A.c4Spawned = true;
            }
            A.c4Rx = easeOut(u);
            A.c4Blue = Math.min(1, u * 1.35);
          }
        } else if (e === "zns") {
          if (k === "mezcla") A.zMix = easeOut(u);
          else if (k === "calentar") A.zMove = easeOut(u);
          else if (k === "destello") {
            A.zFlash = Math.sin(Math.min(1, u * 1.25) * Math.PI);
            if (u < 0.5) {
              for (let i = 0; i < 2; i++) {
                const a = Math.random() * Math.PI * 2;
                A.sparks.push({ x: BX + 2, y: 252, vx: Math.cos(a) * rand(1.2, 3), vy: Math.sin(a) * rand(1.2, 3) - 0.8, life: rand(20, 38), maxLife: 38 });
              }
              if (Math.random() < 0.4) {
                A.zSmoke.push({ x: BX + rand(-4, 4), y: 246, r: rand(2, 5), vx: rand(-0.2, 0.4), vy: -(0.5 + Math.random() * 0.6), life: rand(60, 110), maxLife: 110 });
              }
            }
            if (u > 0.7) A.zResidue = Math.min(1, (u - 0.7) / 0.3);
          }
        }
        if (u >= 1) {
          A.job = null;
          if (e === "zns" && k === "destello") {
            A.zFlash = 0;
            A.zResidue = 1;
          }
          stepCompleted(e, k);
        }
      }

      // partículas
      A.hSmoke = A.hSmoke.filter((s) => {
        s.x += s.vx + Math.sin(t / 400) * 0.14;
        s.y += s.vy;
        s.r += 0.045;
        s.life -= 1;
        return s.life > 0 && s.y > 60;
      });
      A.zSmoke = A.zSmoke.filter((s) => {
        s.x += s.vx + Math.sin(t / 380) * 0.14;
        s.y += s.vy;
        s.r += 0.04;
        s.life -= 1;
        return s.life > 0 && s.y > 60;
      });
      A.ppt = A.ppt.filter((p) => {
        p.y += p.vy;
        return p.y < TUBE_BOT - 7;
      });
      A.sparks = A.sparks.filter((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.07;
        s.life -= 1;
        return s.life > 0;
      });

      drawScene(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [activeTab]);

  // ---------- Dibujo ----------
  function drawScene(t: number) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== CW * dpr || canvas.height !== CH * dpr) {
      canvas.width = CW * dpr;
      canvas.height = CH * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CW, CH);

    const A = animRef.current;
    const essay = activeEssayRef.current;

    // fondo
    const bg = ctx.createLinearGradient(0, 0, 0, CH);
    bg.addColorStop(0, "#eef3f8");
    bg.addColorStop(1, "#dde6ee");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CW, CH);
    // banca
    ctx.fillStyle = "#c7d3e0";
    ctx.fillRect(0, BENCH_Y, CW, CH - BENCH_Y);
    ctx.fillStyle = "#aebbcc";
    ctx.fillRect(0, BENCH_Y, CW, 5);
    ctx.strokeStyle = "#98a7bb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, BENCH_Y + 0.5);
    ctx.lineTo(CW, BENCH_Y + 0.5);
    ctx.stroke();

    const showZones = essay === "hidroxido" || essay === "zns";
    drawBunsen(ctx, showZones);
    drawRack(ctx);
    drawTube1(ctx, t);
    drawTube2(ctx);
    drawTube3(ctx);
    drawTube4(ctx);
    drawTools(ctx, t);
    drawParticles(ctx);
    drawLabels(ctx, essay);
  }

  function drawBunsen(ctx: CanvasRenderingContext2D, showZones: boolean) {
    const A = animRef.current;
    // manguera de gas
    ctx.strokeStyle = "#57534e";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(BX - 22, BENCH_Y - 6);
    ctx.quadraticCurveTo(BX - 80, BENCH_Y - 14, BX - 96, BENCH_Y - 46);
    ctx.stroke();
    // base
    const metal = ctx.createLinearGradient(BX - 46, 0, BX + 46, 0);
    metal.addColorStop(0, "#e2e8f0");
    metal.addColorStop(0.5, "#b8c4d2");
    metal.addColorStop(1, "#8493a6");
    ctx.fillStyle = metal;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(BX, BENCH_Y - 8, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // tubo vertical
    ctx.fillStyle = metal;
    ctx.beginPath();
    ctx.roundRect(BX - 11, NOZ_Y, 22, BENCH_Y - 14 - NOZ_Y, 3);
    ctx.fill();
    ctx.stroke();
    // collar de aire
    ctx.fillStyle = "#d9a94e";
    ctx.beginPath();
    ctx.roundRect(BX - 14, BENCH_Y - 30, 28, 10, 3);
    ctx.fill();
    ctx.stroke();

    // flama (encendida)
    const glowY = NOZ_Y - 8;
    const outer = ctx.createLinearGradient(0, FLAME_TIP, 0, glowY);
    outer.addColorStop(0, "rgba(147,197,253,0.95)");
    outer.addColorStop(0.55, "rgba(59,130,246,0.6)");
    outer.addColorStop(1, "rgba(37,99,235,0.12)");
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.moveTo(BX, glowY);
    ctx.bezierCurveTo(BX - 24, glowY - 34, BX - 22, glowY - 62, BX, FLAME_TIP);
    ctx.bezierCurveTo(BX + 22, glowY - 62, BX + 24, glowY - 34, BX, glowY);
    ctx.closePath();
    ctx.fill();
    // cono interior (zona de reducción)
    ctx.fillStyle = "rgba(147,197,253,0.85)";
    ctx.beginPath();
    ctx.moveTo(BX, glowY);
    ctx.bezierCurveTo(BX - 9, glowY - 20, BX - 9, glowY - 40, BX, glowY - 56);
    ctx.bezierCurveTo(BX + 9, glowY - 40, BX + 9, glowY - 20, BX, glowY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(37,99,235,0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // resplandor blanco de la combustión del Mg
    if (A.hGlow > 0.05) {
      const g = A.hGlow;
      const rad = ctx.createRadialGradient(BX, 250, 3, BX, 250, 40 + 55 * g);
      rad.addColorStop(0, `rgba(255,255,255,${0.95 * g})`);
      rad.addColorStop(0.4, `rgba(254,252,232,${0.6 * g})`);
      rad.addColorStop(1, "rgba(254,249,195,0)");
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(BX, 250, 40 + 55 * g, 0, Math.PI * 2);
      ctx.fill();
    }

    // etiquetas de zonas
    if (showZones) {
      ctx.strokeStyle = "#64748b";
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(BX + 18, 268);
      ctx.lineTo(BX + 66, 246);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(BX - 9, 296);
      ctx.lineTo(BX - 62, 286);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = "left";
      ctx.fillStyle = "#1d4ed8";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.fillText("Zona de oxidación", BX + 66, 240);
      ctx.fillStyle = "#64748b";
      ctx.font = "600 9.5px system-ui, sans-serif";
      ctx.fillText("cono azul · la más caliente", BX + 66, 253);
      ctx.fillStyle = "#475569";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.fillText("Zona de reducción", BX - 150, 278);
      ctx.fillStyle = "#64748b";
      ctx.font = "600 9.5px system-ui, sans-serif";
      ctx.fillText("cono interior · más fría", BX - 150, 291);
    }
  }

  function drawRack(ctx: CanvasRenderingContext2D) {
    // tablero trasero
    const wood = ctx.createLinearGradient(0, 330, 0, BENCH_Y);
    wood.addColorStop(0, "#d8c9ab");
    wood.addColorStop(1, "#b3a184");
    ctx.fillStyle = wood;
    ctx.strokeStyle = "#8a7a5e";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(RACK_X0, 322, RACK_X1 - RACK_X0, BENCH_Y - 322, 6);
    ctx.fill();
    ctx.stroke();
    // placa superior con perforaciones
    ctx.fillStyle = "#c4b28f";
    ctx.beginPath();
    ctx.roundRect(RACK_X0 - 8, 306, RACK_X1 - RACK_X0 + 16, 18, 5);
    ctx.fill();
    ctx.stroke();
    for (const cx of TUBE_CX) {
      ctx.fillStyle = "#8b7355";
      ctx.beginPath();
      ctx.ellipse(cx, 315, 17, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Tubo de ensayo genérico (vidrio + boca). */
  function drawTubeGlass(ctx: CanvasRenderingContext2D, cx: number) {
    const glass = ctx.createLinearGradient(cx - TUBE_R, 0, cx + TUBE_R, 0);
    glass.addColorStop(0, "rgba(169,215,239,0.5)");
    glass.addColorStop(0.3, "rgba(255,255,255,0.28)");
    glass.addColorStop(0.62, "rgba(255,255,255,0.1)");
    glass.addColorStop(1, "rgba(140,200,232,0.55)");
    ctx.fillStyle = glass;
    ctx.fill(tubePath(cx));
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.6;
    ctx.stroke(tubePath(cx));
    // borde superior
    ctx.beginPath();
    ctx.ellipse(cx, TUBE_TOP, TUBE_R, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    // brillo
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - TUBE_R + 5, TUBE_TOP + 10);
    ctx.lineTo(cx - TUBE_R + 5, TUBE_BOT - 24);
    ctx.stroke();
  }

  function fillLiquid(ctx: CanvasRenderingContext2D, cx: number, topY: number, color: string, alpha = 1) {
    if (topY >= TUBE_BOT - 4) return;
    ctx.save();
    ctx.clip(tubePath(cx));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(cx - TUBE_R - 2, topY, TUBE_R * 2 + 4, TUBE_BOT - topY + 4);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawTube1(ctx: CanvasRenderingContext2D, t: number) {
    const A = animRef.current;
    const cx = TUBE_CX[0];
    const s = stepsRef.current.hidroxido ?? 0;
    // agua
    const waterTop = TUBE_BOT - 6 - A.hWater * 58;
    fillLiquid(ctx, cx, waterTop, "#d7ecfa");
    // residuos de MgO en el fondo
    if (s >= 3) {
      ctx.save();
      ctx.clip(tubePath(cx));
      for (let i = 0; i < 12; i++) {
        const px = cx - 16 + ((i * 37) % 32);
        const py = TUBE_BOT - 5 - ((i * 13) % 9);
        ctx.fillStyle = i % 3 === 0 ? "#e2e8f0" : "#f8fafc";
        ctx.beginPath();
        ctx.arc(px, py - A.hAsh * 46 * (i % 2 === 0 ? 1 : 0.4), 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    // rosa del Mg(OH)₂ + fenolftaleína
    if (A.hPink > 0) {
      fillLiquid(ctx, cx, waterTop, "#f9a8d4", 0.78 * A.hPink);
      // ondas de difusión
      ctx.save();
      ctx.clip(tubePath(cx));
      ctx.strokeStyle = `rgba(236,72,153,${0.5 * A.hPink})`;
      ctx.lineWidth = 1.6;
      const ph = (t / 500) % 1;
      ctx.beginPath();
      ctx.ellipse(cx, TUBE_BOT - 20 - ph * 30, 10 + ph * 14, 4 + ph * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // gota cayendo
    if (A.hDrop >= 0) {
      ctx.fillStyle = "#f472b6";
      ctx.beginPath();
      ctx.ellipse(cx, A.hDrop, 3.4, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#be185d";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    drawTubeGlass(ctx, cx);
  }

  function drawTube2(ctx: CanvasRenderingContext2D) {
    const A = animRef.current;
    const cx = TUBE_CX[1];
    const blueTop = TUBE_BOT - 8 - A.c2Level * 46;
    if (A.c2Level > 0) fillLiquid(ctx, cx, blueTop, "#7cc4ee");
    if (A.c2Naoh > 0) fillLiquid(ctx, cx, blueTop - A.c2Naoh * 24, "#e8f4fb");
    // al terminar: precipitado azul asentado
    const s = stepsRef.current.cuso4 ?? 0;
    if (s >= 2) {
      ctx.save();
      ctx.clip(tubePath(cx));
      ctx.fillStyle = "rgba(125,211,252,0.9)";
      ctx.fillRect(cx - TUBE_R, TUBE_BOT - 20, TUBE_R * 2, 22);
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(cx - 15 + ((i * 29) % 30), TUBE_BOT - 6 - ((i * 11) % 12), 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawTubeGlass(ctx, cx);
  }

  function drawTube3(ctx: CanvasRenderingContext2D) {
    const A = animRef.current;
    const cx = TUBE_CX[2];
    const top = TUBE_BOT - 8 - A.c3Level * 46;
    if (A.c3Level > 0) fillLiquid(ctx, cx, top, "#eef2f6");
    if (A.c3Milky > 0) fillLiquid(ctx, cx, top, "#f8fafc", 0.94 * A.c3Milky);
    drawTubeGlass(ctx, cx);
  }

  function drawTube4(ctx: CanvasRenderingContext2D) {
    const A = animRef.current;
    const cx = TUBE_CX[3];
    const s = stepsRef.current.agno3 ?? 0;
    // alambre de cobre en espiral
    if (A.c4Wire > 0) {
      ctx.save();
      ctx.globalAlpha = A.c4Wire;
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 42; i++) {
        const y = 258 + i * 3.4;
        const x = cx + Math.sin(i * 0.55) * 12;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      // gancho en la boca
      ctx.beginPath();
      ctx.moveTo(cx + 12, 258);
      ctx.quadraticCurveTo(cx + 18, TUBE_TOP + 6, cx + 6, TUBE_TOP - 2);
      ctx.stroke();
      ctx.restore();
    }
    const top = TUBE_BOT - 8 - A.c4Level * 46;
    if (A.c4Level > 0) fillLiquid(ctx, cx, top, "#f8fafc", 0.9);
    if (A.c4Blue > 0) fillLiquid(ctx, cx, top, "rgba(147,197,253,1)", 0.3 * A.c4Blue);
    // cristales de plata (árbol de plata)
    if (A.c4Rx > 0) {
      ctx.save();
      ctx.lineCap = "round";
      for (const d of A.c4Dend) {
        const len = d.len * A.c4Rx;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + Math.cos(d.a) * len, d.y + Math.sin(d.a) * len);
        ctx.stroke();
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + Math.cos(d.a) * len * 0.55, d.y + Math.sin(d.a) * len * 0.55);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (s >= 3) {
      ctx.save();
      ctx.clip(tubePath(cx));
      ctx.fillStyle = "rgba(203,213,225,0.85)";
      ctx.fillRect(cx - TUBE_R, TUBE_BOT - 12, TUBE_R * 2, 14);
      ctx.restore();
    }
    drawTubeGlass(ctx, cx);
  }

  function drawTools(ctx: CanvasRenderingContext2D, t: number) {
    const A = animRef.current;
    const essay = activeEssayRef.current;

    // ---- pinzas para crisol + cinta de Mg (ensayo 1) ----
    if (essay === "hidroxido") {
      const s = stepsRef.current.hidroxido ?? 0;
      const job = A.job;
      const showTongs = (s >= 1 && s < 3) || (job !== null && job.essay === "hidroxido" && ["tomar", "quemar", "depositar"].includes(job.key));
      if (showTongs) {
        let tx = BX + 2;
        let ty = 252;
        if (A.hMove > 0) {
          tx = lerp(BX + 2, TUBE_CX[0], A.hMove);
          ty = lerp(252, 232, A.hMove);
        }
        // varillas
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx + 128, ty + 122);
        ctx.lineTo(tx + 5, ty + 7);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(tx + 148, ty + 104);
        ctx.lineTo(tx + 12, ty - 3);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.beginPath();
        ctx.arc(tx + 138, ty + 113, 5, 0, Math.PI * 2);
        ctx.fill();
        // cinta de Mg (zigzag) o residuo
        const burned = (stepsRef.current.hidroxido ?? 0) >= 2 || A.job?.key === "depositar";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(tx - 16, ty);
        ctx.lineTo(tx - 6, ty - 7);
        ctx.lineTo(tx + 4, ty);
        ctx.lineTo(tx + 14, ty - 7);
        ctx.lineTo(tx + 24, ty);
        if (burned) {
          ctx.strokeStyle = "#cbd5e1";
          ctx.stroke();
          ctx.fillStyle = "#e2e8f0";
          ctx.beginPath();
          ctx.arc(tx + 4, ty + 3, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.strokeStyle = "#f1f5f9";
          ctx.stroke();
        }
      }
      // probeta vertiendo agua
      if (A.job?.key === "agua" && A.hWater < 1) {
        drawPourVessel(ctx, TUBE_CX[0] + 92, 238, "#d7ecfa", "H₂O  5 mL", TUBE_CX[0], 238);
      }
      // gotero de fenolftaleína
      if (A.job?.key === "fenol") {
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 1.4;
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.beginPath();
        ctx.roundRect(TUBE_CX[0] - 6, 196, 12, 40, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f472b6";
        ctx.beginPath();
        ctx.roundRect(TUBE_CX[0] - 3.4, 232, 6.8, 10, 3);
        ctx.fill();
      }
    }

    // ---- vaso vertiendo reactivos (ensayos 2-4) ----
    const pourJobs: Record<string, { tube: number; color: string; label: string }> = {
      "cuso4/cuso4": { tube: 1, color: "#7cc4ee", label: "CuSO₄  2 mL" },
      "cuso4/naoh": { tube: 1, color: "#e8f4fb", label: "NaOH 30%  1 mL" },
      "bacl2/bacl2": { tube: 2, color: "#eef2f6", label: "BaCl₂ 5%  2 mL" },
      "bacl2/h2so4": { tube: 2, color: "#f8fafc", label: "H₂SO₄ 10%  1 mL" },
      "agno3/agno3": { tube: 3, color: "#f8fafc", label: "AgNO₃  2 mL" },
    };
    if (A.job) {
      const pk = `${A.job.essay}/${A.job.key}`;
      const cfg = pourJobs[pk];
      if (cfg) {
        const u = Math.min(1, (A.t - A.job.t0) / A.job.ms);
        if (u < 0.92) {
          drawPourVessel(ctx, TUBE_CX[cfg.tube] + 94, 236, cfg.color, cfg.label, TUBE_CX[cfg.tube], 236);
        }
      }
    }

    // ---- cucharilla de combustión (ensayo 5) ----
    if (essay === "zns" && A.zMix > 0) {
      const sx = lerp(700, BX + 2, A.zMove);
      const sy = lerp(BENCH_Y - 38, 252, A.zMove);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx + 200, sy + 108);
      ctx.lineTo(sx + 10, sy + 8);
      ctx.stroke();
      // cuchara
      ctx.fillStyle = "#b8c4d2";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 4, 20, 9, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // mezcla Zn + S o residuo ZnS
      if (A.zResidue > 0.4) {
        ctx.fillStyle = "#e7e5e4";
        ctx.beginPath();
        ctx.ellipse(sx, sy, 15, 6, -0.18, 0, Math.PI * 2);
        ctx.fill();
      } else {
        for (let i = 0; i < 10; i++) {
          ctx.fillStyle = i % 2 === 0 ? "#a8a29e" : "#facc15";
          ctx.beginPath();
          ctx.arc(sx - 12 + (i * 27) % 24, sy - 2 + (i % 3) * 2.4, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // destello exotérmico
      if (A.zFlash > 0.03) {
        const g = A.zFlash;
        const rad = ctx.createRadialGradient(sx, sy, 4, sx, sy, 60 + 70 * g);
        rad.addColorStop(0, `rgba(255,255,255,${0.9 * g})`);
        rad.addColorStop(0.35, `rgba(251,146,60,${0.65 * g})`);
        rad.addColorStop(1, "rgba(251,146,60,0)");
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(sx, sy, 60 + 70 * g, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    void t;
  }

  /** Vaso pequeño inclinado vertiendo un chorro hacia (tx, ty). */
  function drawPourVessel(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, label: string, tx: number, ty: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.62);
    // vaso
    const glass = ctx.createLinearGradient(-22, 0, 22, 0);
    glass.addColorStop(0, "rgba(169,215,239,0.45)");
    glass.addColorStop(0.5, "rgba(255,255,255,0.2)");
    glass.addColorStop(1, "rgba(140,200,232,0.5)");
    ctx.fillStyle = glass;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-22, -74, 44, 74, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.roundRect(-19, -36, 38, 33, 4);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
    // chorro
    const mx = x - 30;
    const my = y - 40;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.quadraticCurveTo(mx - 26, my + 40, tx + 6, ty + 12);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#334155";
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, x - 18, y - 86);
  }

  function drawParticles(ctx: CanvasRenderingContext2D) {
    const A = animRef.current;
    // humo (Mg y ZnS)
    for (const s of [...A.hSmoke, ...A.zSmoke]) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife) * 0.5;
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // partículas de precipitado
    for (const p of A.ppt) {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // chispas
    for (const s of A.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawLabels(ctx: CanvasRenderingContext2D, essay: string) {
    ctx.font = "600 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#475569";
    const names = ["1 · Mg → MgO", "2 · CuSO₄", "3 · BaCl₂", "4 · Cu + AgNO₃"];
    TUBE_CX.forEach((cx, i) => ctx.fillText(names[i], cx, BENCH_Y + 20));
    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b";
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.fillText("Gradilla · tubos de ensayo", RACK_X0, 300);
    ctx.fillText("Mechero Bunsen", BX - 44, BENCH_Y + 20);
    if (essay === "zns") {
      ctx.fillStyle = "#9a3412";
      ctx.fillText("Cucharilla de combustión (Zn + S)", 610, 96);
    }
    if (essay === "agno3") {
      ctx.fillStyle = "#475569";
      ctx.fillText("Tiempo de reposo acelerado ×150", 600, 96);
    }
  }

  // ---------- Acciones del experimento ----------
  function startStep(essayId: string, key: string) {
    if (animRef.current.job) {
      toast({ title: "Espera", description: "Hay una acción en curso: observa la animación.", variant: "destructive" });
      return;
    }
    const essay = P5_ESSAYS.find((e) => e.id === essayId);
    const st = essay?.steps.find((s) => s.key === key);
    if (!essay || !st) return;
    animRef.current.job = { essay: essayId, key, t0: animRef.current.t || performance.now(), ms: st.ms };
    setJobActive(true);
    telemetry("EQUIP_STEP", { essay: essayId, step: key, ok: true });
    setSocratic({
      title: `Ensayo ${essay.n} · ${st.label}`,
      msg: st.quote,
    });
  }

  function onBait(essayId: string, stepKey: string, bait: { label: string; kind: string; safety: boolean; msg: string }) {
    if (animRef.current.job) return;
    if (bait.safety) {
      safetyErrorsRef.current += 1;
      telemetry("SAFETY_ERROR", { kind: bait.kind, essay: essayId, step: stepKey });
      toast({ title: "Error de seguridad", description: bait.msg, variant: "destructive" });
    } else {
      telemetry("EQUIP_STEP", { essay: essayId, step: stepKey, ok: false, desviacion: bait.kind });
      toast({ title: "Técnica incorrecta", description: bait.msg, variant: "destructive" });
    }
    setSocratic({ title: bait.safety ? "¡Riesgo detectado! Corrección socrática" : "Técnica incorrecta — corrección socrática", msg: bait.msg, danger: true });
  }

  function setRegister(essayId: string, regKey: string, val: string) {
    if (regCommitted[essayId]) return;
    setRegAnswers((prev) => ({ ...prev, [essayId]: { ...(prev[essayId] ?? {}), [regKey]: val } }));
  }

  function commitRegister(essayId: string) {
    const essay = P5_ESSAYS.find((e) => e.id === essayId);
    if (!essay || regCommitted[essayId]) return;
    if (!essay.registers.every((r) => (regAnswers[essayId]?.[r.key] ?? "") !== "")) return;
    setRegCommitted((prev) => ({ ...prev, [essayId]: true }));
    essay.registers.forEach((r) => {
      const opts = regOpts[essayId]?.find((x) => x.key === r.key);
      if (!opts) return;
      const val = regAnswers[essayId]?.[r.key] ?? "";
      telemetry("REGISTRATION", { essay: essayId, register: r.key, ok: val === opts.options[opts.answer] });
    });
    telemetry("REACTION_DONE", { essay: essayId, registros: true, completo: true });
  }

  // ---------- Evaluación ----------
  const teoriaOk = useMemo(() => THEORY_QUIZ.filter((q, i) => teoriaAnswers[i] === q.answer).length, [teoriaAnswers]);
  const materialOk = useMemo(() => MATERIAL_QUIZ.filter((q, i) => materialAnswers[i] === q.answer).length, [materialAnswers]);
  const escenasOk = useMemo(() => P5_SCENES.filter((s) => sceneAnswers[s.key] === s.correct).length, [sceneAnswers]);
  const quizOk = useMemo(() => FINAL_QUIZ.filter((q, i) => quizAnswers[i] === q.answer).length, [quizAnswers]);

  const essayPts = (id: string) => regOpts[id].reduce((acc, r) => ((regAnswers[id]?.[r.key] ?? "") === r.options[r.answer] ? acc + r.pts : acc), 0);
  const essayMax = (id: string) => regOpts[id].reduce((acc, r) => acc + r.pts, 0);
  const essayRegDone = (id: string) => P5_ESSAYS.find((e) => e.id === id)!.registers.every((r) => (regAnswers[id]?.[r.key] ?? "") !== "");
  const expScore = P5_ESSAYS.reduce((a, e) => a + essayPts(e.id), 0);
  const regTotal = P5_ESSAYS.reduce((a, e) => a + e.registers.length, 0);
  const regDoneCount = P5_ESSAYS.reduce((a, e) => a + e.registers.filter((r) => (regAnswers[e.id]?.[r.key] ?? "") !== "").length, 0);
  const registersDone = regDoneCount === regTotal;

  const totalScore = Math.round(teoriaOk * 2.5 + materialOk * 3 + escenasOk * 2.5 + expScore + quizOk * 2.5);

  // ---------- Progreso por apartado ----------
  const teoriaDone = Object.keys(teoriaAnswers).length === THEORY_QUIZ.length;
  const materialDone = Object.keys(materialAnswers).length === MATERIAL_QUIZ.length;
  const escenasDone = Object.keys(sceneAnswers).length === P5_SCENES.length;
  const quizDone = Object.keys(quizAnswers).length === FINAL_QUIZ.length;
  const sectionDone: Record<string, boolean> = {
    teoria: teoriaDone,
    material: materialDone,
    procedimiento: escenasDone,
    experimento: registersDone,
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
            registros: regAnswers,
          },
          data: {
            teoria: THEORY_QUIZ.map((q, i) => ({ q: q.q, respuesta: teoriaAnswers[i] ?? null, ok: teoriaAnswers[i] === q.answer })),
            material: MATERIAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: materialAnswers[i] ?? null, ok: materialAnswers[i] === q.answer })),
            procedimiento: P5_SCENES.map((s) => ({ escena: s.key, respuesta: sceneAnswers[s.key] ?? null, ok: sceneAnswers[s.key] === s.correct })),
            experimento: {
              erroresSeguridad: safetyErrorsRef.current,
              ensayos: P5_ESSAYS.map((e) => ({
                ensayo: e.n,
                titulo: e.title,
                pasosCompletados: essaysSteps[e.id] ?? 0,
                de: e.steps.length,
                puntos: essayPts(e.id),
                de2: essayMax(e.id),
                registros: regOpts[e.id].map((r) => ({
                  pregunta: r.label,
                  respuesta: regAnswers[e.id]?.[r.key] ?? null,
                  ok: (regAnswers[e.id]?.[r.key] ?? "") === r.options[r.answer],
                })),
              })),
            },
            quiz: FINAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: quizAnswers[i] ?? null, ok: quizAnswers[i] === q.answer })),
          },
        }),
      });
      const rd = (await res.json()) as { score?: number; error?: string };
      if (!res.ok) throw new Error(rd.error ?? "Error al guardar");
      telemetry("ATTEMPT_DONE", { score: rd.score ?? totalScore, registros: `${regDoneCount}/${regTotal}` });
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
      (!registersDone && "D · Experimento (registros de los 5 ensayos)") ||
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
    telemetry("SESSION_COMPLETE", { score: totalScore });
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

  const activeEssay = P5_ESSAYS.find((e) => e.id === activeEssayId) as P5Essay;
  const sDone = essaysSteps[activeEssay.id] ?? 0;
  const currentStep = activeEssay.steps[sDone];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <LabRulesGate
        practiceNumber={5}
        practiceId={practice.id}
        title="Reacciones químicas y sales"
        hazards={P5_HAZARDS}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-emerald-600" /> Práctica 5 · Reacciones químicas y sales
          </h1>
          <p className="text-sm text-slate-500">
            Hidróxidos · precipitación · desplazamiento redox · combinación directa — 5 ensayos del manual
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
          <TabsTrigger value="experimento" className="gap-1.5"><SectionBadge tab="experimento" />D · Experimento (5 ensayos)</TabsTrigger>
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
                En esta práctica observarás el proceso y resultado de un <strong>cambio químico</strong> en los cinco ensayos
                del manual: quemarás una cinta de magnesio para <strong>obtener un hidróxido</strong> (Mg → MgO → Mg(OH)₂
                revelado con fenolftaleína), provocarás dos <strong>reacciones de precipitación</strong> (el azul gelatinoso
                del Cu(OH)₂ y el blanco lechoso del BaSO₄), presenciarás un <strong>desplazamiento redox</strong> — el
                &laquo;árbol de plata&raquo; que crece sobre el cobre dentro del nitrato de plata — y cerrarás con la
                <strong> combinación directa</strong> Zn + S en la cucharilla de combustión. En cada ensayo registrarás el
                producto de la ecuación y el tipo de reacción, tal como lo pide el manual.
              </p>
              <div className="rounded-lg bg-white border flex justify-center py-4">
                <TypesArt className="w-full max-w-3xl" />
              </div>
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
              <div className="grid sm:grid-cols-5 gap-2 text-xs">
                {[
                  { k: "A", t: "Marco teórico", p: "15 pts" },
                  { k: "B", t: "Material y reactivos", p: "15 pts" },
                  { k: "C", t: "Técnica (6 escenas)", p: "15 pts" },
                  { k: "D", t: "Experimento · 5 ensayos", p: "40 pts" },
                  { k: "E", t: "Cuestionario", p: "15 pts" },
                ].map((x) => (
                  <div key={x.k} className="rounded-lg border bg-slate-50 p-2 text-center">
                    <p className="font-bold text-emerald-700">{x.k}</p>
                    <p className="text-slate-600 leading-tight">{x.t}</p>
                    <p className="text-slate-400">{x.p}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- A · MARCO TEÓRICO ---------- */}
        <TabsContent value="teoria" className="mt-4 space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Atom className="h-4 w-4 text-sky-600" />Los tipos de reacciones químicas</CardTitle>
                <CardDescription>Esquemas con esferas · ejemplos de esta práctica</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <TypesArt className="w-full max-w-xl" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Sparkles className="h-4 w-4 text-sky-600" />Sal · hidróxido · óxido</CardTitle>
                <CardDescription>Los tres conceptos del marco teórico del manual</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <SaltHydroxideOxideArt className="w-full max-w-xl" />
                </div>
                <p className="text-xs text-slate-500">
                  Un <strong>ácido</strong> (Arrhenius) libera H⁺ en agua y según Brønsted-Lowry dona protones; al
                  neutralizarse con una base forma <strong>agua y una sal</strong> — como el Na₂SO₄ del ensayo 2.
                </p>
              </CardContent>
            </Card>
          </div>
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
                  explanation={QUIZ_WHY[5].theory[i]}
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
                <CardTitle className="text-sm flex items-center gap-2"><Flame className="h-4 w-4 text-emerald-600" />Mechero Bunsen y zonas de la flama</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-48">
                  <BunsenZonesArt className="h-44" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  La zona de oxidación (cono azul exterior) es la más caliente
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Atom className="h-4 w-4 text-emerald-600" />Pinzas para crisol</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-48">
                  <CrucibleTongsArt className="h-40" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Sujetan la cinta de magnesio durante la combustión
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><FlaskConical className="h-4 w-4 text-emerald-600" />Cucharilla de combustión</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-48">
                  <CombustionSpoonArt className="h-36" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Contiene la mezcla de zinc y azufre del ensayo 5
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Beaker className="h-4 w-4 text-emerald-600" />Gradilla y tubos de ensayo</CardTitle>
              </CardHeader>
              <CardContent className="flex gap-4 items-center">
                <div className="rounded-lg bg-white border flex items-center justify-center h-40 flex-1">
                  <RackArt className="h-36" />
                </div>
                <p className="text-[11px] text-slate-500 flex-1">
                  La gradilla sostiene los tubos con las reacciones: el rosa del Mg(OH)₂, el azul gelatinoso del Cu(OH)₂ y
                  el blanco lechoso del BaSO₄ son los resultados que buscarás.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Lista del manual</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-xs">
                <div className="rounded-lg border p-3 space-y-1.5">
                  <p className="font-semibold text-slate-700">Material</p>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>1 mechero Bunsen</li>
                    <li>3 tubos de ensayo</li>
                    <li>1 pinzas para crisol</li>
                    <li>1 gradilla</li>
                    <li>1 pinzas para tubo de ensayo</li>
                    <li>1 cucharilla de combustión</li>
                  </ul>
                </div>
                <div className="rounded-lg border p-3 space-y-1.5">
                  <p className="font-semibold text-slate-700">Reactivos</p>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>Solución de nitrato de plata (AgNO₃)</li>
                    <li>Cinta de magnesio</li>
                    <li>Hidróxido de sodio al 30 %</li>
                    <li>Fenolftaleína</li>
                    <li>Solución de sulfato cúprico (CuSO₄)</li>
                    <li>Cloruro de bario al 5 % (BaCl₂)</li>
                    <li>Ácido sulfúrico al 10 % (H₂SO₄)</li>
                    <li>Cobre metálico</li>
                  </ul>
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
                  explanation={QUIZ_WHY[5].material[i]}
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
                {escenasOk}/{P5_SCENES.length} escenas correctas · Clasifique cada paso y reciba la explicación
              </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {P5_SCENES.map((s) => {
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
                      <P5SceneArt scene={s.art} className="w-full" />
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

        {/* ---------- D · EXPERIMENTO (5 ensayos) ---------- */}
        <TabsContent value="experimento" className="mt-4 space-y-6">
          <div className="flex flex-wrap gap-2">
            {P5_ESSAYS.map((e) => {
              const done = (essaysSteps[e.id] ?? 0) === e.steps.length;
              const active = e.id === activeEssayId;
              const regsDone = essayRegDone(e.id);
              return (
                <Button
                  key={e.id}
                  size="sm"
                  variant={active ? "default" : "outline"}
                  className={`gap-1.5 ${active ? "bg-emerald-600 hover:bg-emerald-500" : ""}`}
                  onClick={() => setActiveEssayId(e.id)}
                >
                  {regsDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
                  Ensayo {e.n} · {e.short}
                  <span className={`text-[10px] ${active ? "text-emerald-100" : "text-slate-400"}`}>{done ? "✓ pasos" : `${essaysSteps[e.id] ?? 0}/${e.steps.length}`}</span>
                </Button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-5 gap-6">
            <Card className="lg:col-span-3">
              <CardContent className="pt-4">
                <canvas ref={canvasRef} style={{ width: "100%" }} className="rounded-lg border bg-slate-100" />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 px-1 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-300 border border-slate-400 inline-block" />MgO (residuo blanco)</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-pink-300 inline-block" />Mg(OH)₂ + fenolftaleína (rosa)</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-400 inline-block" />Cu(OH)₂ azul gelatinoso</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-100 border border-slate-300 inline-block" />BaSO₄ blanco lechoso</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-700 inline-block" />Cu metálico</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-400 inline-block" />Ag metálica (árbol de plata)</span>
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Ensayo {activeEssay.n} · {activeEssay.title}</CardTitle>
                  <CardDescription className="italic">&laquo;{activeEssay.manualText}&raquo;</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ol className="text-xs text-slate-500 space-y-1 list-decimal list-inside">
                    {activeEssay.steps.map((st, i) => (
                      <li key={st.key} className={i < sDone ? "text-emerald-600 line-through decoration-emerald-400" : ""}>
                        {st.label}
                      </li>
                    ))}
                  </ol>
                  {currentStep ? (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                        {jobActive ? <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" /> : <Play className="h-3.5 w-3.5" />}
                        Paso {sDone + 1} de {activeEssay.steps.length}
                      </p>
                      <p className="text-[11px] text-slate-500 italic">{currentStep.quote}</p>
                      <Button size="sm" disabled={jobActive} onClick={() => startStep(activeEssay.id, currentStep.key)} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                        <Play className="h-3.5 w-3.5" /> {currentStep.label}
                      </Button>
                      {currentStep.bait && (
                        <Button size="sm" variant="outline" disabled={jobActive} onClick={() => onBait(activeEssay.id, currentStep.key, currentStep.bait!)} className="w-full border-red-300 text-red-700 hover:bg-red-50 gap-1.5">
                          <ShieldAlert className="h-3.5 w-3.5" /> {currentStep.bait.label}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 space-y-1">
                      <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Ensayo {activeEssay.n} completado
                      </p>
                      <p className="text-[11px] text-slate-500">Registre producto y tipo de reacción en la sección de resultados (abajo).</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {socratic && (
                <Alert className={socratic.danger ? "border-red-300 bg-red-50" : "border-emerald-300 bg-emerald-50"}>
                  <ShieldAlert className={`h-4 w-4 ${socratic.danger ? "text-red-600" : "text-emerald-600"}`} />
                  <AlertTitle className={socratic.danger ? "text-red-800" : "text-emerald-800"}>{socratic.title}</AlertTitle>
                  <AlertDescription className={socratic.danger ? "text-red-700" : "text-emerald-700"}>{socratic.msg}</AlertDescription>
                </Alert>
              )}
            </div>
          </div>

          {/* REGISTRO DE RESULTADOS */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Registro de resultados — complete las ecuaciones del manual ({regDoneCount}/{regTotal} respuestas · {expScore}/40 pts)</CardTitle>
              <CardDescription>Cada ensayo se desbloquea al terminar sus pasos; seleccione el producto y el tipo de reacción</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {P5_ESSAYS.map((e) => {
                const unlocked = (essaysSteps[e.id] ?? 0) === e.steps.length;
                const pts = essayPts(e.id);
                const max = essayMax(e.id);
                const done = essayRegDone(e.id);
                return (
                  <div key={e.id} className={`rounded-xl border p-3 space-y-3 ${done ? "border-emerald-300 bg-emerald-50/40" : unlocked ? "border-slate-200" : "border-slate-200 opacity-55"}`}>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                        {done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        Ensayo {e.n} · {e.title}
                      </p>
                      <Badge variant="outline" className={pts === max ? "border-emerald-300 text-emerald-700" : "text-slate-500"}>
                        {pts}/{max} pts
                      </Badge>
                    </div>
                    {!unlocked && <p className="text-[11px] text-slate-400">Complete los {e.steps.length} pasos del ensayo para desbloquear el registro.</p>}
                    {regOpts[e.id].map((r) => {
                      const val = regAnswers[e.id]?.[r.key] ?? "";
                      const answered = val !== "";
                      const ok = val === r.options[r.answer];
                      const committedE = regCommitted[e.id] ?? false;
                      return (
                        <div key={r.key} className="space-y-1">
                          <p className="text-xs font-mono font-semibold text-slate-700">{r.label}</p>
                          <Select value={val} onValueChange={(v) => setRegister(e.id, r.key, v)} disabled={!unlocked || committedE}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Seleccione…" /></SelectTrigger>
                            <SelectContent>
                              {r.options.map((opt, j) => (
                                <SelectItem key={j} value={opt} className="text-xs">{opt}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {answered && committedE && (
                            <div className={`rounded-md border p-2 text-[11px] leading-snug ${ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900"}`}>
                              {ok ? (
                                <p className="font-semibold">✓ Correcto · +{r.pts} pts</p>
                              ) : (
                                <p><strong>✗ Incorrecta.</strong> La respuesta correcta es: <span className="font-semibold">{r.options[r.answer]}</span> (0/{r.pts} pts)</p>
                              )}
                              <p className="opacity-90 mt-0.5"><strong>Retroalimentación:</strong> {r.feedback}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {unlocked && !regCommitted[e.id] && (
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-500 gap-1.5"
                        disabled={!e.registers.every((r) => (regAnswers[e.id]?.[r.key] ?? "") !== "")}
                        onClick={() => commitRegister(e.id)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Comprobar registro
                      </Button>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- E · CUESTIONARIO ---------- */}
        <TabsContent value="cuestionario" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Cuestionario final de opción múltiple</CardTitle>
              <CardDescription>{quizOk}/{FINAL_QUIZ.length} respuestas correctas · 2.5 pts c/u</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {FINAL_QUIZ.map((q, i) => (
                <QuizItem
                  key={i}
                  idKey={`q${i}`}
                  question={`${i + 1}. ${q.q}`}
                  options={q.options}
                  correctIndex={q.answer}
                  explanation={QUIZ_WHY[5].final[i]}
                  pts={2.5}
                  committed={quizAnswers[i] ?? null}
                  onCommit={(sel) => setQuizAnswers((a) => ({ ...a, [i]: sel }))}
                  practiceId={practice.id}
                  practiceNumber={5}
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
            placeholder="Describa qué evidenció cada ensayo: la combinación Mg + O₂ y la hidratación a Mg(OH)₂ (rosa con fenolftaleína), las dos precipitaciones (Cu(OH)₂ azul y BaSO₄ blanco), el desplazamiento redox del cobre sobre la plata y la combinación directa Zn + S…"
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

      <SocraticTutor practiceNumber={5} title="Reacciones y sales" sections={HINTS_P5} activeKey={activeTab} practiceId={practice.id} />
    </div>
  );
}
