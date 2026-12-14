"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";
import {
  GraduationCap,
  Activity,
  FileText,
  Star,
  Loader2,
  Search,
  AlertTriangle,
  Timer,
  Send,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import type { StudentOverview } from "@/lib/types";
import { PRACTICES_SEED } from "@/lib/chemistry/practices";
import { apiFetch } from "@/lib/api";
import GroupsPanel from "@/components/views/GroupsPanel";
import CustomPracticePanel from "@/components/views/CustomPracticePanel";
import { Users, Library } from "lucide-react";

interface ReportRow {
  id: string;
  studentName: string;
  studentGroup: string | null;
  practiceNumber: number;
  practiceTitle: string;
  status: string;
  attempts: number;
  bestScore: number | null;
  conclusions: string | null;
  resultsCount: number;
  updatedAt: string;
}

const PRACTICE_NAMES: Record<number, string> = Object.fromEntries(
  PRACTICES_SEED.map((p) => [p.number, `P${p.number} · ${p.title}`])
);

export default function TeacherView() {
  const [students, setStudents] = useState<StudentOverview[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [groupFilter, setGroupFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [gradeDialog, setGradeDialog] = useState<{ userId: string; name: string } | null>(null);
  const [gradeScore, setGradeScore] = useState("85");
  const [gradeFeedback, setGradeFeedback] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/teacher/overview");
      const data = await res.json();
      setStudents(data.students ?? []);
      setReports(data.reports ?? []);
    } catch {
      toast({ title: "Error", description: "No se pudo cargar la analítica.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const groups = useMemo(
    () => Array.from(new Set(students.map((s) => s.group).filter(Boolean))) as string[],
    [students]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const okGroup = groupFilter === "ALL" || s.group === groupFilter;
      const okSearch =
        !q || s.fullName.toLowerCase().includes(q) || (s.controlNumber ?? "").includes(q);
      return okGroup && okSearch;
    });
  }, [students, groupFilter, search]);

  /** Promedio del mejor score por práctica (para gráfica de barras) */
  const barData = useMemo(() => {
    return PRACTICES_SEED.map((p) => {
      const scores = students
        .map((s) => s.sessions.find((x) => x.practiceId === p.number)?.bestScore)
        .filter((x): x is number => typeof x === "number");
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      return {
        practica: `P${p.number}`,
        promedio: Math.round(avg * 10) / 10,
        intentos: students.reduce(
          (acc, s) => acc + (s.sessions.find((x) => x.practiceId === p.number)?.attempts ?? 0),
          0
        ),
      };
    });
  }, [students]);

  /** Dispersión: intentos vs mejor score (comportamiento cognitivo) */
  const scatterData = useMemo(() => {
    const out: { intentos: number; score: number; alumno: string }[] = [];
    for (const s of students)
      for (const ses of s.sessions)
        if (ses.bestScore !== null)
          out.push({ intentos: ses.attempts, score: ses.bestScore, alumno: s.fullName.split(" ")[0] });
    return out;
  }, [students]);

  const kpis = useMemo(() => {
    const withTelemetry = students.filter((s) => s.telemetry.total > 0);
    const totalSafety = students.reduce((a, s) => a + s.telemetry.safetyErrors, 0);
    const totalOvershoot = students.reduce((a, s) => a + s.telemetry.overshoots, 0);
    const avgAttempts =
      scatterData.length > 0
        ? scatterData.reduce((a, b) => a + b.intentos, 0) / scatterData.length
        : 0;
    return {
      activos: withTelemetry.length,
      safety: totalSafety,
      overshoot: totalOvershoot,
      avgAttempts: Math.round(avgAttempts * 10) / 10,
    };
  }, [students, scatterData]);

  async function submitGrade() {
    if (!gradeDialog) return;
    const score = parseFloat(gradeScore);
    if (isNaN(score) || score < 0 || score > 100) {
      toast({ title: "Calificación inválida", description: "Debe estar entre 0 y 100.", variant: "destructive" });
      return;
    }
    setSending(true);
    try {
      const res = await apiFetch("/api/grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: gradeDialog.userId, practiceId: 6, score, feedback: gradeFeedback }),
      });
      if (!res.ok) {
        const d = await res.json();
        toast({ title: "Error", description: d.error ?? "No se pudo calificar.", variant: "destructive" });
        return;
      }
      toast({ title: "Calificación registrada", description: `${gradeDialog.name}: ${score}` });
      setGradeDialog(null);
      setGradeFeedback("");
      await load();
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-emerald-600" /> Panel del Profesor
        </h1>
        <p className="text-sm text-slate-500">
          Grupos asignados, calificaciones y analítica cognitiva de los estudiantes
        </p>
      </div>

      <Tabs defaultValue="estudiantes">
        <TabsList>
          <TabsTrigger value="estudiantes" className="gap-2"><GraduationCap className="h-4 w-4" />Estudiantes y calificaciones</TabsTrigger>
          <TabsTrigger value="mis-practicas" className="gap-2"><Library className="h-4 w-4" />Mis prácticas</TabsTrigger>
          <TabsTrigger value="grupos" className="gap-2"><Users className="h-4 w-4" />Grupos y calendario</TabsTrigger>
          <TabsTrigger value="analitica" className="gap-2"><Activity className="h-4 w-4" />Telemetría y analítica</TabsTrigger>
          <TabsTrigger value="reportes" className="gap-2"><FileText className="h-4 w-4" />Reportes de prácticas</TabsTrigger>
        </TabsList>

        {/* ---------------- Estudiantes ---------------- */}
        <TabsContent value="estudiantes" className="space-y-4 mt-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input placeholder="Buscar alumno…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={groupFilter} onValueChange={setGroupFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Grupo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos los grupos</SelectItem>
                {groups.map((g) => (
                  <SelectItem key={g} value={g}>Grupo {g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="pt-6">
              <ScrollArea className="h-[480px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Alumno</TableHead>
                      <TableHead>Grupo</TableHead>
                      <TableHead>Prácticas iniciadas</TableHead>
                      <TableHead>Mejor promedio</TableHead>
                      <TableHead>Overshoots / Seguridad</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin text-emerald-500 mx-auto" /></TableCell></TableRow>
                    ) : (
                      filtered.map((s) => {
                        const started = s.sessions.length;
                        const scores = s.grades.map((g) => g.score);
                        const bestScores = s.sessions.map((x) => x.bestScore).filter((x): x is number => x !== null);
                        const avg =
                          bestScores.length > 0
                            ? Math.round((bestScores.reduce((a, b) => a + b, 0) / bestScores.length) * 10) / 10
                            : null;
                        return (
                          <TableRow key={s.id}>
                            <TableCell>
                              <div className="font-medium text-slate-800">{s.fullName}</div>
                              <div className="text-xs text-slate-500">{s.controlNumber} · {s.group}</div>
                            </TableCell>
                            <TableCell><Badge variant="outline">{s.group ?? "—"}</Badge></TableCell>
                            <TableCell>{started} / 7</TableCell>
                            <TableCell>
                              {avg !== null ? (
                                <span className={avg >= 80 ? "text-emerald-600 font-semibold" : avg >= 60 ? "text-amber-600 font-semibold" : "text-red-600 font-semibold"}>
                                  {avg}
                                </span>
                              ) : (
                                <span className="text-slate-400">Sin datos</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <span className="flex items-center gap-2 text-xs">
                                <span className="text-amber-600">{s.telemetry.overshoots} ⤴</span>
                                <span className="text-red-600">{s.telemetry.safetyErrors} ⚠</span>
                              </span>
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5"
                                onClick={() => {
                                  setGradeDialog({ userId: s.id, name: s.fullName });
                                  setGradeScore("85");
                                }}
                              >
                                <Star className="h-3.5 w-3.5" /> Calificar
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------------- Mis prácticas (personalizadas) ---------------- */}
        <TabsContent value="mis-practicas" className="mt-4">
          <CustomPracticePanel />
        </TabsContent>

        {/* ---------------- Grupos y calendario ---------------- */}
        <TabsContent value="grupos" className="mt-4">
          <GroupsPanel />
        </TabsContent>

        {/* ---------------- Analítica ---------------- */}
        <TabsContent value="analitica" className="space-y-4 mt-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-slate-500">Alumnos con actividad</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold text-emerald-600">{kpis.activos}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-slate-500 flex items-center gap-1"><Timer className="h-3.5 w-3.5" />Intentos promedio</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold text-slate-700">{kpis.avgAttempts}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-slate-500">Sobrepasos de vire</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold text-amber-600">{kpis.overshoot}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-slate-500">Errores de seguridad</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold text-red-600">{kpis.safety}</div></CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Desempeño por práctica</CardTitle>
                <CardDescription>Promedio de mejor calificación y volumen de intentos</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="practica" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="promedio" fill="#059669" radius={[4, 4, 0, 0]} name="Promedio" />
                    <Bar dataKey="intentos" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Intentos" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Comportamiento cognitivo</CardTitle>
                <CardDescription>Intentos realizados vs. mejor puntaje obtenido</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="intentos" name="Intentos" tick={{ fontSize: 12 }} />
                    <YAxis dataKey="score" name="Score" domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <ZAxis dataKey="score" range={[40, 120]} />
                    <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                    <Scatter data={scatterData} fill="#0d9488" name="Alumnos" />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ---------------- Reportes ---------------- */}
        <TabsContent value="reportes" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Reportes y conclusiones generadas</CardTitle>
              <CardDescription>
                Resultados registrados por los alumnos en cada sesión de práctica
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[480px]">
                <div className="space-y-3">
                  {reports.length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-10">
                      Aún no hay sesiones registradas por los alumnos.
                    </p>
                  )}
                  {reports.map((r) => (
                    <div key={r.id} className="rounded-lg border p-4 hover:bg-slate-50">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-medium text-slate-800 text-sm">{r.studentName}</span>
                          <Badge variant="outline" className="ml-2">{r.studentGroup ?? "—"}</Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          {r.status === "COMPLETED" ? (
                            <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">Completada</Badge>
                          ) : (
                            <Badge className="bg-amber-100 text-amber-700 border-amber-200">En progreso</Badge>
                          )}
                          {new Date(r.updatedAt).toLocaleString("es-MX")}
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">
                        <strong>{PRACTICE_NAMES[r.practiceNumber] ?? `Práctica ${r.practiceNumber}`}</strong> · Intentos: {r.attempts} · Mejor:{" "}
                        {r.bestScore ?? "—"}
                      </p>
                      {r.conclusions ? (
                        <p className="text-xs text-slate-600 mt-2 bg-slate-50 border rounded p-2 line-clamp-3">{r.conclusions}</p>
                      ) : (
                        <p className="text-xs text-slate-400 mt-2 italic">Sin conclusiones registradas</p>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogo calificar */}
      <Dialog open={!!gradeDialog} onOpenChange={(o) => !o && setGradeDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Calificar a {gradeDialog?.name}</DialogTitle>
            <DialogDescription>
              La calificación se registra con retroalimentación para el alumno.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Calificación (0–100)</Label>
              <Input type="number" min={0} max={100} value={gradeScore} onChange={(e) => setGradeScore(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Retroalimentación</Label>
              <Textarea
                rows={3}
                placeholder="Observaciones sobre el procedimiento, cálculos y manejo del material…"
                value={gradeFeedback}
                onChange={(e) => setGradeFeedback(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGradeDialog(null)}>Cancelar</Button>
            <Button onClick={submitGrade} disabled={sending} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Registrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
