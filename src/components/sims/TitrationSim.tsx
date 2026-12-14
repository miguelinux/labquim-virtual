"use client";

// ============================================================
// PRÁCTICA 6 — NEUTRALIZACIÓN ÁCIDO-BASE (VOLUMETRÍA)
// Taller integral basado en el manual oficial:
// Intro · A) Marco teórico (pH, neutralización, indicadores) ·
// B) Material y reactivos (bureta de 20 mL, soporte universal,
//   pinza para bureta, 3 Erlenmeyer de 250 mL) ·
// C) Técnica del procedimiento (6 escenas) ·
// D) Experimento: las 4 titulaciones del manual — a) HCl con
//   NaOH 0.1 M (por duplicado) · b) vinagre · c) refresco de
//   lima-limón y naranjada (10 mL). Bureta animada con llave de
//   paso, goteo físico, pH exacto por punto (fuerte/débil),
//   vire de indicador, curva de titulación en vivo y registro
//   de ecuaciones/concentraciones · E) Cuestionario MCQ.
// Puntaje total /100. Telemetría socrática vía apiFetch
// (EQUIP_STEP, SAFETY_ERROR, VIRE_REACHED, OVERSHOOT,
// REGISTRATION, ATTEMPT_DONE, TITRATION_DONE, SESSION_COMPLETE).
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Droplets,
  FlaskConical,
  Gauge,
  Hand,
  Play,
  Save,
  ShieldAlert,
  CheckCircle2,
  Eye,
  Info,
  Loader2,
  BookOpen,
  ListChecks,
  FileDown,
  CircleDot,
  Scale,
  ClipboardList,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import type { PracticeWithState } from "@/lib/types";
import { mulberry32, randRange } from "@/lib/rng";
import { apiFetch } from "@/lib/api";
import {
  SAMPLES,
  INDICATORS,
  buildSample,
  computePH,
  equivalenceVolume,
  indicatorRGB,
  vireState,
  endpointErrorPct,
  type AcidSample,
  type Indicator,
} from "@/lib/chemistry/titration";
import {
  PHScaleArt,
  NeutralizationArt,
  IndicatorsArt,
  BuretteSetupArt,
  TitrationCurveArt,
  P6SceneArt,
} from "@/components/sims/p6Art";
import {
  THEORY_QUIZ,
  MATERIAL_QUIZ,
  P6_SCENES,
  P6_TITRATIONS,
  FINAL_QUIZ,
  type P6Titration,
} from "@/components/sims/p6Data";
import { buildOptions } from "@/components/sims/p1Data";
import { LabRulesGate, SocraticTutor, QuizItem } from "@/components/sims/LearningTools";
import { QUIZ_WHY } from "@/components/sims/quizFeedback";
import { HINTS_P6 } from "@/components/sims/tutorHints";

const SCENE_OPTS = ["CORRECTO", "INCORRECTO"];

const P6_HAZARDS = [
  "La sosa (NaOH 0.1 M) es cáustica para los ojos: lentes de seguridad SIEMPRE; en caso de contacto enjuagar 15 min y avisar al profesor.",
  "HCl, vinagre y la naranjada se manejan en volúmenes pequeños, pero los enjuagues de bureta van al contenedor de residuos, no al drenaje.",
  "Lea el menisco de la bureta a la altura de los ojos y registre el volumen inicial antes de titulador.",
];

// Geometría del canvas (520×560)
const CW = 520;
const CH = 560;
const ROD_X = 46;
const BENCH_Y = 532;
const BX = 306; // eje de bureta y matraz
const B_TOP = 44;
const B_BOT = 350; // fin del tubo de la bureta
const B_TIP = 392; // punta de salida
const FLASK_NECK_TOP = 406;
const FLASK_NECK_BOT = 438;
const FLASK_BASE = 524;
const HALF_NECK = 17;
const HALF_BASE = 82;

interface Drop {
  y: number;
  r: number;
  vy: number;
}

const DROPPER_TIP = 396; // punta del gotero de indicador
const IND_X = BX - 8; // caída de las gotas de indicador (desviadas a la izquierda de la bureta)

/** Color de la muestra (alícuota) para chorros y niveles. */
function sampleLiquidRGB(sample: AcidSample, alpha: number): string {
  if (sample.id === "REFRESCO") return `rgba(253,230,138,${alpha})`;
  if (sample.id === "NARANJADA") return `rgba(254,215,170,${alpha})`;
  return `rgba(224,242,254,${alpha})`; // HCl / vinagre casi incoloros
}

/** PASO 1 animado: probeta de 100 mL inclinada vertiendo la alícuota al matraz. */
function drawProbetaPour(ctx: CanvasRenderingContext2D, u: number, sample: AcidSample) {
  const appear = Math.min(1, u / 0.16);
  const tilt = (16 + appear * 96) * (Math.PI / 180); // de casi vertical a vertiendo
  const cx = BX - 116;
  const cy = 318;
  ctx.save();
  ctx.globalAlpha = Math.min(1, u / 0.08);
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  const glass = ctx.createLinearGradient(-16, 0, 16, 0);
  glass.addColorStop(0, "rgba(169,215,239,0.65)");
  glass.addColorStop(0.5, "rgba(255,255,255,0.35)");
  glass.addColorStop(1, "rgba(140,200,232,0.65)");
  ctx.fillStyle = glass;
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-16, -46, 32, 84, 4);
  ctx.fill();
  ctx.stroke();
  // graduaciones
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1;
  for (let i = 1; i <= 5; i++) {
    const y = -46 + i * 13;
    ctx.beginPath();
    ctx.moveTo(-16, y);
    ctx.lineTo(-16 + (i % 2 === 0 ? 5 : 9), y);
    ctx.stroke();
  }
  // líquido restante (la probeta se vacía conforme u→1)
  const remain = Math.max(0, 1 - u);
  if (remain > 0.02) {
    ctx.fillStyle = sampleLiquidRGB(sample, 0.85);
    ctx.beginPath();
    ctx.roundRect(-13.4, -43.4 + (1 - remain) * 79, 26.8, remain * 79, 3);
    ctx.fill();
  }
  ctx.restore();

  // chorro de la alícuota hacia la boca del matraz
  if (u > 0.22 && u < 0.98) {
    const px = cx + Math.sin(tilt) * 46 + 2;
    const py = cy - Math.cos(tilt) * 46 + 6;
    ctx.strokeStyle = sampleLiquidRGB(sample, 0.92);
    ctx.lineWidth = 3.4 + Math.sin(u * 40) * 0.35;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo((px + BX - 3) / 2 + 8, (py + FLASK_NECK_TOP) / 2 + 14, BX - 3, FLASK_NECK_TOP + 2);
    ctx.stroke();
  }
}

/** PASO 2 animado: gotero de fenolftaleína inclinado hacia la boca del matraz. */
function drawDropper(ctx: CanvasRenderingContext2D, t: number) {
  const bob = Math.sin(t / 260) * 1.4;
  ctx.save();
  ctx.translate(BX - 38, 344 + bob);
  ctx.rotate(-0.5);
  // bulbo de hule
  ctx.fillStyle = "#9f1239";
  ctx.strokeStyle = "#4c0519";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // tubo de vidrio
  const glass = ctx.createLinearGradient(-5, 0, 5, 0);
  glass.addColorStop(0, "rgba(169,215,239,0.7)");
  glass.addColorStop(0.5, "rgba(255,255,255,0.4)");
  glass.addColorStop(1, "rgba(140,200,232,0.7)");
  ctx.fillStyle = glass;
  ctx.strokeStyle = "#334155";
  ctx.beginPath();
  ctx.roundRect(-4.5, 10, 9, 44, 3);
  ctx.fill();
  ctx.stroke();
  // fenolftaleína dentro del tubo
  ctx.fillStyle = "rgba(240,171,252,0.85)";
  ctx.beginPath();
  ctx.roundRect(-3.1, 20, 6.2, 30, 2);
  ctx.fill();
  // punta
  ctx.beginPath();
  ctx.moveTo(-4.5, 54);
  ctx.lineTo(4.5, 54);
  ctx.lineTo(1.4, 62);
  ctx.lineTo(-1.4, 62);
  ctx.closePath();
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.strokeStyle = "#334155";
  ctx.stroke();
  ctx.restore();
}

/** PASO 3 animado: vaso de precipitados con NaOH llenando la bureta (llave cerrada). */
function drawPourBeaker(ctx: CanvasRenderingContext2D, u: number) {
  const tilt = -(18 + Math.min(1, u / 0.2) * 88) * (Math.PI / 180);
  const cx = BX + 58;
  const cy = 26;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  const glass = ctx.createLinearGradient(-20, 0, 20, 0);
  glass.addColorStop(0, "rgba(169,215,239,0.65)");
  glass.addColorStop(0.5, "rgba(255,255,255,0.35)");
  glass.addColorStop(1, "rgba(140,200,232,0.65)");
  ctx.fillStyle = glass;
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.4;
  // vaso abierto (paredes + fondo redondeado)
  ctx.beginPath();
  ctx.moveTo(-20, -18);
  ctx.lineTo(-20, 16);
  ctx.quadraticCurveTo(-20, 22, -14, 22);
  ctx.lineTo(14, 22);
  ctx.quadraticCurveTo(20, 22, 20, 16);
  ctx.lineTo(20, -18);
  ctx.fill();
  ctx.stroke();
  // NaOH restante en el vaso
  const remain = Math.max(0.08, 1 - u * 0.92);
  ctx.fillStyle = "rgba(226,240,248,0.92)";
  ctx.beginPath();
  ctx.moveTo(-18, -16 + (1 - remain) * 34);
  ctx.lineTo(18, -16 + (1 - remain) * 34);
  ctx.lineTo(18, 20);
  ctx.lineTo(-18, 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // chorro de NaOH hacia la boca de la bureta
  if (u > 0.24 && u < 0.985) {
    const px = cx + Math.sin(tilt) * 18 - 12;
    const py = cy - Math.cos(tilt) * 18 + 4;
    ctx.strokeStyle = "rgba(186,230,253,0.92)";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo((px + BX) / 2 + 5, (py + B_TOP) / 2 + 2, BX, B_TOP + 7);
    ctx.stroke();
  }
}

interface AttemptRow {
  no: number;
  vEnd: number;
  vEq: number;
  errorPct: number;
  calcInput: number | null;
  calcCorrect: boolean;
}

type Phase = "PASOS" | "TITRATING" | "ANALYSIS";

interface SwirlPart {
  a: number;
  r: number;
  y: number;
  sp: number;
}

export default function TitrationSim({ practice }: { practice: PracticeWithState }) {
  const setView = useAppStore((s) => s.setView);
  const [session, setSession] = useState<{ id: string; seed: number } | null>(null);
  const [activeTab, setActiveTab] = useState("intro");

  // A · teoría — B · material — C · procedimiento — E · cuestionario
  const [teoriaAnswers, setTeoriaAnswers] = useState<Record<number, number>>({});
  const [materialAnswers, setMaterialAnswers] = useState<Record<number, number>>({});
  const [sceneAnswers, setSceneAnswers] = useState<Record<string, string>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // D · experimento — 4 titulaciones del manual
  const [activeTitId, setActiveTitId] = useState<string>("HCl");
  const [titSteps, setTitSteps] = useState<Record<string, number>>({});
  const [attempts, setAttempts] = useState<Record<string, AttemptRow[]>>({});
  const [regAnswers, setRegAnswers] = useState<Record<string, Record<string, string>>>({});
  const [regCommitted, setRegCommitted] = useState<Record<string, boolean>>({});
  const [calcInput, setCalcInput] = useState("");
  const [phase, setPhase] = useState<Phase>("PASOS");
  const [vb, setVb] = useState(0);
  const [pH, setPH] = useState(1);
  const [vire, setVire] = useState<"ACIDO" | "TRANSICION" | "VIRADO">("ACIDO");
  const [socratic, setSocratic] = useState<{ title: string; msg: string; danger?: boolean } | null>(null);
  const [jobActive, setJobActive] = useState(false);

  // indicador global de la sesión
  const [indicator, setIndicator] = useState<Indicator>(INDICATORS[0]);

  // cierre
  const [conclusions, setConclusions] = useState(practice.session?.conclusions ?? "");
  const [saving, setSaving] = useState(false);
  const lastSaveRef = useRef(Date.now());

  const safetyErrorsRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const curveRef = useRef<HTMLCanvasElement>(null);
  const jobRef = useRef<{ key: string; t0: number; ms: number } | null>(null);
  const attemptNoRef = useRef(0);
  const doneLoggedRef = useRef<Record<string, boolean>>({});
  const telemetryRef = useRef<(type: string, payload: Record<string, unknown>) => void>(() => {});

  // muestra estocástica por titulación (motor anti-plagio con semilla de sesión)
  const [sample, setSample] = useState<AcidSample | null>(null);
  const makeSample = useCallback((titId: string, seed: number) => {
    const spec = SAMPLES.find((s) => s.id === titId) ?? SAMPLES[0];
    const rng = mulberry32(seed ^ 0x9e3779b9 ^ titId.split("").reduce((a, c) => a + c.charCodeAt(0) * 31, 7));
    const conc = randRange(rng, spec.undilutedRange[0], spec.undilutedRange[1], 4);
    return buildSample(spec, conc);
  }, []);

  const activeTit = useMemo(
    () => P6_TITRATIONS.find((t) => t.id === activeTitId) as P6Titration,
    [activeTitId]
  );
  const stepsDone = titSteps[activeTitId] ?? 0;
  const titAttempts = attempts[activeTitId] ?? [];
  const vEq = useMemo(() => (sample ? equivalenceVolume(sample) : 0), [sample]);

  // Opciones de los registros con posición determinista (buildOptions)
  const regOpts = useMemo(() => {
    const map: Record<string, { key: string; label: string; options: string[]; answer: number; pts: number; feedback: string }[]> = {};
    let i = 0;
    for (const t of P6_TITRATIONS) {
      map[t.id] = t.registers.map((r) => {
        const options = buildOptions(r.correct, r.wrongs, i++, 4);
        return { ...r, options, answer: options.indexOf(r.correct) };
      });
    }
    return map;
  }, []);

  // Espejos para el bucle rAF (closures estables)
  const phaseRef = useRef<Phase>("PASOS");
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  const sampleRef = useRef<AcidSample | null>(null);
  useEffect(() => {
    sampleRef.current = sample;
  }, [sample]);
  const indicatorRef = useRef<Indicator>(INDICATORS[0]);
  useEffect(() => {
    indicatorRef.current = indicator;
  }, [indicator]);
  const vEqRef = useRef(0);
  useEffect(() => {
    vEqRef.current = vEq;
  }, [vEq]);
  const activeTitRef = useRef("HCl");
  useEffect(() => {
    activeTitRef.current = activeTitId;
  }, [activeTitId]);
  const attemptsCountRef = useRef<Record<string, number>>({});
  useEffect(() => {
    attemptsCountRef.current = Object.fromEntries(Object.entries(attempts).map(([k, v]) => [k, v.length]));
  }, [attempts]);

  const simRef = useRef({
    vb: 0,
    drip: "CLOSED" as "CLOSED" | "SLOW" | "FAST",
    lastDrop: 0,
    drops: [] as Drop[],
    swirl: 0,
    swirlParts: [] as SwirlPart[],
    points: [] as { v: number; ph: number }[],
    vireSeen: false,
    overshootLogged: false,
    safetyLogged: false,
    // preparación animada: alícuota vertida, tinte del indicador y carga de bureta
    prepAliquot: 0,
    prepInd: 0,
    prepFill: 0,
    indSpawned: 0,
    indDrops: [] as Drop[],
    indRipples: [] as { y: number; r: number; life: number }[],
    jobKey: "" as string,
    jobU: 0,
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
      else toast({ title: "Error", description: data.error, variant: "destructive" });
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

  // construir la muestra al cambiar de titulación (o al llegar la sesión)
  useEffect(() => {
    if (!session) return;
    setSample(makeSample(activeTitId, session.seed));
    resetSim();
    setPhase("PASOS");
    setCalcInput("");
    setSocratic(null);
  }, [session, activeTitId]);

  function resetSim() {
    jobRef.current = null;
    simRef.current = {
      vb: 0,
      drip: "CLOSED",
      lastDrop: 0,
      drops: [],
      swirl: 0,
      swirlParts: [],
      points: [],
      vireSeen: false,
      overshootLogged: false,
      safetyLogged: false,
      prepAliquot: 0,
      prepInd: 0,
      prepFill: 0,
      indSpawned: 0,
      indDrops: [],
      indRipples: [],
      jobKey: "",
      jobU: 0,
    };
    setVb(0);
    setJobActive(false);
  }

  // partículas de agitación (se crean una vez)
  useEffect(() => {
    const parts: SwirlPart[] = [];
    for (let i = 0; i < 14; i++) {
      parts.push({ a: Math.random() * Math.PI * 2, r: 8 + Math.random() * 52, y: 0.12 + Math.random() * 0.7, sp: 0.012 + Math.random() * 0.02 });
    }
    simRef.current.swirlParts = parts;
  }, []);

  // ---------- Pasos con job de animación ----------
  function startStep(key: string) {
    if (jobRef.current) return;
    const step = activeTit.steps.find((s) => s.key === key);
    if (!step) return;
    setSocratic(null);
    setJobActive(true);
    telemetry("EQUIP_STEP", { titulacion: activeTitId, step: key, ok: true });
    jobRef.current = { key, t0: performance.now(), ms: step.ms || 1600 };
  }

  function stepCompleted(key: string) {
    const idx = activeTit.steps.findIndex((s) => s.key === key);
    if (idx < 0) return;
    setTitSteps((prev) => ({ ...prev, [activeTitId]: Math.max(prev[activeTitId] ?? 0, idx + 1) }));
    setJobActive(false);
    if (key === "bureta") {
      toast({ title: "Bureta lista", description: "Llave cerrada, punta sin aire. Continúe con la titulación gota a gota." });
    }
  }

  function onBait(stepKey: string, bait: { label: string; kind: string; safety: boolean; msg: string }) {
    if (jobRef.current) return;
    if (bait.safety) {
      safetyErrorsRef.current += 1;
      telemetry("SAFETY_ERROR", { kind: bait.kind, titulacion: activeTitId, step: stepKey });
      toast({ title: "Error de seguridad", description: bait.msg, variant: "destructive" });
    } else {
      telemetry("EQUIP_STEP", { titulacion: activeTitId, step: stepKey, ok: false, desviacion: bait.kind });
      toast({ title: "Técnica incorrecta", description: bait.msg, variant: "destructive" });
    }
    setSocratic({ title: bait.safety ? "¡Riesgo detectado! Corrección socrática" : "Técnica incorrecta — corrección socrática", msg: bait.msg, danger: true });
  }

  // ---------- Bucle de simulación (solo en el apartado D) ----------
  useEffect(() => {
    if (activeTab !== "experimento" || !sample) return;
    let raf = 0;
    let lastSync = 0;
    const loop = (t: number) => {
      const S = simRef.current;
      const ph0 = sampleRef.current;

      // job de paso: cada paso de preparación se ANIMA en el canvas
      const job = jobRef.current;
      if (job) {
        const u = Math.min(1, (t - job.t0) / job.ms);
        S.jobKey = job.key;
        S.jobU = u;
        if (job.key === "aliquot") {
          // la alícuota crece dentro del matraz mientras la probeta vierte
          S.prepAliquot = u * (ph0?.aliquotMl ?? 20);
          if (u > 0.1) S.swirl = Math.max(S.swirl, 0.5);
        } else if (job.key === "gotas") {
          // el gotero libera 2 gotas; el tinte del indicador sube al caer cada una
          const want = (u > 0.18 ? 1 : 0) + (u > 0.55 ? 1 : 0);
          while (S.indSpawned < want) {
            S.indSpawned += 1;
            S.indDrops.push({ y: DROPPER_TIP + 3, r: 3.6, vy: 0.22 });
          }
        } else if (job.key === "bureta") {
          // la columna de NaOH asciende por la bureta (llave cerrada)
          S.prepFill = u;
        }
        if (u >= 1) {
          if (job.key === "aliquot") S.prepAliquot = ph0?.aliquotMl ?? 20;
          if (job.key === "gotas") S.prepInd = 1;
          if (job.key === "bureta") S.prepFill = 1;
          S.jobKey = "";
          S.jobU = 0;
          jobRef.current = null;
          stepCompleted(job.key);
        }
      }

      // goteo / chorro
      if (S.drip !== "CLOSED" && phaseRef.current === "TITRATING") {
        const interval = S.drip === "SLOW" ? 320 : 90;
        if (t - S.lastDrop > interval) {
          S.lastDrop = t;
          S.drops.push({ y: B_TIP + 2, r: 3.4, vy: 0.35 });
        }
      }
      const surfY = flaskSurfaceY(S.prepAliquot + S.vb);
      S.drops = S.drops.filter((d) => {
        d.vy += 0.32;
        d.y += d.vy;
        if (d.y >= surfY) {
          const dv = S.drip === "SLOW" ? 0.025 : 0.05;
          S.vb = Math.min(S.vb + dv, 26);
          S.swirl = 1;
          return false;
        }
        return true;
      });
      // física de caída de las gotas del gotero de indicador
      S.indDrops = S.indDrops.filter((d) => {
        d.vy += 0.3;
        d.y += d.vy;
        if (d.y >= surfY - 2) {
          S.prepInd = Math.min(1, S.prepInd + 0.5);
          S.swirl = Math.max(S.swirl, 0.7);
          S.indRipples.push({ y: surfY - 2, r: 3, life: 1 });
          return false;
        }
        return true;
      });
      // ondas rosas sobre la superficie al caer cada gota
      S.indRipples = S.indRipples.filter((r) => {
        r.r += 0.85;
        r.life -= 0.035;
        return r.life > 0;
      });
      S.swirl *= 0.965;

      if (ph0) {
        const ph = computePH(ph0, S.vb);
        if (S.points.length === 0 || S.vb > S.points[S.points.length - 1].v) {
          S.points.push({ v: S.vb, ph });
        }

        // detección de vire y eventos socráticos
        const st = vireState(indicatorRef.current, ph);
        if (st !== "ACIDO" && !S.vireSeen) {
          S.vireSeen = true;
          telemetryRef.current("VIRE_REACHED", { titulacion: activeTitRef.current, vb: S.vb.toFixed(2), ph: ph.toFixed(2) });
        }
        if (S.vireSeen && S.vb > vEqRef.current + 0.45 && !S.overshootLogged) {
          S.overshootLogged = true;
          telemetryRef.current("OVERSHOOT", { titulacion: activeTitRef.current, vb: S.vb.toFixed(2), vEq: vEqRef.current.toFixed(2) });
          setSocratic({
            title: "Has rebasado el vire",
            msg: "El color se intensificó por exceso de NaOH. En el laboratorio esto invalida la titulación: cerca del punto de equivalencia se cierra la llave y se titula gota a gota (o media gota).",
            danger: true,
          });
        }
        if (S.drip === "FAST" && S.vb > vEqRef.current - 1.0 && !S.safetyLogged) {
          S.safetyLogged = true;
          safetyErrorsRef.current += 1;
          telemetryRef.current("SAFETY_ERROR", { reason: "CHORRO_CERCA_VIRE", titulacion: activeTitRef.current, vb: S.vb.toFixed(2) });
          setSocratic({
            title: "Precaución: goteo rápido cerca del vire",
            msg: "Cuando el color empieza a tardarse en desaparecer, la titulación debe continuarse gota a gota. Un chorro grueso sobrepasa el punto final fácilmente.",
          });
        }

        drawScene(t, ph, ph0);
        drawCurve(ph0);

        // sincronizar React a 10 Hz
        if (t - lastSync > 100) {
          lastSync = t;
          setVb(Math.round(S.vb * 100) / 100);
          setPH(Math.round(ph * 100) / 100);
          setVire(st);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [activeTab, sample]);

  // ---------- Geometría ----------
  function buretteYFor(v: number): number {
    return B_TOP + 12 + (v / 20) * (B_BOT - B_TOP - 24);
  }

  function flaskSurfaceY(volMl: number): number {
    const v = Math.max(8, Math.min(volMl, 44));
    return FLASK_BASE - 12 - ((v - 8) / 36) * 66;
  }

  // ---------- Dibujo del montaje ----------
  function drawScene(t: number, ph: number, sample: AcidSample) {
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
    const S = simRef.current;
    const ind = indicatorRGB(indicatorRef.current, ph);

    // fondo + banca
    const bg = ctx.createLinearGradient(0, 0, 0, CH);
    bg.addColorStop(0, "#eef3f8");
    bg.addColorStop(1, "#dde6ee");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CW, CH);
    ctx.fillStyle = "#c7d3e0";
    ctx.fillRect(0, BENCH_Y, CW, CH - BENCH_Y);
    ctx.fillStyle = "#aebbcc";
    ctx.fillRect(0, BENCH_Y, CW, 5);

    // soporte universal
    const metal = ctx.createLinearGradient(ROD_X - 6, 0, ROD_X + 6, 0);
    metal.addColorStop(0, "#e2e8f0");
    metal.addColorStop(0.5, "#b8c4d2");
    metal.addColorStop(1, "#8493a6");
    ctx.fillStyle = metal;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(ROD_X - 5, 70, 10, BENCH_Y - 70, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(14, BENCH_Y - 12, 150, 14, 4);
    ctx.fill();
    ctx.stroke();

    // pinza para bureta
    ctx.fillStyle = metal;
    ctx.beginPath();
    ctx.roundRect(ROD_X + 4, 128, BX - 14 - (ROD_X + 4), 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d9a94e";
    ctx.beginPath();
    ctx.roundRect(BX - 26, 120, 14, 24, 4);
    ctx.fill();
    ctx.stroke();

    // ===== BURETA =====
    // tubo
    const glass = ctx.createLinearGradient(BX - 14, 0, BX + 14, 0);
    glass.addColorStop(0, "rgba(169,215,239,0.62)");
    glass.addColorStop(0.2, "rgba(255,255,255,0.2)");
    glass.addColorStop(0.8, "rgba(213,236,250,0.4)");
    glass.addColorStop(1, "rgba(140,200,232,0.62)");
    ctx.fillStyle = glass;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(BX - 13, B_TOP, 26, B_BOT - B_TOP, 3);
    ctx.fill();
    ctx.stroke();

    // columna de NaOH (volumen cargado por prepFill, menos lo ya entregado)
    const volRem = Math.max(0, Math.min(20, S.prepFill * 20 - S.vb));
    if (volRem > 0.05) {
      const liqTop = buretteYFor(20 - volRem);
      ctx.fillStyle = "rgba(226,240,248,0.9)";
      ctx.fillRect(BX - 11, liqTop, 22, B_BOT - liqTop - 2);
      // menisco
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(BX - 11, liqTop);
      ctx.quadraticCurveTo(BX, liqTop + 3.4, BX + 11, liqTop);
      ctx.stroke();
      ctx.fillStyle = "rgba(147,197,253,0.35)";
      ctx.beginPath();
      ctx.ellipse(BX, liqTop, 11, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // graduaciones 0–20
    ctx.fillStyle = "#334155";
    ctx.font = "9px system-ui, sans-serif";
    ctx.textAlign = "right";
    for (let v = 0; v <= 20; v += 1) {
      const y = buretteYFor(v);
      const major = v % 5 === 0;
      ctx.fillRect(BX + 13, y - 0.5, major ? 11 : 6, 1);
      if (major) ctx.fillText(String(v), BX + 28, y + 3);
    }
    ctx.textAlign = "left";
    ctx.fillStyle = "#0e7490";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillText("NaOH 0.1 M", BX - 96, B_TOP + 12);
    ctx.font = "9px system-ui, sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.fillText(
      S.prepFill < 0.999 ? `llenando… ${Math.round(S.prepFill * 100)} %` : `lectura: ${Math.min(S.vb, 20).toFixed(2)} mL`,
      BX - 96,
      B_TOP + 25
    );

    // llave de paso
    const open = S.drip !== "CLOSED";
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(BX - 12, B_BOT, 24, 15, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = open ? "#059669" : "#d9a94e";
    ctx.beginPath();
    ctx.roundRect(BX + 12, B_BOT + 4.5, 22, 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(BX + 34, B_BOT + 7.5, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = open ? "#065f46" : "#f5d99b";
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = open ? "#047857" : "#64748b";
    ctx.font = "bold 9px system-ui, sans-serif";
    ctx.fillText(open ? "llave abierta" : "llave cerrada", BX - 92, B_BOT + 10);

    // punta
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(BX - 5, B_BOT + 15);
    ctx.lineTo(BX + 5, B_BOT + 15);
    ctx.lineTo(BX + 1.7, B_TIP);
    ctx.lineTo(BX - 1.7, B_TIP);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // punta cebada (sin burbujas) cuando la bureta quedó llena
    if (S.prepFill >= 0.999) {
      ctx.fillStyle = "rgba(226,240,248,0.9)";
      ctx.beginPath();
      ctx.moveTo(BX - 4.4, B_BOT + 16);
      ctx.lineTo(BX + 4.4, B_BOT + 16);
      ctx.lineTo(BX + 1.2, B_TIP - 1);
      ctx.lineTo(BX - 1.2, B_TIP - 1);
      ctx.closePath();
      ctx.fill();
    }

    // chorro o gotas
    if (S.drip === "FAST" && phaseRef.current === "TITRATING") {
      const surfY = flaskSurfaceY(S.prepAliquot + S.vb);
      ctx.strokeStyle = "rgba(125,211,252,0.85)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(BX, B_TIP + 2);
      ctx.lineTo(BX, surfY - 1);
      ctx.stroke();
      ctx.strokeStyle = "rgba(186,230,253,0.9)";
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    for (const d of S.drops) {
      ctx.fillStyle = "rgba(125,211,252,0.9)";
      ctx.strokeStyle = "rgba(56,189,248,0.8)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(BX, d.y, d.r * 0.82, d.r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // ===== MATRAZ ERLENMEYER =====
    const fVol = S.prepAliquot + S.vb;
    const surf = flaskSurfaceY(fVol) + Math.sin(t / 240) * 2.4 * S.swirl;
    const flaskPath = () => {
      ctx.beginPath();
      ctx.moveTo(BX - HALF_NECK, FLASK_NECK_TOP);
      ctx.lineTo(BX - HALF_NECK, FLASK_NECK_BOT);
      ctx.lineTo(BX - HALF_BASE, FLASK_BASE);
      ctx.quadraticCurveTo(BX - HALF_BASE + 5, FLASK_BASE + 7, BX - HALF_BASE + 11, FLASK_BASE + 7);
      ctx.lineTo(BX + HALF_BASE - 11, FLASK_BASE + 7);
      ctx.quadraticCurveTo(BX + HALF_BASE - 5, FLASK_BASE + 7, BX + HALF_BASE, FLASK_BASE);
      ctx.lineTo(BX + HALF_NECK, FLASK_NECK_BOT);
      ctx.lineTo(BX + HALF_NECK, FLASK_NECK_TOP);
      ctx.closePath();
    };
    // sombra de contacto
    ctx.fillStyle = "rgba(30,41,59,0.14)";
    ctx.beginPath();
    ctx.ellipse(BX, FLASK_BASE + 10, HALF_BASE + 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // vidrio
    flaskPath();
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.stroke();
    // líquido (solo cuando hay alícuota vertida)
    ctx.save();
    flaskPath();
    ctx.clip();
    if (fVol > 0.6) {
      const baseFill =
        sample.id === "REFRESCO" ? "#fef9c3" : sample.id === "NARANJADA" ? "#ffedd5" : "#f1f5f9";
      ctx.fillStyle = baseFill;
      ctx.fillRect(BX - HALF_BASE - 4, surf, HALF_BASE * 2 + 8, FLASK_BASE - surf + 12);
      // color del indicador (aparece al caer las gotas de fenolftaleína)
      if (indicatorRef.current.id === "MO") {
        // anaranjado de metilo: rojo en ácido, amarillo en base
        let moRGB: [number, number, number];
        let moAlpha: number;
        if (ph < indicatorRef.current.low) {
          moRGB = indicatorRef.current.colorLow;
          moAlpha = 0.38;
        } else {
          moRGB = ind.rgb;
          moAlpha = Math.max(0.38, ind.alpha);
        }
        ctx.globalAlpha = moAlpha * S.prepInd;
        ctx.fillStyle = `rgb(${moRGB[0]},${moRGB[1]},${moRGB[2]})`;
        ctx.fillRect(BX - HALF_BASE - 4, surf, HALF_BASE * 2 + 8, FLASK_BASE - surf + 12);
        ctx.globalAlpha = 1;
      } else if (ind.alpha > 0) {
        ctx.globalAlpha = ind.alpha * S.prepInd;
        ctx.fillStyle = `rgb(${ind.rgb[0]},${ind.rgb[1]},${ind.rgb[2]})`;
        ctx.fillRect(BX - HALF_BASE - 4, surf, HALF_BASE * 2 + 8, FLASK_BASE - surf + 12);
        ctx.globalAlpha = 1;
      }
      // remolino de agitación
      if (S.swirl > 0.03 || phaseRef.current === "TITRATING") {
        for (const p of S.swirlParts) {
          p.a += p.sp * (0.4 + S.swirl * 2.2);
          const px = BX + Math.cos(p.a) * p.r * 0.85;
          const py = surf + 8 + p.y * (FLASK_BASE - surf - 6);
          ctx.strokeStyle = "rgba(255,255,255,0.55)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      // ondas en la superficie
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(BX, surf, HALF_BASE - 26, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    // contorno ya trazado; brillo
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(BX - HALF_BASE + 22, FLASK_BASE - 8);
    ctx.lineTo(BX - HALF_NECK + 5, FLASK_NECK_BOT + 4);
    ctx.stroke();

    // etiqueta de volumen y alícuota
    ctx.fillStyle = "#475569";
    ctx.font = "10px system-ui, sans-serif";
    if (fVol > 0.6) ctx.fillText(`V total ≈ ${fVol.toFixed(2)} mL`, BX + HALF_BASE + 10, FLASK_BASE - 14);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillText(
      S.prepAliquot > 0.05 ? `Alícuota: ${sample.aliquotMl} mL de ${sample.short}` : "Erlenmeyer 250 mL · vacío",
      BX - 150,
      FLASK_BASE - 2
    );
    // marca del vire persistente
    if (vireState(indicatorRef.current, ph) === "VIRADO") {
      ctx.fillStyle = "#be185d";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("¡vire persistente!", BX - 150, FLASK_BASE - 18);
    }

    // ===== ANIMACIONES DE PREPARACIÓN Y LEYENDA DEL PASO =====
    if (S.jobKey === "aliquot") drawProbetaPour(ctx, S.jobU, sample);
    if (S.jobKey === "gotas") drawDropper(ctx, t);
    if (S.jobKey === "bureta") drawPourBeaker(ctx, S.jobU);
    // gotas del gotero de indicador (delante del matraz, caen al cuello)
    for (const d of S.indDrops) {
      ctx.fillStyle = "rgba(240,171,252,0.95)";
      ctx.strokeStyle = "rgba(192,38,211,0.9)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(IND_X, d.y, d.r * 0.82, d.r * 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // ondas rosas al caer cada gota (visibles aunque el indicador siga incoloro en ácido)
    for (const r of S.indRipples) {
      ctx.strokeStyle = `rgba(236,72,153,${(0.65 * r.life).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(IND_X, r.y, r.r * 1.7, r.r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (S.jobKey) {
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 11px system-ui, sans-serif";
      const cap =
        S.jobKey === "aliquot"
          ? `Virtiendo alícuota… ${S.prepAliquot.toFixed(1)} mL`
          : S.jobKey === "gotas"
            ? "Añadiendo 2 gotas de fenolftaleína…"
            : `Llenando bureta con NaOH 0.1 M… ${Math.round(S.jobU * 100)} %`;
      ctx.fillText(cap, 16, 26);
    } else if (phaseRef.current === "PASOS" && S.prepFill >= 1 && S.prepInd >= 1) {
      ctx.fillStyle = "#047857";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("Montaje listo · abra la llave e inicie la titulación", 16, 26);
    }
  }

  // ---------- Curva de titulación ----------
  function drawCurve(sample: AcidSample) {
    const canvas = curveRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const W = 440;
    const H = 260;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const padL = 36;
    const padB = 30;
    const padT = 12;
    const padR = 12;
    const S = simRef.current;
    const xFor = (v: number) => padL + (v / 25) * (W - padL - padR);
    const yFor = (ph: number) => padT + (1 - ph / 14) * (H - padT - padB);

    // rejilla
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    for (let p = 0; p <= 14; p += 2) {
      ctx.beginPath();
      ctx.moveTo(padL, yFor(p));
      ctx.lineTo(W - padR, yFor(p));
      ctx.stroke();
    }
    for (let v = 0; v <= 25; v += 5) {
      ctx.beginPath();
      ctx.moveTo(xFor(v), padT);
      ctx.lineTo(xFor(v), H - padB);
      ctx.stroke();
    }

    // zona de transición del indicador
    const yLow = yFor(indicatorRef.current.high);
    const yHigh = yFor(indicatorRef.current.low);
    ctx.fillStyle = indicatorRef.current.id === "MO" ? "rgba(250,204,21,0.16)" : "rgba(236,72,153,0.12)";
    ctx.fillRect(padL, yLow, W - padL - padR, yHigh - yLow);

    // equivalencia teórica (revelada tras el 1er intento)
    if ((attemptsCountRef.current[activeTitRef.current] ?? 0) > 0) {
      ctx.strokeStyle = "#10b981";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(xFor(vEqRef.current), padT);
      ctx.lineTo(xFor(vEqRef.current), H - padB);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#047857";
      ctx.font = "bold 9px system-ui, sans-serif";
      ctx.fillText(`V eq = ${vEqRef.current.toFixed(2)} mL`, xFor(vEqRef.current) + 5, padT + 10);
    }

    // ejes
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(padL, padT, W - padL - padR, H - padT - padB);
    ctx.fillStyle = "#64748b";
    ctx.font = "9px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let v = 0; v <= 25; v += 5) ctx.fillText(String(v), xFor(v), H - 16);
    ctx.textAlign = "right";
    for (let p = 0; p <= 14; p += 2) ctx.fillText(String(p), padL - 5, yFor(p) + 3);
    ctx.textAlign = "left";
    ctx.fillText("pH", 8, padT + 8);
    ctx.fillText("V NaOH (mL)", W - 96, H - 4);
    ctx.textAlign = "left";

    // curva
    if (S.points.length > 1) {
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      let prev = S.points[0];
      ctx.moveTo(xFor(prev.v), yFor(prev.ph));
      for (const p of S.points) {
        if (p.v - prev.v >= 0.02 || p === S.points[S.points.length - 1]) {
          ctx.lineTo(xFor(p.v), yFor(p.ph));
          prev = p;
        }
      }
      ctx.stroke();
      // punto actual
      const last = S.points[S.points.length - 1];
      ctx.fillStyle = "#ec4899";
      ctx.beginPath();
      ctx.arc(xFor(last.v), yFor(last.ph), 3, 0, Math.PI * 2);
      ctx.fill();
    }
    void sample;
  }

  // ---------- Acciones del experimento ----------
  function startTitration() {
    if (!sample || jobRef.current) return;
    if (stepsDone < 3) {
      toast({ title: "Preparación incompleta", description: "Complete primero la alícuota, las gotas de indicador y el llenado de la bureta.", variant: "destructive" });
      return;
    }
    telemetry("EQUIP_STEP", { titulacion: activeTitId, step: "titular", ok: true });
    setSocratic(null);
    setPhase("TITRATING");
    simRef.current.points = [{ v: 0, ph: computePH(sample, 0) }];
  }

  function closeStopcock() {
    const S = simRef.current;
    S.drip = "CLOSED";
    const vEnd = Math.round(S.vb * 100) / 100;
    const err = endpointErrorPct(vEnd, vEq);
    setPhase("ANALYSIS");
    if (err > 1.5 && vEnd > vEq) {
      setSocratic({
        title: "Titulación sobrepasada",
        msg: `Cerró en ${vEnd.toFixed(2)} mL y el punto de equivalencia real es ${vEq.toFixed(2)} mL (error ${err.toFixed(1)}%). Registre el intento y repita acercándose lentamente al vire.`,
        danger: true,
      });
    } else if (err <= 0.8) {
      setSocratic({
        title: "¡Excelente técnica!",
        msg: `Error de ${err.toFixed(2)}% respecto al punto de equivalencia. Registre la concentración y realice el duplicado${activeTit.duplicate ? " (el manual lo exige para el inciso a)" : ""}.`,
      });
    }
    setVb(vEnd);
  }

  function registerAttempt() {
    if (!sample || !session) return;
    const vEnd = Math.round(simRef.current.vb * 100) / 100;
    if (vEnd <= 0) {
      toast({ title: "Sin volumen", description: "Cierre la llave con la titulación ya iniciada.", variant: "destructive" });
      return;
    }
    const err = endpointErrorPct(vEnd, vEq);
    const calc = parseFloat(calcInput);
    // [ácido] = Cb × V(NaOH) / V(alícuota)
    const trueConc = (sample.baseConc * vEnd) / sample.aliquotMl;
    const calcCorrect = !isNaN(calc) && Math.abs(calc - trueConc) / trueConc <= 0.02;
    const no = ++attemptNoRef.current;
    const row: AttemptRow = {
      no,
      vEnd,
      vEq,
      errorPct: Math.round(err * 100) / 100,
      calcInput: isNaN(calc) ? null : calc,
      calcCorrect,
    };
    setAttempts((a) => ({ ...a, [activeTitId]: [...(a[activeTitId] ?? []), row] }));
    setCalcInput("");

    const tecPts = err <= 2 ? 4 : err <= 6 ? 2 : 0;
    apiFetch(`/api/sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_ATTEMPT",
        attemptNo: no,
        score: tecPts + (calcCorrect ? 2 : 0), // solo informativo: el servidor recalifica
        scope: "partial",
        volumeUsed: vEnd,
        errorPct: row.errorPct,
        timeSpentMs: Date.now() - lastSaveRef.current,
        answers: {
          titulaciones: { [activeTitId]: { intentos: [{ vEnd, calcInput: row.calcInput }] } },
        },
        data: {
          titulacion: sample.id,
          inciso: activeTit.inciso,
          muestra: sample.name,
          muestraConc: sample.Ca,
          indicador: indicator.id,
          vEndMl: vEnd,
          vEqMl: Math.round(vEq * 10000) / 10000,
          errorPct: row.errorPct,
          calcInput: row.calcInput,
          calcCorrect,
          phAtEnd: pH,
        },
      }),
    }).catch(() => {});
    lastSaveRef.current = Date.now();
    telemetry("ATTEMPT_DONE", { titulacion: activeTitId, attemptNo: no, vEnd, errorPct: row.errorPct, calcCorrect });

    // preparar la siguiente titulación (duplicado o nueva alícuota):
    // la preparación vuelve a animarse para que el alumno repita la técnica completa
    resetSim();
    setTitSteps((prev) => ({ ...prev, [activeTitId]: 0 }));
    setPhase("PASOS");
    const req = activeTit.duplicate ? 2 : 1;
    if ((attempts[activeTitId]?.length ?? 0) + 1 < req) {
      setSocratic({
        title: "Duplicado requerido por el manual",
        msg: `El inciso ${activeTit.inciso} se hace por duplicado: prepare una nueva alícuota y repita la titulación para promediar los volúmenes.`,
      });
    } else {
      toast({
        title: `Intento ${no} registrado`,
        description: `V = ${vEnd.toFixed(2)} mL · error ${row.errorPct.toFixed(2)}% · técnica ${tecPts}/4 pts`,
      });
    }
  }

  function setRegister(regKey: string, val: string) {
    if (regCommitted[activeTitId]) return;
    setRegAnswers((prev) => ({ ...prev, [activeTitId]: { ...(prev[activeTitId] ?? {}), [regKey]: val } }));
  }

  function commitRegister() {
    const regs = regOpts[activeTitId] ?? [];
    if (regCommitted[activeTitId] || regs.length === 0) return;
    if (!regs.every((r) => (regAnswers[activeTitId]?.[r.key] ?? "") !== "")) return;
    setRegCommitted((prev) => ({ ...prev, [activeTitId]: true }));
    regs.forEach((r) => {
      const val = regAnswers[activeTitId]?.[r.key] ?? "";
      telemetry("REGISTRATION", { titulacion: activeTitId, register: r.key, ok: val === r.options[r.answer] });
    });
  }

  // ---------- Evaluación ----------
  const teoriaOk = useMemo(() => THEORY_QUIZ.filter((q, i) => teoriaAnswers[i] === q.answer).length, [teoriaAnswers]);
  const materialOk = useMemo(() => MATERIAL_QUIZ.filter((q, i) => materialAnswers[i] === q.answer).length, [materialAnswers]);
  const escenasOk = useMemo(() => P6_SCENES.filter((s) => sceneAnswers[s.key] === s.correct).length, [sceneAnswers]);
  const quizOk = useMemo(() => FINAL_QUIZ.filter((q, i) => quizAnswers[i] === q.answer).length, [quizAnswers]);

  function titTecPts(id: string): number {
    // La técnica se califica con el MEJOR intento: el duplicado permite
    // corregir un sobrepaso (así se trabaja en el laboratorio real).
    const list = attempts[id] ?? [];
    if (list.length === 0) return 0;
    const best = Math.min(...list.map((r) => r.errorPct));
    return best <= 2 ? 4 : best <= 6 ? 2 : 0;
  }
  function titCalcPts(id: string): number {
    const list = attempts[id] ?? [];
    if (list.length === 0) return 0;
    const okCount = list.filter((r) => r.calcCorrect).length;
    return okCount === list.length ? 2 : okCount > 0 ? 1 : 0;
  }
  function titRegPts(id: string): number {
    const regs = regOpts[id] ?? [];
    return regs.reduce((acc, r) => ((regAnswers[id]?.[r.key] ?? "") === r.options[r.answer] ? acc + r.pts : acc), 0);
  }
  const titPts = (id: string) => titTecPts(id) + titCalcPts(id) + titRegPts(id);
  const expScore = P6_TITRATIONS.reduce((a, t) => a + titPts(t.id), 0);
  const totalScore = Math.round(teoriaOk * 2.5 + materialOk * 3 + escenasOk * 2.5 + expScore + quizOk * 2.5);

  function titrationComplete(t: P6Titration): boolean {
    const req = t.duplicate ? 2 : 1;
    const regs = regOpts[t.id] ?? [];
    const regsDone = regs.every((r) => (regAnswers[t.id]?.[r.key] ?? "") !== "");
    return (attempts[t.id]?.length ?? 0) >= req && regsDone;
  }
  const teoriaDone = Object.keys(teoriaAnswers).length === THEORY_QUIZ.length;
  const materialDone = Object.keys(materialAnswers).length === MATERIAL_QUIZ.length;
  const escenasDone = Object.keys(sceneAnswers).length === P6_SCENES.length;
  const quizDone = Object.keys(quizAnswers).length === FINAL_QUIZ.length;
  const experimentoDone = P6_TITRATIONS.every(titrationComplete);
  const sectionDone: Record<string, boolean> = {
    teoria: teoriaDone,
    material: materialDone,
    procedimiento: escenasDone,
    experimento: experimentoDone,
    cuestionario: quizDone,
  };

  // TITRATION_DONE por titulación
  useEffect(() => {
    for (const t of P6_TITRATIONS) {
      if (titrationComplete(t) && !doneLoggedRef.current[t.id]) {
        doneLoggedRef.current[t.id] = true;
        telemetry("TITRATION_DONE", { titulacion: t.id, inciso: t.inciso, intentos: attempts[t.id]?.length ?? 0 });
        toast({ title: `Titulación ${t.inciso}) ${t.short} completa`, description: "Registros y volumen guardados." });
      }
    }
  }, [attempts, regAnswers]);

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
          attemptNo: ++attemptNoRef.current,
          score: totalScore, // solo informativo: el servidor recalifica
          timeSpentMs,
          answers: {
            teoria: teoriaAnswers,
            material: materialAnswers,
            escenas: sceneAnswers,
            quiz: quizAnswers,
            titulaciones: Object.fromEntries(
              P6_TITRATIONS.map((t) => [
                t.id,
                {
                  intentos: (attempts[t.id] ?? []).map((r) => ({ vEnd: r.vEnd, calcInput: r.calcInput })),
                  registros: regAnswers[t.id] ?? {},
                },
              ])
            ),
          },
          data: {
            teoria: THEORY_QUIZ.map((q, i) => ({ q: q.q, respuesta: teoriaAnswers[i] ?? null, ok: teoriaAnswers[i] === q.answer })),
            material: MATERIAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: materialAnswers[i] ?? null, ok: materialAnswers[i] === q.answer })),
            procedimiento: P6_SCENES.map((s) => ({ escena: s.key, respuesta: sceneAnswers[s.key] ?? null, ok: sceneAnswers[s.key] === s.correct })),
            experimento: {
              erroresSeguridad: safetyErrorsRef.current,
              titulaciones: P6_TITRATIONS.map((t) => ({
                titulacion: t.id,
                inciso: t.inciso,
                titulo: t.title,
                pasosCompletados: titSteps[t.id] ?? 0,
                de: t.steps.length,
                puntos: titPts(t.id),
                de2: 10,
                duplicado: t.duplicate,
                intentos: (attempts[t.id] ?? []).map((r) => ({
                  vEnd: r.vEnd,
                  vEq: Math.round(r.vEq * 10000) / 10000,
                  errorPct: r.errorPct,
                  calcInput: r.calcInput,
                  calcCorrect: r.calcCorrect,
                })),
                registros: (regOpts[t.id] ?? []).map((r) => ({
                  pregunta: r.label,
                  respuesta: regAnswers[t.id]?.[r.key] ?? null,
                  ok: (regAnswers[t.id]?.[r.key] ?? "") === r.options[r.answer],
                })),
              })),
            },
            quiz: FINAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: quizAnswers[i] ?? null, ok: quizAnswers[i] === q.answer })),
          },
        }),
      });
      const rd = (await res.json()) as { score?: number; error?: string };
      if (!res.ok) throw new Error(rd.error ?? "Error al guardar");
      telemetry("ATTEMPT_DONE", { score: rd.score ?? totalScore, cierre: "guardar resultados" });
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
      (!experimentoDone && "D · Experimento (4 titulaciones con sus registros)") ||
      (!quizDone && "E · Cuestionario");
    if (pendiente) {
      toast({ title: "Apartado pendiente", description: `Falta completar: ${pendiente}.`, variant: "destructive" });
      return;
    }
    if (!conclusions.trim()) {
      toast({ title: "Faltan conclusiones", description: "Escriba sus conclusiones antes de completar la práctica.", variant: "destructive" });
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

  // registro desbloqueado cuando hay al menos un intento
  const regUnlocked = titAttempts.length > 0;
  const currentStep = activeTit.steps[stepsDone];
  const avgV = titAttempts.length > 0 ? titAttempts.reduce((a, b) => a + b.vEnd, 0) / titAttempts.length : null;
  const wrongIndicator =
    sample?.type === "weak" && indicator.id === "MO"
      ? "El anaranjado de metilo vira a pH 3.1–4.4, muy por debajo del punto de equivalencia de un ácido débil (pH > 7). Se recomienda fenolftaleína."
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <LabRulesGate
        practiceNumber={6}
        practiceId={practice.id}
        title="Neutralización ácido-base (volumetría)"
        hazards={P6_HAZARDS}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Droplets className="h-5 w-5 text-emerald-600" /> Práctica 6 · Neutralización ácido-base (Volumetría)
          </h1>
          <p className="text-sm text-slate-500">
            Bureta de 20 mL · NaOH 0.1 M · HCl (duplicado), vinagre, refresco y naranjada — concentraciones únicas por sesión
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
          <TabsTrigger value="experimento" className="gap-1.5"><SectionBadge tab="experimento" />D · Experimento (4 titulaciones)</TabsTrigger>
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
                En esta práctica determinarás la <strong>acidez de sustancias de uso cotidiano</strong> por
                <strong> volumetría</strong>: con una bureta de 20 mL añadirás NaOH 0.1 M, gota a gota, sobre la alícuota
                de cada muestra (20 mL de HCl, 20 mL de vinagre y 10 mL de refresco de lima-limón y naranjada) hasta el
                <strong> vire</strong> de la fenolftaleína. Del volumen gastado calcularás la concentración del ácido con
                Ca = Cb·Vb/Va, y en el refresco y la naranjada reportarás la masa de <strong>ácido cítrico</strong>.
                El inciso a se realiza <strong>por duplicado</strong>, tal como lo pide el manual.
              </p>
              <div className="rounded-lg bg-white border flex justify-center py-4">
                <BuretteSetupArt className="w-full max-w-2xl" />
              </div>
              <Alert className="border-emerald-200 bg-emerald-50">
                <Info className="h-4 w-4 text-emerald-600" />
                <AlertTitle className="text-sm">Objetivos (manual)</AlertTitle>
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
                  { k: "D", t: "Experimento · 4 titulaciones", p: "40 pts" },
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
                <CardTitle className="text-base flex items-center gap-2"><Scale className="h-4 w-4 text-sky-600" />La escala de pH</CardTitle>
                <CardDescription>Con las sustancias de esta práctica</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <PHScaleArt className="w-full max-w-xl" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Droplets className="h-4 w-4 text-sky-600" />La neutralización a nivel iónico</CardTitle>
                <CardDescription>Ácido + base → sal + agua</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <NeutralizationArt className="w-full max-w-xl" />
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Eye className="h-4 w-4 text-sky-600" />Indicadores de pH</CardTitle>
                <CardDescription>Fenolftaleína y anaranjado de metilo con sus rangos</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <IndicatorsArt className="w-full max-w-xl" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Gauge className="h-4 w-4 text-sky-600" />Curva de titulación</CardTitle>
                <CardDescription>Ácido fuerte y ácido débil con NaOH: el salto de la equivalencia</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <TitrationCurveArt className="w-full max-w-xl" />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  En la equivalencia el pH salta de ≈4 a ≈10: cualquier indicador cuya zona de transición cruce ese salto
                  servirá. La fenolftaleína (8.2–10.0) es la adecuada; el anaranjado de metilo vira antes del salto.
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
                  explanation={QUIZ_WHY[6].theory[i]}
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
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><FlaskConical className="h-4 w-4 text-emerald-600" />Montaje de volumetría</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center py-3">
                  <BuretteSetupArt className="w-full max-w-sm" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Bureta de 20 mL en soporte universal con pinza especial, sobre el matraz Erlenmeyer
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Eye className="h-4 w-4 text-emerald-600" />Indicadores del manual</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center py-3">
                  <IndicatorsArt className="w-full max-w-sm" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Dos gotas de fenolftaleína revelan el vire con un rosa persistente
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Lista del manual</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-xs">
                <div className="rounded-lg border p-3 space-y-1.5">
                  <p className="font-semibold text-slate-700">Material</p>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>1 bureta de 20 mL</li>
                    <li>1 probeta de 100 mL</li>
                    <li>1 soporte universal</li>
                    <li>2 vasos de precipitados de 250 mL</li>
                    <li>3 matraces Erlenmeyer de 250 mL</li>
                    <li>1 pinza para bureta</li>
                  </ul>
                </div>
                <div className="rounded-lg border p-3 space-y-1.5">
                  <p className="font-semibold text-slate-700">Reactivos</p>
                  <ul className="list-disc list-inside space-y-1 text-slate-600">
                    <li>Fenolftaleína</li>
                    <li>Anaranjado de metilo</li>
                    <li>Solución de HCl (concentración a determinar)</li>
                    <li>Solución 0.1 M de NaOH</li>
                    <li>Leche</li>
                    <li>Vinagre</li>
                    <li>Jugo de naranja (naranjada)</li>
                    <li>Refresco de lima-limón</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><ClipboardList className="h-4 w-4 text-emerald-600" />Por qué este material</CardTitle>
                <CardDescription>La bureta entrega ±0.05 mL; la probeta solo mide volúmenes aproximados</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-slate-600 space-y-2 leading-relaxed">
                <p>
                  La <strong>bureta</strong> es el corazón de la volumetría: su llave de paso permite añadir la base
                  gota a gota y leer el volumen entregado con dos decimales. El <strong>soporte universal</strong> con
                  <strong> pinza para bureta</strong> la mantiene vertical y sobre la boca del matraz.
                </p>
                <p>
                  Los <strong>3 matraces Erlenmeyer</strong> corresponden a los incisos a, b y c: cada muestra en su
                  matraz, sin contaminación cruzada. La alícuota se mide con la <strong>probeta de 100 mL</strong> y el
                  matraz se agita en círculos durante toda la adición.
                </p>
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
                  explanation={QUIZ_WHY[6].material[i]}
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
                {escenasOk}/{P6_SCENES.length} escenas correctas · Clasifique cada paso y reciba la explicación
              </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {P6_SCENES.map((s) => {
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
                      <P6SceneArt scene={s.art} className="w-full" />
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

        {/* ---------- D · EXPERIMENTO (4 titulaciones) ---------- */}
        <TabsContent value="experimento" className="mt-4 space-y-6">
          <div className="flex flex-wrap gap-2">
            {P6_TITRATIONS.map((t) => {
              const done = titrationComplete(t);
              const active = t.id === activeTitId;
              return (
                <Button
                  key={t.id}
                  size="sm"
                  variant={active ? "default" : "outline"}
                  className={`gap-1.5 ${active ? "bg-emerald-600 hover:bg-emerald-500" : ""}`}
                  onClick={() => setActiveTitId(t.id)}
                >
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
                  {t.inciso}) {t.short}
                  {t.duplicate && <span className={`text-[10px] ${active ? "text-emerald-100" : "text-slate-400"}`}>· duplicado</span>}
                  <span className={`text-[10px] ${active ? "text-emerald-100" : "text-slate-400"}`}>{titPts(t.id)}/10</span>
                </Button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-5 gap-6">
            <Card className="lg:col-span-2">
              <CardContent className="pt-4">
                <canvas ref={canvasRef} style={{ width: "100%", maxWidth: 520 }} className="rounded-lg border bg-slate-100" />
                <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                  <div className="rounded-lg bg-slate-100 p-2">
                    <p className="text-[10px] text-slate-500 uppercase">V NaOH gastado</p>
                    <p className="text-lg font-bold text-slate-800">{vb.toFixed(2)} <span className="text-xs">mL</span></p>
                  </div>
                  <div className="rounded-lg bg-slate-100 p-2">
                    <p className="text-[10px] text-slate-500 uppercase">pH medido</p>
                    <p className="text-lg font-bold text-slate-800">{pH.toFixed(2)}</p>
                  </div>
                  <div className="rounded-lg bg-slate-100 p-2">
                    <p className="text-[10px] text-slate-500 uppercase">Estado del vire</p>
                    <p className={`text-sm font-bold ${vire === "VIRADO" ? "text-pink-600" : vire === "TRANSICION" ? "text-amber-600" : "text-slate-600"}`}>
                      {vire === "ACIDO" ? "Forma ácida" : vire === "TRANSICION" ? "Transición" : "VIRADO"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-3 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Inciso {activeTit.inciso}) {activeTit.title}</CardTitle>
                  <CardDescription className="italic">&laquo;{activeTit.manualText}&raquo;</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ol className="text-xs text-slate-500 space-y-1 list-decimal list-inside">
                    {activeTit.steps.map((st, i) => (
                      <li key={st.key} className={i < stepsDone ? "text-emerald-600 line-through decoration-emerald-400" : ""}>
                        {st.label}
                      </li>
                    ))}
                  </ol>
                  {currentStep && currentStep.key !== "titular" && (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                        {jobActive ? <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" /> : <Play className="h-3.5 w-3.5" />}
                        Paso {stepsDone + 1} de {activeTit.steps.length}
                      </p>
                      <p className="text-[11px] text-slate-500 italic">{currentStep.quote}</p>
                      <Button size="sm" disabled={jobActive} onClick={() => startStep(currentStep.key)} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                        <Play className="h-3.5 w-3.5" /> {currentStep.label}
                      </Button>
                      {currentStep.bait && (
                        <Button size="sm" variant="outline" disabled={jobActive} onClick={() => onBait(currentStep.key, currentStep.bait!)} className="w-full border-red-300 text-red-700 hover:bg-red-50 gap-1.5">
                          <ShieldAlert className="h-3.5 w-3.5" /> {currentStep.bait.label}
                        </Button>
                      )}
                    </div>
                  )}
                  {phase === "PASOS" && stepsDone >= 3 && (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                        <Play className="h-3.5 w-3.5" /> Todo listo · {activeTit.duplicate ? `titulación ${titAttempts.length + 1}${titAttempts.length === 0 ? "" : " (duplicado)"}` : "titulación"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Abra la llave y añada NaOH agitando el matraz; cierre al primer rosa persistente.
                      </p>
                      <Button onClick={startTitration} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                        <Play className="h-3.5 w-3.5" /> Iniciar titulación
                      </Button>
                    </div>
                  )}
                  {phase === "TITRATING" && (
                    <div className="rounded-lg border border-sky-300 bg-sky-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-sky-800 flex items-center gap-1.5">
                        <Hand className="h-3.5 w-3.5" /> Titulando — agite y observe el matraz
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 select-none"
                          onPointerDown={() => (simRef.current.drip = "SLOW")}
                          onPointerUp={() => (simRef.current.drip = "CLOSED")}
                          onPointerLeave={() => (simRef.current.drip = "CLOSED")}
                        >
                          <Droplets className="h-3.5 w-3.5 text-sky-500" /> Goteo lento (mantener)
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 select-none"
                          onPointerDown={() => (simRef.current.drip = "FAST")}
                          onPointerUp={() => (simRef.current.drip = "CLOSED")}
                          onPointerLeave={() => (simRef.current.drip = "CLOSED")}
                        >
                          <Droplets className="h-3.5 w-3.5 text-amber-500" /> Chorro (mantener)
                        </Button>
                        <Button size="sm" onClick={closeStopcock} className="bg-pink-600 hover:bg-pink-500 gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Cerrar llave — vire alcanzado
                        </Button>
                      </div>
                    </div>
                  )}
                  {phase === "ANALYSIS" && (
                    <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                        <Gauge className="h-3.5 w-3.5" /> Cálculo de la concentración
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        Ca = Cb × Vb / Va = 0.1 × {vb.toFixed(2)} / {sample?.aliquotMl ?? 20}
                      </p>
                      <div className="flex flex-col sm:flex-row items-end gap-2">
                        <div className="flex-1 space-y-1 w-full">
                          <Label className="text-xs">Su concentración calculada (M)</Label>
                          <Input
                            type="number"
                            step="0.0001"
                            placeholder="0.0925"
                            value={calcInput}
                            onChange={(e) => setCalcInput(e.target.value)}
                          />
                        </div>
                        <Button onClick={registerAttempt} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                          <Save className="h-3.5 w-3.5" /> Registrar titulación
                        </Button>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Tolerancia ±2%. El volumen del punto de equivalencia se revela en la curva tras registrar.
                      </p>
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

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Preparación y cálculo auxiliar</CardTitle>
                  <CardDescription>Muestra e indicador del inciso en curso</CardDescription>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Muestra ácida</Label>
                    <Select value={activeTitId} onValueChange={setActiveTitId}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {P6_TITRATIONS.map((t) => {
                          const spec = SAMPLES.find((s) => s.id === t.id);
                          return (
                            <SelectItem key={t.id} value={t.id}>
                              {t.inciso}) {spec?.short} — {t.title}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                    {sample?.dilution && (
                      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                        Vinagre comercial (~0.9 M) preparado con dilución {sample.dilution} para que el gasto quepa en la bureta de 20 mL.
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      Alícuota según el manual: <strong>{sample?.aliquotMl ?? 20} mL</strong>
                      {titAttempts.length > 0 && (
                        <> · [ácido] real de su sesión: {sample ? sample.Ca.toFixed(4) : "—"} M (el profesor puede verificarla con la semilla)</>
                      )}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Indicador</Label>
                    <Select
                      value={indicator.id}
                      onValueChange={(v) => setIndicator(INDICATORS.find((i) => i.id === v) ?? INDICATORS[0])}
                      disabled={phase === "TITRATING"}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {INDICATORS.map((i) => (
                          <SelectItem key={i.id} value={i.id}>
                            {i.name} (pH {i.low}–{i.high})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {wrongIndicator && (
                      <Alert className="border-amber-300 bg-amber-50">
                        <ShieldAlert className="h-4 w-4 text-amber-600" />
                        <AlertTitle className="text-sm text-amber-800">Evaluación socrática</AlertTitle>
                        <AlertDescription className="text-xs text-amber-700">{wrongIndicator}</AlertDescription>
                      </Alert>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* CURVA + REGISTROS */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Curva de titulación en vivo</CardTitle>
                <CardDescription>pH vs. volumen de NaOH — observe el salto brusco en la equivalencia</CardDescription>
              </CardHeader>
              <CardContent>
                <canvas ref={curveRef} style={{ width: "100%", maxWidth: 440 }} className="rounded-lg border bg-white" />
                {titAttempts.length > 0 && (
                  <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-emerald-500" /> Línea verde punteada: punto de equivalencia real de su sesión ({vEq.toFixed(2)} mL)
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Tabla de resultados {activeTit.duplicate && "(procedimiento por duplicado)"}</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>V gastado</TableHead>
                      <TableHead>[Ácido] calc.</TableHead>
                      <TableHead>Error</TableHead>
                      <TableHead>Técnica</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {titAttempts.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-sm text-slate-400 py-6">
                          Sin intentos registrados aún
                        </TableCell>
                      </TableRow>
                    )}
                    {titAttempts.map((a) => (
                      <TableRow key={a.no}>
                        <TableCell>{a.no}</TableCell>
                        <TableCell>{a.vEnd.toFixed(2)} mL</TableCell>
                        <TableCell>
                          {a.calcInput !== null ? `${a.calcInput.toFixed(4)} M ${a.calcCorrect ? "✓" : "✗"}` : "—"}
                        </TableCell>
                        <TableCell className={a.errorPct <= 2 ? "text-emerald-600" : a.errorPct <= 6 ? "text-amber-600" : "text-red-600"}>
                          {a.errorPct.toFixed(2)}%
                        </TableCell>
                        <TableCell className="font-semibold">{a.errorPct <= 2 ? "4/4" : a.errorPct <= 6 ? "2/4" : "0/4"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {titAttempts.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-lg bg-slate-100 p-2">
                      <p className="text-[10px] uppercase text-slate-500">V̄ promedio</p>
                      <p className="font-bold">{avgV?.toFixed(2)} mL</p>
                    </div>
                    <div className="rounded-lg bg-slate-100 p-2">
                      <p className="text-[10px] uppercase text-slate-500">Duplicado</p>
                      <p className="font-bold">{!activeTit.duplicate ? "No requerido" : titAttempts.length >= 2 ? "✓ Sí" : "Pendiente"}</p>
                    </div>
                    <div className="rounded-lg bg-emerald-50 p-2">
                      <p className="text-[10px] uppercase text-slate-500">Puntos del inciso</p>
                      <p className="font-bold text-emerald-700">{titPts(activeTitId)}/10</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* REGISTRO DE RESULTADOS */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                Registro de resultados — ecuaciones y concentraciones ({titRegPts(activeTitId)}/4 pts de registro · inciso {activeTit.inciso})
              </CardTitle>
              <CardDescription>Se desbloquea al registrar su primera titulación de este inciso; responde el CONTESTAR 1 del manual</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {(regOpts[activeTitId] ?? []).map((r) => {
                const val = regAnswers[activeTitId]?.[r.key] ?? "";
                const answered = val !== "";
                const ok = val === r.options[r.answer];
                const committedE = regCommitted[activeTitId] ?? false;
                return (
                  <div key={r.key} className="space-y-1">
                    <p className="text-xs font-mono font-semibold text-slate-700">{r.label}</p>
                    <Select value={val} onValueChange={(v) => setRegister(r.key, v)} disabled={!regUnlocked || committedE}>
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
                    {!regUnlocked && <p className="text-[11px] text-slate-400">Registre al menos una titulación para desbloquear.</p>}
                  </div>
                );
              })}
              {regUnlocked && !regCommitted[activeTitId] && (regOpts[activeTitId] ?? []).length > 0 && (
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-500 gap-1.5"
                  disabled={!(regOpts[activeTitId] ?? []).every((r) => (regAnswers[activeTitId]?.[r.key] ?? "") !== "")}
                  onClick={commitRegister}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Comprobar registro
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- E · CUESTIONARIO ---------- */}
        <TabsContent value="cuestionario" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Cuestionario final de opción múltiple</CardTitle>
              <CardDescription>{quizOk}/{FINAL_QUIZ.length} respuestas correctas · 2.5 pts c/u — responde el CONTESTAR del manual</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {FINAL_QUIZ.map((q, i) => (
                <QuizItem
                  key={i}
                  idKey={`q${i}`}
                  question={`${i + 1}. ${q.q}`}
                  options={q.options}
                  correctIndex={q.answer}
                  explanation={QUIZ_WHY[6].final[i]}
                  pts={2.5}
                  committed={quizAnswers[i] ?? null}
                  onCommit={(sel) => setQuizAnswers((a) => ({ ...a, [i]: sel }))}
                  practiceId={practice.id}
                  practiceNumber={6}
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
            placeholder="Describa el vire observado, las concentraciones determinadas (HCl por duplicado, vinagre, refresco y naranjada), la diferencia entre ácido fuerte y débil en la equivalencia, y el papel del indicador…"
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

      <SocraticTutor practiceNumber={6} title="Titulación ácido-base" sections={HINTS_P6} activeKey={activeTab} practiceId={practice.id} />
    </div>
  );
}
