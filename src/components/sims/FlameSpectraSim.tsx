"use client";

// ============================================================
// PRÁCTICA 2 — ESPECTROS DE EMISIÓN (COLOR DE LA LLAMA)
// Taller integral basado en el manual oficial (págs. 9-12):
// Intro · A) Marco teórico (Bohr y series del H) ·
// B) Material y reactivos · C) Técnica del procedimiento ·
// D) Experimento virtual (asa de nicromo + zona de oxidación) ·
// E) Cuestionario de opción múltiple. Puntaje total /100.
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
  Flame,
  Play,
  Save,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Waves,
  FileDown,
  Loader2,
  BookOpen,
  ListChecks,
  Info,
  CircleDot,
  FlaskConical,
  Atom,
  Wind,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import type { PracticeWithState } from "@/lib/types";
import { SPECTRA_SALTS, wavelengthToRGB, type SaltSpec } from "@/lib/chemistry/spectra";
import { apiFetch } from "@/lib/api";
import { BohrArt, HydrogenSeriesArt, NichromeLoopArt, HclWashArt, SaltWatchGlassArt, P2SceneArt } from "@/components/sims/p2Art";
import { THEORY_QUIZ, MATERIAL_QUIZ, P2_SCENES, FINAL_QUIZ } from "@/components/sims/p2Data";
import { buildOptions } from "@/components/sims/p1Data";
import { LabRulesGate, SocraticTutor, QuizItem } from "@/components/sims/LearningTools";
import { QUIZ_WHY } from "@/components/sims/quizFeedback";
import { HINTS_P2 } from "@/components/sims/tutorHints";

const SCENE_OPTS = ["CORRECTO", "INCORRECTO"];

const P2_HAZARDS = [
  "HCl concentrado libera vapores corrosivos: manipule en zona ventilada y sin inclinarlo hacia el rostro.",
  "Las sales metálicas (BaCl₂, CuSO₄, SrCl₂) son tóxicas si se ingieren o inhalan: no las toque ni las pruebe.",
  "La flama abierta del Bunsen: cabello recogido y el asa siempre en la zona de oxidación, nunca hacia el rostro.",
];

type Phase = "APAGADO" | "ENCENDIDO" | "REGULADO" | "LISTO" | "CARGADO" | "EN_FLAMA";

interface ObsRow {
  cleaned: boolean;
  zone: "OX" | "RED";
  colorOk: boolean | null;
  lambdaOk: boolean | null;
  configOk: boolean | null;
  // Registro del alumno (lo que eligió en el formulario de observación):
  // la tabla de resultados muestra ESTOS valores, nunca las respuestas del motor.
  colorSel?: string;
  lambdaSel?: string;
  configSel?: string;
}

export default function FlameSpectraSim({ practice }: { practice: PracticeWithState }) {
  const setView = useAppStore((s) => s.setView);
  const [session, setSession] = useState<{ id: string; seed: number } | null>(null);
  const [activeTab, setActiveTab] = useState("intro");

  // A · teoría — B · material — C · procedimiento — E · cuestionario
  const [teoriaAnswers, setTeoriaAnswers] = useState<Record<number, number>>({});
  const [materialAnswers, setMaterialAnswers] = useState<Record<number, number>>({});
  const [sceneAnswers, setSceneAnswers] = useState<Record<string, string>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // D · experimento
  const [phase, setPhase] = useState<Phase>("APAGADO");
  const [selectedSaltId, setSelectedSaltId] = useState<string>("");
  const [rows, setRows] = useState<Record<string, ObsRow>>({});
  const [qStep, setQStep] = useState(0); // 0 color · 1 λ · 2 configuración
  const [socratic, setSocratic] = useState<{ title: string; msg: string; danger?: boolean } | null>(null);
  const cleanedRef = useRef(false); // el asa pasó por HCl y aún no se usa
  const loadedCleanRef = useRef(false); // ¿estaba limpia al tomar la sal actual?
  const zoneRef = useRef<"OX" | "RED">("OX");

  // cierre
  const [conclusions, setConclusions] = useState(practice.session?.conclusions ?? "");
  const [saving, setSaving] = useState(false);
  const lastSaveRef = useRef(Date.now());

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef({
    t: 0,
    flameOn: false,
    regulated: false,
    regulatedBonus: 0, // 4 si la flama estaba azul en el primer ensayo
    loopPos: { x: 470, y: 150 },
    loopTarget: { x: 470, y: 150 },
    saltRGB: null as [number, number, number] | null,
    observing: false,
    glow: 0,
  });

  const selectedSalt = SPECTRA_SALTS.find((s) => s.id === selectedSaltId) ?? null;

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
      A.loopPos.x += (A.loopTarget.x - A.loopPos.x) * 0.09;
      A.loopPos.y += (A.loopTarget.y - A.loopPos.y) * 0.09;
      if (A.observing) A.glow = Math.min(1, A.glow + 0.04);
      else A.glow = Math.max(0, A.glow - 0.04);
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

    // fondo: laboratorio a media luz
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#131826");
    bg.addColorStop(1, "#0c0f16");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // banca
    ctx.fillStyle = "#1b2333";
    ctx.fillRect(0, 378, W, H - 378);
    ctx.strokeStyle = "#2b3a52";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 378.5);
    ctx.lineTo(W, 378.5);
    ctx.stroke();

    const bx = 195; // centro del mechero
    const baseY = 372;
    const barrelTop = baseY - 64;

    // ---- Mechero Bunsen ----
    ctx.fillStyle = "#3f4c63";
    ctx.beginPath();
    ctx.ellipse(bx, baseY - 4, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4d5d74";
    ctx.fillRect(bx - 28, baseY - 9, 56, 6);
    ctx.fillStyle = "#5b6b80";
    ctx.fillRect(bx - 10, baseY - 20, 20, 12); // collar
    ctx.fillStyle = A.regulated && A.flameOn ? "#34d399" : "#64748b";
    ctx.fillRect(bx + 8, baseY - 17, 9, 3.5); // indicador de aire
    // cañón con brillo
    const tube = ctx.createLinearGradient(bx - 7, 0, bx + 7, 0);
    tube.addColorStop(0, "#4d5d74");
    tube.addColorStop(0.4, "#aebbc9");
    tube.addColorStop(0.7, "#7c8ba1");
    tube.addColorStop(1, "#46566c");
    ctx.fillStyle = tube;
    ctx.fillRect(bx - 7, barrelTop, 14, baseY - 20 - barrelTop);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 7, barrelTop, 14, baseY - 20 - barrelTop);

    // ---- Flama ----
    if (A.flameOn) {
      const flick = Math.sin(t / 55) * 2.2 + Math.sin(t / 140) * 1.6;
      const bottom = barrelTop;
      const [r, g, b] = A.saltRGB ?? [96, 165, 250];
      const obs = A.glow;

      if (A.regulated) {
        const hOuter = 96 + flick;
        const hInner = 36 + flick * 0.35;
        // cono exterior (zona de oxidación) — toma el color de la sal al observar
        const mix = obs ? 1 : 0;
        const cr = Math.round(59 + (r - 59) * mix);
        const cg = Math.round(130 + (g - 130) * mix);
        const cb = Math.round(246 + (b - 246) * mix);
        const grd = ctx.createLinearGradient(0, bottom - hOuter, 0, bottom);
        grd.addColorStop(0, `rgba(${cr},${cg},${cb},0.82)`);
        grd.addColorStop(0.55, `rgba(${cr},${cg},${cb},0.5)`);
        grd.addColorStop(1, `rgba(${cr},${cg},${cb},0.35)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.moveTo(bx - 15, bottom);
        ctx.quadraticCurveTo(bx - 19, bottom - hOuter * 0.55, bx, bottom - hOuter);
        ctx.quadraticCurveTo(bx + 19, bottom - hOuter * 0.55, bx + 15, bottom);
        ctx.closePath();
        ctx.fill();
        // cono interior (reducción)
        ctx.fillStyle = obs ? `rgba(${r},${g},${b},0.85)` : "rgba(191,219,254,0.92)";
        ctx.beginPath();
        ctx.moveTo(bx - 7, bottom);
        ctx.quadraticCurveTo(bx - 9, bottom - hInner * 0.6, bx, bottom - hInner);
        ctx.quadraticCurveTo(bx + 9, bottom - hInner * 0.6, bx + 7, bottom);
        ctx.closePath();
        ctx.fill();
        // etiquetas de zonas
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(bx + 17, bottom - hOuter * 0.45);
        ctx.lineTo(bx + 44, bottom - hOuter * 0.45 - 6);
        ctx.moveTo(bx + 9, bottom - hInner * 0.7);
        ctx.lineTo(bx + 36, bottom - hInner * 0.7 - 10);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(226,232,240,0.92)";
        ctx.font = "600 10.5px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("Zona de oxidación · ≈1500 °C", bx + 46, bottom - hOuter * 0.45 - 8);
        ctx.fillText("Zona de reducción · ≈300 °C", bx + 38, bottom - hInner * 0.7 - 12);
      } else {
        // flama amarilla sin regular: enmascara el color
        const hY = 74 + flick;
        const tint = obs * 0.22;
        const yr = Math.round(251 + (r - 251) * tint);
        const yg = Math.round(191 + (g - 191) * tint);
        const yb = Math.round(66 + (b - 66) * tint);
        const grd = ctx.createLinearGradient(0, bottom - hY, 0, bottom);
        grd.addColorStop(0, `rgba(253,230,138,0.55)`);
        grd.addColorStop(1, `rgba(${yr},${yg},${yb},0.85)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.moveTo(bx - 17, bottom);
        ctx.quadraticCurveTo(bx - 22, bottom - hY * 0.5, bx, bottom - hY);
        ctx.quadraticCurveTo(bx + 22, bottom - hY * 0.5, bx + 17, bottom);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(254,243,199,0.85)";
        ctx.beginPath();
        ctx.moveTo(bx - 8, bottom);
        ctx.quadraticCurveTo(bx - 10, bottom - hY * 0.35, bx, bottom - hY * 0.55);
        ctx.quadraticCurveTo(bx + 10, bottom - hY * 0.35, bx + 8, bottom);
        ctx.closePath();
        ctx.fill();
        if (obs) {
          ctx.fillStyle = "#fca5a5";
          ctx.font = "600 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Flama amarilla: enmascara el color de la sal", bx, bottom - hY - 12);
          ctx.fillText("(el manual exige regularla lo más azul posible)", bx, bottom - hY - 26);
        }
      }

      // resplandor ambiental al observar
      if (obs > 0.02) {
        const cy = bottom - (A.regulated ? 50 : 36);
        const glow = ctx.createRadialGradient(bx, cy, 8, bx, cy, 150);
        glow.addColorStop(0, `rgba(${r},${g},${b},0.3)`);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // ---- Vaso con HCl (izquierda) ----
    const hx = 92;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.strokeRect(hx - 34, baseY - 64, 68, 64);
    ctx.fillStyle = "rgba(199,220,142,0.28)";
    ctx.fillRect(hx - 32, baseY - 36, 64, 34);
    ctx.fillStyle = "#f3fadf";
    ctx.fillRect(hx - 32, baseY - 36, 64, 2.4);
    ctx.font = "600 10.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#d9f99d";
    ctx.fillText("HCl", hx, baseY - 70);
    ctx.fillStyle = "rgba(226,232,240,0.75)";
    ctx.font = "9.5px system-ui, sans-serif";
    ctx.fillText("limpieza del asa", hx, baseY + 14);

    // ---- Vidrio de reloj con la sal (derecha) ----
    const sx = 468;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(sx, baseY - 12, 44, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(148,163,184,0.14)";
    ctx.beginPath();
    ctx.ellipse(sx, baseY - 12, 44, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    if (selectedSalt) {
      ctx.fillStyle = "rgba(248,250,252,0.9)";
      ctx.beginPath();
      ctx.ellipse(sx, baseY - 14, 24, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 10.5px system-ui, sans-serif";
    ctx.fillText(selectedSalt ? selectedSalt.name : "Vidrios de reloj", sx, baseY - 34);
    ctx.font = "9.5px system-ui, sans-serif";
    ctx.fillStyle = "rgba(226,232,240,0.7)";
    ctx.fillText(selectedSalt ? `λ ≈ ${selectedSalt.lambdaMain} nm al ensayar` : "una muestra por elemento", sx, baseY - 22);

    // ---- Asa de nicromo ----
    const P = A.loopPos;
    const wire = ctx.createLinearGradient(P.x - 10, 0, P.x + 10, 0);
    wire.addColorStop(0, "#8c9cb1");
    wire.addColorStop(0.5, "#e2e8f0");
    wire.addColorStop(1, "#64748b");
    // mango
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(Math.min(W - 8, P.x + 84), P.y + 50);
    ctx.lineTo(P.x + 16, P.y + 9);
    ctx.stroke();
    // alambre
    ctx.strokeStyle = wire;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(P.x + 16, P.y + 9);
    ctx.lineTo(P.x, P.y);
    ctx.stroke();
    // aro
    ctx.strokeStyle = A.saltRGB ? `rgba(${A.saltRGB[0]},${A.saltRGB[1]},${A.saltRGB[2]},0.95)` : wire;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(P.x, P.y, 9, 0, Math.PI * 2);
    ctx.stroke();
    if (A.saltRGB) {
      ctx.fillStyle = `rgba(${A.saltRGB[0]},${A.saltRGB[1]},${A.saltRGB[2]},0.8)`;
      ctx.beginPath();
      ctx.arc(P.x, P.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(226,232,240,0.65)";
    ctx.font = "9.5px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Asa de nicromo", Math.min(W - 110, P.x + 30), P.y + 62);
  }

  // ---------- Acciones del flujo del experimento ----------
  function lightBurner() {
    animRef.current.flameOn = true;
    animRef.current.regulated = false;
    setPhase("ENCENDIDO");
    setSocratic({
      title: "Mechero encendido — flama amarilla",
      msg: "La flama es amarilla y luminosa (combustión incompleta). El manual pide regularla con el collar de aire hasta que esté LO MÁS AZUL POSIBLE antes de ensayar.",
    });
  }

  function regulateFlame() {
    if (phase !== "ENCENDIDO") return;
    animRef.current.regulated = true;
    setPhase("REGULADO");
    setSocratic({
      title: "Flama azul regulada ✓",
      msg: "Combustión completa de dos conos: exterior = zona de oxidación (≈1500 °C), interior = zona de reducción (≈300 °C). Ahora limpie el asa con HCl y tome la sal.",
    });
    telemetry("FLAME_REGULATED", {});
  }

  function cleanLoop() {
    if (phase === "APAGADO") {
      toast({ title: "Encienda primero el mechero", variant: "destructive" });
      return;
    }
    const A = animRef.current;
    A.loopTarget = { x: 92, y: 292 };
    A.saltRGB = null;
    A.observing = false;
    cleanedRef.current = true;
    setTimeout(() => {
      A.loopTarget = { x: 470, y: 150 };
      setPhase((p) => (p === "APAGADO" ? p : "LISTO"));
    }, 900);
    toast({ title: "Asa limpiada con HCl", description: "Ahora seleccione la sal y tómela con el asa." });
  }

  function loadSalt() {
    if (phase === "APAGADO") {
      toast({ title: "Encienda primero el mechero", variant: "destructive" });
      return;
    }
    if (phase === "ENCENDIDO") {
      toast({
        title: "Regule la flama antes de ensayar",
        description: "El manual exige la flama lo más azul posible.",
        variant: "destructive",
      });
      return;
    }
    if (phase === "EN_FLAMA") return;
    if (!cleanedRef.current) {
      setSocratic({
        title: "Contaminación detectada",
        msg: "Debe limpiar el asa con HCl antes de tomar cualquier sal. Un asa sucia arrastra iones de la muestra anterior y falsea el espectro observado.",
        danger: true,
      });
      telemetry("CONTAMINATION", { salt: selectedSaltId || null });
      return;
    }
    if (!selectedSalt) {
      toast({ title: "Seleccione una sal primero", variant: "destructive" });
      return;
    }
    const A = animRef.current;
    A.loopTarget = { x: 468, y: 330 };
    A.saltRGB = selectedSalt.flameRGB;
    loadedCleanRef.current = cleanedRef.current; // ¿limpia antes de tomar la sal?
    cleanedRef.current = false; // el HCl se consumió con este uso
    setQStep(0);
    setTimeout(() => {
      A.loopTarget = { x: 420, y: 170 };
      setPhase("CARGADO");
    }, 900);
  }

  function observe(zone: "OX" | "RED") {
    if (phase !== "CARGADO" || !selectedSalt) return;
    const A = animRef.current;
    A.observing = true;
    zoneRef.current = zone;
    if (zone === "OX") {
      A.loopTarget = { x: 212, y: 232 };
    } else {
      A.loopTarget = { x: 195, y: 258 };
      telemetry("WRONG_ZONE", { salt: selectedSalt.id });
    }
    if (A.regulated && Object.keys(rows).length === 0) A.regulatedBonus = 4;
    // crea/reinicia la fila de esta sal con los datos de técnica
    setRows((r) => ({
      ...r,
      [selectedSalt.id]: { cleaned: loadedCleanRef.current, zone, colorOk: null, lambdaOk: null, configOk: null },
    }));
    if (!A.regulated) telemetry("UNREGULATED_OBSERVATION", { salt: selectedSalt.id });
    setPhase("EN_FLAMA");
    telemetry("OBSERVATION", {
      salt: selectedSalt.id,
      zone,
      lambda: selectedSalt.lambdaMain,
      regulated: A.regulated,
    });
  }

  // ---------- Cuestionario dentro de la observación ----------
  const colorOpts = useMemo(() => {
    if (!selectedSalt) return [];
    const wrongs = SPECTRA_SALTS.filter((s) => s.id !== selectedSalt.id).map((s) => s.color);
    return buildOptions(selectedSalt.color, wrongs, SPECTRA_SALTS.findIndex((s) => s.id === selectedSalt.id), 4);
  }, [selectedSalt]);

  const lambdaOpts = useMemo(() => {
    if (!selectedSalt) return [];
    const wrongs = SPECTRA_SALTS.filter((s) => s.id !== selectedSalt.id).map((s) => `${s.lambdaMain} nm`);
    return buildOptions(`${selectedSalt.lambdaMain} nm`, wrongs, SPECTRA_SALTS.findIndex((s) => s.id === selectedSalt.id) + 3, 4);
  }, [selectedSalt]);

  const configOpts = useMemo(() => {
    if (!selectedSalt) return [];
    const wrongs = SPECTRA_SALTS.filter((s) => s.id !== selectedSalt.id).map((s) => s.config);
    return buildOptions(selectedSalt.config, wrongs, SPECTRA_SALTS.findIndex((s) => s.id === selectedSalt.id) + 1, 4);
  }, [selectedSalt]);

  function answerObs(field: "colorOk" | "lambdaOk" | "configOk", choice: string, correct: string) {
    if (!selectedSalt) return;
    const ok = choice === correct;
    telemetry(ok ? "QUIZ_RIGHT" : "QUIZ_WRONG", { salt: selectedSalt.id, field, choice });
    setRows((r) => {
      const prev: ObsRow = r[selectedSalt.id] ?? {
        cleaned: loadedCleanRef.current,
        zone: zoneRef.current,
        colorOk: null,
        lambdaOk: null,
        configOk: null,
      };
      const selField = field === "colorOk" ? "colorSel" : field === "lambdaOk" ? "lambdaSel" : "configSel";
      return { ...r, [selectedSalt.id]: { ...prev, [field]: ok, [selField]: choice } };
    });
    if (field === "configOk") {
      if (ok) toast({ title: "Configuración correcta", description: `${selectedSalt.element}: ${selectedSalt.config}` });
      else toast({ title: "Incorrecto", description: `La configuración de ${selectedSalt.element} es ${selectedSalt.config}`, variant: "destructive" });
    }
    if (qStep < 2) {
      setQStep((s) => s + 1);
    } else {
      // fin del ensayo: registrar y preparar la siguiente sal
      const A = animRef.current;
      A.observing = false;
      A.saltRGB = null;
      A.loopTarget = { x: 470, y: 150 };
      setQStep(0);
      setPhase(A.regulated ? "REGULADO" : "ENCENDIDO");
      toast({ title: "Ensayo registrado", description: "Limpie el asa con HCl antes de la siguiente sal (paso 5 del manual)." });
    }
  }

  // ---------- Puntajes por apartado ----------
  const teoriaOk = useMemo(() => THEORY_QUIZ.filter((q, i) => teoriaAnswers[i] === q.answer).length, [teoriaAnswers]);
  const materialOk = useMemo(() => MATERIAL_QUIZ.filter((q, i) => materialAnswers[i] === q.answer).length, [materialAnswers]);
  const escenasOk = useMemo(() => P2_SCENES.filter((s) => sceneAnswers[s.key] === s.correct).length, [sceneAnswers]);
  const quizOk = useMemo(() => FINAL_QUIZ.filter((q, i) => quizAnswers[i] === q.answer).length, [quizAnswers]);

  const saltScore = (id: string) => {
    const r = rows[id];
    if (!r) return 0;
    return (
      (r.cleaned ? 1 : 0) +
      (r.zone === "OX" ? 1 : 0) +
      (r.colorOk ? 1 : 0) +
      (r.lambdaOk ? 1 : 0) +
      (r.configOk ? 2 : 0)
    );
  };
  const experimentoScore = useMemo(
    () => SPECTRA_SALTS.reduce((acc, s) => acc + saltScore(s.id), 0) + animRef.current.regulatedBonus,
     
    [rows]
  );

  const totalScore = Math.round(
    teoriaOk * 2.5 +
      materialOk * 3 +
      escenasOk * 2.5 +
      experimentoScore +
      quizOk * 2.5
  );

  // ---------- Progreso por apartado ----------
  const teoriaDone = Object.keys(teoriaAnswers).length === THEORY_QUIZ.length;
  const materialDone = Object.keys(materialAnswers).length === MATERIAL_QUIZ.length;
  const escenasDone = Object.keys(sceneAnswers).length === P2_SCENES.length;
  const experimentoDone = SPECTRA_SALTS.every((s) => rows[s.id]);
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
            flamaRegulada: animRef.current.regulatedBonus === 4,
            sales: Object.fromEntries(
              SPECTRA_SALTS.map((s) => {
                const r = rows[s.id];
                return [
                  s.id,
                  r
                    ? { zone: r.zone, cleaned: r.cleaned, colorSel: r.colorSel ?? null, lambdaSel: r.lambdaSel ?? null, configSel: r.configSel ?? null }
                    : null,
                ];
              })
            ),
          },
          data: {
            teoria: THEORY_QUIZ.map((q, i) => ({ q: q.q, respuesta: teoriaAnswers[i] ?? null, ok: teoriaAnswers[i] === q.answer })),
            material: MATERIAL_QUIZ.map((q, i) => ({ q: q.q, respuesta: materialAnswers[i] ?? null, ok: materialAnswers[i] === q.answer })),
            procedimiento: P2_SCENES.map((s) => ({ escena: s.key, respuesta: sceneAnswers[s.key] ?? null, ok: sceneAnswers[s.key] === s.correct })),
            experimento: {
              flamaRegulada: animRef.current.regulatedBonus === 4,
              sales: SPECTRA_SALTS.map((s) => {
                const r = rows[s.id];
                return r
                  ? {
                      elemento: s.element,
                      color: r.colorOk,
                      lambda: r.lambdaOk,
                      zona: r.zone,
                      limpia: r.cleaned,
                      config: r.configOk,
                      puntos: saltScore(s.id),
                    }
                  : { elemento: s.element, pendiente: true };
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
        practiceNumber={2}
        practiceId={practice.id}
        title="Espectros de emisión (color de la llama)"
        hazards={P2_HAZARDS}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Flame className="h-5 w-5 text-amber-600" /> Práctica 2 · Espectros de emisión (color de la llama)
          </h1>
          <p className="text-sm text-slate-500">
            Prueba de la flama con asa de nicromo · teoría de Bohr · zonas del mechero Bunsen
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
                En esta práctica comprobarás la existencia de los <strong>espectros de emisión</strong>: cada elemento
                metálico, al calentarse en la flama, emite luz de colores propios. Con el asa de nicromo tomarás
                pequeñas cantidades de sales (NaCl, KCl, LiCl, SrCl₂, BaCl₂, CuSO₄), las limpiarás con HCl y las
                llevarás a la <strong>zona de oxidación</strong> del mechero Bunsen para observar el color característico
                y su longitud de onda.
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
                  <li><strong>A · Marco teórico:</strong> espectros de emisión, teoría atómica de Bohr y series del hidrógeno (15 pts).</li>
                  <li><strong>B · Material y reactivos:</strong> reconoce el asa de nicromo, el HCl y las sales del manual (15 pts).</li>
                  <li><strong>C · Procedimiento:</strong> clasifica 6 escenas de técnica según los pasos del manual (15 pts).</li>
                  <li><strong>D · Experimento virtual:</strong> ensaya las 6 sales, registra color, λ y configuración electrónica (40 pts).</li>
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
                <CardTitle className="text-base flex items-center gap-2"><Atom className="h-4 w-4 text-violet-600" />Teoría atómica de Bohr</CardTitle>
                <CardDescription>El origen del color: saltos electrónicos cuantizados</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-2">
                  <BohrArt className="w-full max-w-md" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Waves className="h-4 w-4 text-violet-600" />Series espectrales del hidrógeno</CardTitle>
                <CardDescription>Lyman · Balmer · Paschen · Brackett · Pfund</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg bg-white border flex justify-center py-2">
                  <HydrogenSeriesArt className="w-full" />
                </div>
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
                  explanation={QUIZ_WHY[2].theory[i]}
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
                <CardTitle className="text-sm flex items-center gap-2"><FlaskConical className="h-4 w-4 text-emerald-600" />Instrumento clave</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-40">
                  <NichromeLoopArt className="h-32" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Sparkles className="h-4 w-4 text-emerald-600" />Limpieza entre muestras</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-40">
                  <HclWashArt className="h-32" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Flame className="h-4 w-4 text-emerald-600" />Muestras</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-white border flex items-center justify-center h-40">
                  <SaltWatchGlassArt className="h-32" label="NaCl" />
                </div>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  6 vidrios de reloj: NaCl · KCl · LiCl · SrCl₂ · BaCl₂ · CuSO₄ (manual)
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
                  explanation={QUIZ_WHY[2].material[i]}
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
                {escenasOk}/{P2_SCENES.length} escenas correctas · Clasifique cada paso y reciba la explicación
              </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {P2_SCENES.map((s) => {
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
                      <P2SceneArt scene={s.art} className="w-full" />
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
                <canvas ref={canvasRef} style={{ width: "100%" }} className="rounded-lg border bg-slate-950" />
                {phase === "EN_FLAMA" && selectedSalt && animRef.current.regulated && (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      <span className="text-sm font-semibold text-slate-700">
                        Espectro de líneas de {selectedSalt.element} — flama {selectedSalt.color.toLowerCase()}
                      </span>
                    </div>
                    <div className="relative h-12 rounded bg-slate-900 overflow-hidden border">
                      <span className="absolute left-2 top-1 text-[9px] text-slate-400">380 nm</span>
                      <span className="absolute right-2 top-1 text-[9px] text-slate-400">720 nm</span>
                      <span className="absolute left-1/2 top-1 text-[9px] text-slate-500 -translate-x-1/2">espectroscopio</span>
                      {selectedSalt.lines.map((nm) => {
                        if (nm > 720) return null;
                        const [r, g, b] = wavelengthToRGB(nm);
                        const left = ((nm - 380) / (720 - 380)) * 100;
                        return (
                          <div
                            key={nm}
                            className="absolute top-4 bottom-2 w-1.5 rounded"
                            style={{ left: `${left}%`, background: `rgb(${r},${g},${b})`, boxShadow: `0 0 8px rgb(${r},${g},${b})` }}
                            title={`${nm} nm`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Flujo del procedimiento (manual)</CardTitle>
                  <CardDescription>Encender → regular → limpiar → tomar → flama</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Sal a ensayar (vidrio de reloj)</Label>
                    <Select value={selectedSaltId} onValueChange={setSelectedSaltId} disabled={phase === "EN_FLAMA"}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione la sal…" />
                      </SelectTrigger>
                      <SelectContent>
                        {SPECTRA_SALTS.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name} ({s.symbol}) {rows[s.id] ? "✓" : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={lightBurner} disabled={phase !== "APAGADO"} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
                      <Play className="h-4 w-4" /> Encender
                    </Button>
                    <Button onClick={regulateFlame} disabled={phase !== "ENCENDIDO"} className="gap-2 bg-sky-600 hover:bg-sky-500">
                      <Wind className="h-4 w-4" /> Regular flama (azul)
                    </Button>
                    <Button variant="outline" onClick={cleanLoop} disabled={phase === "APAGADO" || phase === "ENCENDIDO" || phase === "EN_FLAMA"}>
                      Limpiar asa (HCl)
                    </Button>
                    <Button variant="outline" onClick={loadSalt} disabled={phase === "EN_FLAMA" || phase === "APAGADO" || phase === "ENCENDIDO"}>
                      Tomar la sal
                    </Button>
                  </div>
                  {phase === "CARGADO" && (
                    <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-amber-800">¿Dónde coloca el asa? (paso 3 del manual)</p>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => observe("OX")} className="bg-amber-600 hover:bg-amber-500 gap-1.5">
                          <Flame className="h-3.5 w-3.5" /> Borde · zona de oxidación
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => observe("RED")}>
                          Cono interior · reducción
                        </Button>
                      </div>
                    </div>
                  )}
                  <ol className="text-xs text-slate-500 space-y-1 list-decimal list-inside pt-1">
                    <li>Encienda el mechero y regule la flama hasta azul.</li>
                    <li>Limpie el alambre del asa en HCl (obligatorio).</li>
                    <li>Tome la sal y acérquela al borde de la flama (zona de oxidación).</li>
                    <li>Registre color, longitud de onda y configuración.</li>
                    <li>Limpie el asa y repita con cada elemento.</li>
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

              {phase === "EN_FLAMA" && selectedSalt && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-500" /> Observe la flama y registre ({qStep + 1}/3)
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {qStep === 0 ? "¿Qué color observa?" : qStep === 1 ? "¿Qué longitud de onda domina?" : "¿Cuál es la configuración electrónica?"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {qStep === 0 &&
                      colorOpts.map((opt) => (
                        <Button key={opt} variant="outline" className="w-full justify-start text-xs" onClick={() => answerObs("colorOk", opt, selectedSalt.color)}>
                          {opt}
                        </Button>
                      ))}
                    {qStep === 1 &&
                      lambdaOpts.map((opt) => (
                        <Button key={opt} variant="outline" className="w-full justify-start font-mono text-xs" onClick={() => answerObs("lambdaOk", opt, `${selectedSalt.lambdaMain} nm`)}>
                          {opt}
                        </Button>
                      ))}
                    {qStep === 2 &&
                      configOpts.map((opt) => (
                        <Button key={opt} variant="outline" className="w-full justify-start font-mono text-[11px]" onClick={() => answerObs("configOk", opt, selectedSalt.config)}>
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
              <CardTitle className="text-base">Resultados ({Object.keys(rows).length}/6 sales ensayadas)</CardTitle>
              <CardDescription>Registre color observado, longitud de onda y configuración electrónica — como el cuadro del manual</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Elemento</TableHead>
                    <TableHead>Símbolo</TableHead>
                    <TableHead>Color de la flama</TableHead>
                    <TableHead>Longitud de onda</TableHead>
                    <TableHead>Configuración electrónica</TableHead>
                    <TableHead>Técnica</TableHead>
                    <TableHead>Pts</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SPECTRA_SALTS.map((s) => {
                    const r = rows[s.id];
                    if (!r)
                      return (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium">{s.element}</TableCell>
                          <TableCell>{s.symbol}</TableCell>
                          <TableCell colSpan={5} className="text-center text-sm text-slate-300">
                            — pendiente de ensayar —
                          </TableCell>
                        </TableRow>
                      );
                    const pts = saltScore(s.id);
                    return (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.element}</TableCell>
                        <TableCell>{s.symbol}</TableCell>
                        {/* Color registrado por el alumno (nunca la respuesta del motor) */}
                        <TableCell>
                          {r.colorSel ? (
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="inline-block h-3.5 w-3.5 rounded-full border"
                                style={{ background: `rgb(${(SPECTRA_SALTS.find((x) => x.color === r.colorSel) ?? s).flameRGB[0]},${(SPECTRA_SALTS.find((x) => x.color === r.colorSel) ?? s).flameRGB[1]},${(SPECTRA_SALTS.find((x) => x.color === r.colorSel) ?? s).flameRGB[2]})` }}
                              />
                              {r.colorSel}
                              <Badge variant="outline" className={`text-[9px] ${r.colorOk ? "text-emerald-700 border-emerald-300" : "text-red-600 border-red-300"}`}>{r.colorOk ? "✓" : "✗"}</Badge>
                            </span>
                          ) : (
                            <span className="text-slate-300">— sin registrar —</span>
                          )}
                        </TableCell>
                        {/* Longitud de onda registrada por el alumno */}
                        <TableCell>
                          {r.lambdaSel ? (
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                              {r.lambdaSel}
                              <Badge variant="outline" className={`text-[9px] ${r.lambdaOk ? "text-emerald-700 border-emerald-300" : "text-red-600 border-red-300"}`}>{r.lambdaOk ? "✓" : "✗"}</Badge>
                            </span>
                          ) : (
                            <span className="text-slate-300">— sin registrar —</span>
                          )}
                        </TableCell>
                        {/* Configuración electrónica registrada por el alumno */}
                        <TableCell>
                          {r.configSel ? (
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                              {r.configSel}
                              <Badge variant="outline" className={`text-[9px] ${r.configOk ? "text-emerald-700 border-emerald-300" : "text-red-600 border-red-300"}`}>{r.configOk ? "✓" : "✗"}</Badge>
                            </span>
                          ) : (
                            <span className="text-slate-300">— sin registrar —</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            <Badge variant="outline" className={`text-[9px] ${r.cleaned ? "text-emerald-700 border-emerald-300" : "text-red-600 border-red-300"}`}>limpia {r.cleaned ? "✓" : "✗"}</Badge>
                            <Badge variant="outline" className={`text-[9px] ${r.zone === "OX" ? "text-emerald-700 border-emerald-300" : "text-red-600 border-red-300"}`}>{r.zone === "OX" ? "oxidación" : "reducción"}</Badge>
                          </div>
                        </TableCell>
                        <TableCell className={`font-semibold ${pts === 6 ? "text-emerald-600" : "text-amber-600"}`}>{pts}/6</TableCell>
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
                  explanation={QUIZ_WHY[2].final[i]}
                  pts={2.5}
                  committed={quizAnswers[i] ?? null}
                  onCommit={(sel) => setQuizAnswers((a) => ({ ...a, [i]: sel }))}
                  practiceId={practice.id}
                  practiceNumber={2}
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
            placeholder="Describa qué son los espectros de emisión, cómo la teoría de Bohr explica el color de cada metal, y las series espectrales del hidrógeno con su región del espectro…"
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

      <SocraticTutor practiceNumber={2} title="Espectros de emisión" sections={HINTS_P2} activeKey={activeTab} practiceId={practice.id} />
    </div>
  );
}
