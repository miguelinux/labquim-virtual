"use client";

// ============================================================
// PRÁCTICA 7 — ESTEQUIOMETRÍA Y RENDIMIENTO DE REACCIÓN
// Taller integral basado en el manual oficial (págs. 30-32):
// Intro · A) Marco teórico (estequiometría, leyes de Proust y
//   Dalton, reactivo limitante, rendimiento) · B) Material (7
//   tubos, gradilla, 2 pipetas de 10 mL con perilla, papel
//   filtro, regla, balanza analítica, estufa, embudo) ·
// C) Técnica del procedimiento · D) Experimento:
//   1) la serie de 7 tubos del manual (3 mL de CuSO₄ 0.05 M +
//      sosa 1-7 mL, pipeta exclusiva por solución, reposo
//      acelerado ×200) con n = C·V automatizado y la altura del
//      precipitado como evidencia del reactivo limitante;
//   2) gravimetría del manual: pesar papel → filtrar por la
//      varilla → estufa 105 °C → pesar por diferencia con
//      balanza analítica → % de rendimiento (motor aleatorio
//      por semilla de sesión, anti-plagio).
// E) Cuestionario MCQ. Puntaje total /100.
// Telemetría socrática vía apiFetch (EQUIP_STEP, SAFETY_ERROR,
// OBSERVATION, REACTION_DONE, LIMIT_REAGENT, REGISTRATION,
// FILTRATION_DONE, DRYING_DONE, WEIGHING_DONE, ATTEMPT_DONE,
// TABLE_FILLED, SESSION_COMPLETE).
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
  Scale,
  Filter,
  Thermometer,
  Calculator,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import type { PracticeWithState } from "@/lib/types";
import { apiFetch } from "@/lib/api";
import {
  StoichLawsArt,
  MoleRoadArt,
  LimitingArt,
  YieldArt,
  PipetteArt,
  FiltrationArt,
  OvenBalanceArt,
  Rack7Art,
  P7SceneArt,
} from "@/components/sims/p7Art";
import {
  THEORY_QUIZ,
  MATERIAL_QUIZ,
  P7_SCENES,
  P7_TUBES,
  EQUATION_REGISTER,
  GRAVIMETRY_BAITS,
  FINAL_QUIZ,
  TUBES,
  fmtMg,
  fmtG,
  type P7TubeSpec,
} from "@/components/sims/p7Data";
import { buildOptions } from "@/components/sims/p1Data";
import { LabRulesGate, SocraticTutor, QuizItem } from "@/components/sims/LearningTools";
import { QUIZ_WHY } from "@/components/sims/quizFeedback";
import { HINTS_P7 } from "@/components/sims/tutorHints";

const SCENE_OPTS = ["CORRECTO", "INCORRECTO"];

const P7_HAZARDS = [
  "El CuSO₄ es nocivo para el medio acuático y la sosa es cáustica: use pipeta exclusiva por solución y lentes de seguridad.",
  "La estufa opera a ~105 °C: abra la puerta de lado, fuera de la línea del vapor, y retire los papeles con pinzas.",
  "Deposite todos los residuos con cobre en el contenedor señalizado; nunca al drenaje.",
];

// ---------- motor pseudoaleatorio por semilla (anti-plagio) ----------
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface CloudPart {
  x: number;
  y: number;
  vy: number;
  r: number;
  tube: number;
}

interface Job {
  kind: "tube" | "filtrar" | "estufa" | "pesar";
  tube: number; // 0..6
  key: string;
  t0: number;
  ms: number;
}

// Geometría del canvas (900×500)
const CW = 900;
const CH = 500;
const BENCH_Y = 428;
const TUBE_CX = [64, 112, 160, 208, 256, 304, 352];
const TUBE_TOP = 252;
const TUBE_BOT = 406;
const TUBE_R = 16;
const RACK_X0 = 34;
const RACK_X1 = 384;
const BOT_CUS_X = 438;
const BOT_NAOH_X = 506;
const PIP_STAND_X = 562;
const FUNNEL_X = 612;
const FUN_TOP = 206;
const FUN_TIP = 268;
const ERLEN_TOP = 330;
const OVEN_X = 678;
const OVEN_Y = 168;
const OVEN_W = 108;
const OVEN_H = 138;
const BAL_X = 842; // centro de la balanza
const MIC_X = 646; // panel microscópico (esquina superior derecha)
const MIC_Y = 12;
const MIC_W = 242;
const MIC_H = 142;

const easeOut = (u: number) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 2;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp01 = (u: number) => Math.min(1, Math.max(0, u));

/** Trazo interior de un tubo de ensayo (para recortar líquidos). */
function tubePath(cx: number): Path2D {
  const p = new Path2D();
  p.moveTo(cx - TUBE_R, TUBE_TOP);
  p.lineTo(cx - TUBE_R, TUBE_BOT - 10);
  p.quadraticCurveTo(cx - TUBE_R, TUBE_BOT, cx, TUBE_BOT);
  p.quadraticCurveTo(cx + TUBE_R, TUBE_BOT, cx + TUBE_R, TUBE_BOT - 10);
  p.lineTo(cx + TUBE_R, TUBE_TOP);
  p.closePath();
  return p;
}

export default function StoichiometrySim({ practice }: { practice: PracticeWithState }) {
  const setView = useAppStore((s) => s.setView);
  const [session, setSession] = useState<{ id: string; seed: number } | null>(null);
  const [activeTab, setActiveTab] = useState("intro");

  // A · teoría — B · material — C · procedimiento — E · cuestionario
  const [teoriaAnswers, setTeoriaAnswers] = useState<Record<number, number>>({});
  const [materialAnswers, setMaterialAnswers] = useState<Record<number, number>>({});
  const [sceneAnswers, setSceneAnswers] = useState<Record<string, string>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // D · experimento — la serie de 7 tubos + gravimetría
  const [activeTubeId, setActiveTubeId] = useState<string>("t1");
  const [tubeSteps, setTubeSteps] = useState<Record<string, number>>({});
  const [filteredIds, setFilteredIds] = useState<Record<string, boolean>>({});
  const [dried, setDried] = useState(false);
  const [weighedIds, setWeighedIds] = useState<Record<string, boolean>>({});
  const [regAnswers, setRegAnswers] = useState<Record<string, Record<string, string>>>({});
  const [regCommitted, setRegCommitted] = useState<Record<string, boolean>>({});
  const [pctCommitted, setPctCommitted] = useState<Record<string, boolean>>({});
  const [eqAnswer, setEqAnswer] = useState("");
  const [eqCommitted, setEqCommitted] = useState(false);
  const [socratic, setSocratic] = useState<{ title: string; msg: string; danger?: boolean } | null>(null);

  // cierre
  const [conclusions, setConclusions] = useState(practice.session?.conclusions ?? "");
  const [saving, setSaving] = useState(false);
  const lastSaveRef = useRef(Date.now());
  const [jobActive, setJobActive] = useState(false);

  const safetyErrorsRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const telemetryRef = useRef<(type: string, payload: Record<string, unknown>) => void>(() => {});

  // Espejos para el bucle de animación
  const activeTubeRef = useRef<string>("t1");
  useEffect(() => {
    activeTubeRef.current = activeTubeId;
  }, [activeTubeId]);
  const stepsRef = useRef<Record<string, number>>({});
  useEffect(() => {
    stepsRef.current = tubeSteps;
  }, [tubeSteps]);
  const gravRef = useRef<{ filtered: Record<string, boolean>; dried: boolean; weighed: Record<string, boolean> }>({
    filtered: {},
    dried: false,
    weighed: {},
  });
  useEffect(() => {
    gravRef.current = { filtered: filteredIds, dried, weighed: weighedIds };
  }, [filteredIds, dried, weighedIds]);

  // ---------- Motor de datos aleatorios por semilla ----------
  const engine = useMemo(() => {
    if (!session) return null;
    const rng = mulberry32((session.seed * 7919 + 104729) | 0);
    const pcts: number[] = [];
    const papeles: number[] = [];
    for (let i = 0; i < 7; i++) {
      pcts.push(Math.round((80 + rng() * 16) * 10) / 10); // 80.0 – 96.0 %
      papeles.push(Math.round((0.868 + rng() * 0.005) * 10000) / 10000); // g
    }
    const realMg = pcts.map((p, i) => Math.round(TUBES[i].mgTeorico * (p / 100) * 100) / 100);
    return { pcts, papeles, realMg };
  }, [session]);
  const engineRef = useRef(engine);
  useEffect(() => {
    engineRef.current = engine;
  }, [engine]);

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

  // ---------- Opciones de los registros (buildOptions determinista) ----------
  const regOpts = useMemo(() => {
    const map: Record<string, { key: string; label: string; options: string[]; answer: number; pts: number; feedback: string }[]> = {};
    let i = 0;
    for (const t of P7_TUBES) {
      map[t.id] = t.registers.map((r) => {
        const options = buildOptions(r.correct, r.wrongs, i++, 4);
        return { key: r.key, label: r.label, options, answer: options.indexOf(r.correct), pts: r.pts, feedback: r.feedback };
      });
    }
    return map;
  }, []);

  const eqOpts = useMemo(() => {
    const options = buildOptions(EQUATION_REGISTER.correct, EQUATION_REGISTER.wrongs, 3, 4);
    return { options, answer: options.indexOf(EQUATION_REGISTER.correct) };
  }, []);

  /** Registros del % de rendimiento — un select por tubo (7 en total) con los valores reales de la sesión. */
  const pctRegs = useMemo(() => {
    if (!engine) return null;
    return TUBES.map((tube, idx) => {
      const teo = tube.mgTeorico;
      const real = engine.realMg[idx];
      const pct = engine.pcts[idx];
      const correct = `(${fmtMg(real)} / ${fmtMg(teo)}) × 100 = ${pct.toFixed(1)} %`;
      const pool: string[] = [
        `(${fmtMg(teo)} / ${fmtMg(real)}) × 100 = ${((teo / real) * 100).toFixed(1)} %`,
        `(${fmtMg(real)} / ${fmtMg(teo)}) × 50 = ${(pct / 2).toFixed(1)} %`,
        `${fmtMg(real)} − ${fmtMg(teo)} = −${fmtMg(teo - real)} mg`,
      ];
      const options = buildOptions(correct, pool, idx + 2, 4);
      return { options, answer: options.indexOf(correct), correct, real, teo, pct };
    });
  }, [engine]);

  // ---------- Bucle de animación (solo en el apartado D) ----------
  const animRef = useRef({
    t: 0,
    job: null as Job | null,
    jobU: 0,
    // estado de la serie
    cus: [0, 0, 0, 0, 0, 0, 0], // mL de CuSO₄ añadidos
    naoh: [0, 0, 0, 0, 0, 0, 0], // mL de sosa añadidos
    settled: [0, 0, 0, 0, 0, 0, 0], // 0..1 reposo
    blue: [false, false, false, false, false, false, false],
    emptied: [false, false, false, false, false, false, false],
    // pipeta
    pipX: PIP_STAND_X,
    pipY: 320,
    pipLvl: 0,
    pipColor: "cus" as "cus" | "naoh",
    // partículas
    parts: [] as CloudPart[],
    // filtración
    pour: 0, // progreso del vertido del tubo flotante
    stream: 0,
    funnelLoad: 0, // 0..1 precipitado retenido en el papel
    flaskLvl: 0,
    // estufa
    ovenDoor: 0,
    papersIn: 0,
    ovenTimer: 0, // minutos mostrados 0..20
    // balanza
    balShown: "0.0000 g",
    balPaper: false,
  });

  function stepCompleted(kind: Job["kind"], tube: number, key: string) {
    setJobActive(false);
    const spec = P7_TUBES[tube];
    if (kind === "tube") {
      if (key === "cus" || key === "naoh") {
        setTubeSteps((prev) => ({ ...prev, [spec.id]: Math.max(prev[spec.id] ?? 0, key === "cus" ? 1 : 2) }));
      } else if (key === "reposo") {
        setTubeSteps((prev) => ({ ...prev, [spec.id]: 3 }));
        telemetryRef.current("OBSERVATION", {
          tubo: spec.chem.n,
          ms: spec.steps[2].ms,
          visto: `altura del precipitado ≈ ${fmtMg(spec.chem.mgTeorico)} mg de Cu(OH)₂ · sobrenadante ${spec.chem.limitante === "NaOH" ? "azul (Cu²⁺ en exceso)" : "incoloro"}`,
        });
        toast({ title: `Tubo ${spec.chem.n} terminado`, description: "Registre el reactivo limitante y el Cu(OH)₂ teórico en la tabla." });
        // auto-selección del siguiente tubo sin terminar (marcando el actual como hecho)
        const doneMap = { ...stepsRef.current, [spec.id]: 3 };
        const next = P7_TUBES.find((t) => (doneMap[t.id] ?? 0) < 3);
        if (next) setActiveTubeId(next.id);
      }
    } else if (kind === "filtrar") {
      setFilteredIds((prev) => ({ ...prev, [spec.id]: true }));
      telemetryRef.current("FILTRATION_DONE", { tubo: spec.chem.n });
      toast({ title: `Tubo ${spec.chem.n} filtrado`, description: "El papel filtro retiene el Cu(OH)₂; la solución (filtrado) pasó al matraz." });
    } else if (kind === "estufa") {
      setDried(true);
      telemetryRef.current("DRYING_DONE", { estufa: "105 °C", minutos: 20, acelerado: "×100" });
      toast({ title: "Secado terminado", description: "Papeles secos a 105 °C. Enfríe en desecador y pese por diferencia." });
    } else if (kind === "pesar") {
      setWeighedIds((prev) => ({ ...prev, [spec.id]: true }));
      const eng = engineRef.current;
      const real = eng ? eng.realMg[tube] : 0;
      telemetryRef.current("WEIGHING_DONE", {
        tubo: spec.chem.n,
        mgReal: real,
        mgTeorico: spec.chem.mgTeorico,
        pctRendimiento: eng ? eng.pcts[tube] : null,
      });
      toast({
        title: `Tubo ${spec.chem.n} pesado`,
        description: `Masa seca por diferencia: ${fmtMg(real)} mg de Cu(OH)₂ (teórico ${fmtMg(spec.chem.mgTeorico)} mg).`,
      });
    }
  }

  useEffect(() => {
    if (activeTab !== "experimento") return;
    let raf = 0;
    const loop = (t: number) => {
      const A = animRef.current;
      A.t = t;

      const job = A.job;
      if (job) {
        const u = clamp01((t - job.t0) / job.ms);
        A.jobU = u;
        const k = job.key;
        if (job.kind === "tube") {
          const tube = job.tube;
          if (k === "cus" || k === "naoh") {
            const target = k === "cus" ? 3 : P7_TUBES[tube].chem.vNa;
            A.pipColor = k === "cus" ? "cus" : "naoh";
            if (u < 0.3) {
              // la pipeta viaja del soporte hacia el tubo
              A.pipX = lerp(PIP_STAND_X, TUBE_CX[tube], easeOut(u / 0.3));
              A.pipY = lerp(320, TUBE_TOP - 92, easeOut(u / 0.3));
              A.pipLvl = 1;
            } else if (u < 0.78) {
              const v = (u - 0.3) / 0.48;
              A.pipX = TUBE_CX[tube];
              A.pipY = TUBE_TOP - 92;
              A.pipLvl = 1 - v;
              if (k === "cus") A.cus[tube] = 3 * v;
              else {
                A.naoh[tube] = P7_TUBES[tube].chem.vNa * v;
                if (v > 0.25 && Math.random() < 0.75) {
                  A.parts.push({ x: TUBE_CX[tube] + (Math.random() - 0.5) * 20, y: TUBE_BOT - 14 - A.naoh[tube] * 4.6, vy: 0.35 + Math.random() * 0.5, r: 1.1 + Math.random() * 1.7, tube });
                }
              }
            } else {
              A.pipLvl = 0;
              A.pipX = lerp(TUBE_CX[tube], PIP_STAND_X, easeOut((u - 0.78) / 0.22));
              A.pipY = lerp(TUBE_TOP - 92, 320, easeOut((u - 0.78) / 0.22));
              if (k === "cus") A.cus[tube] = 3;
              else A.naoh[tube] = P7_TUBES[tube].chem.vNa;
            }
          } else if (k === "reposo") {
            const tube = job.tube;
            // agitador de vidrio + asentamiento
            if (u < 0.42) {
              for (let i = 0; i < 2; i++) {
                A.parts.push({ x: TUBE_CX[tube] + (Math.random() - 0.5) * 22, y: TUBE_BOT - 20 - Math.random() * 30, vy: 0.2 + Math.random() * 0.4, r: 1 + Math.random() * 1.4, tube });
              }
              A.settled[tube] = 0;
            } else {
              const s = (u - 0.42) / 0.58;
              A.settled[tube] = easeOut(s);
              if (A.blue[tube] === undefined) A.blue[tube] = P7_TUBES[tube].chem.limitante === "NaOH";
            }
            A.blue[tube] = P7_TUBES[tube].chem.limitante === "NaOH";
          }
        } else if (job.kind === "filtrar") {
          const tube = job.tube;
          A.pour = u;
          if (u > 0.28 && u < 0.82) {
            A.stream = Math.sin(((u - 0.28) / 0.54) * Math.PI);
            A.funnelLoad = Math.min(1, A.funnelLoad + 0.0022 * (TUBES[tube].mmolProd / 0.15) * 2.2);
            A.flaskLvl = Math.min(1, A.flaskLvl + 0.004);
            if (Math.random() < 0.5) {
              A.parts.push({ x: FUNNEL_X + (Math.random() - 0.5) * 14, y: FUN_TOP + 30 + Math.random() * 20, vy: 0.5 + Math.random() * 0.6, r: 1 + Math.random() * 1.5, tube: -1 });
            }
          } else A.stream = 0;
          if (u > 0.82) A.emptied[tube] = true;
        } else if (job.kind === "estufa") {
          A.ovenDoor = u < 0.14 ? easeOut(u / 0.14) : u > 0.88 ? 1 - easeOut((u - 0.88) / 0.12) : 1;
          A.papersIn = clamp01((u - 0.12) / 0.3);
          A.ovenTimer = clamp01((u - 0.4) / 0.5) * 20;
        } else if (job.kind === "pesar") {
          const tube = job.tube;
          A.balPaper = u > 0.42;
          if (u < 0.42) {
            A.balShown = "0.0000 g";
          } else if (u < 0.85) {
            const eng = engineRef.current;
            const total = eng ? eng.papeles[tube] + eng.realMg[tube] / 1000 : 1;
            // fluctuación antes de asentarse
            const wob = Math.sin(u * 34) * 0.0009 * (1 - (u - 0.42) / 0.43);
            A.balShown = Math.max(0, total + wob).toFixed(4) + " g";
          } else {
            const eng = engineRef.current;
            const total = eng ? eng.papeles[tube] + eng.realMg[tube] / 1000 : 1;
            A.balShown = total.toFixed(4) + " g";
          }
        }
        if (u >= 1) {
          A.job = null;
          if (job.kind === "filtrar") {
            A.stream = 0;
            A.pour = 0;
          }
          if (job.kind === "estufa") A.ovenDoor = 0;
          stepCompleted(job.kind, job.tube, job.key);
        }
      }

      // partículas: caen y se asientan
      A.parts = A.parts.filter((p) => {
        if (p.tube >= 0) {
          const settled = A.settled[p.tube];
          p.y += p.vy * (1 + settled * 1.6);
          if (settled > 0.65 && p.y > TUBE_BOT - 8 - A.settled[p.tube] * pptHeight(p.tube)) return false;
        } else {
          p.y += p.vy;
        }
        return p.y < TUBE_BOT - 6;
      });

      drawScene(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [activeTab]);

  const pptHeight = (tube: number) => TUBES[tube].mmolProd * 187;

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

    drawRack(ctx);
    for (let i = 0; i < 7; i++) if (animRef.current.job?.kind !== "filtrar" || animRef.current.job.tube !== i) drawTube(ctx, i, t);
    drawBottles(ctx);
    drawPipetteStand(ctx);
    drawPipette(ctx);
    drawFiltration(ctx, t);
    drawFloatingTube(ctx);
    drawOven(ctx);
    drawBalance(ctx);
    drawCloud(ctx);
    drawRuler(ctx);
    drawTags(ctx);
    drawMicro(ctx, t);
    drawCaptions(ctx, t);
  }

  function drawRack(ctx: CanvasRenderingContext2D) {
    const wood = ctx.createLinearGradient(0, 226, 0, BENCH_Y);
    wood.addColorStop(0, "#d8c9ab");
    wood.addColorStop(1, "#b3a184");
    // placa superior
    ctx.fillStyle = "#c4b28f";
    ctx.strokeStyle = "#8a7a5e";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(RACK_X0 - 6, 240, RACK_X1 - RACK_X0 + 12, 14, 4);
    ctx.fill();
    ctx.stroke();
    // base
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.roundRect(RACK_X0 - 6, 412, RACK_X1 - RACK_X0 + 12, 16, 4);
    ctx.fill();
    ctx.stroke();
    for (const cx of TUBE_CX) {
      ctx.fillStyle = "#8b7355";
      ctx.beginPath();
      ctx.ellipse(cx, 247, 12, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Regla de mmol de Cu(OH)₂ junto a la gradilla: la altura del precipitado es proporcional a las moles. */
  function drawRuler(ctx: CanvasRenderingContext2D) {
    const x = RACK_X1 + 14;
    ctx.strokeStyle = "#64748b";
    ctx.fillStyle = "#64748b";
    ctx.lineWidth = 1;
    ctx.font = "600 6.5px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.beginPath();
    ctx.moveTo(x, TUBE_BOT);
    ctx.lineTo(x, TUBE_BOT - 34);
    ctx.stroke();
    const ticks: [number, string][] = [[0.05, "0.05"], [0.1, "0.10"], [0.15, "0.15"]];
    for (const [mmol, label] of ticks) {
      const y = TUBE_BOT - mmol * 187;
      ctx.beginPath();
      ctx.moveTo(x - 3, y);
      ctx.lineTo(x + 3, y);
      ctx.stroke();
      ctx.fillText(label, x + 5, y + 2.5);
    }
    ctx.fillText("mmol", x - 2, TUBE_BOT - 38);
  }

  /** Etiqueta socrática sobre cada tubo ya reposado: quién resultó limitante. */
  function drawTags(ctx: CanvasRenderingContext2D) {
    ctx.font = "700 8px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < 7; i++) {
      if ((stepsRef.current[P7_TUBES[i].id] ?? 0) < 3) continue;
      const chem = TUBES[i];
      const txt = chem.limitante === "NaOH" ? "RL: sosa" : chem.limitante === "CuSO4" ? "RL: CuSO₄" : "esteq.";
      const cx = TUBE_CX[i];
      const w = ctx.measureText(txt).width + 10;
      const y = TUBE_TOP - 30;
      const bg = chem.limitante === "NaOH" ? "#fef3c7" : chem.limitante === "CuSO4" ? "#ede9fe" : "#d1fae5";
      const bd = chem.limitante === "NaOH" ? "#b45309" : chem.limitante === "CuSO4" ? "#6d28d9" : "#047857";
      ctx.fillStyle = bg;
      ctx.strokeStyle = bd;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx - w / 2, y, w, 13, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = bd;
      ctx.fillText(txt, cx, y + 9.5);
    }
    ctx.textAlign = "left";
  }

  /** Panel microscópico del tubo activo: iones Cu²⁺/OH⁻ en vivo, contadores mmol y veredicto del limitante. */
  function drawMicro(ctx: CanvasRenderingContext2D, t: number) {
    const A = animRef.current;
    const ti = P7_TUBES.findIndex((x) => x.id === activeTubeRef.current);
    if (ti < 0) return;
    const chem = TUBES[ti];
    const emptied = A.emptied[ti];
    const reactedDone = (stepsRef.current[P7_TUBES[ti].id] ?? 0) === 3;
    const cusMl = emptied ? 3 : A.cus[ti];
    const naohMl = emptied || reactedDone ? chem.vNa : A.naoh[ti];
    // estequiometría en vivo: n(OH⁻) añadidos, producto = min(0.15, nOH/2), sobrantes
    const nNa = 0.05 * naohMl;
    const prod = Math.min(0.15, nNa / 2);
    const remCu = 0.15 - prod;
    const remOH = nNa - 2 * prod;
    const sh = A.settled[ti] * (chem.mmolProd / 0.15) * 20; // sedimento px

    // panel
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(MIC_X, MIC_Y, MIC_W, MIC_H, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0c4a6e";
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Vista microscópica · Tubo ${ti + 1}`, MIC_X + 10, MIC_Y + 15);

    // mini tubo (vista ampliada del contenido)
    const tx = MIC_X + 16;
    const tw = 36;
    const tty = MIC_Y + 24;
    const tby = MIC_Y + 120;
    const tubeP = new Path2D();
    tubeP.moveTo(tx, tty);
    tubeP.lineTo(tx, tby - 8);
    tubeP.quadraticCurveTo(tx, tby, tx + tw / 2, tby);
    tubeP.quadraticCurveTo(tx + tw, tby, tx + tw, tby - 8);
    tubeP.lineTo(tx + tw, tty);
    tubeP.closePath();
    const totalMl = 3 + chem.vNa;
    const lh = ((cusMl + naohMl) / totalMl) * (tby - tty - 10);
    ctx.save();
    ctx.clip(tubeP);
    if (!emptied && lh > 1) {
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(tx - 2, tby - lh, tw + 4, lh + 2);
      if (naohMl >= chem.vNa && naohMl > 0) {
        // sobrenadante: azul si quedó Cu²⁺ libre, casi incoloro si se agotó
        ctx.fillStyle = remCu > 0.011 ? "rgba(56,189,248,0.38)" : "rgba(226,232,240,0.45)";
        ctx.fillRect(tx - 2, tby - lh, tw + 4, lh + 2);
      }
      if (sh > 1) {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(tx - 2, tby - sh, tw + 4, sh + 2);
      }
    }
    ctx.restore();
    // iones y clústeres de precipitado
    const nCu = Math.round((remCu / 0.15) * 12 * clamp01(cusMl / 3));
    const nOh = Math.round((remOH / 0.3) * 24 * clamp01(naohMl / chem.vNa));
    const nPr = Math.round((prod / 0.15) * 12);
    ctx.save();
    ctx.clip(tubeP);
    const jitter = (seed: number, amp: number) => Math.sin(t / 620 + seed * 2.7) * amp;
    for (let i = 0; i < nPr; i++) {
      const px = tx + 5 + ((i * 9.3) % (tw - 10));
      const py = tby - 3 - ((i * 6.1) % Math.max(3, sh + 4));
      ctx.fillStyle = "#0ea5e9";
      ctx.beginPath();
      ctx.arc(px, py, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < nCu; i++) {
      const px = tx + 4 + ((i * 13.7 + 3) % (tw - 8));
      const py = tby - sh - 6 - (((i * 29.3) % Math.max(8, lh - sh - 10)) + jitter(i, 2.5));
      ctx.fillStyle = "#0369a1";
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < nOh; i++) {
      const px = tx + 4 + ((i * 17.3 + 7) % (tw - 8));
      const py = tby - sh - 6 - (((i * 23.1) % Math.max(8, lh - sh - 10)) + jitter(i + 40, 2.5));
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(px, py, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 3; i++) {
      const px = tx + 6 + ((i * 15) % (tw - 12));
      const py = tby - sh - 8 - ((i * 31) % Math.max(8, lh - sh - 12));
      ctx.fillStyle = "rgba(148,163,184,0.8)";
      ctx.beginPath();
      ctx.arc(px, py, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.2;
    ctx.stroke(tubeP);

    // columna derecha: ecuación iónica + contadores + veredicto
    const rx = MIC_X + 62;
    const cusFrac = clamp01(cusMl / 3);
    const liveCu = Math.max(0, 0.15 * cusFrac - prod); // Cu²⁺ realmente disuelto ahora
    ctx.fillStyle = "#334155";
    ctx.font = "700 9px system-ui, sans-serif";
    ctx.fillText("Cu²⁺ + 2 OH⁻ → Cu(OH)₂↓", rx, MIC_Y + 36);
    ctx.font = "600 8.5px ui-monospace, monospace";
    ctx.fillStyle = "#0369a1";
    ctx.beginPath();
    ctx.arc(rx + 4, MIC_Y + 48, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(`Cu²⁺ libres: ${liveCu.toFixed(2)} mmol`, rx + 10, MIC_Y + 51);
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.arc(rx + 4, MIC_Y + 63, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(`OH⁻ libres: ${remOH.toFixed(2)} mmol`, rx + 10, MIC_Y + 66);
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.arc(rx + 4, MIC_Y + 78, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(`Cu(OH)₂↓: ${prod.toFixed(3)} mmol`, rx + 10, MIC_Y + 81);
    ctx.font = "700 8.5px system-ui, sans-serif";
    if (cusMl === 0 && naohMl === 0) {
      ctx.fillStyle = "#64748b";
      ctx.fillText("Tubo sin preparar — ejecute los pasos", rx, MIC_Y + 102);
      ctx.fillText("para ver los iones reaccionar.", rx, MIC_Y + 114);
    } else if (naohMl < chem.vNa) {
      ctx.fillStyle = "#b45309";
      ctx.fillText("Reacción en curso…", rx, MIC_Y + 102);
      ctx.fillStyle = "#475569";
      ctx.fillText("el OH⁻ añadido se consume al instante", rx, MIC_Y + 114);
    } else if (chem.limitante === "NaOH") {
      ctx.fillStyle = "#b45309";
      ctx.fillText("Limitante: sosa (OH⁻)", rx, MIC_Y + 102);
      ctx.fillStyle = "#475569";
      ctx.fillText(`sobran ${(0.15 - chem.mmolProd).toFixed(2)} mmol Cu²⁺ → azul`, rx, MIC_Y + 114);
    } else if (chem.limitante === "CuSO4") {
      ctx.fillStyle = "#6d28d9";
      ctx.fillText("Limitante: CuSO₄", rx, MIC_Y + 102);
      ctx.fillStyle = "#475569";
      ctx.fillText(`sobran ${(chem.nNaMmol - 0.3).toFixed(2)} mmol OH⁻ → incoloro`, rx, MIC_Y + 114);
    } else {
      ctx.fillStyle = "#047857";
      ctx.fillText("Punto estequimétrico (1:2)", rx, MIC_Y + 102);
      ctx.fillStyle = "#475569";
      ctx.fillText("0.15 Cu²⁺ + 0.30 OH⁻ se consumen", rx, MIC_Y + 114);
    }
    if (emptied) {
      ctx.fillStyle = "#0284c7";
      ctx.font = "700 8px system-ui, sans-serif";
      ctx.fillText("contenido filtrado → papel", rx, MIC_Y + 94);
    }
    // leyenda
    ctx.font = "600 7px system-ui, sans-serif";
    let lx = MIC_X + 10;
    const legend: [string, string][] = [
      ["#0369a1", "Cu²⁺"],
      ["#f43f5e", "OH⁻"],
      ["#0ea5e9", "Cu(OH)₂"],
      ["#94a3b8", "Na⁺·SO₄²⁻ (espectadores)"],
    ];
    for (const [c, label] of legend) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(lx + 3, MIC_Y + 133, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.fillText(label, lx + 8, MIC_Y + 136);
      lx += 8 + ctx.measureText(label).width + 8;
    }
  }

  function drawTube(ctx: CanvasRenderingContext2D, i: number, t: number) {
    const A = animRef.current;
    const cx = TUBE_CX[i];
    const g = gravRef.current;
    const reacted = (stepsRef.current[P7_TUBES[i].id] ?? 0) >= 3;
    const chem = TUBES[i];
    const path = tubePath(cx);

    // líquido (nivel por mL)
    const cusMl = A.emptied[i] ? 0 : A.cus[i];
    const naohMl = A.emptied[i] ? 0 : A.naoh[i];
    const liquidPx = (cusMl + naohMl) * 4.6;
    if (liquidPx > 0.5) {
      ctx.save();
      ctx.clip(path);
      // sosa (base) + CuSO₄ (tinte azul si quedó Cu²⁺ en exceso)
      ctx.fillStyle = "#eaf4fb";
      ctx.fillRect(cx - TUBE_R - 2, TUBE_BOT - liquidPx, TUBE_R * 2 + 4, liquidPx + 2);
      if (A.blue[i] && cusMl > 0) {
        ctx.fillStyle = "rgba(56,189,248,0.5)";
        ctx.fillRect(cx - TUBE_R - 2, TUBE_BOT - liquidPx, TUBE_R * 2 + 4, liquidPx + 2);
      }
      // precipitado asentado
      const ph = pptHeight(i) * (A.settled[i] > 0 ? A.settled[i] : reacted ? 1 : 0);
      if (ph > 0.5) {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(cx - TUBE_R - 2, TUBE_BOT - ph, TUBE_R * 2 + 4, ph + 2);
        ctx.fillStyle = "rgba(125,211,252,0.85)";
        for (let k = 0; k < 6; k++) {
          ctx.beginPath();
          ctx.arc(cx - 9 + ((k * 17) % 18), TUBE_BOT - 3 - ((k * 7) % Math.max(2, ph - 3)), 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // nube sin asentar
      if (A.settled[i] < 1 && naohMl > 0 && !A.emptied[i]) {
        ctx.fillStyle = `rgba(125,211,252,${0.42 * (1 - A.settled[i])})`;
        ctx.fillRect(cx - TUBE_R - 2, TUBE_BOT - liquidPx, TUBE_R * 2 + 4, liquidPx + 2);
      }
      ctx.restore();
    }
    // vidrio
    const glass = ctx.createLinearGradient(cx - TUBE_R, 0, cx + TUBE_R, 0);
    glass.addColorStop(0, "rgba(169,215,239,0.5)");
    glass.addColorStop(0.3, "rgba(255,255,255,0.28)");
    glass.addColorStop(0.62, "rgba(255,255,255,0.1)");
    glass.addColorStop(1, "rgba(140,200,232,0.55)");
    ctx.fillStyle = glass;
    ctx.fill(path);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.stroke(path);
    ctx.beginPath();
    ctx.ellipse(cx, TUBE_TOP, TUBE_R, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    // brillo
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - TUBE_R + 4, TUBE_TOP + 8);
    ctx.lineTo(cx - TUBE_R + 4, TUBE_BOT - 18);
    ctx.stroke();
    // agitador durante el reposo
    const job = A.job;
    if (job && job.kind === "tube" && job.key === "reposo" && job.tube === i) {
      const ang = Math.sin(t / 130) * 0.22;
      ctx.save();
      ctx.translate(cx, TUBE_TOP + 6);
      ctx.rotate(ang);
      ctx.strokeStyle = "#bae6fd";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 92);
      ctx.stroke();
      ctx.strokeStyle = "rgba(51,65,85,0.55)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
    // etiquetas
    ctx.textAlign = "center";
    ctx.fillStyle = "#1e293b";
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.fillText(String(i + 1), cx, BENCH_Y - 8);
    ctx.fillStyle = "#64748b";
    ctx.font = "600 7.5px system-ui, sans-serif";
    ctx.fillText(`3+${chem.vNa} mL`, cx, BENCH_Y + 4);
    // marca de filtrado/pesado
    const mark = g.weighed[P7_TUBES[i].id] ? "⚖" : g.filtered[P7_TUBES[i].id] ? "filtrado" : "";
    if (mark) {
      ctx.fillStyle = g.weighed[P7_TUBES[i].id] ? "#16a34a" : "#0284c7";
      ctx.font = "700 8px system-ui, sans-serif";
      ctx.fillText(mark, cx, TUBE_TOP - 8);
    }
    ctx.textAlign = "left";
  }

  /** Tubo flotante inclinado vertiendo al embudo (durante el job filtrar). */
  function drawFloatingTube(ctx: CanvasRenderingContext2D) {
    const A = animRef.current;
    const job = A.job;
    if (!job || job.kind !== "filtrar") return;
    const i = job.tube;
    const u = A.pour;
    const rise = easeOut(Math.min(1, u / 0.28));
    const fall = easeOut(Math.max(0, (u - 0.82) / 0.18));
    const px = lerp(TUBE_CX[i], FUNNEL_X + 62, rise - fall);
    const py = lerp(310, FUN_TOP - 44, rise - fall);
    const ang = -0.96 * rise;
    const liquid = A.emptied[i] ? 0 : (TUBES[i].vNa * 4.6 + 14) * (1 - clamp01((u - 0.3) / 0.5));
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    // tubo
    const glass = ctx.createLinearGradient(-TUBE_R, 0, TUBE_R, 0);
    glass.addColorStop(0, "rgba(169,215,239,0.55)");
    glass.addColorStop(0.5, "rgba(255,255,255,0.2)");
    glass.addColorStop(1, "rgba(140,200,232,0.6)");
    ctx.fillStyle = glass;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-TUBE_R, -60, TUBE_R * 2, 70, 4);
    ctx.fill();
    ctx.stroke();
    if (liquid > 0.5) {
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(-TUBE_R + 2, -60 + (70 - liquid), TUBE_R * 2 - 4, liquid);
    }
    ctx.restore();
    // chorro del tubo hacia el embudo
    if (A.stream > 0.05) {
      ctx.strokeStyle = `rgba(186,230,253,${0.8 * A.stream})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - Math.sin(-ang) * -10 - 6, py + 16);
      ctx.quadraticCurveTo(FUNNEL_X + 34, py + 40, FUNNEL_X, FUN_TOP + 8);
      ctx.stroke();
    }
  }

  function drawBottles(ctx: CanvasRenderingContext2D) {
    const draw = (x: number, color: string, label: string, sub: string) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x - 21, BENCH_Y - 62, 42, 62, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(x - 8, BENCH_Y - 74, 16, 13, 2.5);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.beginPath();
      ctx.roundRect(x - 16, BENCH_Y - 48, 32, 26, 3);
      ctx.fill();
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 7.4px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, x, BENCH_Y - 37);
      ctx.fillStyle = "#475569";
      ctx.font = "600 6.6px system-ui, sans-serif";
      ctx.fillText(sub, x, BENCH_Y - 28);
      ctx.textAlign = "left";
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 15, BENCH_Y - 58);
      ctx.lineTo(x - 15, BENCH_Y - 12);
      ctx.stroke();
    };
    draw(BOT_CUS_X, "rgba(125,211,252,0.75)", "CuSO₄", "0.05 M");
    draw(BOT_NAOH_X, "rgba(240,249,255,0.9)", "NaOH", "0.05 M");
  }

  function drawPipetteStand(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#8b7355";
    ctx.strokeStyle = "#6b5844";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(PIP_STAND_X - 24, BENCH_Y - 10, 48, 10, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(PIP_STAND_X - 3, BENCH_Y - 84, 6, 76, 2);
    ctx.fillStyle = "#a38c6b";
    ctx.fill();
    ctx.stroke();
  }

  function drawPipette(ctx: CanvasRenderingContext2D) {
    const A = animRef.current;
    const job = A.job;
    const active = job && job.kind === "tube" && (job.key === "cus" || job.key === "naoh");
    const x = active ? A.pipX : PIP_STAND_X;
    const y = active ? A.pipY : 322;
    const color = A.pipColor === "cus" ? "#7dd3fc" : "#eaf4fb";
    const lvl = active ? A.pipLvl : 0.75;
    ctx.save();
    ctx.translate(x, y);
    // perilla
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, -76, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-4, -66, 8, 10, 2);
    ctx.fillStyle = "#b8c4d2";
    ctx.fill();
    ctx.stroke();
    // tubo de vidrio
    const glass = ctx.createLinearGradient(-5, 0, 5, 0);
    glass.addColorStop(0, "rgba(169,215,239,0.6)");
    glass.addColorStop(0.5, "rgba(255,255,255,0.25)");
    glass.addColorStop(1, "rgba(140,200,232,0.65)");
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.roundRect(-4.4, -56, 8.8, 148, 3.4);
    ctx.fill();
    ctx.stroke();
    // líquido dentro
    if (lvl > 0.02) {
      ctx.fillStyle = color;
      ctx.fillRect(-3.2, -52, 6.4, 120 * lvl);
    }
    // punta cónica
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(-4.4, 92);
    ctx.lineTo(0, 112);
    ctx.lineTo(4.4, 92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // gota
    if (active && A.pipLvl > 0 && A.pipLvl < 1) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 118 + ((A.t / 160) % 26), 2.4, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (active) {
      ctx.fillStyle = "#334155";
      ctx.font = "700 9px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(A.pipColor === "cus" ? "pipeta exclusiva CuSO₄" : "pipeta exclusiva NaOH", x, y - 94);
      ctx.textAlign = "left";
    }
  }

  function drawFiltration(ctx: CanvasRenderingContext2D, t: number) {
    const A = animRef.current;
    // soporte vertical
    ctx.fillStyle = "#8493a6";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(FUNNEL_X + 76, 210, 7, BENCH_Y - 210, 2);
    ctx.fill();
    ctx.stroke();
    // base del soporte
    ctx.beginPath();
    ctx.roundRect(FUNNEL_X + 56, BENCH_Y - 10, 46, 10, 3);
    ctx.fill();
    ctx.stroke();
    // brazo del aro
    ctx.beginPath();
    ctx.moveTo(FUNNEL_X + 78, 218);
    ctx.lineTo(FUNNEL_X + 34, 214);
    ctx.stroke();
    // aro
    ctx.beginPath();
    ctx.ellipse(FUNNEL_X, FUN_TOP, 33, 6, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // embudo
    const funnel = ctx.createLinearGradient(FUNNEL_X - 32, 0, FUNNEL_X + 32, 0);
    funnel.addColorStop(0, "rgba(169,215,239,0.55)");
    funnel.addColorStop(0.5, "rgba(255,255,255,0.22)");
    funnel.addColorStop(1, "rgba(140,200,232,0.6)");
    ctx.fillStyle = funnel;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(FUNNEL_X - 31, FUN_TOP);
    ctx.lineTo(FUNNEL_X - 4, FUN_TIP);
    ctx.lineTo(FUNNEL_X + 4, FUN_TIP);
    ctx.lineTo(FUNNEL_X + 31, FUN_TOP);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(FUNNEL_X - 4, FUN_TIP, 8, 22, 2);
    ctx.fill();
    ctx.stroke();
    // papel filtro (plegado) + precipitado retenido
    ctx.fillStyle = "rgba(248,250,252,0.92)";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(FUNNEL_X - 29, FUN_TOP + 2);
    ctx.quadraticCurveTo(FUNNEL_X, FUN_TOP + 46, FUNNEL_X + 29, FUN_TOP + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (A.funnelLoad > 0.02) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(FUNNEL_X - 29, FUN_TOP + 2);
      ctx.quadraticCurveTo(FUNNEL_X, FUN_TOP + 46, FUNNEL_X + 29, FUN_TOP + 2);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "#38bdf8";
      const lh = 10 + A.funnelLoad * 22;
      ctx.beginPath();
      ctx.ellipse(FUNNEL_X, FUN_TOP + 8 + (30 - lh) * 0.4, 26, lh / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // chorro escurriendo
    if (A.stream > 0.05) {
      ctx.strokeStyle = `rgba(186,230,253,${0.75 * A.stream})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(FUNNEL_X, FUN_TIP + 22);
      ctx.lineTo(FUNNEL_X, ERLEN_TOP + 40);
      ctx.stroke();
    }
    // matraz Erlenmeyer receptor
    const ex = FUNNEL_X;
    const ey = BENCH_Y - 8;
    ctx.fillStyle = funnel;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ex - 22, ey);
    ctx.lineTo(ex - 7, ey - 84);
    ctx.lineTo(ex + 7, ey - 84);
    ctx.lineTo(ex + 22, ey);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (A.flaskLvl > 0.02) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 22, ey);
      ctx.lineTo(ex - 7, ey - 84);
      ctx.lineTo(ex + 7, ey - 84);
      ctx.lineTo(ex + 22, ey);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "rgba(186,230,253,0.75)";
      const fh = 10 + A.flaskLvl * 58;
      ctx.fillRect(ex - 24, ey - fh, 48, fh);
      ctx.restore();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ex - 12, ey - 30);
    ctx.lineTo(ex - 7, ey - 66);
    ctx.stroke();
    // varilla de vidrio (fija en la estación)
    ctx.strokeStyle = "rgba(186,230,253,0.85)";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(FUNNEL_X + 52, FUN_TOP - 52);
    ctx.lineTo(FUNNEL_X - 6, FUN_TOP + 26);
    ctx.stroke();
    ctx.strokeStyle = "rgba(51,65,85,0.6)";
    ctx.lineWidth = 0.7;
    ctx.stroke();
    void t;
  }

  function drawOven(ctx: CanvasRenderingContext2D) {
    const A = animRef.current;
    const g = gravRef.current;
    // patas
    ctx.fillStyle = "#64748b";
    ctx.fillRect(OVEN_X + 8, OVEN_Y + OVEN_H, 10, BENCH_Y - OVEN_Y - OVEN_H);
    ctx.fillRect(OVEN_X + OVEN_W - 18, OVEN_Y + OVEN_H, 10, BENCH_Y - OVEN_Y - OVEN_H);
    // caja
    const body = ctx.createLinearGradient(OVEN_X, 0, OVEN_X + OVEN_W, 0);
    body.addColorStop(0, "#cbd5e1");
    body.addColorStop(0.5, "#94a3b8");
    body.addColorStop(1, "#64748b");
    ctx.fillStyle = body;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(OVEN_X, OVEN_Y, OVEN_W, OVEN_H, 7);
    ctx.fill();
    ctx.stroke();
    // puerta con ventana (se desliza con ovenDoor)
    const doorShift = A.ovenDoor * 54;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(OVEN_X + 10, OVEN_Y + 16, 62, 96, 4);
    ctx.clip();
    ctx.fillStyle = "rgba(15,23,42,0.55)";
    ctx.fillRect(OVEN_X + 10, OVEN_Y + 16, 62, 96);
    // papeles dentro (secándose)
    const nFiltered = P7_TUBES.filter((tt) => gravRef.current.filtered[tt.id]).length;
    const nWeighed = P7_TUBES.filter((tt) => gravRef.current.weighed[tt.id]).length;
    const papers = Math.max(0, (A.papersIn > 0 ? nFiltered : 0) - nWeighed);
    for (let k = 0; k < papers; k++) {
      const px = OVEN_X + 20 + (k % 4) * 13;
      const py = OVEN_Y + 46 + Math.floor(k / 4) * 30;
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(px, py, 10, 12);
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(px + 5, py + 10, 4, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // marco/puerta deslizante
    ctx.fillStyle = `rgba(226,232,240,${0.9})`;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(OVEN_X + 10 + doorShift, OVEN_Y + 14, 64, 100, 4);
    ctx.fill();
    ctx.stroke();
    // panel de control
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(OVEN_X + OVEN_W - 30, OVEN_Y + 16, 22, 30, 3);
    ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.font = "700 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText("105°", OVEN_X + OVEN_W - 19, OVEN_Y + 34);
    // timer durante el secado
    if (A.job?.kind === "estufa") {
      const mins = Math.round(A.ovenTimer);
      ctx.fillStyle = "#fbbf24";
      ctx.font = "700 11px monospace";
      ctx.fillText(`${mins} min ×100`, OVEN_X + OVEN_W / 2, OVEN_Y - 12);
    }
    ctx.textAlign = "left";
    ctx.fillStyle = "#1e293b";
    ctx.font = "700 9.5px system-ui, sans-serif";
    ctx.fillText("Estufa 105 °C", OVEN_X + 6, OVEN_Y + OVEN_H + (BENCH_Y - OVEN_Y - OVEN_H) / 2 + 3);
    void g;
  }

  function drawBalance(ctx: CanvasRenderingContext2D) {
    const A = animRef.current;
    // cuerpo
    const body = ctx.createLinearGradient(BAL_X - 46, 0, BAL_X + 46, 0);
    body.addColorStop(0, "#e2e8f0");
    body.addColorStop(0.5, "#b8c4d2");
    body.addColorStop(1, "#8493a6");
    ctx.fillStyle = body;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(BAL_X - 46, BENCH_Y - 34, 92, 34, 5);
    ctx.fill();
    ctx.stroke();
    // pantalla
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(BAL_X - 34, BENCH_Y - 28, 48, 20, 3);
    ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.font = "700 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(A.balShown, BAL_X - 10, BENCH_Y - 14);
    // botones
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.roundRect(BAL_X + 20, BENCH_Y - 26, 18, 8, 2);
    ctx.fill();
    ctx.fillStyle = "#64748b";
    ctx.font = "600 5.6px system-ui, sans-serif";
    ctx.fillText("TARE", BAL_X + 29, BENCH_Y - 20);
    // vitrina
    ctx.fillStyle = "rgba(186,230,253,0.16)";
    ctx.strokeStyle = "rgba(51,65,85,0.65)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(BAL_X - 38, BENCH_Y - 128, 76, 96, 4);
    ctx.fill();
    ctx.stroke();
    // plato
    ctx.fillStyle = "#b8c4d2";
    ctx.beginPath();
    ctx.ellipse(BAL_X, BENCH_Y - 42, 24, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // papel + muestra sobre el plato
    if (A.balPaper) {
      ctx.save();
      ctx.translate(BAL_X, BENCH_Y - 48);
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, 21, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(0, -2, 13, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#1e293b";
    ctx.font = "700 9.5px system-ui, sans-serif";
    ctx.fillText("Balanza analítica ±0.001 g", BAL_X - 52, BENCH_Y + 14);
    ctx.textAlign = "left";
  }

  function drawCloud(ctx: CanvasRenderingContext2D) {
    const A = animRef.current;
    for (const p of A.parts) {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "#7dd3fc";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawCaptions(ctx: CanvasRenderingContext2D, t: number) {
    const A = animRef.current;
    const job = A.job;
    ctx.textAlign = "left";
    if (job) {
      const tube = job.tube;
      let txt = "";
      if (job.kind === "tube") {
        txt =
          job.key === "cus"
            ? `Tubo ${tube + 1} · añadiendo 3.0 mL de CuSO₄ 0.05 M… Cu²⁺ ${(0.15 * A.jobU).toFixed(2)} mmol en solución`
            : job.key === "naoh"
              ? `Tubo ${tube + 1} · añadiendo ${TUBES[tube].vNa}.0 mL de sosa 0.05 M… OH⁻ ${(0.05 * A.naoh[tube]).toFixed(2)} mmol añadidos`
              : `Tubo ${tube + 1} · reposo ×200… ${Math.max(0, 20 - A.jobU * 20).toFixed(1)} min · Cu(OH)₂ ${TUBES[tube].mmolProd.toFixed(3)} mmol`;
      } else if (job.kind === "filtrar") {
        txt = `Filtrando el tubo ${tube + 1} por la varilla de vidrio…`;
      } else if (job.kind === "estufa") {
        txt = `Secando los 7 papeles en la estufa a 105 °C… ${Math.round(A.ovenTimer)} min (×100)`;
      } else if (job.kind === "pesar") {
        txt = `Pesando papel + muestra seca (tubo ${tube + 1}) en la balanza analítica…`;
      }
      // píldora del caption
      const w = ctx.measureText(txt).width + 26;
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(14, 12, w, 26, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.fillText(txt, 27, 29);
      // barra de progreso
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.roundRect(14, 40, w * A.jobU, 4, 2);
      ctx.fill();
    } else {
      const g = gravRef.current;
      const nDone = P7_TUBES.filter((tt) => (stepsRef.current[tt.id] ?? 0) === 3).length;
      const nFilt = P7_TUBES.filter((tt) => g.filtered[tt.id]).length;
      const nPes = P7_TUBES.filter((tt) => g.weighed[tt.id]).length;
      const txt = nDone < 7 ? `Serie · tubos completados ${nDone}/7 — seleccione un tubo y siga los pasos` : nFilt < 7 ? `Serie completa · filtrados ${nFilt}/7` : nPes < 7 ? `Secado listo · pesados ${nPes}/7` : "Gravimetría completa · tabla llena";
      const w = ctx.measureText(txt).width + 26;
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(14, 12, w, 26, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = nDone < 7 ? "#0f172a" : "#14532d";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.fillText(txt, 27, 29);
    }
    void t;
  }

  // ---------- Acciones del experimento ----------
  function startStep(tubeId: string, key: string) {
    if (animRef.current.job) {
      toast({ title: "Espera", description: "Hay una acción en curso: observa la animación.", variant: "destructive" });
      return;
    }
    const spec = P7_TUBES.find((t) => t.id === tubeId);
    const st = spec?.steps.find((s) => s.key === key);
    if (!spec || !st) return;
    const tube = P7_TUBES.findIndex((t) => t.id === tubeId);
    animRef.current.job = { kind: "tube", tube, key, t0: animRef.current.t || performance.now(), ms: st.ms };
    setJobActive(true);
    telemetry("EQUIP_STEP", { tubo: spec.chem.n, step: key, ok: true });
    setSocratic({ title: `Tubo ${spec.chem.n} · ${st.label}`, msg: st.quote });
  }

  function onBait(tubeId: string, stepKey: string, bait: { label: string; kind: string; safety: boolean; msg: string }) {
    if (animRef.current.job) return;
    const spec = P7_TUBES.find((t) => t.id === tubeId);
    if (bait.safety) {
      safetyErrorsRef.current += 1;
      telemetry("SAFETY_ERROR", { kind: bait.kind, tubo: spec?.chem.n ?? null, step: stepKey });
      toast({ title: "Error de seguridad", description: bait.msg, variant: "destructive" });
    } else {
      telemetry("EQUIP_STEP", { tubo: spec?.chem.n ?? null, step: stepKey, ok: false, desviacion: bait.kind });
      toast({ title: "Técnica incorrecta", description: bait.msg, variant: "destructive" });
    }
    setSocratic({ title: bait.safety ? "¡Riesgo detectado! Corrección socrática" : "Técnica incorrecta — corrección socrática", msg: bait.msg, danger: true });
  }

  function startFiltrar() {
    if (animRef.current.job) return;
    const idx = P7_TUBES.findIndex((t) => !gravRef.current.filtered[t.id]);
    if (idx < 0) return;
    animRef.current.job = { kind: "filtrar", tube: idx, key: "filtrar", t0: animRef.current.t || performance.now(), ms: 3400 };
    setJobActive(true);
    telemetry("EQUIP_STEP", { fase: "filtracion", tubo: TUBES[idx].n, ok: true });
    setSocratic({
      title: `Filtración del tubo ${TUBES[idx].n}`,
      msg: "«Pesa el papel filtro y anótalo. Filtra el contenido del tubo de ensayo y ponlo a secar en la estufa» — el papel retiene el Cu(OH)₂ y el filtrado pasa al matraz.",
    });
  }

  function startEstufa() {
    if (animRef.current.job) return;
    animRef.current.job = { kind: "estufa", tube: -1, key: "estufa", t0: animRef.current.t || performance.now(), ms: 7000 };
    setJobActive(true);
    telemetry("EQUIP_STEP", { fase: "estufa", temperatura: 105, ok: true });
    setSocratic({
      title: "Secado en estufa (105 °C)",
      msg: "«Pesa tu papel filtro con la muestra seca» — pero primero la estufa evapora el agua de humedad a 105 °C y la muestra se enfría en el desecador antes de pesar.",
    });
  }

  function startPesar() {
    if (animRef.current.job) return;
    const idx = P7_TUBES.findIndex((t) => gravRef.current.filtered[t.id] && !gravRef.current.weighed[t.id]);
    if (idx < 0) return;
    animRef.current.job = { kind: "pesar", tube: idx, key: "pesar", t0: animRef.current.t || performance.now(), ms: 2800 };
    setJobActive(true);
    telemetry("EQUIP_STEP", { fase: "pesada", tubo: TUBES[idx].n, ok: true });
    setSocratic({
      title: `Pesada por diferencia (tubo ${TUBES[idx].n})`,
      msg: "«Pesa tu papel filtro con la muestra seca y por diferencia calcula la masa seca de hidróxido cúprico» — masa real = (papel + muestra) − papel.",
    });
  }

  function onGravBait(bait: { label: string; kind: string; safety: boolean; msg: string }) {
    if (animRef.current.job) return;
    if (bait.safety) {
      safetyErrorsRef.current += 1;
      telemetry("SAFETY_ERROR", { kind: bait.kind, fase: "gravimetria" });
      toast({ title: "Error de seguridad", description: bait.msg, variant: "destructive" });
    } else {
      telemetry("EQUIP_STEP", { fase: "gravimetria", ok: false, desviacion: bait.kind });
      toast({ title: "Técnica incorrecta", description: bait.msg, variant: "destructive" });
    }
    setSocratic({ title: bait.safety ? "¡Riesgo detectado! Corrección socrática" : "Técnica incorrecta — corrección socrática", msg: bait.msg, danger: true });
  }

  function setRegister(tubeId: string, regKey: string, val: string) {
    if (regCommitted[tubeId]) return;
    setRegAnswers((prev) => ({ ...prev, [tubeId]: { ...(prev[tubeId] ?? {}), [regKey]: val } }));
  }

  function commitTube(tubeId: string) {
    const spec = P7_TUBES.find((t) => t.id === tubeId);
    const regs = regOpts[tubeId] ?? [];
    if (!spec || regCommitted[tubeId]) return;
    if (!regs.every((r) => (regAnswers[tubeId]?.[r.key] ?? "") !== "")) return;
    setRegCommitted((prev) => ({ ...prev, [tubeId]: true }));
    regs.forEach((r) => {
      const val = regAnswers[tubeId]?.[r.key] ?? "";
      const ok = val === r.options[r.answer];
      if (r.key === "limitante") telemetry("LIMIT_REAGENT", { tubo: spec.chem.n, ok, respuesta: val.slice(0, 40) });
      else telemetry("REGISTRATION", { tubo: spec.chem.n, register: r.key, ok });
    });
    telemetry("REACTION_DONE", { tubo: spec.chem.n, registros: true });
  }

  function setEq(val: string) {
    if (eqCommitted) return;
    setEqAnswer(val);
  }

  function commitEq() {
    if (eqCommitted || !eqAnswer) return;
    setEqCommitted(true);
    telemetry("REGISTRATION", { register: "ecuacion", ok: eqAnswer === eqOpts.options[eqOpts.answer] });
  }

  function setPct(tubeId: string, val: string) {
    if (pctCommitted[tubeId]) return;
    setRegAnswers((prev) => ({ ...prev, [tubeId]: { ...(prev[tubeId] ?? {}), pct: val } }));
  }

  function commitPct(tubeId: string) {
    const idx = P7_TUBES.findIndex((t) => t.id === tubeId);
    const spec = P7_TUBES[idx];
    const pr = pctRegs?.[idx];
    if (!spec || !pr || pctCommitted[tubeId]) return;
    if (!(regAnswers[tubeId]?.pct ?? "")) return;
    setPctCommitted((prev) => ({ ...prev, [tubeId]: true }));
    telemetry("REGISTRATION", { tubo: spec.chem.n, register: "pct_rendimiento", ok: regAnswers[tubeId]?.pct === pr.options[pr.answer] });
  }

  // ---------- Evaluación ----------
  const teoriaOk = useMemo(() => THEORY_QUIZ.filter((q, i) => teoriaAnswers[i] === q.answer).length, [teoriaAnswers]);
  const materialOk = useMemo(() => MATERIAL_QUIZ.filter((q, i) => materialAnswers[i] === q.answer).length, [materialAnswers]);
  const escenasOk = useMemo(() => P7_SCENES.filter((s) => sceneAnswers[s.key] === s.correct).length, [sceneAnswers]);
  const quizOk = useMemo(() => FINAL_QUIZ.filter((q, i) => quizAnswers[i] === q.answer).length, [quizAnswers]);

  const tubeRegsDone = (id: string) => (regOpts[id] ?? []).every((r) => (regAnswers[id]?.[r.key] ?? "") !== "");
  const expScore = useMemo(() => {
    let pts = eqCommitted && eqAnswer === eqOpts.options[eqOpts.answer] ? EQUATION_REGISTER.pts : 0;
    P7_TUBES.forEach((t, i) => {
      if (!regCommitted[t.id]) return;
      for (const r of regOpts[t.id]) if ((regAnswers[t.id]?.[r.key] ?? "") === r.options[r.answer]) pts += r.pts;
      const pr = pctRegs?.[i];
      if (pr && pctCommitted[t.id] && (regAnswers[t.id]?.pct ?? "") === pr.options[pr.answer]) pts += 1;
    });
    return pts;
  }, [regAnswers, eqAnswer, eqOpts, pctRegs, regCommitted, pctCommitted, eqCommitted]);

  const totalScore = Math.round(teoriaOk * 2.5 + materialOk * 3 + escenasOk * 2.5 + expScore + quizOk * 2.5);

  // ---------- Progreso por apartado ----------
  const teoriaDone = Object.keys(teoriaAnswers).length === THEORY_QUIZ.length;
  const materialDone = Object.keys(materialAnswers).length === MATERIAL_QUIZ.length;
  const escenasDone = Object.keys(sceneAnswers).length === P7_SCENES.length;
  const quizDone = Object.keys(quizAnswers).length === FINAL_QUIZ.length;
  const serieDone = P7_TUBES.every((t) => (tubeSteps[t.id] ?? 0) === 3);
  const gravDone = P7_TUBES.every((t) => filteredIds[t.id]) && dried && P7_TUBES.every((t) => weighedIds[t.id]);
  const experimentoDone = eqCommitted && serieDone && gravDone && P7_TUBES.every((t) => tubeRegsDone(t.id) && regCommitted[t.id]) && (!pctRegs || P7_TUBES.every((t) => pctCommitted[t.id] && (regAnswers[t.id]?.pct ?? "") !== ""));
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
      const eng = engineRef.current;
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
            ecuacion: eqAnswer || null,
            tubos: Object.fromEntries(
              P7_TUBES.map((t) => [
                t.id,
                {
                  limitante: regAnswers[t.id]?.limitante ?? null,
                  teorico: regAnswers[t.id]?.teorico ?? null,
                  pct: regAnswers[t.id]?.pct ?? null,
                },
              ])
            ),
          },
          data: {
            teoria: THEORY_QUIZ.map((q, i) => ({ q: q.q, respuesta: teoriaAnswers[i] ?? null, ok: teoriaAnswers[i] === q.answer })),
            material: MATERIAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: materialAnswers[i] ?? null, ok: materialAnswers[i] === q.answer })),
            procedimiento: P7_SCENES.map((s) => ({ escena: s.key, respuesta: sceneAnswers[s.key] ?? null, ok: sceneAnswers[s.key] === s.correct })),
            experimento: {
              erroresSeguridad: safetyErrorsRef.current,
              ecuacion: { respuesta: eqAnswer || null, ok: eqAnswer === eqOpts.options[eqOpts.answer] },
              tubos: P7_TUBES.map((t, i) => ({
                tubo: t.chem.n,
                vCus: t.chem.vCus,
                vNa: t.chem.vNa,
                pasosCompletados: tubeSteps[t.id] ?? 0,
                limitante: { respuesta: regAnswers[t.id]?.limitante ?? null, ok: (regAnswers[t.id]?.limitante ?? "") === regOpts[t.id].find((r) => r.key === "limitante")?.options[regOpts[t.id].find((r) => r.key === "limitante")!.answer] },
                teorico: { respuesta: regAnswers[t.id]?.teorico ?? null, ok: (regAnswers[t.id]?.teorico ?? "") === regOpts[t.id].find((r) => r.key === "teorico")?.options[regOpts[t.id].find((r) => r.key === "teorico")!.answer] },
                realMg: weighedIds[t.id] && eng ? eng.realMg[i] : null,
                pctRendimiento: weighedIds[t.id] && eng ? eng.pcts[i] : null,
                pctRegistrado: regAnswers[t.id]?.pct ?? null,
                pctOk: (() => {
                  const v = regAnswers[t.id]?.pct ?? "";
                  const pr = pctRegs?.[i];
                  return v !== "" && pr ? v === pr.options[pr.answer] : null;
                })(),
              })),
              gravimetria: {
                filtrados: P7_TUBES.filter((t) => filteredIds[t.id]).length,
                secados: dried ? 7 : 0,
                pesados: P7_TUBES.filter((t) => weighedIds[t.id]).length,
              },
            },
            quiz: FINAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: quizAnswers[i] ?? null, ok: quizAnswers[i] === q.answer })),
          },
        }),
      });
      const rd = (await res.json()) as { score?: number; error?: string };
      if (!res.ok) throw new Error(rd.error ?? "Error al guardar");
      telemetry("ATTEMPT_DONE", { score: rd.score ?? totalScore, tubos: `${P7_TUBES.filter((t) => (tubeSteps[t.id] ?? 0) === 3).length}/7` });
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
      (!experimentoDone && "D · Experimento (serie de 7 tubos + gravimetría + tabla)") ||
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

  const activeTube = P7_TUBES.find((t) => t.id === activeTubeId) as P7TubeSpec;
  const tDone = tubeSteps[activeTube.id] ?? 0;
  const currentStep = activeTube.steps[tDone];
  const nextFilterId = P7_TUBES.find((t) => !filteredIds[t.id] && (tubeSteps[t.id] ?? 0) === 3)?.id;
  const nextWeighIdx = P7_TUBES.findIndex((t) => filteredIds[t.id] && !weighedIds[t.id]);
  const regDoneCount =
    (eqAnswer !== "" ? 1 : 0) +
    P7_TUBES.reduce((a, t) => a + (regOpts[t.id] ?? []).filter((r) => (regAnswers[t.id]?.[r.key] ?? "") !== "").length, 0) +
    (pctRegs ? P7_TUBES.filter((t) => (regAnswers[t.id]?.pct ?? "") !== "").length : 0);
  const regTotal = 1 + 14 + 7; // ecuación + 7×(limitante+teórico) + 7×%R

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <LabRulesGate
        practiceNumber={7}
        practiceId={practice.id}
        title="Estequiometría y rendimiento de reacción"
        hazards={P7_HAZARDS}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-emerald-600" /> Práctica 7 · Estequiometría y rendimiento de reacción
          </h1>
          <p className="text-sm text-slate-500">
            Reactivo limitante · CuSO₄ + 2 NaOH → Cu(OH)₂↓ + Na₂SO₄ · % de rendimiento con la gravimetría del manual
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
          <TabsTrigger value="experimento" className="gap-1.5"><SectionBadge tab="experimento" />D · Experimento (7 tubos)</TabsTrigger>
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
                La estequiometría es el <strong>cálculo cuantitativo</strong> de una reacción: cuánto reacciona y cuánto se
                produce. En esta práctica la reacción <strong>CuSO₄ + 2 NaOH → Cu(OH)₂↓ + Na₂SO₄</strong> se estudia en una
                serie de <strong>7 tubos</strong> con 3 mL de sulfato cúprico 0.05 M fijos y sosa creciente de 1 a 7 mL: al
                comparar la <strong>altura del precipitado azul</strong> de Cu(OH)₂ y el color del sobrenadante descubrirás
                cuál es el <strong>reactivo limitante</strong> en cada tubo. Después <strong>filtrarás</strong> por papel,
                <strong> secarás en estufa a 105 °C</strong> y <strong>pesarás en la balanza analítica</strong> para obtener
                la masa real por diferencia y calcular el <strong>porcentaje de rendimiento</strong> frente al teórico.
              </p>
              <div className="rounded-lg bg-white border flex justify-center py-4">
                <MoleRoadArt className="w-full max-w-4xl" />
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
                  { k: "D", t: "Experimento · 7 tubos + gravimetría", p: "40 pts" },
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
                <CardTitle className="text-base flex items-center gap-2"><Atom className="h-4 w-4 text-sky-600" />Las leyes ponderales</CardTitle>
                <CardDescription>Proust y Dalton · el fundamento de todo cálculo estequiométrico</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <StoichLawsArt className="w-full max-w-xl" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Sparkles className="h-4 w-4 text-sky-600" />Reactivo limitante en esta práctica</CardTitle>
                <CardDescription>La proporción molar CuSO₄ : NaOH = 1 : 2 decide cuánto precipita</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <LimitingArt className="w-full max-w-xl" />
                </div>
                <p className="text-xs text-slate-500">
                  El <strong>reactivo limitante</strong> se consume primero y fija la cantidad máxima de Cu(OH)₂; el otro
                  queda <strong>en exceso</strong>. El color del sobrenadante lo delata: azul si sobra Cu²⁺, incoloro si sobra sosa.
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
                  explanation={QUIZ_WHY[7].theory[i]}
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
                <CardTitle className="text-sm flex items-center gap-2"><Scale className="h-4 w-4 text-emerald-600" />2 pipetas de 10 mL + perilla</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-52">
                  <PipetteArt className="h-48" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Una exclusiva para el CuSO₄ y otra para la sosa: jamás se comparten
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Filter className="h-4 w-4 text-emerald-600" />Embudo, papel filtro y varilla</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-52">
                  <FiltrationArt className="h-48" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  La filtración retiene el Cu(OH)₂; el papel se pesa antes y después
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Thermometer className="h-4 w-4 text-emerald-600" />Estufa y balanza analítica</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-52">
                  <OvenBalanceArt className="h-40" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Secado a 105 °C y pesada por diferencia con precisión de ±0.001 g
                </p>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><FlaskConical className="h-4 w-4 text-emerald-600" />La serie de la gradilla: resultado esperado</CardTitle>
              <CardDescription>7 tubos · 3 mL de CuSO₄ fijos · sosa creciente 1→7 mL</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="rounded-lg bg-white border flex justify-center py-3">
                <Rack7Art className="w-full max-w-3xl" />
              </div>
              <p className="text-xs text-slate-500">
                La <strong>regla</strong> del material sirve para medir la <strong>altura del precipitado</strong> en cada
                tubo: crece hasta el tubo 6 (punto estequiométrico) y se estanca en el 7 — evidencia visual del reactivo limitante.
              </p>
            </CardContent>
          </Card>
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Lista del manual</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-xs">
                <div className="rounded-lg border p-3 space-y-1.5">
                  <p className="font-semibold text-slate-700">Material</p>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>7 tubos de ensayo</li>
                    <li>1 gradilla</li>
                    <li>2 pipetas de 10 mL</li>
                    <li>1 perilla (propipeta)</li>
                    <li>Papel filtro</li>
                    <li>Regla</li>
                    <li>Balanza analítica</li>
                    <li>Estufa / horno</li>
                    <li>1 embudo</li>
                  </ul>
                </div>
                <div className="rounded-lg border p-3 space-y-1.5">
                  <p className="font-semibold text-slate-700">Reactivos</p>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>Solución de sulfato cúprico 0.05 M (CuSO₄)</li>
                    <li>Solución de sosa 0.05 M (NaOH)</li>
                    <li>Agua destilada</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Material y reactivos del manual</CardTitle>
                <CardDescription>{materialOk}/{MATERIAL_QUIZ.length} respuestas correctas · 3 pts c/u</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                {MATERIAL_QUIZ.map((q, i) => (
                  <QuizItem
                    key={i}
                    idKey={`m${i}`}
                    question={`${i + 1}. ${q.q}`}
                    options={q.options}
                    correctIndex={q.answer}
                    explanation={QUIZ_WHY[7].material[i]}
                    pts={3}
                    committed={materialAnswers[i] ?? null}
                    onCommit={(sel) => setMaterialAnswers((a) => ({ ...a, [i]: sel }))}
                  />
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ---------- C · PROCEDIMIENTO ---------- */}
        <TabsContent value="procedimiento" className="mt-4 space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><ListChecks className="h-4 w-4 text-emerald-600" />Técnica según el procedimiento del manual</CardTitle>
              <CardDescription>
                {escenasOk}/{P7_SCENES.length} escenas correctas · Clasifique cada paso y reciba la explicación
              </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {P7_SCENES.map((s) => {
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
                      <P7SceneArt scene={s.art} className="w-full" />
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
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><Scale className="h-4 w-4 text-emerald-600" />El % de rendimiento y sus pérdidas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg bg-white border flex justify-center py-3">
                <YieldArt className="w-full max-w-4xl" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- D · EXPERIMENTO (7 tubos + gravimetría) ---------- */}
        <TabsContent value="experimento" className="mt-4 space-y-6">
          <div className="flex flex-wrap gap-2">
            {P7_TUBES.map((t) => {
              const done = (tubeSteps[t.id] ?? 0) === t.steps.length;
              const active = t.id === activeTubeId;
              const regsDone = tubeRegsDone(t.id);
              return (
                <Button
                  key={t.id}
                  size="sm"
                  variant={active ? "default" : "outline"}
                  className={`gap-1.5 ${active ? "bg-emerald-600 hover:bg-emerald-500" : ""}`}
                  onClick={() => setActiveTubeId(t.id)}
                >
                  {regsDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
                  Tubo {t.chem.n} · 3+{t.chem.vNa} mL
                  <span className={`text-[10px] ${active ? "text-emerald-100" : "text-slate-400"}`}>{done ? "✓ pasos" : `${tubeSteps[t.id] ?? 0}/${t.steps.length}`}</span>
                </Button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-5 gap-6">
            <Card className="lg:col-span-3">
              <CardContent className="pt-4">
                <canvas ref={canvasRef} style={{ width: "100%" }} className="rounded-lg border bg-slate-100" />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 px-1 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-300 border border-sky-500 inline-block" />Cu(OH)₂ precipitado azul</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-200 inline-block" />sobrenadante azul = Cu²⁺ en exceso</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-100 border border-slate-300 inline-block" />sobrenadante incoloro = Cu²⁺ agotado</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-white border border-slate-400 inline-block" />papel filtro + muestra</span>
                </div>
                <div className="mt-2 rounded-lg border border-sky-200 bg-sky-50/70 p-3 space-y-1">
                  <p className="text-[11px] font-semibold text-sky-900 flex items-center gap-1.5">
                    <Calculator className="h-3.5 w-3.5" /> Pizarra de cálculo · Tubo {activeTube.chem.n} ({activeTube.chem.vCus} mL CuSO₄ + {activeTube.chem.vNa} mL sosa)
                  </p>
                  <p className="font-mono text-[11px] text-slate-700 leading-relaxed">
                    n(Cu²⁺) = 0.05 M × 3 mL = 0.15 mmol · n(OH⁻) = 0.05 M × {activeTube.chem.vNa} mL = {activeTube.chem.nNaMmol.toFixed(2)} mmol
                  </p>
                  <p className="font-mono text-[11px] text-slate-700 leading-relaxed">
                    n(Cu(OH)₂) = mín(0.15, {(activeTube.chem.nNaMmol / 2).toFixed(3)}) = {activeTube.chem.mmolProd.toFixed(3)} mmol × 97.56 g/mol = <strong className="text-sky-800">{fmtMg(activeTube.chem.mgTeorico)} mg teóricos</strong>
                  </p>
                  <p className="text-[11px] text-slate-500">La proporción molar 1 : 2 (CuSO₄ : NaOH) decide el reactivo limitante; la altura del precipitado azul en la bancada es la evidencia visual.</p>
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">{activeTube.title}</CardTitle>
                  <CardDescription className="italic">&laquo;Con ayuda de la pipeta ponga en cada tubo las cantidades de solución que se muestran en la tabla (NOTA: utilice una pipeta exclusivamente para cada solución). Agite los tubos de ensayo y deje reposar por 20 minutos.&raquo;</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ol className="text-xs text-slate-500 space-y-1 list-decimal list-inside">
                    {activeTube.steps.map((st, i) => (
                      <li key={st.key} className={i < tDone ? "text-emerald-600 line-through decoration-emerald-400" : ""}>
                        {st.label}
                      </li>
                    ))}
                  </ol>
                  {currentStep ? (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                        {jobActive ? <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" /> : <Play className="h-3.5 w-3.5" />}
                        Paso {tDone + 1} de {activeTube.steps.length}
                      </p>
                      <p className="text-[11px] text-slate-500 italic">{currentStep.quote}</p>
                      <Button size="sm" disabled={jobActive} onClick={() => startStep(activeTube.id, currentStep.key)} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                        <Play className="h-3.5 w-3.5" /> {currentStep.label}
                      </Button>
                      {currentStep.bait && (
                        <Button size="sm" variant="outline" disabled={jobActive} onClick={() => onBait(activeTube.id, currentStep.key, currentStep.bait!)} className="w-full border-red-300 text-red-700 hover:bg-red-50 gap-1.5">
                          <ShieldAlert className="h-3.5 w-3.5" /> {currentStep.bait.label}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 space-y-1">
                      <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Tubo {activeTube.chem.n} completado
                      </p>
                      <p className="text-[11px] text-slate-500">Registre el reactivo limitante y el teórico en la tabla de resultados (abajo). Altura del precipitado ≈ {fmtMg(activeTube.chem.mgTeorico)} mg.</p>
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

          {/* GRAVIMETRÍA */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><Scale className="h-4 w-4 text-emerald-600" />Gravimetría · «cantidad producida de Cu(OH)₂» (manual)</CardTitle>
              <CardDescription>Pesar papel → filtrar → estufa 105 °C → pesar por diferencia → % de rendimiento por tubo (registre cada uno en la tabla) · {P7_TUBES.filter((t) => filteredIds[t.id]).length}/7 filtrados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {P7_TUBES.map((t) => (
                  <Badge key={t.id} variant="outline" className={`text-[10px] ${weighedIds[t.id] ? "border-emerald-300 text-emerald-700 bg-emerald-50" : filteredIds[t.id] ? "border-sky-300 text-sky-700 bg-sky-50" : (tubeSteps[t.id] ?? 0) === 3 ? "border-amber-300 text-amber-700 bg-amber-50" : "text-slate-400"}`}>
                    T{t.chem.n}: {weighedIds[t.id] ? "pesado" : filteredIds[t.id] ? "filtrado" : (tubeSteps[t.id] ?? 0) === 3 ? "reposado" : "pendiente"}
                  </Badge>
                ))}
              </div>
              {!serieDone ? (
                <p className="text-xs text-slate-500 rounded-lg border bg-slate-50 p-3">
                  Complete los 3 pasos de los 7 tubos para habilitar la filtración. Mientras reposan, el manual pide ir contestando la tabla de resultados.
                </p>
              ) : !P7_TUBES.every((t) => filteredIds[t.id]) ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" disabled={jobActive} onClick={startFiltrar} className="gap-1.5 bg-sky-600 hover:bg-sky-500">
                    <Filter className="h-3.5 w-3.5" /> Filtrar tubo {TUBES[P7_TUBES.findIndex((t) => t.id === nextFilterId)]?.n ?? "?"} (papel ya pesado)
                  </Button>
                  <Button size="sm" variant="outline" disabled={jobActive} onClick={() => onGravBait(GRAVIMETRY_BAITS.filtrar)} className="border-red-300 text-red-700 hover:bg-red-50 gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5" /> {GRAVIMETRY_BAITS.filtrar.label}
                  </Button>
                </div>
              ) : !dried ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" disabled={jobActive} onClick={startEstufa} className="gap-1.5 bg-amber-600 hover:bg-amber-500">
                    <Thermometer className="h-3.5 w-3.5" /> Papeles a la estufa (105 °C, 20 min ×100)
                  </Button>
                  <Button size="sm" variant="outline" disabled={jobActive} onClick={() => onGravBait(GRAVIMETRY_BAITS.estufa)} className="border-red-300 text-red-700 hover:bg-red-50 gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5" /> {GRAVIMETRY_BAITS.estufa.label}
                  </Button>
                </div>
              ) : nextWeighIdx >= 0 ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" disabled={jobActive} onClick={startPesar} className="gap-1.5 bg-emerald-600 hover:bg-emerald-500">
                    <Scale className="h-3.5 w-3.5" /> Enfriar en desecador y pesar (tubo {TUBES[nextWeighIdx].n})
                  </Button>
                  <Button size="sm" variant="outline" disabled={jobActive} onClick={() => onGravBait(GRAVIMETRY_BAITS.pesar)} className="border-red-300 text-red-700 hover:bg-red-50 gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5" /> {GRAVIMETRY_BAITS.pesar.label}
                  </Button>
                </div>
              ) : (
                <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3">
                  <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Gravimetría completa — los 7 tubos pesados por diferencia
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">La tabla de resultados quedó con la masa real y el % de rendimiento de cada tubo.</p>
                </div>
              )}

              {/* lecturas de la balanza (pesada por diferencia) */}
              <div className="grid md:grid-cols-2 gap-3">
                {P7_TUBES.map((t, i) =>
                  weighedIds[t.id] && engine ? (
                    <div key={t.id} className={`rounded-lg border p-2.5 space-y-1.5 ${t.id === "t1" || t.id === "t6" ? "border-emerald-300 bg-emerald-50/40" : "border-slate-200 bg-slate-50"}`}>
                      <p className="text-xs font-semibold text-slate-800">
                        Tubo {t.chem.n} · papel {engine.papeles[i].toFixed(4)} g + muestra → <span className="font-mono">{(engine.papeles[i] + engine.realMg[i] / 1000).toFixed(4)} g</span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        masa seca = {(engine.papeles[i] + engine.realMg[i] / 1000).toFixed(4)} − {engine.papeles[i].toFixed(4)} = <strong className="text-emerald-700">{fmtMg(engine.realMg[i])} mg</strong> · teórico {fmtMg(t.chem.mgTeorico)} mg · registre el % de rendimiento del tubo {t.chem.n} en la tabla de abajo
                      </p>
                    </div>
                  ) : null
                )}
              </div>
            </CardContent>
          </Card>

          {/* ECUACIÓN BALANCEADA */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Reacción balanceada (paso 1 del manual) · {EQUATION_REGISTER.pts} pts</CardTitle>
              <CardDescription>«CuSO₄ + NaOH → Cu(OH)₂↓ + Na₂SO₄ — Balancee la ecuación química»</CardDescription>
            </CardHeader>
            <CardContent className="max-w-md space-y-2">
              <Select value={eqAnswer} onValueChange={setEq} disabled={eqCommitted}>
                <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Coeficientes correctos…" /></SelectTrigger>
                <SelectContent>
                  {eqOpts.options.map((opt, j) => (
                    <SelectItem key={j} value={opt} className="text-xs">{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {eqCommitted ? (
                <div className={`rounded-md border p-2 text-xs leading-snug ${eqAnswer === eqOpts.options[eqOpts.answer] ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900"}`}>
                  {eqAnswer === eqOpts.options[eqOpts.answer] ? (
                    <p className="font-semibold">✓ Correcto · +{EQUATION_REGISTER.pts} pts</p>
                  ) : (
                    <p><strong>✗ Incorrecta.</strong> La respuesta correcta es: <span className="font-semibold">{EQUATION_REGISTER.correct}</span> (0/{EQUATION_REGISTER.pts} pts)</p>
                  )}
                  <p className="opacity-90 mt-0.5"><strong>Retroalimentación:</strong> {EQUATION_REGISTER.feedback}</p>
                </div>
              ) : (
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 gap-1.5" disabled={!eqAnswer} onClick={commitEq}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Comprobar ecuación
                </Button>
              )}
            </CardContent>
          </Card>

          {/* TABLA DEL MANUAL */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Tabla del manual — complete cada tubo ({regDoneCount}/{regTotal} registros · {expScore}/40 pts)</CardTitle>
              <CardDescription>
                Las masas de CuSO₄ y NaOH (g) y la masa real se calculan automáticamente; registre el reactivo limitante y el Cu(OH)₂ teórico de cada tubo — el manual pide contestar la tabla mientras los tubos reposan — y, al pesar cada tubo, seleccione el cálculo correcto del % de rendimiento
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-xs">
                <thead>
                  <tr className="text-left text-slate-500 border-b">
                    <th className="py-2 pr-2">Tubo</th>
                    <th className="py-2 pr-2">CuSO₄ (g)</th>
                    <th className="py-2 pr-2">NaOH (g)</th>
                    <th className="py-2 pr-2">Reactivo limitante</th>
                    <th className="py-2 pr-2">Cu(OH)₂ teórico (g)</th>
                    <th className="py-2 pr-2">Cu(OH)₂ real (g)</th>
                    <th className="py-2 pr-2">% Rend.</th>
                    <th className="py-2">Registro</th>
                  </tr>
                </thead>
                <tbody>
                  {P7_TUBES.map((t) => {
                    const idx = t.chem.n - 1;
                    const limOpt = regOpts[t.id]?.find((r) => r.key === "limitante");
                    const teoOpt = regOpts[t.id]?.find((r) => r.key === "teorico");
                    const limOk = (regAnswers[t.id]?.limitante ?? "") === limOpt?.options[limOpt!.answer];
                    const teoOk = (regAnswers[t.id]?.teorico ?? "") === teoOpt?.options[teoOpt!.answer];
                    const pctOk = pctRegs?.[idx] ? (regAnswers[t.id]?.pct ?? "") === pctRegs[idx].options[pctRegs[idx].answer] : false;
                    const pctFilled = !!(regAnswers[t.id]?.pct ?? "");
                    return (
                      <tr key={t.id} className={`border-b align-top ${regCommitted[t.id] ? "bg-emerald-50/40" : ""}`}>
                        <td className="py-2 pr-2 font-bold text-slate-700">T{t.chem.n}<span className="block text-[10px] font-normal text-slate-400">3+{t.chem.vNa} mL</span></td>
                        <td className="py-2 pr-2 font-mono text-slate-600">{fmtG(t.chem.gCus)}</td>
                        <td className="py-2 pr-2 font-mono text-slate-600">{fmtG(t.chem.gNa)}</td>
                        <td className="py-2 pr-2 min-w-[210px]">
                          <Select value={regAnswers[t.id]?.limitante ?? ""} onValueChange={(v) => setRegister(t.id, "limitante", v)} disabled={regCommitted[t.id]}>
                            <SelectTrigger className="h-7 text-[11px]"><SelectValue placeholder="Seleccione…" /></SelectTrigger>
                            <SelectContent>
                              {(limOpt?.options ?? []).map((opt, j) => (
                                <SelectItem key={j} value={opt} className="text-[11px]">{opt}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {regCommitted[t.id] && limOpt && (
                            <p className={`text-[10px] mt-1 font-semibold ${limOk ? "text-emerald-600" : "text-red-600"}`}>
                              {limOk ? "✓ +2 pts" : "✗ 0/2 · correcto abajo"}
                            </p>
                          )}
                        </td>
                        <td className="py-2 pr-2 min-w-[215px]">
                          <Select value={regAnswers[t.id]?.teorico ?? ""} onValueChange={(v) => setRegister(t.id, "teorico", v)} disabled={regCommitted[t.id]}>
                            <SelectTrigger className="h-7 text-[11px]"><SelectValue placeholder="Seleccione…" /></SelectTrigger>
                            <SelectContent>
                              {(teoOpt?.options ?? []).map((opt, j) => (
                                <SelectItem key={j} value={opt} className="text-[11px]">{opt}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {regCommitted[t.id] && teoOpt && (
                            <p className={`text-[10px] mt-1 font-semibold ${teoOk ? "text-emerald-600" : "text-red-600"}`}>
                              {teoOk ? "✓ +2 pts" : "✗ 0/2 · correcto abajo"}
                            </p>
                          )}
                        </td>
                        <td className="py-2 pr-2 font-mono">
                          {weighedIds[t.id] && engine ? fmtG(engine.realMg[idx] / 1000) : <span className="text-slate-300">—</span>}
                        </td>
                        <td className="py-2 pr-2 min-w-[170px]">
                          {weighedIds[t.id] && engine && pctRegs?.[idx] ? (
                            <>
                              <Select value={regAnswers[t.id]?.pct ?? ""} onValueChange={(v) => setPct(t.id, v)} disabled={pctCommitted[t.id]}>
                                <SelectTrigger className="h-7 text-[10px]"><SelectValue placeholder="Seleccione el cálculo…" /></SelectTrigger>
                                <SelectContent>
                                  {pctRegs[idx].options.map((opt, j) => (
                                    <SelectItem key={j} value={opt} className="text-[10px]">{opt}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {pctCommitted[t.id] && (
                                <p className={`text-[10px] mt-1 font-semibold ${pctOk ? "text-emerald-600" : "text-red-600"}`}>
                                  {pctOk ? "✓ +1 pt" : "✗ 0/1 · correcto abajo"}
                                </p>
                              )}
                            </>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="py-2">
                          {!regCommitted[t.id] ? (
                            <Button size="sm" className="h-7 text-[11px] px-2 bg-emerald-600 hover:bg-emerald-500" disabled={!tubeRegsDone(t.id)} onClick={() => commitTube(t.id)}>
                              Comprobar
                            </Button>
                          ) : weighedIds[t.id] && pctRegs?.[idx] && !pctCommitted[t.id] ? (
                            <Button size="sm" variant="outline" className="h-7 text-[11px] px-2" disabled={!pctFilled} onClick={() => commitPct(t.id)}>
                              Comprobar %
                            </Button>
                          ) : (
                            <span className="text-[10px] text-emerald-700 font-semibold inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> {pctCommitted[t.id] || !pctRegs ? "Comprobado" : "% pendiente"}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="mt-3 space-y-1.5">
                {P7_TUBES.map((t, i) => {
                  if (!regCommitted[t.id]) return null;
                  const limOpt = regOpts[t.id]?.find((r) => r.key === "limitante");
                  const teoOpt = regOpts[t.id]?.find((r) => r.key === "teorico");
                  const limOk = (regAnswers[t.id]?.limitante ?? "") === limOpt?.options[limOpt!.answer];
                  const teoOk = (regAnswers[t.id]?.teorico ?? "") === teoOpt?.options[teoOpt!.answer];
                  return (
                    <div key={t.id} className="text-[11px] text-slate-600 rounded-md border border-slate-200 bg-slate-50 p-2">
                      <p>
                        <strong className="text-slate-700">T{t.chem.n} · limitante:</strong>{" "}
                        {limOk ? (
                          <span className="text-emerald-700 font-semibold">✓ correcto</span>
                        ) : (
                          <span className="text-red-700">✗ correcto: {limOpt?.options[limOpt!.answer]}</span>
                        )}
                        <span className="text-slate-500"> — {limOpt?.feedback}</span>
                      </p>
                      <p className="mt-1">
                        <strong className="text-slate-700">Teórico:</strong>{" "}
                        {teoOk ? (
                          <span className="text-emerald-700 font-semibold">✓ correcto</span>
                        ) : (
                          <span className="text-red-700">✗ correcto: {teoOpt?.options[teoOpt!.answer]}</span>
                        )}
                        <span className="text-slate-500"> — {teoOpt?.feedback}</span>
                      </p>
                      {weighedIds[t.id] && pctRegs?.[i] && pctCommitted[t.id] && regAnswers[t.id]?.pct ? (
                        <p className="mt-1">
                          <strong className="text-slate-700">% Rend.:</strong>{" "}
                          {regAnswers[t.id]?.pct === pctRegs[i].options[pctRegs[i].answer] ? (
                            <span className="text-emerald-700 font-semibold">✓ correcto</span>
                          ) : (
                            <span className="text-red-700">✗ correcto: {pctRegs[i].options[pctRegs[i].answer]}</span>
                          )}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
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
                  explanation={QUIZ_WHY[7].final[i]}
                  pts={2.5}
                  committed={quizAnswers[i] ?? null}
                  onCommit={(sel) => setQuizAnswers((a) => ({ ...a, [i]: sel }))}
                  practiceId={practice.id}
                  practiceNumber={7}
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
            placeholder="Describa los hallazgos de la serie: la sosa fue el limitante en los tubos 1-5, el tubo 6 fue el punto estequiométrico (0.30 mmol de OH⁻ para 0.15 mmol de Cu²⁺) y del tubo 7 el precipitado se estancó; el % de rendimiento quedó bajo 100 % por las pérdidas en la filtración y la ligera solubilidad del Cu(OH)₂…"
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

      <SocraticTutor practiceNumber={7} title="Estequiometría y rendimiento" sections={HINTS_P7} activeKey={activeTab} practiceId={practice.id} />
    </div>
  );
}
