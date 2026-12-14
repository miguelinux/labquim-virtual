"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { FlaskConical, Flame, Beaker, Droplets, BookOpen, Loader2, PlayCircle, CheckCircle2, FileDown, Lock, CalendarClock, Users, KeyRound, Atom, Zap, Scale, UserRound as TeacherIcon, Library } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import { apiFetch } from "@/lib/api";
import type { PracticeWithState, CustomPracticeRow } from "@/lib/types";
import TitrationSim from "@/components/sims/TitrationSim";
import FlameSpectraSim from "@/components/sims/FlameSpectraSim";
import DensitySim from "@/components/sims/DensitySim";
import ReactivitySim from "@/components/sims/ReactivitySim";
import ConductivitySim from "@/components/sims/ConductivitySim";
import ReactionsSim from "@/components/sims/ReactionsSim";
import StoichiometrySim from "@/components/sims/StoichiometrySim";
import FichaSim from "@/components/sims/FichaSim";
import CustomSim from "@/components/sims/CustomSim";
import ReportView from "@/components/views/ReportView";

const SIM_ICONS: Record<string, typeof Beaker> = {
  TITRATION: Droplets,
  SPECTRA: Flame,
  DENSITY: Beaker,
  REACTIVITY: Atom,
  CONDUCTIVITY: Zap,
  REACTIONS: FlaskConical,
  STOICH: Scale,
  FICHA: BookOpen,
};

export default function StudentView() {
  const { view, activePractice, activeCustom, user } = useAppStore();
  const [practices, setPractices] = useState<PracticeWithState[]>([]);
  const [customs, setCustoms] = useState<CustomPracticeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/practices");
      const data = await res.json();
      setPractices(data.practices ?? []);
      const rc = await apiFetch("/api/custom-practices");
      const dc = await rc.json();
      setCustoms(dc.practices ?? []);
    } catch {
      toast({ title: "Error", description: "No se pudieron cargar las prácticas.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (view === "STUDENT_HOME") load();
  }, [view, load]);

  async function joinGroup() {
    if (!joinCode.trim()) {
      toast({ title: "Falta el código", description: "Ingrese el código que le dio su profesor.", variant: "destructive" });
      return;
    }
    setJoining(true);
    try {
      const res = await apiFetch("/api/groups/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: joinCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "No se pudo unir", description: data.error ?? "Verifique el código.", variant: "destructive" });
        return;
      }
      toast({ title: "¡Te uniste al grupo!", description: `Ahora perteneces al grupo ${data.group.name}. Las prácticas se activan según el calendario de tu profesor.` });
      setJoinCode("");
      await load();
    } finally {
      setJoining(false);
    }
  }

  if (view === "REPORT" && activePractice) return <ReportView />;

  if (view === "CUSTOM_PRACTICE" && activeCustom) return <CustomSim practice={activeCustom} />;

  if (view === "PRACTICE" && activePractice) {
    switch (activePractice.simMode) {
      case "TITRATION":
        return <TitrationSim practice={activePractice} />;
      case "SPECTRA":
        return <FlameSpectraSim practice={activePractice} />;
      case "REACTIVITY":
        return <ReactivitySim practice={activePractice} />;
      case "CONDUCTIVITY":
        return <ConductivitySim practice={activePractice} />;
      case "REACTIONS":
        return <ReactionsSim practice={activePractice} />;
      case "STOICH":
        return <StoichiometrySim practice={activePractice} />;
      case "DENSITY":
        return <DensitySim practice={activePractice} />;
      default:
        return <FichaSim practice={activePractice} />;
    }
  }

  const completed = practices.filter((p) => p.session?.status === "COMPLETED").length;
  const avgScore =
    practices
      .map((p) => p.session?.bestScore)
      .filter((x): x is number => typeof x === "number")
      .reduce((a, b, i, arr) => a + b / arr.length, 0) || 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FlaskConical className="h-6 w-6 text-emerald-600" /> Mis prácticas de laboratorio
          </h1>
          <p className="text-sm text-slate-500">
            Manual oficial de la Academia de Química · ITSZ Campus Zapopan
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-slate-500">Progreso del curso</p>
            <p className="text-lg font-bold text-slate-800">{completed} / {practices.length || 7} prácticas</p>
          </div>
          <div className="w-32">
            <Progress value={(completed / (practices.length || 7)) * 100} className="h-2" />
          </div>
          <div className="text-right border-l pl-4">
            <p className="text-xs text-slate-500">Promedio</p>
            <p className={`text-lg font-bold ${avgScore >= 80 ? "text-emerald-600" : avgScore >= 60 ? "text-amber-600" : "text-slate-400"}`}>
              {avgScore > 0 ? avgScore.toFixed(1) : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Unirse a grupo con código */}
      <Card className="border-emerald-200 bg-emerald-50/50">
        <CardContent className="py-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 flex-1">
            <KeyRound className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-medium text-slate-700">
                {user?.group ? `Tu grupo: ${user.group}` : "Aún no perteneces a ningún grupo"}
              </p>
              <p className="text-xs text-slate-500">
                {user?.group
                  ? "Puedes cambiar de grupo ingresando otro código de invitación."
                  : "Ingresa el código de invitación que te dio tu profesor para unirte a tu grupo."}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Código, ej. 7A-QUIM"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && joinGroup()}
              className="w-44 uppercase font-mono"
            />
            <Button onClick={joinGroup} disabled={joining} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
              {joining ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />} Unirme
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-emerald-500" /></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {practices.map((p) => {
            const Icon = SIM_ICONS[p.simMode] ?? BookOpen;
            const ses = p.session;
            const done = ses?.status === "COMPLETED";
            return (
              <Card
                key={p.id}
                className={`group transition-all hover:shadow-lg hover:-translate-y-0.5 ${done ? "border-emerald-300" : ""}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center group-hover:bg-emerald-100 transition-colors ${p.locked ? "bg-slate-100 border border-slate-200" : "bg-emerald-50 border border-emerald-200"}`}>
                      {p.locked ? <Lock className="h-5 w-5 text-slate-400" /> : <Icon className="h-6 w-6 text-emerald-600" />}
                    </div>
                    {p.locked ? (
                      <Badge className="gap-1 bg-slate-200 text-slate-600 border-slate-300">
                        <Lock className="h-3 w-3" /> Bloqueada
                      </Badge>
                    ) : done ? (
                      <Badge className="gap-1 bg-emerald-100 text-emerald-700 border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" /> Completada
                      </Badge>
                    ) : ses ? (
                      <Badge className="bg-amber-100 text-amber-700 border-amber-200">En progreso</Badge>
                    ) : (
                      <Badge variant="outline" className="text-slate-400">Pendiente</Badge>
                    )}
                  </div>
                  <CardTitle className="text-base leading-snug mt-2">
                    <span className="text-emerald-600">Práctica {p.number}. </span>
                    {p.title}
                  </CardTitle>
                  <CardDescription className="text-xs">{p.subtitle}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-slate-600 line-clamp-3">{p.description}</p>
                  {p.locked && p.schedule && (
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-2 text-xs text-slate-600 flex items-start gap-2">
                      <CalendarClock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>
                        {!p.schedule.enabled
                          ? "Tu profesor aún no habilita esta práctica."
                          : p.schedule.opensAt && new Date(p.schedule.opensAt) > new Date()
                            ? `Disponible a partir del ${new Date(p.schedule.opensAt).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}.`
                            : `Cerró el ${new Date(p.schedule.closesAt ?? "").toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}.`}
                      </span>
                    </div>
                  )}
                  {ses && (
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>Intentos: <strong>{ses.attempts}</strong></span>
                      {ses.bestScore !== null && (
                        <span>
                          Mejor puntaje:{" "}
                          <strong className={ses.bestScore >= 80 ? "text-emerald-600" : "text-amber-600"}>
                            {ses.bestScore}
                          </strong>
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button
                      className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-500"
                      disabled={p.locked}
                      onClick={() => useAppStore.getState().openPractice(p)}
                    >
                      {p.locked ? <Lock className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                      {p.locked ? "No disponible" : ses ? "Continuar" : "Comenzar"}
                    </Button>
                    {ses && (
                      <Button
                        variant="outline"
                        className="gap-1.5"
                        disabled={p.locked}
                        onClick={() => useAppStore.getState().openReport(p)}
                      >
                        {p.locked ? <Lock className="h-4 w-4" /> : <FileDown className="h-4 w-4" />}
                        {p.locked ? "Bloqueada" : "Reporte"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ---------------- Prácticas del profesor (personalizadas) ---------------- */}
      {user?.role === "STUDENT" && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Library className="h-5 w-5 text-emerald-600" /> Prácticas de mi profesor
            </h2>
            <Badge variant="outline" className="text-slate-500">{customs.length} disponible(s)</Badge>
          </div>
          {loading ? null : customs.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-slate-500">
                Tu profesor aún no ha publicado prácticas personalizadas. Cuando lo haga, aparecerán aquí listas para simular.
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {customs.map((cp) => {
                const ses = cp.session;
                const done = ses?.status === "COMPLETED";
                return (
                  <Card key={cp.id} className={`group transition-all hover:shadow-lg hover:-translate-y-0.5 ${done ? "border-emerald-300" : "border-amber-200"}`}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className="h-11 w-11 rounded-xl flex items-center justify-center bg-amber-50 border border-amber-200 group-hover:bg-amber-100 transition-colors">
                          <TeacherIcon className="h-6 w-6 text-amber-600" />
                        </div>
                        {done ? (
                          <Badge className="gap-1 bg-emerald-100 text-emerald-700 border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" /> Completada
                          </Badge>
                        ) : ses ? (
                          <Badge className="bg-amber-100 text-amber-700 border-amber-200">En progreso</Badge>
                        ) : (
                          <Badge variant="outline" className="text-slate-400">Nueva</Badge>
                        )}
                      </div>
                      <CardTitle className="text-base leading-snug mt-2">{cp.title}</CardTitle>
                      {cp.subtitle && <CardDescription className="text-xs">{cp.subtitle}</CardDescription>}
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {cp.objective && <p className="text-xs text-slate-600 line-clamp-3">{cp.objective}</p>}
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <TeacherIcon className="h-3 w-3" /> {cp.authorName}
                        {cp.content.experimento.targetVolumeMl != null && (
                          <span className="ml-1.5 inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-emerald-700">
                            <Droplets className="h-3 w-3" /> mide {cp.content.experimento.targetVolumeMl} mL
                          </span>
                        )}
                      </p>
                      {ses && ses.bestScore !== null && (
                        <p className="text-xs text-slate-500">
                          Mejor puntaje: <strong className={ses.bestScore >= 80 ? "text-emerald-600" : "text-amber-600"}>{ses.bestScore}</strong>
                        </p>
                      )}
                      <Button
                        className="w-full gap-2 bg-amber-500 hover:bg-amber-600"
                        onClick={() => useAppStore.getState().openCustomPractice(cp)}
                      >
                        <PlayCircle className="h-4 w-4" />
                        {ses ? "Continuar práctica" : "Comenzar práctica"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
