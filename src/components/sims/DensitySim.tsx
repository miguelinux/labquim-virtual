"use client";

// ============================================================
// PRÁCTICA 1 — USO DEL MATERIAL DE LABORATORIO (taller completo)
// Intro · A) Identificación de 20 equipos (imagen→nombre→uso)
// B) Partes del mechero Bunsen · C) Calentar y medir (escenas)
// D) Densidad experimental · E) Cuestionario de opción múltiple
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Beaker,
  Eye,
  Flame,
  Save,
  CheckCircle2,
  FileDown,
  Info,
  Loader2,
  BookOpen,
  ShieldAlert,
  ListChecks,
  CircleDot,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import type { PracticeWithState } from "@/lib/types";
import { mulberry32, randRange } from "@/lib/rng";
import { apiFetch } from "@/lib/api";
import { DENSITY_OBJECTS } from "@/lib/chemistry/density";
import { EquipmentArt, BunsenBurnerArt, BurnerFlameArt, SceneArt } from "@/components/sims/LabArt";
import { LabRulesGate, SocraticTutor, QuizItem } from "@/components/sims/LearningTools";
import { QUIZ_WHY } from "@/components/sims/quizFeedback";
import { HINTS_P1 } from "@/components/sims/tutorHints";
import {
  EQUIPMENT,
  BURNER_PARTS,
  BURNER_PART_NAMES,
  SCENES,
  FINAL_QUIZ,
  buildOptions,
  type SceneItem,
} from "@/components/sims/p1Data";

type NameAnswers = Record<number, string>;
type UseAnswers = Record<number, string>;

const HOT_ZONE_LABELS = [
  "Cono exterior (zona de oxidación, ~1500 °C)",
  "Cono interior (zona de reducción, ~300 °C)",
  "La base del cañón (~100 °C)",
];
const HOT_ZONE_VALS = ["CONO_EXTERIOR", "CONO_INTERIOR", "BASE"];
const SCENE_OPTS = ["CORRECTO", "INCORRECTO"];

const P1_HAZARDS = [
  "El mechero Bunsen produce flama abierta: cabello recogido, sin prendas sueltas y nada inflamable cerca.",
  "El vidrio caliente se ve idéntico al frío: siempre use pinzas y espere antes de tocar.",
  "No aspire líquidos con la boca: la transferencia con pipeta se hace con la perilla.",
];

export default function DensitySim({ practice }: { practice: PracticeWithState }) {
  const setView = useAppStore((s) => s.setView);
  const [session, setSession] = useState<{ id: string; seed: number } | null>(null);
  const [activeTab, setActiveTab] = useState("intro");

  // A · equipo
  const [nameAnswers, setNameAnswers] = useState<NameAnswers>({});
  const [useAnswers, setUseAnswers] = useState<UseAnswers>({});
  // B · mechero
  const [partAnswers, setPartAnswers] = useState<Record<number, string>>({});
  const [hotZone, setHotZone] = useState<string>("");
  // C · escenas
  const [sceneAnswers, setSceneAnswers] = useState<Record<string, string>>({});
  // D · densidad
  const [objectId, setObjectId] = useState(DENSITY_OBJECTS[0].id);
  const [eyeView, setEyeView] = useState<"CORRECTO" | "ARRIBA" | "ABAJO">("CORRECTO");
  const [volumeRead, setVolumeRead] = useState<number | null>(null);
  const [mass, setMass] = useState<number | null>(null);
  const [waterInit, setWaterInit] = useState(30);
  const [volReal, setVolReal] = useState<number | null>(null);
  // E · cuestionario
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  // cierre
  const [conclusions, setConclusions] = useState(practice.session?.conclusions ?? "");
  const [saving, setSaving] = useState(false);
  const lastSaveRef = useRef(Date.now());

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sesión y datos estocásticos
  useEffect(() => {
    (async () => {
      const res = await apiFetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ practiceId: practice.id }),
      });
      const data = await res.json();
      if (!res.ok) return;
      setSession({ id: data.session.id, seed: data.session.seed });
      const rng = mulberry32(data.session.seed);
      const obj = DENSITY_OBJECTS[Math.floor(rng() * DENSITY_OBJECTS.length)];
      setObjectId(obj.id);
      const m = randRange(rng, 18, 55, 1);
      const v = randRange(rng, 4, 9, 2);
      setMass(m);
      setVolReal(v);
      setWaterInit(Math.round(randRange(rng, 25, 35, 0)));
    })();
  }, [practice.id]);

  const object = DENSITY_OBJECTS.find((o) => o.id === objectId) ?? DENSITY_OBJECTS[0];

  // ---------- Puntajes por apartado ----------
  const nameOk = useMemo(
    () => EQUIPMENT.filter((e, i) => nameAnswers[i] === e.name).length,
    [nameAnswers]
  );
  const useOk = useMemo(
    () => EQUIPMENT.filter((e, i) => useAnswers[i] === e.use).length,
    [useAnswers]
  );
  const equipoScore = nameOk + useOk; // 40

  const partsOk = useMemo(
    () => BURNER_PARTS.filter((p) => partAnswers[p.n] === p.answer).length,
    [partAnswers]
  );
  const zonaOk = hotZone === "CONO_EXTERIOR" ? 1 : 0;
  const mecheroScore = partsOk * 2 + zonaOk * 3; // 15

  const escenasOk = useMemo(
    () => SCENES.filter((s) => sceneAnswers[s.key] === s.correct).length,
    [sceneAnswers]
  );
  const escenasScore = (escenasOk * 15) / SCENES.length; // 15

  const quizOk = useMemo(
    () => FINAL_QUIZ.filter((q, i) => quizAnswers[i] === q.answer).length,
    [quizAnswers]
  );
  const quizScore = quizOk * 2.5; // 15

  // ---------- Densidad (cálculos originales) ----------
  const apparentVolume = useMemo(() => {
    if (volReal === null) return null;
    const shift = eyeView === "CORRECTO" ? 0 : eyeView === "ARRIBA" ? 1.5 : -1.5;
    return Math.round((waterInit + volReal + shift) * 10) / 10;
  }, [eyeView, volReal, waterInit]);

  const measuredDensity = useMemo(() => {
    if (mass === null || !volumeRead || volumeRead <= waterInit) return null;
    const v = volumeRead - waterInit;
    return Math.round((mass / v) * 1000) / 1000;
  }, [mass, volumeRead, waterInit]);

  const densityErrorPct = useMemo(() => {
    if (measuredDensity === null) return null;
    return Math.round((Math.abs(measuredDensity - object.realDensity) / object.realDensity) * 100 * 10) / 10;
  }, [measuredDensity, object]);

  const densityScore = useMemo(() => {
    if (densityErrorPct === null) return 0;
    return Math.min(15, Math.max(0, 13 - densityErrorPct) + (eyeView === "CORRECTO" ? 2 : 0));
  }, [densityErrorPct, eyeView]);

  const totalScore = Math.round(equipoScore + mecheroScore + escenasScore + densityScore + quizScore);

  // ---------- Progreso por apartado ----------
  const equipoDone = nameOk + useOk === EQUIPMENT.length * 2;
  const mecheroDone = partsOk + zonaOk === BURNER_PARTS.length + 1;
  const escenasDone = Object.keys(sceneAnswers).length === SCENES.length;
  const densidadDone = volumeRead !== null && volumeRead > waterInit;
  const quizDone = Object.keys(quizAnswers).length === FINAL_QUIZ.length;
  const sectionDone: Record<string, boolean> = {
    equipo: equipoDone,
    mechero: mecheroDone,
    calentar: escenasDone,
    densidad: densidadDone,
    cuestionario: quizDone,
  };

  // ---------- Canvas: probeta con menisco ----------
  useEffect(() => {
    if (activeTab !== "densidad") return;
    let raf = 0;
    const tick = () => {
      drawCylinder();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [eyeView, apparentVolume, waterInit, volReal, activeTab]);

  function drawCylinder() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const W = 300;
    const H = 360;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, W, H);

    const cx = 150;
    const topY = 30;
    const botY = 330;
    const halfW = 46;

    ctx.fillStyle = "rgba(226,232,240,0.8)";
    ctx.fillRect(cx - halfW, topY, halfW * 2, botY - topY);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(cx - 60, botY, 120, 10);

    const scaleMin = 20;
    const scaleMax = 70;
    const level = 90;
    const frac = Math.min(1, Math.max(0, ((apparentVolume ?? scaleMin) - scaleMin) / (scaleMax - scaleMin)));
    const liqY = botY - 8 - frac * (botY - topY - 18);
    ctx.fillStyle = "rgba(56,189,248,0.45)";
    ctx.beginPath();
    ctx.moveTo(cx - halfW + 2, liqY);
    ctx.quadraticCurveTo(cx, liqY + 8, cx + halfW - 2, liqY);
    ctx.lineTo(cx + halfW - 2, botY - 2);
    ctx.lineTo(cx - halfW + 2, botY - 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#334155";
    ctx.font = "9px sans-serif";
    ctx.textAlign = "left";
    for (let i = 0; i <= 10; i++) {
      const y = botY - 5 - (i * (botY - topY - 20)) / 10;
      const major = i % 2 === 0;
      ctx.fillRect(cx - halfW, y, major ? 12 : 6, 1);
      if (major) ctx.fillText(`${20 + i * 5}`, cx + halfW + 4, y + 3);
    }

    const eyeY = eyeView === "CORRECTO" ? liqY : eyeView === "ARRIBA" ? liqY - 70 : liqY + 70;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(52, eyeY, 16, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(46, eyeY, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = eyeView === "CORRECTO" ? "#059669" : "#dc2626";
    ctx.beginPath();
    ctx.moveTo(68, eyeY);
    ctx.lineTo(cx, liqY + (eyeView === "ARRIBA" ? 6 : eyeView === "ABAJO" ? -6 : 3));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = "center";
    ctx.fillStyle = eyeView === "CORRECTO" ? "#059669" : "#dc2626";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(
      eyeView === "CORRECTO"
        ? "Ojos a la altura del menisco ✓"
        : eyeView === "ARRIBA"
          ? "Vista desde arriba: error paralaje ✗"
          : "Vista desde abajo: error paralaje ✗",
      150,
      22
    );
  }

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
          volumeUsed: volumeRead ?? undefined,
          errorPct: densityErrorPct ?? undefined,
          timeSpentMs,
          answers: {
            equipoName: nameAnswers,
            equipoUse: useAnswers,
            mecheroParts: partAnswers,
            mecheroZona: hotZone,
            escenas: sceneAnswers,
            quiz: quizAnswers,
            densidad: { volumeRead, eyeView },
          },
          data: {
            equipo: EQUIPMENT.map((e, i) => ({
              item: e.name,
              name: nameAnswers[i] ?? null,
              nameOk: nameAnswers[i] === e.name,
              use: useAnswers[i] ?? null,
              useOk: useAnswers[i] === e.use,
            })),
            mechero: { parts: partAnswers, partsOk, zonaCaliente: hotZone, zonaOk: zonaOk === 1 },
            escenas: SCENES.map((s) => ({ key: s.key, respuesta: sceneAnswers[s.key] ?? null, ok: sceneAnswers[s.key] === s.correct })),
            densidad: {
              object: object.name,
              mass,
              waterInit,
              volumeRead,
              eyeView,
              measuredDensity,
              realDensity: object.realDensity,
              densityErrorPct,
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
      (!equipoDone && "A · Identificación de equipo") ||
      (!mecheroDone && "B · Partes del mechero") ||
      (!escenasDone && "C · Calentar y medir") ||
      (!densidadDone && "D · Densidad experimental") ||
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
        practiceNumber={1}
        practiceId={practice.id}
        title="Uso del material de laboratorio"
        hazards={P1_HAZARDS}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Beaker className="h-5 w-5 text-emerald-600" /> Práctica 1 · Uso del material de laboratorio
          </h1>
          <p className="text-sm text-slate-500">
            Identificación del equipo, mechero Bunsen, técnicas de calentamiento y medición, densidad
          </p>
        </div>
        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-sm px-3 py-1.5">
          Puntaje: {totalScore}/100
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="intro" className="gap-1.5"><BookOpen className="h-3.5 w-3.5" />Introducción</TabsTrigger>
          <TabsTrigger value="equipo" className="gap-1.5"><SectionBadge tab="equipo" />A · Equipo (20)</TabsTrigger>
          <TabsTrigger value="mechero" className="gap-1.5"><SectionBadge tab="mechero" />B · Mechero</TabsTrigger>
          <TabsTrigger value="calentar" className="gap-1.5"><SectionBadge tab="calentar" />C · Calentar y medir</TabsTrigger>
          <TabsTrigger value="densidad" className="gap-1.5"><SectionBadge tab="densidad" />D · Densidad</TabsTrigger>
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
              <p>{practice.description}</p>
              <Alert className="border-emerald-200 bg-emerald-50">
                <Info className="h-4 w-4 text-emerald-600" />
                <AlertTitle className="text-sm">Objetivos</AlertTitle>
                <AlertDescription>{practice.objectives}</AlertDescription>
              </Alert>
              <Alert className="border-amber-200 bg-amber-50">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                <AlertTitle className="text-sm">Seguridad</AlertTitle>
                <AlertDescription>{practice.safetyNotes}</AlertDescription>
              </Alert>
              <div className="rounded-lg border p-4 space-y-2">
                <p className="font-medium text-slate-800 flex items-center gap-2"><ListChecks className="h-4 w-4 text-emerald-600" />Actividades de la sesión</p>
                <ol className="list-decimal list-inside space-y-1 text-xs">
                  <li><strong>A · Equipo (20 artículos):</strong> observa la imagen, identifica el nombre y elige para qué sirve (2 pts c/u).</li>
                  <li><strong>B · Mechero Bunsen:</strong> nombra las 6 partes numeradas y las zonas de oxidación y reducción de la flama con sus temperaturas.</li>
                  <li><strong>C · Calentar y medir:</strong> clasifica 8 escenas de las Figuras 1 y 2 del manual como correctas o incorrectas.</li>
                  <li><strong>D · Densidad experimental:</strong> lee el menisco sin paralaje y calcula ρ = m/V.</li>
                  <li><strong>E · Cuestionario:</strong> 6 preguntas de opción múltiple.</li>
                </ol>
              </div>
              <Button onClick={() => setActiveTab("equipo")} className="bg-emerald-600 hover:bg-emerald-500 gap-2">
                Comenzar con el apartado A <ListChecks className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- A · EQUIPO ---------- */}
        <TabsContent value="equipo" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Identificación del equipo de laboratorio</CardTitle>
              <CardDescription>
                {nameOk + useOk}/{EQUIPMENT.length * 2} respuestas correctas · Por cada artículo: elige el nombre y, si es correcto, para qué sirve
              </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {EQUIPMENT.map((eq, i) => {
                const nameOpts = buildOptions(eq.name, eq.wrongNames, i, 4);
                const useOpts = buildOptions(eq.use, eq.wrongUses, i + 5, 3);
                const nameAnswered = nameAnswers[i] !== undefined;
                const nameCorrect = nameAnswers[i] === eq.name;
                const useCorrect = useAnswers[i] === eq.use;
                const nameIdx = nameAnswered ? nameOpts.indexOf(nameAnswers[i]) : null;
                const useIdx = useAnswers[i] !== undefined ? useOpts.indexOf(useAnswers[i]) : null;
                return (
                  <div key={eq.art} className={`rounded-xl border-2 p-3 space-y-2 ${nameCorrect && useCorrect ? "border-emerald-300 bg-emerald-50/50" : nameAnswered && !nameCorrect ? "border-red-200" : "border-slate-200"}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">#{i + 1}</span>
                      {nameCorrect && useCorrect && (
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-[10px]">Completo</Badge>
                      )}
                    </div>
                    <div className="rounded-lg bg-white border flex items-center justify-center h-36">
                      <EquipmentArt art={eq.art} className="h-32" />
                    </div>
                    <QuizItem
                      idKey={`n${i}`}
                      question="¿Cómo se llama?"
                      options={nameOpts}
                      correctIndex={nameOpts.indexOf(eq.name)}
                      explanation={`La pieza #{${i + 1}} es «${eq.name}»: su forma (graduaciones, cuello, boquilla) existe para ${eq.use.toLowerCase()}.`}
                      committed={nameIdx}
                      onCommit={(sel) => setNameAnswers((a) => ({ ...a, [i]: nameOpts[sel] }))}
                    />
                    {nameAnswered && (
                      <QuizItem
                        idKey={`u${i}`}
                        question="¿Para qué sirve?"
                        options={useOpts}
                        correctIndex={useOpts.indexOf(eq.use)}
                        explanation={`«${eq.name}» se usa para ${eq.use.toLowerCase()}. Usarlo fuera de esa función compromete la seguridad o la calidad del dato.`}
                        committed={useIdx}
                        onCommit={(sel) => setUseAnswers((a) => ({ ...a, [i]: useOpts[sel] }))}
                      />
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------- B · MECHERO ---------- */}
        <TabsContent value="mechero" className="mt-4">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Flame className="h-4 w-4 text-amber-600" />Partes del mechero Bunsen</CardTitle>
                <CardDescription>Identifique el nombre de cada parte numerada</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-white border flex justify-center py-2">
                  <BunsenBurnerArt className="h-72" />
                </div>
                <div className="space-y-3">
                  {BURNER_PARTS.map((p) => {
                    const opts = buildOptions(p.answer, BURNER_PART_NAMES.filter((n) => n !== p.answer), p.n - 1, 4);
                    const committed = partAnswers[p.n] !== undefined ? opts.indexOf(partAnswers[p.n]) : null;
                    return (
                      <div key={p.n} className="flex items-start gap-2">
                        <span className="h-6 w-6 rounded-full bg-slate-800 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-2">{p.n}</span>
                        <div className="flex-1">
                          <QuizItem
                            idKey={`p${p.n}`}
                            question={p.hint}
                            options={opts}
                            correctIndex={opts.indexOf(p.answer)}
                            explanation={QUIZ_WHY[1].parts?.[p.n - 1]}
                            committed={committed}
                            onCommit={(sel) => setPartAnswers((a) => ({ ...a, [p.n]: opts[sel] }))}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Zonas de la flama</CardTitle>
                <CardDescription>Con la mezcla correcta de aire y gas, la flama es azul y presenta dos conos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-white border flex justify-center py-2">
                  <BurnerFlameArt className="w-full max-w-sm" />
                </div>
                <QuizItem
                  idKey="hotzone"
                  question="¿Cuál es la zona más caliente de la flama?"
                  options={HOT_ZONE_LABELS}
                  correctIndex={0}
                  explanation={QUIZ_WHY[1].extra?.hotZone}
                  committed={hotZone !== "" ? HOT_ZONE_VALS.indexOf(hotZone) : null}
                  onCommit={(sel) => setHotZone(HOT_ZONE_VALS[sel])}
                />
                {hotZone !== "" && (
                  <div className="rounded-lg bg-slate-50 border p-4 text-xs text-slate-600 space-y-2">
                    <p className="font-medium text-slate-800">Respuestas del manual (se muestran tras contestar):</p>
                    <p>1. Una mezcla adecuada de aire y gas produce una flama de color <strong>azul</strong>.</p>
                    <p>2. La zona más caliente se llama <strong>zona de oxidación</strong> (cono exterior, ≈1500 °C); la zona de reducción (cono interior) se encuentra a ≈300 °C.</p>
                    <p>3. Con combustión adecuada se observan <strong>dos conos: interior (reducción) y exterior (oxidación)</strong>.</p>
                    <p>4. El <strong>menisco</strong> es la curvatura de la superficie del líquido por tensión superficial.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ---------- C · CALENTAR Y MEDIR ---------- */}
        <TabsContent value="calentar" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><Eye className="h-4 w-4 text-emerald-600" />Técnicas: calentar líquidos y medir volúmenes</CardTitle>
              <CardDescription>
                {escenasOk}/{SCENES.length} escenas correctas · Clasifique cada escena y reciba la explicación
              </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {SCENES.map((s: SceneItem) => {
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
                      <SceneArt scene={s.art} className="w-full" />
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

        {/* ---------- D · DENSIDAD ---------- */}
        <TabsContent value="densidad" className="mt-4">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Eye className="h-4 w-4 text-emerald-600" />Medición de volúmenes</CardTitle>
                <CardDescription>Lea el volumen con los ojos a la altura del menisco</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <canvas ref={canvasRef} style={{ width: "100%", maxWidth: 300 }} className="rounded-lg border mx-auto" />
                <div className="flex gap-2 justify-center">
                  {(["CORRECTO", "ARRIBA", "ABAJO"] as const).map((v) => (
                    <Button
                      key={v}
                      size="sm"
                      variant={eyeView === v ? "default" : "outline"}
                      className={eyeView === v ? "bg-emerald-600" : ""}
                      onClick={() => setEyeView(v)}
                    >
                      {v === "CORRECTO" ? "A la altura" : v === "ARRIBA" ? "Desde arriba" : "Desde abajo"}
                    </Button>
                  ))}
                </div>
                {apparentVolume !== null && (
                  <Alert className={eyeView === "CORRECTO" ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"}>
                    <Info className={`h-4 w-4 ${eyeView === "CORRECTO" ? "text-emerald-600" : "text-amber-600"}`} />
                    <AlertTitle className="text-sm">Lectura: {apparentVolume.toFixed(1)} mL</AlertTitle>
                    <AlertDescription className="text-xs">
                      Agua inicial: {waterInit} mL · Objeto: {object.name}
                      {eyeView !== "CORRECTO" && " — el paralaje introduce un error de ±1.5 mL"}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Cálculo de densidad</CardTitle>
                <CardDescription>ρ = m / V — registre la lectura y calcule</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell className="text-slate-500">Masa (balanza granataria)</TableCell>
                      <TableCell className="font-semibold">{mass !== null ? `${mass.toFixed(1)} g` : "—"}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-slate-500">Volumen del objeto (V final − V inicial)</TableCell>
                      <TableCell className="font-semibold">{volumeRead ? `${(volumeRead - waterInit).toFixed(1)} mL` : "—"}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-slate-500">Densidad medida</TableCell>
                      <TableCell className="font-semibold">{measuredDensity ? `${measuredDensity.toFixed(3)} g/mL` : "—"}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-slate-500">Densidad de referencia ({object.name})</TableCell>
                      <TableCell className="font-semibold">{object.realDensity} g/mL</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-slate-500">Error experimental</TableCell>
                      <TableCell className={`font-semibold ${densityErrorPct !== null && densityErrorPct <= 5 ? "text-emerald-600" : "text-amber-600"}`}>
                        {densityErrorPct !== null ? `${densityErrorPct.toFixed(1)}%` : "—"}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-slate-500">Puntaje del apartado (máx. 15)</TableCell>
                      <TableCell className="font-semibold text-emerald-600">{densityScore.toFixed(1)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <div className="space-y-1.5">
                  <Label>Volumen final leído en la probeta (mL)</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      step="0.1"
                      placeholder={apparentVolume !== null ? apparentVolume.toFixed(1) : "40.0"}
                      value={volumeRead ?? ""}
                      onChange={(e) => setVolumeRead(e.target.value ? parseFloat(e.target.value) : null)}
                    />
                    <Button variant="outline" onClick={() => apparentVolume !== null && setVolumeRead(apparentVolume)}>
                      Usar lectura del menisco
                    </Button>
                  </div>
                  {eyeView !== "CORRECTO" && volumeRead !== null && (
                    <p className="text-xs text-amber-700">
                      La vista {eyeView === "ARRIBA" ? "desde arriba" : "desde abajo"} distorsiona la lectura; el manual exige ojos a la altura del menisco.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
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
                  explanation={QUIZ_WHY[1].final[i]}
                  pts={2.5}
                  committed={quizAnswers[i] ?? null}
                  onCommit={(sel) => setQuizAnswers((a) => ({ ...a, [i]: sel }))}
                />
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Conclusiones y cierre · Puntaje: {totalScore}/100</CardTitle>
          <CardDescription>
            Apartados completos: {Object.values(sectionDone).filter(Boolean).length}/5
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            rows={4}
            placeholder="Describa la importancia de leer el menisco correctamente, su densidad experimental vs. teórica, y las partes y zonas de la flama del mechero…"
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

      <SocraticTutor practiceNumber={1} title="Uso del material de laboratorio" sections={HINTS_P1} activeKey={activeTab} practiceId={practice.id} />
    </div>
  );
}