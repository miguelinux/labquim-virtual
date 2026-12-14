"use client";

// ============================================================
// PRÁCTICA 4 — ENLACES QUÍMICOS Y CONDUCTIVIDAD ELÉCTRICA
// Taller integral basado en el manual oficial:
// Intro · A) Marco teórico (enlace iónico, covalente, metálico,
// puentes de H, conducción electrolítica) · B) Material y
// reactivos (aparato de conductividad, tubo en U, electrodos de
// grafito, pila de 9 V) · C) Técnica del procedimiento ·
// D) Experimento a) conductividad de 8 soluciones con foco
//    indicador (32 pts + 2 de técnica segura) ·
// E) Experimento b) ELECTRÓLISIS DEL NaCl en tubo en U con
//    fenolftaleína: migración iónica Na⁺/Cl⁻, electrones en los
//    cables, H₂:Cl₂ = 2:1, semi-reacciones y observaciones del
//    manual (apartado propio, 6 pts) ·
// F) Cuestionario MCQ. Puntaje total /100.
// Telemetría socrática vía apiFetch.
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
  Lightbulb,
  Zap,
  Droplets,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import type { PracticeWithState } from "@/lib/types";
import { apiFetch } from "@/lib/api";
import {
  IonicBondArt,
  CovalentBondArt,
  MetallicBondArt,
  HBridgeArt,
  ApparatusArt,
  TuboUArt,
  SolutionsShelfArt,
  P4SceneArt,
} from "@/components/sims/p4Art";
import {
  THEORY_QUIZ,
  MATERIAL_QUIZ,
  P4_SCENES,
  FINAL_QUIZ,
  P4_SOLUTIONS,
  LUMINOSITY_OPTIONS,
  BOND_OPTIONS,
  ELEC_QUESTIONS,
  type P4Solution,
  type Luminosity,
  type BondKind,
} from "@/components/sims/p4Data";
import { buildOptions } from "@/components/sims/p1Data";
import { LabRulesGate, SocraticTutor, QuizItem } from "@/components/sims/LearningTools";
import { QUIZ_WHY } from "@/components/sims/quizFeedback";
import { HINTS_P4 } from "@/components/sims/tutorHints";

const SCENE_OPTS = ["CORRECTO", "INCORRECTO"];

const P4_HAZARDS = [
  "La pila y los electrodos: conecte solo con terminales separadas; nunca junte los cables en la solución.",
  "En la electrólisis se produce gas cloro (Cl₂), irritante y tóxico: trabaje en zona ventilada y NUNCA lo huela directamente; perciba con la mano.",
  "HCl y NaOH son corrosivos: use lentes y bata; enjuague las terminales con agua destilada entre muestras.",
];

type PhaseA = "DESCONECTADO" | "CONECTADO" | "PROBANDO" | "REGISTRO";

interface SolutionRow {
  lumSel: Luminosity;
  lumOk: boolean;
  bondSel: BondKind;
  bondOk: boolean;
  rinsed: boolean;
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

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

/** Ion en migración dentro del tubo en U (parte b). */
interface Ion {
  x: number;
  y: number;
  vx: number;
  kind: "Na" | "Cl";
  born: number;
}

// Geometría compartida de la parte a (aparato + vaso)
const BENCH_Y = 330;
const DIP_Y = 292; // punta de electrodos sumergidos
const UP_Y = 168; // electrodos levantados
const LIQ_TOP = 250;
const DIP_MS = 2600; // duración de la inmersión antes del registro
const HAZARD_MS = 2300; // duración de la animación de cortocircuito

// Geometría del canvas de electrólisis · parte b (680×460)
const EB = {
  W: 680,
  H: 460,
  BENCH: 415,
  TOP: 110, // boca de los brazos
  AL: 154, // pared interior izquierda del brazo izquierdo
  AL2: 194, // divisor (vidrio entre brazos, lado izquierdo)
  AR: 296, // divisor (vidrio entre brazos, lado derecho)
  AR2: 336, // pared interior derecha del brazo derecho
  BEND_TOP: 318,
  BEND_BOT: 368,
  LIQ: 138, // nivel de la solución llena
  CATH: 174, // centro del electrodo del cátodo (−)
  ANO: 316, // centro del electrodo del ánodo (+)
  ROD_TOP: 70,
  ROD_TIP: 250,
  BX: 470, // pila de 9 V
  BY: 352,
  BW: 78,
  BH: 36,
} as const;

// Tendido de los cables (cátodo − negro · ánodo + rojo)
const WIRE_CAT = [
  { x: EB.CATH, y: EB.ROD_TOP },
  { x: EB.CATH, y: 40 },
  { x: 474, y: 40 },
  { x: 474, y: EB.BY },
];
const WIRE_ANO = [
  { x: EB.ANO, y: EB.ROD_TOP },
  { x: EB.ANO, y: 20 },
  { x: 544, y: 20 },
  { x: 544, y: EB.BY },
];

/** Cavidad interior del tubo en U (brazos + canal curvo inferior). */
function ebCavity(): Path2D {
  const p = new Path2D();
  p.rect(EB.AL, EB.TOP, EB.AL2 - EB.AL, EB.BEND_TOP - EB.TOP + 6);
  p.rect(EB.AR, EB.TOP, EB.AR2 - EB.AR, EB.BEND_TOP - EB.TOP + 6);
  p.moveTo(EB.AL - 4, EB.BEND_TOP - 22);
  p.lineTo(EB.AL - 4, EB.BEND_BOT - 26);
  p.quadraticCurveTo(EB.AL - 4, EB.BEND_BOT, EB.AL + 30, EB.BEND_BOT);
  p.lineTo(EB.AR2 - 34, EB.BEND_BOT);
  p.quadraticCurveTo(EB.AR2 + 4, EB.BEND_BOT, EB.AR2 + 4, EB.BEND_BOT - 26);
  p.lineTo(EB.AR2 + 4, EB.BEND_TOP - 22);
  p.closePath();
  return p;
}

/** Cuerpo de vidrio exterior del tubo en U. */
function ebGlass(): Path2D {
  const p = new Path2D();
  p.moveTo(EB.AL - 7, EB.TOP);
  p.lineTo(EB.AL - 7, EB.BEND_BOT - 22);
  p.quadraticCurveTo(EB.AL - 7, EB.BEND_BOT + 7, EB.AL + 34, EB.BEND_BOT + 7);
  p.lineTo(EB.AR2 - 38, EB.BEND_BOT + 7);
  p.quadraticCurveTo(EB.AR2 + 11, EB.BEND_BOT + 7, EB.AR2 + 11, EB.BEND_BOT - 22);
  p.lineTo(EB.AR2 + 11, EB.TOP);
  p.closePath();
  return p;
}

/** Punto sobre una polilínea en la fracción u ∈ [0,1] de su longitud. */
function polyPoint(pts: { x: number; y: number }[], u: number) {
  let total = 0;
  const segs: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    segs.push(d);
    total += d;
  }
  let target = Math.max(0, Math.min(1, u)) * total;
  for (let i = 1; i < pts.length; i++) {
    if (target <= segs[i - 1]) {
      const f = segs[i - 1] === 0 ? 0 : target / segs[i - 1];
      return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f };
    }
    target -= segs[i - 1];
  }
  return pts[pts.length - 1];
}

export default function ConductivitySim({ practice }: { practice: PracticeWithState }) {
  const setView = useAppStore((s) => s.setView);
  const [session, setSession] = useState<{ id: string; seed: number } | null>(null);
  const [activeTab, setActiveTab] = useState("intro");

  // A · teoría — B · material — C · procedimiento — E · cuestionario
  const [teoriaAnswers, setTeoriaAnswers] = useState<Record<number, number>>({});
  const [materialAnswers, setMaterialAnswers] = useState<Record<number, number>>({});
  const [sceneAnswers, setSceneAnswers] = useState<Record<string, string>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // D · parte a — conductividad de las 8 soluciones
  const [phaseA, setPhaseA] = useState<PhaseA>("DESCONECTADO");
  const [selectedId, setSelectedId] = useState<string>("");
  const [rows, setRows] = useState<Record<string, SolutionRow>>({});
  const [reg, setReg] = useState<{ lumSel?: Luminosity; bondSel?: BondKind }>({});
  const [rinsed, setRinsed] = useState(false); // terminales enjuagadas para la siguiente prueba
  const [socratic, setSocratic] = useState<{ title: string; msg: string; danger?: boolean } | null>(null);

  // D · parte b — electrólisis del NaCl en tubo en U (apartado E propio)
  const [fenolAdded, setFenolAdded] = useState(false);
  const [filled, setFilled] = useState(false);
  const [connected, setConnected] = useState(false);
  const [observed, setObserved] = useState(false); // tras ≥6 s de electrólisis en curso
  const [smell, setSmell] = useState<"OK" | "BAD" | null>(null);
  const [elecAnswers, setElecAnswers] = useState<Record<number, number>>({});

  // cierre
  const [conclusions, setConclusions] = useState(practice.session?.conclusions ?? "");
  const [saving, setSaving] = useState(false);
  const lastSaveRef = useRef(Date.now());

  const selected = P4_SOLUTIONS.find((s) => s.id === selectedId) ?? null;

  // Espejos para el bucle de animación (closure estable)
  const rowsRef = useRef<Record<string, SolutionRow>>({});
  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);
  const phaseARef = useRef<PhaseA>("DESCONECTADO");
  useEffect(() => {
    phaseARef.current = phaseA;
  }, [phaseA]);
  const selRef = useRef<P4Solution | null>(null);
  useEffect(() => {
    selRef.current = selected;
  }, [selected]);
  const joinedRef = useRef(false);
  const hazardRef = useRef(false);
  const rinsedRef = useRef(false);
  useEffect(() => {
    rinsedRef.current = rinsed;
  }, [rinsed]);
  const safetyErrorsRef = useRef(0);
  const testsDoneRef = useRef(0);
  const smellRef = useRef<"OK" | "BAD" | null>(null);
  useEffect(() => {
    smellRef.current = smell;
  }, [smell]);

  // Preguntas de electrólisis con opciones deterministas
  const elecQs = useMemo(
    () =>
      ELEC_QUESTIONS.map((q, i) => {
        const options = buildOptions(q.correct, q.wrongs, i, 4);
        return { ...q, options, answer: options.indexOf(q.correct) };
      }),
    []
  );

  const canvasARef = useRef<HTMLCanvasElement>(null);
  const canvasBRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef({
    t: 0,
    // parte a
    electrodeY: UP_Y,
    electrodeTarget: UP_Y,
    brightness: 0,
    brightnessTarget: 0,
    dipStart: 0,
    bubbles: [] as Bubble[],
    sparks: [] as Spark[],
    droplets: [] as Droplet[],
    flash: 0,
    shakeT: 0,
    // parte b
    levelY: 325,
    levelTarget: 325,
    dropT: -1, // -1 = inactivo; animación de las 2 gotas de fenolftaleína
    dropStart: 0,
    connectT0: 0,
    gasLevel: 0,
    ebubbles: [] as Bubble[],
    ions: [] as Ion[],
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

  // ---------- Bucle de animación (solo en el apartado D) ----------
  useEffect(() => {
    if (activeTab !== "experimento" && activeTab !== "electrolisis") return;
    let raf = 0;
    const loop = (t: number) => {
      animRef.current.t = t;
      const A = animRef.current;

      // ---- parte a ----
      A.electrodeY += (A.electrodeTarget - A.electrodeY) * 0.07;
      A.brightness += (A.brightnessTarget - A.brightness) * 0.06;
      if (A.flash > 0) A.flash = Math.max(0, A.flash - 0.032);
      if (A.shakeT > 0) A.shakeT -= 1;

      const dipped = A.electrodeY > UP_Y + 100;
      const sol = selRef.current;
      const conducting = !!sol?.conducts && !joinedRef.current;

      if (phaseARef.current === "PROBANDO" && A.dipStart > 0) {
        const el = t - A.dipStart;
        if (dipped) {
          // burbujas de electrólisis en las puntas si la solución conduce
          if (conducting && Math.random() < 0.42) {
            const rx = joinedRef.current ? 420 : Math.random() < 0.5 ? 406 : 434;
            A.bubbles.push({ x: rx + (Math.random() * 5 - 2.5), y: A.electrodeY - 3, r: 1.1 + Math.random() * 1.7, v: 0.6 + Math.random() * 0.7, w: Math.random() * Math.PI * 2 });
          }
          if (hazardRef.current && el > 900 && A.flash < 0.15) {
            // cortocircuito al llegar al fondo con los cables juntados
            A.flash = 1;
            A.shakeT = 16;
            for (let i = 0; i < 12; i++) {
              const a = Math.random() * Math.PI * 2;
              A.sparks.push({ x: 420, y: A.electrodeY - 4, vx: Math.cos(a) * (1.4 + Math.random() * 2.2), vy: Math.sin(a) * (1.4 + Math.random() * 2.2) - 0.6, life: 22 + Math.random() * 12, maxLife: 34 });
            }
            A.brightnessTarget = 0;
          }
        }
        if (!hazardRef.current && el >= DIP_MS) {
          setPhaseA("REGISTRO");
          A.dipStart = 0;
        } else if (hazardRef.current && el >= HAZARD_MS) {
          hazardRef.current = false;
          joinedRef.current = false;
          A.electrodeTarget = UP_Y;
          A.brightnessTarget = 0;
          A.dipStart = 0;
          setPhaseA("CONECTADO");
        }
      }
      A.bubbles = A.bubbles.filter((b) => {
        b.y -= b.v;
        b.w += 0.12;
        b.x += Math.sin(b.w) * 0.35;
        return b.y > LIQ_TOP + 3;
      });
      A.sparks = A.sparks.filter((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.08;
        s.life -= 1;
        return s.life > 0;
      });
      A.droplets = A.droplets.filter((d) => {
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.14;
        d.life -= 1;
        return d.life > 0 && d.y < 320;
      });

      // ---- parte b — electrólisis del NaCl (tubo en U) ----
      A.levelY += (A.levelTarget - A.levelY) * 0.045;
      const prog = A.connectT0 > 0 ? Math.min(1, (t - A.connectT0) / 14000) : 0;
      if (A.connectT0 > 0) {
        A.gasLevel = Math.min(1, prog * 1.25);
        // H₂ en el cátodo (el doble, por estequiometría) y Cl₂ en el ánodo
        if (Math.random() < 0.5) A.ebubbles.push({ x: EB.CATH + (Math.random() * 9 - 4.5), y: 246, r: 1.2 + Math.random() * 1.9, v: 0.85 + Math.random() * 0.7, w: Math.random() * Math.PI * 2 });
        if (Math.random() < 0.25) A.ebubbles.push({ x: EB.ANO + (Math.random() * 9 - 4.5), y: 246, r: 0.9 + Math.random() * 1.5, v: 0.6 + Math.random() * 0.5, w: Math.random() * Math.PI * 2 });
        // migración de iones: Na⁺ hacia el cátodo (−) y Cl⁻ hacia el ánodo (+)
        if (A.ions.length < 46 && Math.random() < 0.3) {
          const inBend = Math.random() < 0.62;
          const isNa = Math.random() < 0.5;
          const x = inBend ? 168 + Math.random() * 150 : isNa ? EB.AR + 6 + Math.random() * 30 : EB.AL + 6 + Math.random() * 30;
          const y = inBend ? 326 + Math.random() * 36 : 150 + Math.random() * 158;
          if (isNa) A.ions.push({ x, y, vx: -(0.34 + Math.random() * 0.3), kind: "Na", born: t });
          else A.ions.push({ x, y, vx: 0.3 + Math.random() * 0.28, kind: "Cl", born: t });
        }
      }
      A.ebubbles = A.ebubbles.filter((b) => {
        b.y -= b.v;
        b.w += 0.11;
        b.x += Math.sin(b.w) * 0.3;
        return b.y > A.levelY + 4;
      });
      A.ions = A.ions.filter((ion) => {
        ion.x += ion.vx;
        // dentro del brazo ascienden hacia la superficie
        if (ion.y > EB.BEND_TOP && (ion.x < EB.AL2 || ion.x > EB.AR)) ion.y -= 0.16;
        return (
          t - ion.born < 14000 &&
          ion.y > A.levelY + 8 &&
          ion.x > EB.AL - 6 &&
          ion.x < EB.AR2 + 6 &&
          !(ion.x > EB.AL2 && ion.x < EB.AR && ion.y < EB.BEND_TOP)
        );
      });

      if (activeTab === "experimento") drawA(t);
      else drawB(t);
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

  // ---------- Acciones · parte a ----------
  function connectApparatus(ok: boolean) {
    if (ok) {
      setPhaseA("CONECTADO");
      telemetry("EQUIP_STEP", { step: "conectar", ok: true });
      setSocratic({
        title: "Aparato conectado (paso 3)",
        msg: "Terminales descubiertas y separadas, sin tocar objetos metálicos. Ahora puede probar cada solución: la prueba es positiva si el foco enciende.",
      });
    } else {
      safetyErrorsRef.current += 1;
      telemetry("SAFETY_ERROR", { kind: "conexion-corta" });
      const A = animRef.current;
      A.flash = 1;
      A.shakeT = 14;
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI * 2;
        A.sparks.push({ x: 150, y: 290, vx: Math.cos(a) * (1.2 + Math.random() * 2), vy: Math.sin(a) * (1.2 + Math.random() * 2) - 0.5, life: 20 + Math.random() * 10, maxLife: 30 });
      }
      toast({ title: "Cortocircuito", description: "Las terminales tocándose anulan la prueba del foco.", variant: "destructive" });
      setSocratic({
        title: "¡Cortocircuito! (paso 3 del manual)",
        msg: "Las terminales descubiertas deben quedar SEPARADAS y sin tocar objetos metálicos antes de conectar. Si se tocan, la corriente pasa directo y el foco no indica la conducción.",
        danger: true,
      });
    }
  }

  function dipTerminals(joined: boolean) {
    if (!selected) return;
    if (phaseA !== "CONECTADO") return;
    if (rows[selected.id]) {
      toast({ title: "Solución ya registrada", description: `${selected.name} ya está en la tabla de resultados.`, variant: "destructive" });
      return;
    }
    if (!joined && testsDoneRef.current > 0 && !rinsedRef.current) {
      telemetry("CONTAMINATION", { nextSolution: selected.name, rinsed: false });
      setSocratic({
        title: "Terminales contaminadas (paso 4 del manual)",
        msg: "No limpió las terminales después de la prueba anterior: arrastraría iones y falsearía la medición. Enjuague las terminales con agua destilada antes de continuar.",
        danger: true,
      });
      return;
    }
    const A = animRef.current;
    joinedRef.current = joined;
    hazardRef.current = joined;
    A.dipStart = animRef.current.t;
    A.electrodeTarget = DIP_Y;
    A.brightnessTarget = joined ? 0 : selected.conducts ? 1 : 0;
    if (joined) {
      safetyErrorsRef.current += 1;
      telemetry("SAFETY_ERROR", { kind: "cables-juntos", solution: selected.name });
      setSocratic({
        title: "¡Cables juntados en la solución! (paso 4)",
        msg: "Si los cables se tocan dentro del vaso, la corriente pasa de un cable al otro sin cruzar la solución: el foco no refleja la conductividad real. Introdúzcalas separadas.",
        danger: true,
      });
    } else {
      telemetry("OBSERVATION", { solution: selected.name, vaso: selected.n, rinsed: rinsedRef.current });
      setReg({});
      setSocratic({
        title: `Probando: ${selected.name} (vaso ${selected.n})`,
        msg: selected.conducts
          ? "Observe el foco y el burbujeo en los electrodos: la corriente está cruzando la solución por los iones móviles."
          : "Observe el foco: sin iones móviles la corriente no cruza la solución y el foco permanece apagado.",
      });
    }
    setPhaseA("PROBANDO");
  }

  function answerReg(field: "lum" | "bond", sel: string) {
    if (!selected || phaseA !== "REGISTRO") return;
    const sol = selected;
    if (field === "lum") {
      const ok = sel === sol.conduction;
      telemetry(ok ? "QUIZ_RIGHT" : "QUIZ_WRONG", { field: "luminosidad", solution: sol.id, choice: sel });
      setReg((r) => ({ ...r, lumSel: sel as Luminosity }));
      if (ok) toast({ title: "Luminosidad correcta", description: `${sol.name}: conducción ${sol.conduction}` });
      return;
    }
    const ok = sel === sol.bond;
    telemetry(ok ? "QUIZ_RIGHT" : "QUIZ_WRONG", { field: "enlace", solution: sol.id, choice: sel });
    const lumSel = reg.lumSel;
    if (!lumSel) return;
    const row: SolutionRow = {
      lumSel,
      lumOk: lumSel === sol.conduction,
      bondSel: sel as BondKind,
      bondOk: ok,
      rinsed: rinsedRef.current,
    };
    setRows((prev) => ({ ...prev, [sol.id]: row }));
    testsDoneRef.current += 1;
    setRinsed(false);
    rinsedRef.current = false;
    telemetry("ATTEMPT_DONE", { solution: sol.id, lumOk: row.lumOk, bondOk: ok });
    // levantar electrodos y apagar foco
    const A = animRef.current;
    A.electrodeTarget = UP_Y;
    A.brightnessTarget = 0;
    setPhaseA("CONECTADO");
    setSocratic({
      title: `Vaso ${sol.n} registrado`,
      msg: `${sol.name}: ${sol.note}. Enjuague las terminales antes de la siguiente prueba.`,
    });
  }

  function rinseTerminals() {
    setRinsed(true);
    rinsedRef.current = true;
    telemetry("RINSE", { afterTests: testsDoneRef.current });
    setSocratic({
      title: "Terminales enjuagadas",
      msg: "Enjuague con agua destilada y seque suavemente: las siguientes mediciones no arrastrarán iones de la solución anterior.",
    });
  }

  // ---------- Acciones · parte b ----------
  function addPhenolphthalein() {
    if (fenolAdded) return;
    const A = animRef.current;
    A.dropT = 0;
    A.dropStart = animRef.current.t;
    setFenolAdded(true);
    telemetry("EQUIP_STEP", { step: "fenolftaleina", gotas: 2 });
    setSocratic({
      title: "2 gotas de fenolftaleína (parte b · paso 1)",
      msg: "La solución de NaCl con fenolftaleína permanece incolora. El indicador revelará el NaOH que se forme en el cátodo virando a rosa.",
    });
  }

  function fillTube() {
    if (filled || !fenolAdded) return;
    animRef.current.levelTarget = EB.LIQ;
    setFilled(true);
    telemetry("EQUIP_STEP", { step: "llenar-tubo-u" });
    setSocratic({
      title: "Tubo en U lleno (parte b · paso 2)",
      msg: "Conecte los grafitos a la pila de 9 V con las pinzas de caimán e introdúzcalos en cada extremo del tubo.",
    });
  }

  function connectElec() {
    if (connected || !filled) return;
    animRef.current.connectT0 = animRef.current.t;
    setConnected(true);
    telemetry("EQUIP_STEP", { step: "conectar-pila", volts: 9 });
    setSocratic({
      title: "Electrólisis en curso (parte b · paso 4)",
      msg: "Observe con atención ambos electrodos: burbujeo doble en el cátodo (H₂) frente al ánodo (Cl₂), color rosa creciente en el polo negativo y migración de los iones Na⁺ y Cl⁻ dentro del tubo.",
    });
    // fase de observación: el olor se habilita tras ~6 s viendo la simulación
    window.setTimeout(() => {
      setObserved(true);
      telemetry("OBSERVATION", { phase: "electrolisis", segundos: 6 });
    }, 6000);
  }

  function checkSmell(ok: boolean) {
    if (smell || !connected) return;
    if (ok) {
      setSmell("OK");
      telemetry("ODOUR_CHECK", { technique: "agitar-mano", ok: true });
      setSocratic({
        title: "Olor percibido con técnica segura (parte b · paso 5)",
        msg: "Agitando el aire hacia la nariz se percibe un olor irritante: es el cloro (Cl₂) desprendido en el polo positivo. Ahora registre sus observaciones.",
      });
    } else {
      safetyErrorsRef.current += 1;
      setSmell("BAD");
      telemetry("SAFETY_ERROR", { kind: "oler-directo" });
      toast({ title: "Nunca se aspira directamente", description: "El Cl₂ es irritante y tóxico.", variant: "destructive" });
      setSocratic({
        title: "¡Técnica insegura! (parte b · paso 5)",
        msg: "En la electrólisis del NaCl se desprende cloro gaseoso en el polo positivo, irritante y tóxico. El olor se percibe agitando el aire con la mano hacia la nariz, nunca acercando la nariz al tubo.",
        danger: true,
      });
    }
  }

  function answerElec(i: number, sel: number) {
    if (elecAnswers[i] !== undefined) return;
    const q = elecQs[i];
    const ok = sel === q.answer;
    telemetry(ok ? "QUIZ_RIGHT" : "QUIZ_WRONG", { section: "electrolisis", index: i });
    setElecAnswers((a) => ({ ...a, [i]: sel }));
    if (Object.keys({ ...elecAnswers, [i]: sel }).length === ELEC_QUESTIONS.length) {
      telemetry("ELEC_DONE", { smell: smellRef.current });
    }
  }

  // ---------- Dibujo · parte a ----------
  function drawA(t: number) {
    const canvas = canvasARef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const W = 560;
    const H = 400;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const A = animRef.current;
    if (A.shakeT > 0) ctx.translate((Math.random() - 0.5) * 3.4, (Math.random() - 0.5) * 2.4);

    // fondo
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#eef3f8");
    bg.addColorStop(1, "#dde6ee");
    ctx.fillStyle = bg;
    ctx.fillRect(-6, -6, W + 12, H + 12);
    // banca
    ctx.fillStyle = "#c7d3e0";
    ctx.fillRect(-6, BENCH_Y, W + 12, H - BENCH_Y + 6);
    ctx.fillStyle = "#aebbcc";
    ctx.fillRect(0, BENCH_Y, W, 5);
    ctx.strokeStyle = "#98a7bb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, BENCH_Y + 0.5);
    ctx.lineTo(W, BENCH_Y + 0.5);
    ctx.stroke();

    const sol = selRef.current;
    const liquid = sol?.liquid ?? "#cfe8f7";
    const joined = joinedRef.current;
    const rodX1 = joined ? 416 : 406;
    const rodX2 = joined ? 424 : 434;

    // ---- Aparato de conductividad (izquierda) ----
    // base de madera
    const wood = ctx.createLinearGradient(0, 302, 0, 330);
    wood.addColorStop(0, "#d8c9ab");
    wood.addColorStop(1, "#b3a184");
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.roundRect(24, 302, 228, 28, 5);
    ctx.fill();
    ctx.strokeStyle = "#8a7a5e";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#1e293b22";
    ctx.beginPath();
    ctx.ellipse(138, 331, 120, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // portalámparas + foco
    ctx.fillStyle = "#b8c4d2";
    ctx.beginPath();
    ctx.roundRect(58, 276, 34, 26, 4);
    ctx.fill();
    ctx.strokeStyle = "#334155";
    ctx.stroke();
    // resplandor del foco
    if (A.brightness > 0.05) {
      const glow = ctx.createRadialGradient(75, 250, 2, 75, 250, 30 + 34 * A.brightness);
      glow.addColorStop(0, `rgba(253,230,138,${0.85 * A.brightness})`);
      glow.addColorStop(1, "rgba(253,230,138,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(75, 250, 30 + 34 * A.brightness, 0, Math.PI * 2);
      ctx.fill();
      // rayos
      if (A.brightness > 0.6) {
        ctx.strokeStyle = `rgba(245,158,11,${0.6 * A.brightness})`;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + (t / 1200) % (Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(75 + Math.cos(a) * 22, 250 + Math.sin(a) * 22);
          ctx.lineTo(75 + Math.cos(a) * (28 + 6 * A.brightness), 250 + Math.sin(a) * (28 + 6 * A.brightness));
          ctx.stroke();
        }
      }
    }
    // vidrio del foco
    ctx.fillStyle = A.brightness > 0.2 ? "#fde68a" : "#e8edf3";
    ctx.beginPath();
    ctx.arc(75, 250, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(71, 254);
    ctx.lineTo(74, 246);
    ctx.lineTo(77, 254);
    ctx.moveTo(74, 246);
    ctx.lineTo(74, 255);
    ctx.stroke();
    ctx.fillStyle = "#5b6b80";
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("foco indicador", 75, 270);

    // pila 9 V
    const pil = ctx.createLinearGradient(0, 268, 0, 302);
    pil.addColorStop(0, "#4338ca");
    pil.addColorStop(1, "#312e81");
    ctx.fillStyle = pil;
    ctx.beginPath();
    ctx.roundRect(100, 268, 64, 34, 4);
    ctx.fill();
    ctx.strokeStyle = "#1e1b4b";
    ctx.stroke();
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(112, 262, 8, 6);
    ctx.fillRect(144, 262, 8, 6);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.fillText("9 V", 132, 289);
    ctx.fillStyle = "#5b6b80";
    ctx.font = "600 9px system-ui, sans-serif";
    ctx.fillText("pila", 132, 300);

    // interruptor
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.roundRect(176, 284, 46, 18, 3);
    ctx.fill();
    ctx.strokeStyle = "#334155";
    ctx.stroke();
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(182, 296);
    ctx.lineTo(phaseARef.current === "DESCONECTADO" ? 198 : 212, 288);
    ctx.stroke();
    ctx.lineWidth = 1;

    // ---- cables hacia los electrodos ----
    const tipY = A.electrodeY;
    const rodTopY = tipY - 70;
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(164, 268);
    ctx.quadraticCurveTo(280, rodTopY - 80, rodX1, rodTopY);
    ctx.stroke();
    ctx.strokeStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(100, 268);
    ctx.quadraticCurveTo(300, rodTopY - 100, rodX2, rodTopY);
    ctx.stroke();
    ctx.lineWidth = 1;

    // ---- vaso de precipitados (derecha) ----
    const bx = 420;
    const topY = 200;
    const botY = 326;
    ctx.fillStyle = "#1e293b18";
    ctx.beginPath();
    ctx.ellipse(bx, botY + 4, 60, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // líquido
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx - 52, LIQ_TOP);
    ctx.lineTo(bx - 52, botY - 10);
    ctx.quadraticCurveTo(bx - 52, botY, bx - 38, botY);
    ctx.lineTo(bx + 38, botY);
    ctx.quadraticCurveTo(bx + 52, botY, bx + 52, botY - 10);
    ctx.lineTo(bx + 52, LIQ_TOP);
    ctx.closePath();
    ctx.clip();
    const wl = ctx.createLinearGradient(0, LIQ_TOP, 0, botY);
    wl.addColorStop(0, liquid);
    wl.addColorStop(1, "#a6cfE4");
    ctx.fillStyle = wl;
    ctx.fillRect(bx - 56, LIQ_TOP - 4, 112, botY - LIQ_TOP + 6);
    // superficie
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - 52, LIQ_TOP);
    ctx.lineTo(bx + 52, LIQ_TOP);
    ctx.stroke();
    // brillo interior
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(bx - 46, LIQ_TOP + 6, 9, botY - LIQ_TOP - 14);
    ctx.restore();
    // vidrio
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 56, topY);
    ctx.lineTo(bx - 56, botY - 10);
    ctx.quadraticCurveTo(bx - 56, botY, bx - 40, botY);
    ctx.lineTo(bx + 40, botY);
    ctx.quadraticCurveTo(bx + 56, botY, bx + 56, botY - 10);
    ctx.lineTo(bx + 56, topY);
    ctx.stroke();
    // boquillas
    ctx.beginPath();
    ctx.moveTo(bx - 56, topY);
    ctx.lineTo(bx - 62, topY - 5);
    ctx.moveTo(bx + 56, topY);
    ctx.lineTo(bx + 62, topY - 5);
    ctx.stroke();
    ctx.lineWidth = 1;
    // etiqueta del vaso
    ctx.fillStyle = "#1e293b";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(sol ? `Vaso ${sol.n} · ${sol.name}` : "Vaso — seleccione una solución", bx, 188);
    if (sol) {
      ctx.fillStyle = "#5b6b80";
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.fillText(sol.formula, bx, 316);
    }

    // ---- electrodos de grafito ----
    const drawRod = (rx: number) => {
      const g = ctx.createLinearGradient(rx - 4, 0, rx + 4, 0);
      g.addColorStop(0, "#4b5563");
      g.addColorStop(0.4, "#6b7280");
      g.addColorStop(1, "#374151");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(rx - 4, tipY - 70, 8, 70, 3);
      ctx.fill();
      ctx.strokeStyle = "#1f2937";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.lineWidth = 1;
    };
    drawRod(rodX1);
    drawRod(rodX2);
    ctx.fillStyle = "#5b6b80";
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.fillText("electrodos de grafito", bx, 350);

    // ---- burbujas ----
    A.bubbles.forEach((b) => {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
    });

    // ---- chispas ----
    A.sparks.forEach((s) => {
      const alpha = s.life / s.maxLife;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${251},${191},${36},${alpha})`;
      ctx.fill();
    });

    // ---- destello de cortocircuito ----
    if (A.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${0.55 * A.flash})`;
      ctx.fillRect(-6, -6, W + 12, H + 12);
      ctx.fillStyle = `rgba(220,38,38,${Math.min(1, A.flash * 1.4)})`;
      ctx.font = "800 17px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("¡ CORTOCIRCUITO !", bx, 130);
    }

    // etiquetas del aparato
    ctx.fillStyle = "#5b6b80";
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.fillText("aparato de conductividad", 138, 348);
    ctx.textAlign = "left";
  }

  // ---------- Dibujo · parte b (electrólisis del NaCl · nivel tesis) ----------
  function drawB(t: number) {
    const canvas = canvasBRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const W = EB.W;
    const H = EB.H;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const A = animRef.current;
    const on = A.connectT0 > 0;
    const prog = on ? Math.min(1, (t - A.connectT0) / 14000) : 0;
    const filled = A.levelY < EB.LIQ + 12;

    // fondo + banca
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#eef3f8");
    bg.addColorStop(1, "#dde6ee");
    ctx.fillStyle = bg;
    ctx.fillRect(-6, -6, W + 12, H + 12);
    ctx.fillStyle = "#c7d3e0";
    ctx.fillRect(-6, EB.BENCH, W + 12, H - EB.BENCH + 6);
    ctx.fillStyle = "#aebbcc";
    ctx.fillRect(0, EB.BENCH, W, 5);
    ctx.strokeStyle = "#98a7bb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, EB.BENCH + 0.5);
    ctx.lineTo(W, EB.BENCH + 0.5);
    ctx.stroke();

    // sombra del conjunto
    ctx.fillStyle = "#1e293b18";
    ctx.beginPath();
    ctx.ellipse(246, EB.BEND_BOT + 12, 112, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // ---- vaso de preparación con la solución de NaCl ----
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(26, 322);
    ctx.lineTo(26, 406);
    ctx.quadraticCurveTo(26, 415, 36, 415);
    ctx.lineTo(112, 415);
    ctx.quadraticCurveTo(122, 415, 122, 406);
    ctx.lineTo(122, 322);
    ctx.stroke();
    const bl = ctx.createLinearGradient(0, 348, 0, 415);
    bl.addColorStop(0, "#e3f1fb");
    bl.addColorStop(1, "#c9e4f6");
    ctx.fillStyle = bl;
    ctx.fillRect(28, 348, 92, 66);
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(28, 348);
    ctx.lineTo(120, 348);
    ctx.stroke();
    ctx.fillStyle = "#475569";
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("NaCl(ac)", 74, 384);
    ctx.fillStyle = "#5b6b80";
    ctx.font = "600 9px system-ui, sans-serif";
    ctx.fillText("vaso de preparación", 74, 432);

    // gota de fenolftaleína cayendo al vaso (paso 1)
    if (A.dropT >= 0) {
      const el = (t - A.dropStart) / 1000;
      const dropY = Math.min(352, 300 + el * 150);
      if (dropY < 352) {
        ctx.fillStyle = "#c026d3";
        ctx.beginPath();
        ctx.ellipse(74, dropY, 3, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (el < 2.8) {
        ctx.strokeStyle = `rgba(192,38,211,${Math.max(0, 0.7 * (1 - (el - 1.35) / 1.45))})`;
        ctx.lineWidth = 1.4;
        for (let k = 0; k < 2; k++) {
          const rr = 4 + (el - 1.35) * 14 - k * 6;
          if (rr > 2) {
            ctx.beginPath();
            ctx.ellipse(74, 352, rr, rr * 0.32, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
    }

    // ---- cuerpo de vidrio del tubo en U ----
    const glassPath = ebGlass();
    const glass = ctx.createLinearGradient(140, 0, 350, 0);
    glass.addColorStop(0, "rgba(169,215,239,0.55)");
    glass.addColorStop(0.5, "rgba(255,255,255,0.16)");
    glass.addColorStop(1, "rgba(140,200,232,0.55)");
    ctx.fillStyle = glass;
    ctx.fill(glassPath);

    // ---- cavidad interior ----
    const cavity = ebCavity();
    ctx.save();
    ctx.clip(cavity);
    if (filled) {
      // solución de NaCl con fenolftaleína
      const lg = ctx.createLinearGradient(0, A.levelY, 0, EB.BEND_BOT);
      lg.addColorStop(0, "#eaf4fb");
      lg.addColorStop(1, "#cfe6f5");
      ctx.fillStyle = lg;
      ctx.fillRect(140, A.levelY, 212, EB.BEND_BOT - A.levelY + 4);
      // coloración rosa (NaOH + fenolftaleína) en el brazo del cátodo
      if (prog > 0.02) {
        const pinkTop = EB.BEND_BOT - prog * (EB.BEND_BOT - 168);
        const pk = ctx.createLinearGradient(0, pinkTop, 0, EB.BEND_BOT);
        pk.addColorStop(0, "rgba(244,114,182,0.72)");
        pk.addColorStop(1, "rgba(219,39,119,0.9)");
        ctx.fillStyle = pk;
        ctx.fillRect(EB.AL, pinkTop, EB.AL2 - EB.AL, EB.BEND_BOT - pinkTop);
        if (prog > 0.35) {
          // difusión suave del rosa por el canal inferior
          ctx.fillStyle = `rgba(244,114,182,${0.14 + prog * 0.14})`;
          ctx.fillRect(EB.AL2, EB.BEND_TOP - 6, (EB.AR - EB.AL2) * Math.min(1, (prog - 0.35) / 0.5), EB.BEND_BOT - EB.BEND_TOP + 6);
        }
      }
      // meniscos
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(EB.AL, A.levelY);
      ctx.lineTo(EB.AL2, A.levelY);
      ctx.moveTo(EB.AR, A.levelY);
      ctx.lineTo(EB.AR2, A.levelY);
      ctx.stroke();
      // migración iónica Na⁺ → cátodo · Cl⁻ → ánodo
      A.ions.forEach((ion) => {
        ctx.beginPath();
        ctx.arc(ion.x, ion.y, 4.6, 0, Math.PI * 2);
        ctx.fillStyle = ion.kind === "Na" ? "#7c3aed" : "#15803d";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.92)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        if (ion.kind === "Na") {
          ctx.moveTo(ion.x - 2.2, ion.y);
          ctx.lineTo(ion.x + 2.2, ion.y);
          ctx.moveTo(ion.x, ion.y - 2.2);
          ctx.lineTo(ion.x, ion.y + 2.2);
        } else {
          ctx.moveTo(ion.x - 2.2, ion.y);
          ctx.lineTo(ion.x + 2.2, ion.y);
        }
        ctx.stroke();
      });
      // burbujas H₂ (cátodo) y Cl₂ (ánodo)
      A.ebubbles.forEach((b) => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = "rgba(226,240,250,0.35)";
      ctx.fill(cavity);
    }
    ctx.restore();

    // cabezas de gas acumuladas bajo la boca de cada brazo
    if (on) {
      const h2 = Math.min(0.3, prog * 0.34);
      ctx.fillStyle = `rgba(241,245,249,${h2})`;
      ctx.beginPath();
      ctx.ellipse(EB.CATH, EB.LIQ - 12, 15 + prog * 5, 9 + prog * 4, 0, 0, Math.PI * 2);
      ctx.fill();
      if (A.gasLevel > 0.1) {
        const ga = Math.min(0.5, A.gasLevel * 0.5);
        ctx.fillStyle = `rgba(190,214,120,${ga})`;
        ctx.beginPath();
        ctx.ellipse(EB.ANO, EB.LIQ - 12, 16 + A.gasLevel * 6, 9 + A.gasLevel * 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(EB.ANO - 9, EB.LIQ - 21, 9, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ---- paredes del vidrio ----
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.stroke(glassPath);
    // divisores interiores (el vidrio que separa los brazos)
    ctx.beginPath();
    ctx.moveTo(EB.AL2, EB.TOP);
    ctx.lineTo(EB.AL2, EB.BEND_TOP - 2);
    ctx.moveTo(EB.AR, EB.TOP);
    ctx.lineTo(EB.AR, EB.BEND_TOP - 2);
    ctx.stroke();
    // bordes superiores (boca abierta del tubo)
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse((EB.AL + EB.AL2) / 2, EB.TOP, (EB.AL2 - EB.AL) / 2 + 3, 3.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse((EB.AR + EB.AR2) / 2, EB.TOP, (EB.AR2 - EB.AR) / 2 + 3, 3.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // ---- electrodos de grafito ----
    const drawRodB2 = (rx: number) => {
      const g = ctx.createLinearGradient(rx - 6.5, 0, rx + 6.5, 0);
      g.addColorStop(0, "#4b5563");
      g.addColorStop(0.4, "#6b7280");
      g.addColorStop(1, "#374151");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(rx - 6.5, EB.ROD_TOP, 13, EB.ROD_TIP - EB.ROD_TOP, 3);
      ctx.fill();
      ctx.strokeStyle = "#1f2937";
      ctx.lineWidth = 1;
      ctx.stroke();
    };
    drawRodB2(EB.CATH);
    drawRodB2(EB.ANO);

    // ---- cables con pinzas de caimán ----
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(WIRE_CAT[0].x, WIRE_CAT[0].y);
    for (let i = 1; i < WIRE_CAT.length; i++) ctx.lineTo(WIRE_CAT[i].x, WIRE_CAT[i].y);
    ctx.stroke();
    ctx.strokeStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(WIRE_ANO[0].x, WIRE_ANO[0].y);
    for (let i = 1; i < WIRE_ANO.length; i++) ctx.lineTo(WIRE_ANO[i].x, WIRE_ANO[i].y);
    ctx.stroke();
    ctx.lineJoin = "miter";

    // electrones en movimiento (corriente cerrada por el circuito)
    if (on) {
      for (let i = 0; i < 7; i++) {
        const u = ((t / 1300) + i / 7) % 1;
        const p1 = polyPoint(WIRE_CAT, 1 - u); // del borne − hacia el cátodo
        const p2 = polyPoint(WIRE_ANO, u); // del ánodo hacia el borne +
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p2.x, p2.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // caimanes en la pila
    ctx.fillStyle = "#b8c4d2";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(468, 348, 13, 9, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(538, 348, 13, 9, 2);
    ctx.fill();
    ctx.stroke();

    // pila de 9 V
    const pil = ctx.createLinearGradient(0, EB.BY, 0, EB.BY + EB.BH);
    pil.addColorStop(0, "#4338ca");
    pil.addColorStop(1, "#312e81");
    ctx.fillStyle = pil;
    ctx.beginPath();
    ctx.roundRect(EB.BX, EB.BY, EB.BW, EB.BH, 5);
    ctx.fill();
    ctx.strokeStyle = "#1e1b4b";
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("9 V", EB.BX + EB.BW / 2, EB.BY + 23);
    ctx.font = "800 10px system-ui, sans-serif";
    ctx.fillText("−", EB.BX + 9, EB.BY + 14);
    ctx.fillText("+", EB.BX + EB.BW - 9, EB.BY + 14);

    // ---- etiquetas ----
    ctx.textAlign = "center";
    ctx.fillStyle = "#0891b2";
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.fillText("cátodo (−)", EB.CATH, 62);
    ctx.fillStyle = "#b45309";
    ctx.fillText("ánodo (+)", EB.ANO, 62);

    // semi-reacciones bajo cada electrodo
    ctx.fillStyle = "#0e7490";
    ctx.font = "700 9.5px system-ui, sans-serif";
    ctx.fillText("2H₂O + 2e⁻ → H₂↑ + 2OH⁻", EB.CATH, 398);
    ctx.fillStyle = "#4d7c0f";
    ctx.fillText("2Cl⁻ → Cl₂↑ + 2e⁻", EB.ANO, 398);

    // gases y productos etiquetados (fuera del vidrio)
    ctx.textAlign = "right";
    if (on && prog > 0.05) {
      ctx.fillStyle = "#0891b2";
      ctx.font = "800 12px system-ui, sans-serif";
      ctx.fillText("H₂↑", EB.AL - 10, 128);
    }
    if (prog > 0.2) {
      ctx.fillStyle = "#db2777";
      ctx.font = "800 11px system-ui, sans-serif";
      ctx.fillText("NaOH (rosa)", EB.AL - 10, 292);
      ctx.strokeStyle = "#db2777";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(EB.AL - 8, 288);
      ctx.lineTo(EB.AL + 2, 288);
      ctx.stroke();
    }
    ctx.textAlign = "left";
    if (A.gasLevel > 0.12) {
      ctx.fillStyle = "#65a30d";
      ctx.font = "800 11px system-ui, sans-serif";
      ctx.fillText("Cl₂↑ (olor irritante)", EB.AR2 + 14, 128);
    }
    if (filled) {
      ctx.fillStyle = "#5b6b80";
      ctx.font = "600 9.5px system-ui, sans-serif";
      ctx.fillText("tubo en U · NaCl(ac) + fenolftaleína", 368, 336);
    }

    // temporizador de observación
    if (on) {
      ctx.textAlign = "right";
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(`t = ${((t - A.connectT0) / 1000).toFixed(1)} s`, W - 14, 24);
      ctx.fillStyle = "#64748b";
      ctx.font = "600 9px system-ui, sans-serif";
      ctx.fillText("electrólisis en curso", W - 14, 38);
    }
  }

  // ---------- Evaluación ----------
  const teoriaOk = useMemo(() => THEORY_QUIZ.filter((q, i) => teoriaAnswers[i] === q.answer).length, [teoriaAnswers]);
  const materialOk = useMemo(() => MATERIAL_QUIZ.filter((q, i) => materialAnswers[i] === q.answer).length, [materialAnswers]);
  const escenasOk = useMemo(() => P4_SCENES.filter((s) => sceneAnswers[s.key] === s.correct).length, [sceneAnswers]);
  const quizOk = useMemo(() => FINAL_QUIZ.filter((q, i) => quizAnswers[i] === q.answer).length, [quizAnswers]);
  const elecOk = useMemo(() => elecQs.filter((q, i) => elecAnswers[i] === q.answer).length, [elecAnswers, elecQs]);

  const solScore = (id: string): number => {
    const r = rows[id];
    if (!r) return 0;
    return (r.lumOk ? 2 : 0) + (r.bondOk ? 2 : 0);
  };
  const dScore = useMemo(() => {
    const sols = P4_SOLUTIONS.reduce((acc, s) => acc + solScore(s.id), 0);
    const tecnica = safetyErrorsRef.current === 0 && Object.keys(rows).length === P4_SOLUTIONS.length ? 2 : 0;
    return sols + tecnica;
  }, [rows]);
  const eScore = elecOk * 2;
  const experimentoScore = dScore + eScore;

  const totalScore = Math.round(teoriaOk * 2.5 + materialOk * 3 + escenasOk * 2.5 + experimentoScore + quizOk * 2.5);

  // ---------- Progreso por apartado ----------
  const teoriaDone = Object.keys(teoriaAnswers).length === THEORY_QUIZ.length;
  const materialDone = Object.keys(materialAnswers).length === MATERIAL_QUIZ.length;
  const escenasDone = Object.keys(sceneAnswers).length === P4_SCENES.length;
  const experimentoDone = P4_SOLUTIONS.every((s) => rows[s.id]);
  const electrolisisDone = smell !== null && Object.keys(elecAnswers).length === ELEC_QUESTIONS.length;
  const quizDone = Object.keys(quizAnswers).length === FINAL_QUIZ.length;
  const sectionDone: Record<string, boolean> = {
    teoria: teoriaDone,
    material: materialDone,
    procedimiento: escenasDone,
    experimento: experimentoDone,
    electrolisis: electrolisisDone,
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
            soluciones: Object.fromEntries(
              P4_SOLUTIONS.map((s) => {
                const r = rows[s.id];
                return [s.id, r ? { lumSel: r.lumSel ?? null, bondSel: r.bondSel ?? null } : null];
              })
            ),
            electrolisis: elecAnswers,
          },
          data: {
            teoria: THEORY_QUIZ.map((q, i) => ({ q: q.q, respuesta: teoriaAnswers[i] ?? null, ok: teoriaAnswers[i] === q.answer })),
            material: MATERIAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: materialAnswers[i] ?? null, ok: materialAnswers[i] === q.answer })),
            procedimiento: P4_SCENES.map((s) => ({ escena: s.key, respuesta: sceneAnswers[s.key] ?? null, ok: sceneAnswers[s.key] === s.correct })),
            experimento: {
              tecnicaSegura: safetyErrorsRef.current === 0,
              soluciones: P4_SOLUTIONS.map((s) => {
                const r = rows[s.id];
                return r
                  ? {
                      vaso: s.n,
                      solucion: s.name,
                      luminosidad: r.lumSel,
                      luminosidadOk: r.lumOk,
                      enlace: r.bondSel,
                      enlaceOk: r.bondOk,
                      puntos: solScore(s.id),
                    }
                  : { vaso: s.n, solucion: s.name, pendiente: true };
              }),
              electrolisis: {
                olorSeguro: smell === "OK",
                preguntas: elecQs.map((q, i) => ({ q: q.q, respuesta: elecAnswers[i] ?? null, ok: elecAnswers[i] === q.answer })),
              },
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
      (!experimentoDone && "D · Experimento a) conductividad (8 soluciones)") ||
      (!electrolisisDone && "E · Experimento b) electrólisis del NaCl") ||
      (!quizDone && "F · Cuestionario");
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

  const testsDone = Object.keys(rows).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <LabRulesGate
        practiceNumber={4}
        practiceId={practice.id}
        title="Enlaces químicos y electrólisis"
        hazards={P4_HAZARDS}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Zap className="h-5 w-5 text-sky-600" /> Práctica 4 · Enlaces químicos y conductividad eléctrica
          </h1>
          <p className="text-sm text-slate-500">
            Aparato de conductividad · 8 soluciones · electrólisis del NaCl en tubo en U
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
          <TabsTrigger value="experimento" className="gap-1.5"><SectionBadge tab="experimento" />D · Conductividad (a)</TabsTrigger>
          <TabsTrigger value="electrolisis" className="gap-1.5"><SectionBadge tab="electrolisis" />E · Electrólisis del NaCl (b)</TabsTrigger>
          <TabsTrigger value="cuestionario" className="gap-1.5"><SectionBadge tab="cuestionario" />F · Cuestionario</TabsTrigger>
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
                En esta práctica construirás un <strong>circuito de conductividad</strong> virtual: un aparato con foco
                indicador y electrodos de grafito conectados a una pila de 9 V. Al sumergir las terminales en 8 soluciones
                distintas (agua destilada, alcohol, NaCl, azúcar, HCl, NaOH, CuSO₄ y agua con azúcar) el foco solo enciende
                cuando la solución aporta <strong>iones móviles</strong> que transportan la corriente — la prueba es positiva
                si el foco enciende. Con ese criterio clasificarás cada sustancia por su tipo de enlace en el apartado D.
                Después, en el apartado E, realizarás la <strong>electrólisis del cloruro de sodio con fenolftaleína en un
                tubo en U</strong>: verás la migración de los iones Na⁺ y Cl⁻, el desprendimiento doble de H₂ en el cátodo
                frente al Cl₂ del ánodo, el rosa del NaOH creciendo en el brazo negativo y —con técnica segura— el olor
                del cloro.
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
                  <li><strong>A · Marco teórico:</strong> enlaces iónico, covalente, metálico y puentes de hidrógeno; conducción electrolítica (15 pts).</li>
                  <li><strong>B · Material y reactivos:</strong> aparato de conductividad, tubo en U, electrodos de grafito y pila de 9 V (15 pts).</li>
                  <li><strong>C · Procedimiento:</strong> clasifica 6 escenas de técnica según el manual (15 pts).</li>
                  <li><strong>D · Experimento a) Conductividad:</strong> las 8 soluciones con el foco indicador y la tabla del manual (32 pts + 2 de técnica segura).</li>
                  <li><strong>E · Experimento b) Electrólisis del NaCl:</strong> tubo en U con fenolftaleína, migración iónica Na⁺/Cl⁻, gases H₂ y Cl₂ y las observaciones del manual (6 pts).</li>
                  <li><strong>F · Cuestionario:</strong> 6 preguntas de opción múltiple (15 pts).</li>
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
                <CardTitle className="text-base flex items-center gap-2"><Atom className="h-4 w-4 text-sky-600" />Enlace iónico</CardTitle>
                <CardDescription>Transferencia de electrones · red cristalina</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <IonicBondArt className="w-full max-w-lg" />
                </div>
                <p className="text-xs text-slate-500">
                  El metal cede electrones al no metal. Los iones Na⁺ y Cl⁻ se atraen electrostáticamente en todas las
                  direcciones formando una red: en el sólido están fijos, pero <strong>disueltos o fundidos quedan libres
                  y conducen</strong>.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Sparkles className="h-4 w-4 text-sky-600" />Enlace covalente</CardTitle>
                <CardDescription>Compartición de pares electrónicos · moléculas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <CovalentBondArt className="w-full max-w-lg" />
                </div>
                <p className="text-xs text-slate-500">
                  Los átomos comparten pares de electrones formando moléculas. Disueltas, las moléculas neutras no
                  transportan carga — por eso el azúcar o el alcohol <strong>no encienden el foco</strong>.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Atom className="h-4 w-4 text-sky-600" />Enlace metálico</CardTitle>
                <CardDescription>Mar de electrones alrededor de cationes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <MetallicBondArt className="w-full max-w-md" />
                </div>
                <p className="text-xs text-slate-500">
                  Los átomos del metal liberan sus electrones de valencia: el mar de electrones explica la conducción
                  eléctrica del sólido, el brillo y la maleabilidad.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Droplets className="h-4 w-4 text-sky-600" />Puentes de hidrógeno</CardTitle>
                <CardDescription>Fuerzas intermoleculares en el agua</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-3">
                  <HBridgeArt className="w-full max-w-md" />
                </div>
                <p className="text-xs text-slate-500">
                  El H enlazado a O, N o F atrae al par libre de otra molécula. No son enlaces químicos internos, pero
                  explican el alto punto de ebullición del agua y su papel como solvente polar.
                </p>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Clasificación por enlace y conducción electrolítica</CardTitle>
              <CardDescription>El criterio de la práctica: la prueba es positiva si el foco enciende</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo de enlace</TableHead>
                    <TableHead>Características</TableHead>
                    <TableHead>¿Conduce en solución?</TableHead>
                    <TableHead>Ejemplos del ensayo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Iónico</TableCell>
                    <TableCell className="text-xs">Red de iones ±; puntos de fusión altos; se disocia en agua</TableCell>
                    <TableCell><Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">Sí — iones móviles</Badge></TableCell>
                    <TableCell className="text-xs">NaCl, NaOH, CuSO₄</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Covalente</TableCell>
                    <TableCell className="text-xs">Moléculas compartiendo pares; puntos de fusión bajos</TableCell>
                    <TableCell><Badge className="bg-red-50 text-red-700 border-red-200">No — moléculas neutras</Badge></TableCell>
                    <TableCell className="text-xs">Agua, alcohol, sacarosa, agua + azúcar</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Covalente polar (que se ioniza)</TableCell>
                    <TableCell className="text-xs">Molécula polar que al disolverse se ioniza por completo</TableCell>
                    <TableCell><Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">Sí — electrólito fuerte</Badge></TableCell>
                    <TableCell className="text-xs">HCl → H₃O⁺ + Cl⁻</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Metálico</TableCell>
                    <TableCell className="text-xs">Cationes en un mar de electrones libres</TableCell>
                    <TableCell><Badge variant="outline">Conduce como sólido</Badge></TableCell>
                    <TableCell className="text-xs">Cu, Fe, Al (fuera de este ensayo)</TableCell>
                  </TableRow>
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
                  explanation={QUIZ_WHY[4].theory[i]}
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
                <CardTitle className="text-sm flex items-center gap-2"><Lightbulb className="h-4 w-4 text-emerald-600" />Aparato de conductividad</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-44">
                  <ApparatusArt className="h-36" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Foco indicador, pila de 9 V, interruptor y terminales descubiertas
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><FlaskConical className="h-4 w-4 text-emerald-600" />Tubo en U de vidrio</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-44">
                  <TuboUArt className="h-36" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Electrólisis del NaCl con fenolftaleína · cables con pinzas de caimán
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Droplets className="h-4 w-4 text-emerald-600" />8 vasos de precipitados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-44">
                  <SolutionsShelfArt className="h-32" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  ≈40 mL por solución, numerados según la tabla del manual
                </p>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Lista del manual</CardTitle>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg border p-3 space-y-1.5">
                <p className="font-semibold text-slate-700">Material</p>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  <li>Aparato de conductividad</li>
                  <li>8 vasos de precipitados</li>
                  <li>Tubo en U de vidrio</li>
                  <li>1 pila de 9 volts</li>
                  <li>2 electrodos de grafito</li>
                  <li>2 cables con pinzas de caimán</li>
                </ul>
              </div>
              <div className="rounded-lg border p-3 space-y-1.5">
                <p className="font-semibold text-slate-700">Reactivos</p>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  <li>Agua destilada</li>
                  <li>Alcohol del 96°</li>
                  <li>Solución de cloruro de sodio (NaCl)</li>
                  <li>Solución de sacarosa (azúcar)</li>
                  <li>Solución de ácido clorhídrico (HCl)</li>
                  <li>Solución de hidróxido de sodio (NaOH)</li>
                  <li>Solución de sulfato cúprico (CuSO₄)</li>
                  <li>Fenolftaleína</li>
                </ul>
              </div>
            </CardContent>
          </Card>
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
                  explanation={QUIZ_WHY[4].material[i]}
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
                {escenasOk}/{P4_SCENES.length} escenas correctas · Clasifique cada paso y reciba la explicación
              </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {P4_SCENES.map((s) => {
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
                      <P4SceneArt scene={s.art} className="w-full" />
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

        {/* ---------- D · EXPERIMENTO a) CONDUCTIVIDAD ---------- */}
        <TabsContent value="experimento" className="mt-4 space-y-6">
              <div className="grid lg:grid-cols-5 gap-6">
                <Card className="lg:col-span-3">
                  <CardContent className="pt-4">
                    <canvas ref={canvasARef} style={{ width: "100%" }} className="rounded-lg border bg-slate-100" />
                  </CardContent>
                </Card>

                <div className="lg:col-span-2 space-y-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Flujo del procedimiento (manual)</CardTitle>
                      <CardDescription>Conectar → seleccionar solución → sumergir separadas → registrar → enjuagar</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-1.5">
                        <Label>Solución a ensayar (vasos del manual)</Label>
                        <Select
                          value={selectedId}
                          onValueChange={(v) => {
                            setSelectedId(v);
                            setReg({});
                          }}
                          disabled={phaseA === "PROBANDO" || phaseA === "REGISTRO"}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione el vaso…" />
                          </SelectTrigger>
                          <SelectContent>
                            {P4_SOLUTIONS.map((s) => (
                              <SelectItem key={s.id} value={s.id} disabled={!!rows[s.id]}>
                                Vaso {s.n} · {s.name} {rows[s.id] ? "✓" : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {phaseA === "DESCONECTADO" && (
                        <div className="rounded-lg border border-sky-300 bg-sky-50 p-3 space-y-2">
                          <p className="text-xs font-semibold text-sky-800">Paso 3 del manual · Conectar el aparato</p>
                          <p className="text-[11px] text-slate-500">«Separe las terminales descubiertas teniendo cuidado de que no toquen objetos metálicos, conéctelo.»</p>
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" onClick={() => connectApparatus(true)} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                              <Play className="h-3.5 w-3.5" /> Conectar con terminales separadas
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => connectApparatus(false)}>
                              Conectar con terminales tocándose
                            </Button>
                          </div>
                        </div>
                      )}

                      {phaseA === "CONECTADO" && selected && (
                        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 space-y-2">
                          <p className="text-xs font-semibold text-amber-800">Paso 4 del manual · Sumergir las terminales en el vaso {selected.n}</p>
                          <p className="text-[11px] text-slate-500">«Con cuidado de no juntar los cables, introduzca las terminales en la solución.»</p>
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" onClick={() => dipTerminals(false)} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                              <Droplets className="h-3.5 w-3.5" /> Sumergir separadas
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => dipTerminals(true)}>
                              Sumergir juntando los cables
                            </Button>
                          </div>
                          {testsDone > 0 && (
                            <Button size="sm" variant="outline" onClick={rinseTerminals} disabled={rinsed} className="gap-1.5">
                              <Droplets className="h-3.5 w-3.5" /> {rinsed ? "Terminales enjuagadas ✓" : "Enjuagar terminales (agua destilada)"}
                            </Button>
                          )}
                        </div>
                      )}

                      {phaseA === "PROBANDO" && (
                        <div className="rounded-lg border p-3 space-y-1">
                          <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600" /> Observando la prueba en {selected?.name}…
                          </p>
                          <p className="text-[11px] text-slate-500">La prueba es positiva si el foco enciende (paso 5 del manual).</p>
                        </div>
                      )}

                      {phaseA === "REGISTRO" && selected && (
                        <Card>
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm flex items-center gap-2">
                              <Lightbulb className="h-4 w-4 text-amber-500" /> Registre su observación — vaso {selected.n}
                            </CardTitle>
                            <CardDescription className="text-xs">Paso 8 del manual: anote qué sustancias son conductoras y en qué grado</CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold text-slate-700">¿Qué luminosidad observó en el foco?</p>
                              <div className="grid grid-cols-2 gap-2">
                                {LUMINOSITY_OPTIONS.map((l) => (
                                  <Button key={l} size="sm" variant={reg.lumSel === l ? "default" : "outline"} onClick={() => answerReg("lum", l)} className="text-xs">
                                    {l === "Nula" ? "Nula (no enciende)" : l}
                                  </Button>
                                ))}
                              </div>
                              {reg.lumSel && (
                                <p className={`text-xs font-medium ${reg.lumSel === selected.conduction ? "text-emerald-600" : "text-red-600"}`}>
                                  {reg.lumSel === selected.conduction ? "✓ Luminosidad correcta" : "✗ Observe de nuevo el foco"}
                                </p>
                              )}
                            </div>
                            {reg.lumSel && (
                              <div className="space-y-1.5">
                                <p className="text-xs font-semibold text-slate-700">¿Qué tipo de enlace predomina en la sustancia?</p>
                                <div className="grid gap-2">
                                  {BOND_OPTIONS.map((b) => (
                                    <Button key={b} size="sm" variant={reg.bondSel === b ? "default" : "outline"} onClick={() => answerReg("bond", b)} className="justify-start text-xs">
                                      {b}
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      <ol className="text-xs text-slate-500 space-y-1 list-decimal list-inside pt-1">
                        <li>Numere los vasos y coloque ≈40 mL de cada solución.</li>
                        <li>Conecte el aparato con las terminales separadas.</li>
                        <li>Sumergir las terminales sin juntar los cables.</li>
                        <li>La prueba es positiva si el foco enciende.</li>
                        <li>Limpiar las terminales con agua destilada entre muestras.</li>
                        <li>Registrar luminosidad y tipo de enlace de las 8 soluciones.</li>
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
                </div>
              </div>

              {/* Tabla de resultados (formato del manual) */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Resultados ({testsDone}/8 soluciones ensayadas · {dScore}/34 pts)</CardTitle>
                  <CardDescription>Tabla del manual: VASO · SOLUCIÓN · CONDUCCIÓN ELÉCTRICA · ENLACE</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Vaso</TableHead>
                        <TableHead>Solución</TableHead>
                        <TableHead>Conducción eléctrica</TableHead>
                        <TableHead>Enlace</TableHead>
                        <TableHead>Pts</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {P4_SOLUTIONS.map((s) => {
                        const r = rows[s.id];
                        if (!r)
                          return (
                            <TableRow key={s.id}>
                              <TableCell className="font-medium">{s.n}</TableCell>
                              <TableCell className="font-medium">{s.name}</TableCell>
                              <TableCell colSpan={3} className="text-center text-sm text-slate-300">
                                — pendiente de ensayar —
                              </TableCell>
                            </TableRow>
                          );
                        const pts = solScore(s.id);
                        return (
                          <TableRow key={s.id}>
                            <TableCell className="font-semibold">{s.n}</TableCell>
                            <TableCell className="font-medium">
                              {s.name} <span className="text-xs text-slate-400">({s.formula})</span>
                            </TableCell>
                            <TableCell className="text-xs">
                              <Badge variant="outline" className={r.lumOk ? "text-emerald-700 border-emerald-300" : "text-red-600 border-red-300"}>
                                {r.lumSel} {r.lumOk ? "✓" : "✗"}
                              </Badge>
                              <span className="ml-2 text-[10px] text-slate-400">{s.note}</span>
                            </TableCell>
                            <TableCell className="text-xs">
                              <Badge variant="outline" className={r.bondOk ? "text-emerald-700 border-emerald-300" : "text-red-600 border-red-300"}>
                                {r.bondSel} {r.bondOk ? "✓" : "✗"}
                              </Badge>
                            </TableCell>
                            <TableCell className={`font-semibold ${pts === 4 ? "text-emerald-600" : "text-amber-600"}`}>{pts}/4</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                  <p className="text-xs text-slate-500 mt-3">
                    Técnica segura (sin cortocircuitos, con enjuagues y sin oler directamente el cloro): <strong>+2 pts</strong> de bonus al completar las 8 soluciones.
                  </p>
                </CardContent>
              </Card>
        </TabsContent>

        {/* ---------- E · EXPERIMENTO b) ELECTRÓLISIS DEL NaCl ---------- */}
        <TabsContent value="electrolisis" className="mt-4 space-y-6">
              <div className="grid lg:grid-cols-5 gap-6">
                <Card className="lg:col-span-3">
                  <CardContent className="pt-4">
                    <canvas ref={canvasBRef} style={{ width: "100%" }} className="rounded-lg border bg-slate-100" />
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 px-1 text-[11px] text-slate-600">
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-violet-600 inline-block" />Na⁺ migra al cátodo (−)</span>
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-green-700 inline-block" />Cl⁻ migra al ánodo (+)</span>
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400 inline-block" />e⁻ corriente por los cables</span>
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-600 inline-block" />electrodos de grafito</span>
                      <span className="inline-flex items-center gap-1.5"><Badge variant="outline" className="h-4 px-1 text-[9px] text-slate-500">H₂ : Cl₂ = 2 : 1</Badge>estequiometría</span>
                    </div>
                  </CardContent>
                </Card>

                <div className="lg:col-span-2 space-y-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Electrólisis de cloruro de sodio (manual)</CardTitle>
                      <CardDescription>Fenolftaleína → llenar tubo en U → conectar grafitos a la pila → observar → oler</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {!fenolAdded && (
                        <div className="rounded-lg border border-sky-300 bg-sky-50 p-3 space-y-2">
                          <p className="text-xs font-semibold text-sky-800">Paso 1 · Preparar la solución</p>
                          <p className="text-[11px] text-slate-500">«A la solución de cloruro de sodio que preparó, añada dos gotas de fenolftaleína.»</p>
                          <Button size="sm" onClick={addPhenolphthalein} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                            <Droplets className="h-3.5 w-3.5" /> Añadir 2 gotas de fenolftaleína
                          </Button>
                        </div>
                      )}
                      {fenolAdded && !filled && (
                        <div className="rounded-lg border border-sky-300 bg-sky-50 p-3 space-y-2">
                          <p className="text-xs font-semibold text-sky-800">Paso 2 · Llenar el tubo</p>
                          <p className="text-[11px] text-slate-500">«Enseguida, llene el tubo en “U” con esta solución.»</p>
                          <Button size="sm" onClick={fillTube} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                            <FlaskConical className="h-3.5 w-3.5" /> Llenar el tubo en U
                          </Button>
                        </div>
                      )}
                      {filled && !connected && (
                        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 space-y-2">
                          <p className="text-xs font-semibold text-amber-800">Paso 3 · Conectar los grafitos</p>
                          <p className="text-[11px] text-slate-500">«Usando los cables con pinzas de caimán, conecte los grafitos a la pila e introdúzcalos en cada extremo del tubo “u”.»</p>
                          <Button size="sm" onClick={connectElec} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                            <Zap className="h-3.5 w-3.5" /> Conectar grafitos a la pila de 9 V
                          </Button>
                        </div>
                      )}
                      {connected && !observed && (
                        <div className="rounded-lg border border-sky-300 bg-sky-50 p-3 space-y-2">
                          <p className="text-xs font-semibold text-sky-800 flex items-center gap-1.5">
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600" /> Paso 4 · Observando la electrólisis…
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Burbujeo doble en el cátodo (H₂) y simple en el ánodo (Cl₂), color rosa creciente alrededor del polo negativo, migración de los iones y un gas pálido amarillo-verdoso en el positivo. En unos segundos podrá registrar el olor.
                          </p>
                        </div>
                      )}
                      {observed && !smell && (
                        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 space-y-2">
                          <p className="text-xs font-semibold text-amber-800">Paso 5 · Percibir el olor del polo positivo</p>
                          <p className="text-[11px] text-slate-500">¿Cómo percibe el olor desprendido en el ánodo?</p>
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" onClick={() => checkSmell(true)} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                              Agitando el aire con la mano hacia la nariz
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => checkSmell(false)}>
                              Acercando la nariz al tubo
                            </Button>
                          </div>
                        </div>
                      )}
                      {smell && (
                        <div className="rounded-lg border p-3 space-y-1">
                          <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Electrólisis observada · registre lo observado
                          </p>
                          <p className="text-[11px] text-slate-500">Conteste las tres preguntas del manual («CONTESTAR»).</p>
                        </div>
                      )}

                      <ol className="text-xs text-slate-500 space-y-1 list-decimal list-inside pt-1">
                        <li>Añadir 2 gotas de fenolftaleína a la solución de NaCl.</li>
                        <li>Llenar el tubo en U con esta solución.</li>
                        <li>Conectar los grafitos a la pila con caimanes.</li>
                        <li>Observar con mucha atención cada electrodo.</li>
                        <li>Percibir el olor del polo positivo agitando el aire con la mano.</li>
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
                </div>
              </div>

              {/* CONTESTAR (preguntas del manual) */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">CONTESTAR — observaciones de la electrólisis ({elecOk}/{ELEC_QUESTIONS.length} correctas · {eScore}/6 pts)</CardTitle>
                  <CardDescription>Preguntas tal como aparecen en el manual</CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-3 gap-4">
                  {elecQs.map((q, i) => {
                    const unlocked = connected && smell !== null;
                    return (
                      <div key={q.key} className={`rounded-lg border p-3 space-y-2 ${unlocked ? "border-slate-200" : "border-slate-200 opacity-60"}`}>
                        <p className="text-sm font-medium text-slate-800">{i + 1}. {q.q}</p>
                        {unlocked ? (
                          <QuizItem
                            idKey={`e${i}`}
                            question="Lo observado en la electrólisis fue:"
                            options={q.options}
                            correctIndex={q.answer}
                            explanation={QUIZ_WHY[4].elec?.[i]}
                            pts={4}
                            committed={elecAnswers[i] ?? null}
                            onCommit={(sel) => answerElec(i, sel)}
                          />
                        ) : (
                          <p className="text-xs text-slate-400 italic">Disponible después de conectar la pila y percibir el olor con técnica segura.</p>
                        )}
                      </div>
                    );
                  })}
                </CardContent>
                <CardContent className="pt-0">
                  <Alert className="border-sky-200 bg-sky-50">
                    <Info className="h-4 w-4 text-sky-600" />
                    <AlertTitle className="text-sm text-sky-800">Ecuación de la electrólisis</AlertTitle>
                    <AlertDescription className="text-xs text-sky-700 font-mono">
                      2 NaCl + 2 H₂O → H₂↑ (cátodo, −) + Cl₂↑ (ánodo, +) + 2 NaOH · la fenolftaleína vira a rosa donde se forma el NaOH
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
        </TabsContent>

        {/* ---------- F · CUESTIONARIO ---------- */}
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
                  explanation={QUIZ_WHY[4].final[i]}
                  pts={2.5}
                  committed={quizAnswers[i] ?? null}
                  onCommit={(sel) => setQuizAnswers((a) => ({ ...a, [i]: sel }))}
                  practiceId={practice.id}
                  practiceNumber={4}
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
          <CardDescription>Apartados completos: {Object.values(sectionDone).filter(Boolean).length}/6</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            rows={4}
            placeholder="Describa en qué consiste la conducción electrolítica, cómo clasificó las 8 soluciones por su enlace a partir de la luminosidad del foco y qué sustancias se formaron en la electrólisis del NaCl…"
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

      <SocraticTutor practiceNumber={4} title="Enlaces y electrólisis" sections={HINTS_P4} activeKey={activeTab} practiceId={practice.id} />
    </div>
  );
}
