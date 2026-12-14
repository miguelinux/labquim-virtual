"use client";

// ============================================================
// MOTOR DE SIMULACIÓN GENÉRICO — Prácticas personalizadas del docente
//
// Interpreta el JSON del experimento definido por el profesor
// (ExperimentDef): materiales del catálogo, reactivos, indicaciones
// por pasos, combinaciones → observaciones esperadas y medición de
// volúmenes en mL (utillería volumétrica: probeta, pipeta, bureta…).
// Conserva el patrón pedagógico Comprobar → retroalimentación y la
// telemetría de aprendizaje (CUSTOM_*).
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  Atom,
  Beaker,
  BookOpen,
  CheckCircle2,
  Circle,
  Droplet,
  Droplets,
  Eye,
  FileDown,
  Filter,
  FlaskConical,
  FlaskRound,
  Flame,
  Hand,
  Layers,
  ListChecks,
  Loader2,
  Lock,
  Pipette,
  Scale,
  Shirt,
  Slash,
  SprayCan,
  StickyNote,
  TestTube,
  TestTube2,
  Thermometer,
  UtensilsCrossed,
  Wind,
  Anchor,
  CookingPot,
  Glasses,
  CircleDot,
  RotateCcw,
  Save,
  Eraser,
  FlaskConical as FlaskIcon,
  Beaker as BeakerIcon,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import { apiFetch } from "@/lib/api";
import { getLabware, getReagent } from "@/lib/labware";
import type { CustomPracticeRow, CustomProgress, CustomQuestion, ExpCombo } from "@/lib/types";
import { EMPTY_CUSTOM_PROGRESS } from "@/lib/types";
import { LabRulesGate, QuizItem, SocraticTutor, type TutorSection } from "@/components/sims/LearningTools";

// ------------------------------------------------------------
// Iconos del catálogo de utillería (lucide seguros)
// ------------------------------------------------------------
const LABWARE_ICON: Record<string, typeof Beaker> = {
  cylinder: Droplets,
  beaker: Beaker,
  flask: FlaskConical,
  "flask-round": FlaskRound,
  pipette: Pipette,
  burette: TestTube2,
  dropper: Droplet,
  tube: TestTube,
  rack: Layers,
  "watch-glass": Circle,
  funnel: Filter,
  rod: Slash,
  "wash-bottle": SprayCan,
  spatula: UtensilsCrossed,
  burner: Flame,
  scale: Scale,
  thermometer: Thermometer,
  stand: Anchor,
  hood: Wind,
  oven: CookingPot,
  goggles: Glasses,
  gloves: Hand,
  coat: Shirt,
  "ph-paper": StickyNote,
};

const OBS_NOCHANGE = "Sin cambio notable";

interface Pour {
  reagentId: string;
  ml: number; // 0 para porciones de sólido
}

const CUSTOM_HINTS: Record<string, string[]> = {
  intro: [
    "Lea el título y el objetivo: ¿qué fenómeno químico va a estudiar hoy?",
    "Identifique en la introducción los conceptos que aún no domina y anótelos.",
    "Relacione la práctica con un ejemplo cotidiano o industrial antes de avanzar.",
  ],
  teoria: [
    "¿Qué especie química reacciona con cuál según el fundamento?",
    "Subraye los términos nuevos y conecte cada uno con la ecuación o principio central.",
    "Anticipe: ¿qué evidencia experimental confirmaría la teoría que acaba de leer?",
  ],
  material: [
    "¿Qué piezas del catálogo son volumétricas y qué ventaja ofrece cada una?",
    "Verifique que la capacidad de su recipiente sea suficiente para los volúmenes del procedimiento.",
    "¿Qué instrumento usaría si necesitara la medición MÁS precisa? Compare las divisiones.",
  ],
  procedimiento: [
    "Lea TODOS los pasos antes de tocar el material e identifique su orden lógico.",
    "¿En qué paso se mide un volumen? ¿Con qué instrumento lo haría usted?",
    "Conecte cada paso con la combinación de reactivos que espera el procedimiento.",
  ],
  experimento: [
    "Coloque primero el recipiente adecuado sobre la mesa de trabajo.",
    "Si el procedimiento pide un volumen exacto, use el instrumento volumétrico y ajuste el menisco con cuidado.",
    "Registre cada observación en su cuaderno ANTES de comprobarla; el primer intento puntúa.",
    "¿Qué combinación produjo el cambio descrito en el procedimiento? Enjuague y pruebe una a la vez.",
  ],
  cuestionario: [
    "Responda con base en lo observado en el banco de trabajo, no por eliminación.",
    "Relea la retroalimentación de cada ensayo del cuaderno de laboratorio.",
    "Si duda entre dos opciones, elija la que se apoya en la evidencia que usted registró.",
  ],
};

/** Render de texto simple con párrafos y viñetas (contenido del docente). */
function ContentText({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  if (lines.length === 0) return null;
  return (
    <div className="space-y-2">
      {lines.map((l, i) => {
        const t = l.trim();
        const bullet = /^[-•*]\s+/.test(t) || /^\d+[.)]\s+/.test(t);
        return (
          <p key={i} className={`text-sm leading-relaxed text-slate-700 ${bullet ? "pl-4 border-l-2 border-emerald-200 ml-1" : ""}`}>
            {bullet ? t.replace(/^([-•*]|\d+[.)])\s+/, "") : t}
          </p>
        );
      })}
    </div>
  );
}

export default function CustomSim({ practice }: { practice: CustomPracticeRow }) {
  const backToHome = useAppStore((s) => s.backToHome);
  const exp = practice.content.experimento;
  const quiz = practice.content.cuestionario;
  const tol = exp.targetToleranceMl > 0 ? exp.targetToleranceMl : 0.5;

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [progress, setProgress] = useState<CustomProgress>(practice.session?.progress ?? { ...EMPTY_CUSTOM_PROGRESS });
  const [blocked, setBlocked] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("intro");

  // ---- Banco de trabajo ----
  const [vesselId, setVesselId] = useState<string | null>(null);
  const [pours, setPours] = useState<Pour[]>([]);
  const [pourReagent, setPourReagent] = useState<string | null>(null);
  const [pourMl, setPourMl] = useState(10);
  const [deviceId, setDeviceId] = useState<string>("directo");
  const [lastEvent, setLastEvent] = useState<{ kind: "ok" | "none" | "warn"; title: string; text: string } | null>(null);

  // ---- Registro y cierre ----
  const [regSel, setRegSel] = useState<Record<string, string>>({});
  const [conclusions, setConclusions] = useState(progress.conclusions ?? "");
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(practice.session?.status === "COMPLETED");
  const [finalScore, setFinalScore] = useState<number | null>(practice.session?.bestScore ?? null);
  const [busy, setBusy] = useState(true);

  const poursRef = useRef<Pour[]>([]);
  poursRef.current = pours;

  // ---------- Sesión (gate de publicación en servidor) ----------
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await apiFetch("/api/custom-sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ practiceId: practice.id }),
        });
        const data = await res.json();
        if (!alive) return;
        if (!res.ok) {
          setBlocked(data.error ?? "Esta práctica no está disponible en este momento.");
          setBusy(false);
          return;
        }
        setSessionId(data.session.id);
        setProgress(data.session.progress as CustomProgress);
        setBusy(false);
      } catch {
        if (!alive) return;
        setBlocked("No fue posible conectar con el servidor.");
        setBusy(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [practice.id]);

  const saveProgress = useCallback(
    (next: CustomProgress) => {
      apiFetch("/api/custom-sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ practiceId: practice.id, progress: next }),
      }).catch(() => {});
    },
    [practice.id]
  );

  function telemetry(type: string, payload: Record<string, unknown>) {
    apiFetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, practiceId: -1, type, payload: { customPracticeId: practice.id, ...payload } }),
    }).catch(() => {});
  }

  // ---------- Derivados del banco ----------
  const vessel = vesselId ? getLabware(vesselId) : null;
  const totalMl = useMemo(() => pours.reduce((a, p) => a + p.ml, 0), [pours]);
  const vesselIds = useMemo(() => exp.materials.filter((id) => getLabware(id)?.holdable), [exp.materials]);
  const measureIds = useMemo(() => exp.materials.filter((id) => getLabware(id)?.measures), [exp.materials]);
  // Color del líquido: el último vertido; si un ensayo con color definido
  // ya ocurrió en este recipiente, prevalece su color de resultado.
  const liquidColor = useMemo(() => {
    const ids = [...new Set(pours.map((p) => p.reagentId))].sort();
    const combo = [...exp.combos]
      .filter((c) => c.resultColor)
      .find((c) => {
        const cr = [...c.reagents].sort();
        return cr.length === ids.length && cr.every((v, i) => v === ids[i]);
      });
    if (combo) return combo.resultColor!;
    const liq = [...pours].reverse().find((p) => getReagent(p.reagentId)?.state === "LIQUIDO");
    return liq ? getReagent(liq.reagentId)!.color : "#ffffff";
  }, [pours, exp.combos]);
  const fillPct = vessel?.capacityMl ? Math.min(100, (totalMl / vessel.capacityMl) * 100) : 0;

  // Opciones de observación por ensayo (orden estable, distinto por fila)
  const obsOptions = useMemo(() => {
    const set = [...new Set([...exp.combos.map((c) => c.observation), OBS_NOCHANGE])];
    return exp.combos.map((_, i) => {
      const rot = (i * 3 + 1) % set.length;
      return [...set.slice(rot), ...set.slice(0, rot)];
    });
  }, [exp.combos]);

  // ---------- Vertido ----------
  function placeVessel(id: string) {
    if (vesselId !== id) {
      setVesselId(id);
      setPours([]);
      setLastEvent(null);
    }
  }

  function doPour() {
    if (!vessel || !pourReagent) return;
    const rg = getReagent(pourReagent);
    if (!rg) return;

    const dev = deviceId !== "directo" ? getLabware(deviceId) : null;
    const ml = rg.state === "SOLIDO" ? 0 : pourMl;

    if (rg.state === "LIQUIDO") {
      const cap = vessel.capacityMl ?? 100;
      if (totalMl + ml > cap) {
        toast({
          title: "Capacidad excedida",
          description: `${vessel.name} solo admite ${cap} mL. Vacíe o enjuague antes de continuar.`,
          variant: "destructive",
        });
        telemetry("CUSTOM_SAFETY", { event: "OVERFLOW", vessel: vessel.id, ml });
        return;
      }
      if (dev && dev.capacityMl && ml > dev.capacityMl) {
        toast({
          title: "El instrumento no alcanza",
          description: `${dev.name} solo permite ${dev.capacityMl} mL por transferencia.`,
          variant: "destructive",
        });
        return;
      }
    }

    const nextPours = [...poursRef.current, { reagentId: pourReagent, ml }];
    setPours(nextPours);

    // Medición de volumen (utillería volumétrica o vertido directo)
    let next: CustomProgress = { ...progress };
    if (exp.targetVolumeMl != null && rg.state === "LIQUIDO") {
      const okVol = Math.abs(ml - exp.targetVolumeMl) <= tol;
      // Se conserva la medición EXITOSA (la última vertida errónea no la reemplaza)
      next = {
        ...next,
        volumeMeasured: okVol ? ml : next.volumeMeasured,
        volumeOk: next.volumeOk === true ? true : okVol,
      };
      telemetry("CUSTOM_VOLUME", { ml, ok: okVol, target: exp.targetVolumeMl, device: deviceId });
      if (okVol) {
        toast({ title: "Medición registrada", description: `Vertió ${ml.toFixed(ml < 10 ? 1 : 1)} mL dentro de la tolerancia del procedimiento.` });
      }
    }

    // Coincidencia de combinaciones → observación
    const ids = [...new Set(nextPours.map((p) => p.reagentId))].sort();
    const combo = exp.combos.find((c) => {
      const cr = [...c.reagents].sort();
      if (cr.length !== ids.length || cr.some((v, i) => v !== ids[i])) return false;
      if (c.volumeMl != null && rg.state === "LIQUIDO") {
        const t = nextPours.filter((p) => p.reagentId === pourReagent).reduce((a, p) => a + p.ml, 0);
        return Math.abs(t - c.volumeMl) <= tol;
      }
      return true;
    });

    if (combo && !next.foundCombos.includes(combo.id)) {
      const idx = exp.combos.indexOf(combo);
      next = {
        ...next,
        foundCombos: [...next.foundCombos, combo.id],
        stepsDone: idx < exp.steps.length && !next.stepsDone.includes(idx) ? [...next.stepsDone, idx] : next.stepsDone,
      };
      setLastEvent({
        kind: combo.ok ? "ok" : "warn",
        title: combo.ok ? "Reacción esperada del procedimiento" : "Observación registrada",
        text: combo.observation,
      });
      telemetry("CUSTOM_COMBO", { comboId: combo.id, ok: combo.ok, observation: combo.observation, totalMl: totalMl + ml });
    } else if (!combo) {
      setLastEvent({
        kind: "none",
        title: "Observación",
        text: "No se observa un cambio notable en el recipiente. Enjuague y pruebe otra combinación del procedimiento.",
      });
    }

    setProgress(next);
    saveProgress(next);
    setPourReagent(null);
  }

  function rinse() {
    if (pours.length === 0) return;
    setPours([]);
    setLastEvent({ kind: "none", title: "Enjuague", text: "Recipiente vaciado y enjuagado con agua destilada. Listo para el siguiente ensayo." });
    telemetry("CUSTOM_RINSE", { vessel: vesselId });
  }

  // ---------- Registro del cuaderno ----------
  function commitRegistro(c: ExpCombo) {
    if (!progress.foundCombos.includes(c.id)) {
      toast({ title: "Ensayo pendiente", description: "Realice primero esta combinación en el banco de trabajo.", variant: "destructive" });
      return;
    }
    const picked = regSel[c.id];
    if (!picked) {
      toast({ title: "Falta la observación", description: "Seleccione la observación que registró al realizar el ensayo.", variant: "destructive" });
      return;
    }
    const opts = obsOptions[exp.combos.indexOf(c)];
    const ok = picked === c.observation;
    const next: CustomProgress = {
      ...progress,
      registros: { ...progress.registros, [c.id]: { obs: picked, ok } },
    };
    setProgress(next);
    saveProgress(next);
    telemetry("CUSTOM_REGISTRATION", { comboId: c.id, ok, obs: picked });
    toast({
      title: ok ? "Registro correcto" : "Registro incorrecto",
      description: ok ? "La observación coincide con lo esperado." : "Revise la retroalimentación del ensayo.",
      variant: ok ? "default" : "destructive",
    });
  }

  function toggleStep(i: number) {
    const done = progress.stepsDone.includes(i);
    const next: CustomProgress = {
      ...progress,
      stepsDone: done ? progress.stepsDone.filter((x) => x !== i) : [...progress.stepsDone, i],
    };
    setProgress(next);
    saveProgress(next);
  }

  function commitQuiz(q: CustomQuestion, sel: number) {
    const ok = sel === q.correct;
    const next: CustomProgress = {
      ...progress,
      quiz: { ...progress.quiz, [q.id]: { picked: sel, ok } },
    };
    setProgress(next);
    saveProgress(next);
    telemetry("CUSTOM_QUIZ", { questionId: q.id, ok });
  }

  // ---------- Puntaje ----------
  const regsOk = exp.combos.filter((c) => progress.registros[c.id]?.ok === true).length;
  const quizOk = quiz.filter((q) => progress.quiz[q.id]?.ok).length;

  const scoreParts = useMemo(() => {
    const parts: { label: string; got: number; max: number }[] = [];
    const hasCombos = exp.combos.length > 0;
    const hasVol = exp.targetVolumeMl != null;
    const hasQuiz = quiz.length > 0;
    const n = (hasCombos ? 1 : 0) + (hasVol ? 1 : 0) + (hasQuiz ? 1 : 0) || 1;
    const w = 100 / n;
    if (hasCombos) parts.push({ label: "Registros del experimento", got: (regsOk / exp.combos.length) * w, max: w });
    if (hasVol) parts.push({ label: "Medición de volumen", got: progress.volumeOk ? w : 0, max: w });
    if (hasQuiz) parts.push({ label: "Cuestionario", got: (quizOk / quiz.length) * w, max: w });
    if (parts.length === 0) parts.push({ label: "Procedimiento realizado", got: progress.foundCombos.length > 0 || progress.stepsDone.length > 0 ? 100 : 0, max: 100 });
    return parts;
  }, [exp.combos, exp.targetVolumeMl, quiz.length, regsOk, quizOk, progress.volumeOk, progress.foundCombos.length, progress.stepsDone.length]);

  const totalScore = Math.round(scoreParts.reduce((a, p) => a + p.got, 0) * 10) / 10;
  const quizWeight = scoreParts.find((p) => p.label === "Cuestionario")?.max ?? 0;
  const quizPts = quiz.length > 0 ? Math.round((quizWeight / quiz.length) * 10) / 10 : 0;
  const quizAllDone = quiz.length > 0 && quiz.every((q) => progress.quiz[q.id] !== undefined);
  const allRegsDone = exp.combos.length === 0 || exp.combos.every((c) => progress.registros[c.id] !== undefined);

  async function completePractice() {
    if (!quizAllDone && quiz.length > 0) {
      toast({ title: "Cuestionario incompleto", description: "Compruebe todas las preguntas antes de completar la práctica.", variant: "destructive" });
      return;
    }
    if (!allRegsDone && exp.combos.length > 0) {
      toast({ title: "Cuaderno incompleto", description: "Registre y compruebe la observación de cada ensayo del experimento.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const next: CustomProgress = { ...progress, conclusions };
      const res = await apiFetch("/api/custom-sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // bestScore es solo informativo: el servidor recalifica contra el contenido.
        body: JSON.stringify({ practiceId: practice.id, progress: next, bestScore: totalScore, status: "COMPLETED", conclusions }),
      });
      if (!res.ok) {
        const d = await res.json();
        toast({ title: "No se pudo completar", description: d.error ?? "Intente nuevamente.", variant: "destructive" });
        return;
      }
      const rd = (await res.json()) as { session?: { bestScore?: number | null } };
      const verified = rd.session?.bestScore ?? totalScore;
      setCompleted(true);
      setFinalScore(verified);
      telemetry("CUSTOM_COMPLETE", { score: verified, registrosOk: regsOk, quizOk });
      toast({ title: "¡Práctica completada!", description: `Puntaje verificado: ${verified}/100` });
    } finally {
      setSaving(false);
    }
  }

  function downloadPdf() {
    if (!sessionId) return;
    import("jspdf").then(({ jsPDF }) => {
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const W = 210;
      let y = 20;
      const user = useAppStore.getState().user;

      doc.setFillColor(4, 120, 87);
      doc.rect(0, 0, W, 34, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.text("LabQuim Virtual — Reporte de Práctica", 14, 16);
      doc.setFontSize(10);
      doc.text("Práctica personalizada del docente · Tecnológico Superior de Jalisco — Campus Zapopan", 14, 25);

      doc.setTextColor(30, 41, 59);
      doc.setFontSize(12);
      y = 46;
      doc.text(`Alumno: ${user?.fullName ?? "—"}`, 14, y); y += 6;
      doc.text(`No. Control: ${user?.controlNumber ?? "—"}    Grupo: ${user?.group ?? "—"}    Carrera: ${user?.career ?? "—"}`, 14, y); y += 6;
      doc.text(`Práctica: ${practice.title}`, 14, y); y += 6;
      if (practice.subtitle) { doc.text(`Subtítulo: ${practice.subtitle}`, 14, y); y += 6; }
      doc.text(`Docente: ${practice.authorName}    Estado: ${completed ? "Completada" : "En progreso"}`, 14, y); y += 6;
      doc.text(`Puntaje: ${finalScore ?? totalScore}/100`, 14, y); y += 10;

      // Desglose
      doc.setFontSize(13);
      doc.text("Desglose de la evaluación", 14, y); y += 4;
      doc.setDrawColor(4, 120, 87);
      doc.line(14, y, W - 14, y); y += 7;
      doc.setFontSize(10);
      for (const p of scoreParts) {
        doc.text(`· ${p.label}: ${Math.round(p.got * 10) / 10} / ${Math.round(p.max)} pts`, 16, y); y += 5;
      }
      if (exp.targetVolumeMl != null) {
        doc.text(`· Volumen medido: ${progress.volumeMeasured != null ? `${progress.volumeMeasured} mL (objetivo ${exp.targetVolumeMl} ± ${tol} mL)` : "sin medir"}`, 16, y); y += 5;
      }
      y += 4;

      // Registros
      if (exp.combos.length > 0) {
        if (y > 240) { doc.addPage(); y = 20; }
        doc.setFontSize(13);
        doc.text("Cuaderno de laboratorio (ensayos)", 14, y); y += 4;
        doc.setDrawColor(4, 120, 87);
        doc.line(14, y, W - 14, y); y += 7;
        doc.setFontSize(10);
        exp.combos.forEach((c, i) => {
          const names = c.reagents.map((r) => getReagent(r)?.name ?? r).join(" + ");
          const reg = progress.registros[c.id];
          const lines = doc.splitTextToSize(`${i + 1}. ${names}${c.volumeMl != null ? ` — ${c.volumeMl} mL` : ""} → ${reg ? `${reg.ok ? "OK" : "Incorrecto"}: ${reg.obs}` : "sin registrar"}`, W - 30) as string[];
          for (const ln of lines) { doc.text(ln, 14, y); y += 4.5; }
          y += 2;
        });
      }

      // Conclusiones
      if (conclusions) {
        if (y > 230) { doc.addPage(); y = 20; }
        doc.setFontSize(13);
        doc.text("Conclusiones del alumno", 14, y); y += 4;
        doc.setDrawColor(4, 120, 87);
        doc.line(14, y, W - 14, y); y += 7;
        doc.setFontSize(10);
        const lines = doc.splitTextToSize(conclusions, W - 28) as string[];
        for (const ln of lines) {
          doc.text(ln, 14, y); y += 4.6;
          if (y > 275) { doc.addPage(); y = 20; }
        }
      }

      y = Math.max(y + 12, 262);
      doc.setDrawColor(100, 116, 139);
      doc.line(30, y, 85, y);
      doc.line(115, y, 175, y);
      doc.setFontSize(9);
      doc.text("Alumno", 48, y + 4);
      doc.text("Docente", 138, y + 4);

      doc.save(`reporte-practica-${practice.id.slice(0, 8)}-${user?.controlNumber ?? user?.id ?? "alumno"}.pdf`);
      toast({ title: "Reporte PDF generado", description: "Revise sus descargas." });
    });
  }

  // ---------- Apartados disponibles ----------
  const tabs = useMemo(() => {
    const t: { key: string; label: string }[] = [{ key: "intro", label: "Introducción" }];
    if (practice.content.teoria.trim()) t.push({ key: "teoria", label: "Marco teórico" });
    if (practice.content.material.trim() || exp.materials.length || exp.reagents.length) t.push({ key: "material", label: "Material" });
    if (practice.content.procedimiento.trim() || exp.steps.length) t.push({ key: "procedimiento", label: "Procedimiento" });
    t.push({ key: "experimento", label: "Experimento" });
    if (quiz.length) t.push({ key: "cuestionario", label: "Cuestionario" });
    return t;
  }, [practice.content, exp.materials, exp.reagents, exp.steps, quiz.length]);

  const tutorSections: TutorSection[] = useMemo(
    () =>
      tabs
        .filter((t) => t.key !== "intro")
        .map((t) => ({
          key: t.key,
          label: t.label,
          hints: CUSTOM_HINTS[t.key] ?? ["Revise el apartado con calma y conecte cada idea con lo observado."],
        })),
    [tabs]
  );

  // ---------- Estados de bloqueo ----------
  if (blocked) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <div className="h-16 w-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto">
          <Lock className="h-8 w-8 text-slate-400" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">Práctica no disponible</h2>
        <p className="text-sm text-slate-500">{blocked}</p>
        <Button variant="outline" onClick={backToHome} className="gap-2">
          Volver a mis prácticas
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <LabRulesGate practiceNumber={0} title={practice.title} hazards={practice.hazards} storageKey={`labquim_custom_${practice.id}`} />

      {busy ? (
        <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-emerald-500" /></div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FlaskIcon className="h-5 w-5 text-emerald-600" /> {practice.title}
              </h1>
              <p className="text-sm text-slate-500">
                Práctica del docente · {practice.authorName}{practice.subtitle ? ` — ${practice.subtitle}` : ""}
              </p>
            </div>
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-sm px-3 py-1.5">
              Puntaje: {completed ? finalScore : totalScore}/100
            </Badge>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="flex flex-wrap h-auto gap-1">
              {tabs.map((t) => (
                <TabsTrigger key={t.key} value={t.key} className="gap-1.5">
                  {t.key === "intro" && <BookOpen className="h-3.5 w-3.5" />}
                  {t.key === "teoria" && <Atom className="h-3.5 w-3.5" />}
                  {t.key === "material" && <BeakerIcon className="h-3.5 w-3.5" />}
                  {t.key === "procedimiento" && <ListChecks className="h-3.5 w-3.5" />}
                  {t.key === "experimento" && <FlaskConical className="h-3.5 w-3.5" />}
                  {t.key === "cuestionario" && <CircleDot className="h-3.5 w-3.5" />}
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* ---------- INTRO ---------- */}
            <TabsContent value="intro" className="mt-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2"><BookOpen className="h-4 w-4 text-emerald-600" />{practice.title}</CardTitle>
                  {practice.subtitle && <CardDescription>{practice.subtitle}</CardDescription>}
                </CardHeader>
                <CardContent className="space-y-4">
                  {practice.objective && (
                    <Alert className="border-emerald-200 bg-emerald-50">
                      <Eye className="h-4 w-4 text-emerald-600" />
                      <AlertTitle className="text-sm">Objetivo de la práctica</AlertTitle>
                      <AlertDescription><ContentText text={practice.objective} /></AlertDescription>
                    </Alert>
                  )}
                  {practice.content.intro && <ContentText text={practice.content.intro} />}
                  {practice.hazards.length > 0 && (
                    <Alert className="border-amber-200 bg-amber-50">
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                      <AlertTitle className="text-sm">Peligros específicos</AlertTitle>
                      <AlertDescription>
                        <ul className="space-y-1">
                          {practice.hazards.map((h) => (
                            <li key={h} className="text-[12.5px] flex gap-1.5"><span className="text-amber-600 shrink-0">▸</span> {h}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}
                  <Button onClick={() => setActiveTab(tabs[1]?.key ?? "experimento")} className="bg-emerald-600 hover:bg-emerald-500 gap-2">
                    Comenzar <ListChecks className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ---------- TEORÍA ---------- */}
            {practice.content.teoria.trim() && (
              <TabsContent value="teoria" className="mt-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2"><Atom className="h-4 w-4 text-emerald-600" />Marco teórico</CardTitle>
                  </CardHeader>
                  <CardContent><ContentText text={practice.content.teoria} /></CardContent>
                </Card>
              </TabsContent>
            )}

            {/* ---------- MATERIAL ---------- */}
            {(practice.content.material.trim() || exp.materials.length > 0 || exp.reagents.length > 0) && (
              <TabsContent value="material" className="mt-4 space-y-4">
                {practice.content.material.trim() && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2"><BeakerIcon className="h-4 w-4 text-emerald-600" />Material y reactivos de la práctica</CardTitle>
                    </CardHeader>
                    <CardContent><ContentText text={practice.content.material} /></CardContent>
                  </Card>
                )}
                <div className="grid lg:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Utillería y equipo disponible</CardTitle>
                      <CardDescription>Catálogo colocado por su profesor en la mesa de trabajo</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-1.5">
                      {exp.materials.map((id) => {
                        const l = getLabware(id);
                        if (!l) return null;
                        const Icon = LABWARE_ICON[l.icon] ?? Beaker;
                        return (
                          <div key={id} className="flex items-start gap-2 rounded-lg border p-2">
                            <Icon className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-slate-800">
                                {l.name}
                                {l.capacityMl ? <span className="text-slate-400 font-normal"> · {l.capacityMl} mL</span> : null}
                                {l.graduation ? <span className="text-emerald-700 text-[11px]"> (división {l.graduation} mL)</span> : null}
                              </p>
                              <p className="text-[11.5px] text-slate-500">{l.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                      {exp.materials.length === 0 && <p className="text-sm text-slate-400 italic">El docente no colocó utillería en esta práctica.</p>}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Reactivos a disposición</CardTitle>
                      <CardDescription>Frascos habilitados para esta práctica</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-1.5">
                      {exp.reagents.map((id) => {
                        const r = getReagent(id);
                        if (!r) return null;
                        return (
                          <div key={id} className="flex items-start gap-2 rounded-lg border p-2">
                            <span className="h-4 w-4 rounded-full border border-slate-300 mt-0.5 shrink-0" style={{ background: r.color }} />
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-slate-800">
                                {r.name} <span className="text-slate-400 font-mono text-[11px]">{r.formula}</span>
                                {r.concentration ? <Badge variant="outline" className="ml-1.5 text-[10px] px-1 py-0">{r.concentration}</Badge> : null}
                              </p>
                              <p className="text-[11.5px] text-slate-500">{r.desc} · {r.state.toLowerCase()}</p>
                            </div>
                          </div>
                        );
                      })}
                      {exp.reagents.length === 0 && <p className="text-sm text-slate-400 italic">El docente no habilitó reactivos en esta práctica.</p>}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            )}

            {/* ---------- PROCEDIMIENTO ---------- */}
            {(practice.content.procedimiento.trim() || exp.steps.length > 0) && (
              <TabsContent value="procedimiento" className="mt-4 space-y-4">
                {practice.content.procedimiento.trim() && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2"><BookOpen className="h-4 w-4 text-emerald-600" />Indicaciones generales</CardTitle>
                    </CardHeader>
                    <CardContent><ContentText text={practice.content.procedimiento} /></CardContent>
                  </Card>
                )}
                {exp.steps.length > 0 && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2"><ListChecks className="h-4 w-4 text-emerald-600" />Pasos de la experiencia</CardTitle>
                      <CardDescription>Marque cada paso al realizarlo; los pasos ligados a una reacción se marcan solos al obtenerla</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {exp.steps.map((s, i) => (
                        <label key={i} className={`flex items-start gap-3 rounded-lg border p-2.5 cursor-pointer transition-colors ${progress.stepsDone.includes(i) ? "border-emerald-300 bg-emerald-50/60" : "border-slate-200 hover:bg-slate-50"}`}>
                          <Checkbox
                            checked={progress.stepsDone.includes(i)}
                            onCheckedChange={() => toggleStep(i)}
                            className="mt-0.5"
                            aria-label={`Paso ${i + 1}`}
                          />
                          <span className="text-[13px] leading-snug text-slate-700">
                            <strong className="text-emerald-700 font-semibold mr-1">{i + 1}.</strong>
                            {s}
                          </span>
                        </label>
                      ))}
                      <p className="text-xs text-slate-500 pt-1">{progress.stepsDone.length}/{exp.steps.length} pasos realizados</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            )}

            {/* ---------- EXPERIMENTO (banco de trabajo genérico) ---------- */}
            <TabsContent value="experimento" className="mt-4 space-y-4">
              <div className="grid lg:grid-cols-[1fr_1.3fr_1fr] gap-4">
                {/* Materiales */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Vitrina de material</CardTitle>
                    <CardDescription className="text-xs">Clic en un recipiente para colocarlo en la mesa</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-1.5 max-h-[380px] overflow-y-auto">
                    {exp.materials.map((id) => {
                      const l = getLabware(id);
                      if (!l) return null;
                      const Icon = LABWARE_ICON[l.icon] ?? Beaker;
                      const active = vesselId === id;
                      return (
                        <button
                          key={id}
                          onClick={() => l.holdable && placeVessel(id)}
                          disabled={!l.holdable}
                          className={`w-full flex items-start gap-2 rounded-lg border p-2 text-left transition-colors ${
                            active ? "border-emerald-400 bg-emerald-50" : l.holdable ? "border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40" : "border-slate-200 opacity-70"
                          }`}
                        >
                          <Icon className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-medium text-slate-800 leading-tight">{l.name}</p>
                            <p className="text-[10.5px] text-slate-500 leading-tight">{l.holdable ? "Clic para colocar en la mesa" : "Material de apoyo"}</p>
                          </div>
                        </button>
                      );
                    })}
                    {exp.materials.length === 0 && <p className="text-xs text-slate-400 italic p-2">Sin utillería definida por el docente.</p>}
                  </CardContent>
                </Card>

                {/* Mesa de trabajo */}
                <Card className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Mesa de trabajo</CardTitle>
                    <CardDescription className="text-xs">
                      {vessel ? vessel.name : "Coloque un recipiente desde la vitrina"}
                      {vessel?.graduation ? ` · división ${vessel.graduation} mL` : ""}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Recipiente */}
                    <div className="rounded-xl bg-gradient-to-b from-slate-100 to-slate-200 border p-4 flex justify-center">
                      <div className="relative h-52 w-32">
                        <div className="absolute inset-x-0 top-0 bottom-0 border-[3px] border-slate-400/80 rounded-b-[2rem] rounded-t-lg bg-white/50 overflow-hidden">
                          <div
                            className="absolute bottom-0 inset-x-0 transition-all duration-500"
                            style={{ height: `${fillPct}%`, background: liquidColor, opacity: 0.88 }}
                          />
                          {vessel?.graduation && vessel.capacityMl
                            ? Array.from({ length: 5 }, (_, k) => {
                                const frac = (k + 1) / 5;
                                return (
                                  <div key={k} className="absolute right-0 flex items-center gap-0.5" style={{ bottom: `${frac * 92}%` }}>
                                    <span className="text-[8px] text-slate-500">{Math.round(vessel.capacityMl! * frac)}</span>
                                    <span className="block h-[1px] w-3 bg-slate-400" />
                                  </div>
                                );
                              })
                            : null}
                        </div>
                        {fillPct > 0 && (
                          <span className="absolute left-1/2 -translate-x-1/2 top-1/2 text-[10px] font-semibold text-slate-600 bg-white/70 rounded px-1">
                            {totalMl.toFixed(1)} mL
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500">Contenido: {pours.length === 0 ? "vacío" : `${pours.length} vertido(s) · ${totalMl.toFixed(1)} mL`}</span>
                      <Button size="sm" variant="outline" onClick={rinse} disabled={pours.length === 0} className="gap-1.5 text-slate-600">
                        <RotateCcw className="h-3.5 w-3.5" /> Enjuagar
                      </Button>
                    </div>

                    {lastEvent && (
                      <Alert className={lastEvent.kind === "ok" ? "border-emerald-300 bg-emerald-50" : lastEvent.kind === "warn" ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-slate-50"}>
                        {lastEvent.kind === "ok" ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : lastEvent.kind === "warn" ? <AlertTriangle className="h-4 w-4 text-amber-600" /> : <Eye className="h-4 w-4 text-slate-500" />}
                        <AlertTitle className="text-sm">{lastEvent.title}</AlertTitle>
                        <AlertDescription className="text-xs">{lastEvent.text}</AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                {/* Reactivos */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Frascos de reactivos</CardTitle>
                    <CardDescription className="text-xs">Clic en un frasco para medir y verter</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-1.5 max-h-[380px] overflow-y-auto">
                    {exp.reagents.map((id) => {
                      const r = getReagent(id);
                      if (!r) return null;
                      const active = pourReagent === id;
                      return (
                        <button
                          key={id}
                          onClick={() => {
                            setPourReagent(id);
                            const cap = vessel?.capacityMl ?? 100;
                            const rest = Math.max(0, cap - totalMl);
                            setPourMl(Math.min(10, Math.max(0.5, rest)));
                          }}
                          className={`w-full flex items-start gap-2 rounded-lg border p-2 text-left transition-colors ${active ? "border-emerald-400 bg-emerald-50" : "border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40"}`}
                        >
                          <span className="h-4 w-4 rounded-full border border-slate-300 mt-0.5 shrink-0" style={{ background: r.color }} />
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-medium text-slate-800 leading-tight">{r.name}</p>
                            <p className="text-[10.5px] text-slate-500 leading-tight">{r.formula}{r.concentration ? ` · ${r.concentration}` : ""} · {r.state.toLowerCase()}</p>
                          </div>
                        </button>
                      );
                    })}
                    {exp.reagents.length === 0 && <p className="text-xs text-slate-400 italic p-2">Sin reactivos definidos por el docente.</p>}
                  </CardContent>
                </Card>
              </div>

              {/* Panel de medición y vertido */}
              {pourReagent && (() => {
                const r = getReagent(pourReagent);
                if (!r || !vessel) {
                  return (
                    <Card className="border-amber-300 bg-amber-50/50">
                      <CardContent className="py-3 text-sm text-amber-800 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        {r ? "Primero coloque un recipiente desde la vitrina de material." : "Reactivo no disponible."}
                      </CardContent>
                    </Card>
                  );
                }
                const dev = deviceId !== "directo" ? getLabware(deviceId) : null;
                const cap = vessel.capacityMl ?? 100;
                const rest = Math.max(0, cap - totalMl);
                const maxMl = Math.min(rest, dev?.capacityMl ?? 100000);
                const step = dev?.graduation ?? 1;
                return (
                  <Card className="border-emerald-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <span className="h-3.5 w-3.5 rounded-full border border-slate-300" style={{ background: r.color }} />
                        Medir y verter: {r.name}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {r.state === "SOLIDO"
                          ? "Reactivo sólido: se toma una porción con la espátula (no se mide en mL)."
                          : `Elija el instrumento volumétrico y ajuste el volumen con la división correspondiente.`}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {r.state === "LIQUIDO" && (
                        <>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              onClick={() => setDeviceId("directo")}
                              className={`rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors ${deviceId === "directo" ? "border-emerald-500 bg-emerald-100 text-emerald-900" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                            >
                              Directo del frasco (aprox.)
                            </button>
                            {measureIds.map((id) => {
                              const l = getLabware(id)!;
                              return (
                                <button
                                  key={id}
                                  onClick={() => { setDeviceId(id); setPourMl((m) => Math.min(m, l.capacityMl ?? m)); }}
                                  className={`rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors ${deviceId === id ? "border-emerald-500 bg-emerald-100 text-emerald-900" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                                >
                                  {l.name} · div. {l.graduation} mL
                                </button>
                              );
                            })}
                          </div>

                          <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
                            <div className="space-y-2">
                              <Label className="text-xs text-slate-600">
                                Volumen a verter {dev ? `con ${dev.name}` : "(aproximado)"} — espacio disponible: {rest.toFixed(1)} mL
                              </Label>
                              <Slider
                                value={[pourMl]}
                                min={0.5}
                                max={Math.max(0.5, maxMl)}
                                step={step}
                                onValueChange={(v) => setPourMl(v[0])}
                                className="py-2"
                              />
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  min={0.5}
                                  max={maxMl}
                                  step={step}
                                  value={pourMl}
                                  onChange={(e) => {
                                    const v = parseFloat(e.target.value);
                                    if (!isNaN(v)) setPourMl(Math.min(maxMl, Math.max(0.5, v)));
                                  }}
                                  className="w-28 h-8"
                                />
                                <span className="text-xs text-slate-500">
                                  mL {dev ? `· lectura con división de ${step} mL` : ""}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => setPourReagent(null)} className="text-slate-500">Cancelar</Button>
                              <Button size="sm" onClick={doPour} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                                <Droplets className="h-4 w-4" /> Verter {pourMl.toFixed(1)} mL
                              </Button>
                            </div>
                          </div>
                        </>
                      )}

                      {r.state === "SOLIDO" && (
                        <div className="flex gap-2 justify-end">
                          <Button variant="outline" size="sm" onClick={() => setPourReagent(null)} className="text-slate-500">Cancelar</Button>
                          <Button size="sm" onClick={doPour} className="bg-emerald-600 hover:bg-emerald-500 gap-1.5">
                            <UtensilsCrossed className="h-4 w-4" /> Añadir 1 porción (espátula)
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })()}

              {/* Cuaderno de laboratorio */}
              {exp.combos.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2"><FileDown className="h-4 w-4 text-emerald-600" />Cuaderno de laboratorio — registro de ensayos</CardTitle>
                    <CardDescription className="text-xs">
                      Realice cada ensayo en el banco, luego registre la observación y compruébela (primer intento = puntaje)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-10">#</TableHead>
                          <TableHead>Combinación del procedimiento</TableHead>
                          <TableHead className="w-28">Volumen</TableHead>
                          <TableHead>Observación registrada</TableHead>
                          <TableHead className="w-44">Veredicto</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {exp.combos.map((c, i) => {
                          const found = progress.foundCombos.includes(c.id);
                          const reg = progress.registros[c.id];
                          const committed = reg !== undefined;
                          const ok = committed && reg.ok === true;
                          return (
                            <TableRow key={c.id}>
                              <TableCell className="font-medium">{i + 1}</TableCell>
                              <TableCell className="text-[12.5px]">
                                <span className="flex items-center gap-1.5 flex-wrap">
                                  {c.reagents.map((rid) => {
                                    const r = getReagent(rid);
                                    return (
                                      <span key={rid} className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px]">
                                        <span className="h-2.5 w-2.5 rounded-full border border-slate-300" style={{ background: r?.color ?? "#fff" }} />
                                        {r?.name ?? rid}
                                      </span>
                                    );
                                  })}
                                </span>
                              </TableCell>
                              <TableCell className="text-[12px]">{c.volumeMl != null ? `${c.volumeMl} mL` : "—"}</TableCell>
                              <TableCell>
                                <Select
                                  value={committed ? reg.obs : regSel[c.id] ?? ""}
                                  onValueChange={(v) => !committed && setRegSel((s) => ({ ...s, [c.id]: v }))}
                                  disabled={committed || !found}
                                >
                                  <SelectTrigger className="h-8 text-[12px] w-full">
                                    <SelectValue placeholder={found ? "Seleccione lo observado" : "Realice el ensayo primero"} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {obsOptions[i].map((o) => (
                                      <SelectItem key={o} value={o} className="text-[12px]">{o}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                {!committed ? (
                                  <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={() => commitRegistro(c)} disabled={!found}>
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Comprobar
                                  </Button>
                                ) : ok ? (
                                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-700">
                                    <CheckCircle2 className="h-4 w-4" /> Correcto
                                  </span>
                                ) : (
                                  <div className="text-[11.5px] leading-snug text-red-800">
                                    <p className="font-semibold flex items-center gap-1"><AlertTriangle className="h-3.5 w-3.5" /> Incorrecto</p>
                                    <p>Era: <span className="font-medium">{c.observation}</span></p>
                                    <p className="text-slate-500">{c.ok ? "Es la reacción esperada del procedimiento." : "Esta mezcla no forma parte del procedimiento."}</p>
                                  </div>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                    {exp.targetVolumeMl != null && (
                      <p className="text-[11.5px] text-slate-500 mt-2 flex items-center gap-1.5">
                        <Droplets className="h-3.5 w-3.5 text-emerald-600" />
                        Medición registrada: {progress.volumeMeasured != null ? `${progress.volumeMeasured} mL` : "aún sin medir"}
                        {completed ? (progress.volumeOk ? " · dentro de tolerancia ✓" : " · fuera de tolerancia ✗") : ""}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* ---------- CUESTIONARIO + CIERRE ---------- */}
            {quiz.length > 0 && (
              <TabsContent value="cuestionario" className="mt-4 space-y-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Cuestionario de la práctica</CardTitle>
                    <CardDescription>{quizOk}/{quiz.length} respuestas correctas · primer intento = puntaje</CardDescription>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    {quiz.map((q, i) => (
                      <QuizItem
                        key={q.id}
                        idKey={q.id}
                        tag={`Pregunta ${i + 1}`}
                        question={q.q}
                        options={q.options}
                        correctIndex={q.correct}
                        explanation={q.why}
                        committed={progress.quiz[q.id]?.picked ?? null}
                        onCommit={(sel) => commitQuiz(q, sel)}
                        pts={quizPts}
                        practiceNumber={0}
                        section="cuestionario"
                      />
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Conclusiones y cierre</CardTitle>
                    <CardDescription>Redacte sus conclusiones con base en las observaciones del experimento</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      rows={4}
                      placeholder="Describa lo observado en cada ensayo, la medición de volumen realizada y el fundamento químico que lo explica…"
                      value={conclusions}
                      onChange={(e) => setConclusions(e.target.value)}
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" onClick={() => saveProgress({ ...progress, conclusions })} disabled={saving} className="gap-2">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Guardar conclusiones
                      </Button>
                      {!completed ? (
                        <Button onClick={completePractice} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
                          <CheckCircle2 className="h-4 w-4" /> Completar práctica ({totalScore}/100)
                        </Button>
                      ) : (
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 gap-1.5 px-3 py-1.5">
                          <CheckCircle2 className="h-4 w-4" /> Completada · {finalScore}/100
                        </Badge>
                      )}
                      <Button variant="outline" onClick={downloadPdf} className="gap-2">
                        <FileDown className="h-4 w-4" /> Reporte PDF
                      </Button>
                    </div>

                    {completed && (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
                        <p className="text-sm font-semibold text-emerald-800">Desglose de la evaluación</p>
                        {scoreParts.map((p) => (
                          <p key={p.label} className="text-[12.5px] text-slate-700 flex justify-between">
                            <span>{p.label}</span>
                            <span className="font-semibold">{Math.round(p.got * 10) / 10} / {Math.round(p.max)} pts</span>
                          </p>
                        ))}
                        {exp.targetVolumeMl != null && (
                          <p className="text-[12.5px] text-slate-700 flex justify-between">
                            <span>Medición de volumen (objetivo {exp.targetVolumeMl} ± {tol} mL)</span>
                            <span className={`font-semibold ${progress.volumeOk ? "text-emerald-700" : "text-red-700"}`}>
                              {progress.volumeMeasured != null ? `${progress.volumeMeasured} mL — ${progress.volumeOk ? "dentro de tolerancia" : "fuera de tolerancia"}` : "sin medir"}
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>

          <SocraticTutor practiceNumber={0} title={practice.title} sections={tutorSections} activeKey={activeTab} />
        </>
      )}
    </div>
  );
}
