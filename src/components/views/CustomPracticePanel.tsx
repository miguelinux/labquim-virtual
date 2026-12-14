"use client";

// ============================================================
// PANEL DEL DOCENTE — Prácticas personalizadas
// Crea, edita, publica y retira prácticas armadas con el catálogo
// de material de laboratorio (utillería volumétrica con medición
// de mL + reactivos), indicaciones/pasos, combinaciones →
// observaciones y cuestionario. El alumno las simula con el motor
// genérico (CustomSim).
// ============================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Pencil,
  Trash2,
  Send,
  Undo2,
  Loader2,
  FlaskConical,
  Beaker,
  Info,
  AlertTriangle,
  ListChecks,
  Atom,
  BookOpen,
  Eye,
  Users,
  Library,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import {
  LABWARE_CATALOG,
  REAGENT_CATALOG,
  LABWARE_CATEGORY_LABEL,
  REAGENT_TYPE_LABEL,
  type LabwareCategory,
  type ReagentType,
} from "@/lib/labware";
import type { CustomPracticeRow, CustomQuestion, ExpCombo } from "@/lib/types";

// ------------------------------------------------------------
// Estado del editor
// ------------------------------------------------------------
interface EditorState {
  id?: string;
  title: string;
  subtitle: string;
  objective: string;
  hazardsText: string;
  intro: string;
  teoria: string;
  material: string;
  procedimiento: string;
  materials: string[];
  reagents: string[];
  stepsText: string;
  targetVolumeMl: string;
  targetToleranceMl: string;
  combos: ExpCombo[];
  cuestionario: CustomQuestion[];
  isPublished: boolean;
}

const EMPTY_EDITOR: EditorState = {
  title: "",
  subtitle: "",
  objective: "",
  hazardsText: "",
  intro: "",
  teoria: "",
  material: "",
  procedimiento: "",
  materials: [],
  reagents: [],
  stepsText: "",
  targetVolumeMl: "",
  targetToleranceMl: "0.5",
  combos: [],
  cuestionario: [],
  isPublished: false,
};

function editorFromRow(p: CustomPracticeRow): EditorState {
  const ex = p.content.experimento;
  return {
    id: p.id,
    title: p.title,
    subtitle: p.subtitle,
    objective: p.objective,
    hazardsText: p.hazards.join("\n"),
    intro: p.content.intro,
    teoria: p.content.teoria,
    material: p.content.material,
    procedimiento: p.content.procedimiento,
    materials: ex.materials,
    reagents: ex.reagents,
    stepsText: ex.steps.join("\n"),
    targetVolumeMl: ex.targetVolumeMl != null ? String(ex.targetVolumeMl) : "",
    targetToleranceMl: String(ex.targetToleranceMl ?? 0.5),
    combos: ex.combos,
    cuestionario: p.content.cuestionario,
    isPublished: p.isPublished,
  };
}

function emptyQuestion(): CustomQuestion {
  return { id: `q${Date.now()}_${Math.floor(Math.random() * 1000)}`, q: "", options: ["", "", "", ""], correct: 0, why: "" };
}

function emptyCombo(): ExpCombo {
  return { id: `c${Date.now()}_${Math.floor(Math.random() * 1000)}`, reagents: [], volumeMl: null, observation: "", ok: true };
}

export default function CustomPracticePanel() {
  const [rows, setRows] = useState<CustomPracticeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editor, setEditor] = useState<EditorState>({ ...EMPTY_EDITOR });
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/custom-practices");
      const data = await res.json();
      setRows(data.practices ?? []);
    } catch {
      toast({ title: "Error", description: "No se pudieron cargar sus prácticas.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const publishedCount = rows.filter((r) => r.isPublished).length;

  // ---------- Validación ----------
  const validation = useMemo(() => {
    const errs: string[] = [];
    if (!editor.title.trim()) errs.push("El título es requerido.");
    for (const c of editor.combos) {
      const missing = c.reagents.filter((r) => !r).length;
      if (missing > 0 || c.reagents.length === 0) errs.push("Cada combinación necesita al menos un reactivo.");
      if (!c.observation.trim()) errs.push("Cada combinación necesita su observación esperada.");
    }
    for (const q of editor.cuestionario) {
      if (!q.q.trim()) errs.push("Hay una pregunta del cuestionario sin redactar.");
      if (q.options.some((o) => !o.trim())) errs.push("Cada pregunta requiere sus 4 opciones completas.");
      if (q.correct < 0 || q.correct >= q.options.length) errs.push("Marca la respuesta correcta de cada pregunta.");
    }
    return errs;
  }, [editor]);

  function openNew() {
    setEditor({ ...EMPTY_EDITOR, cuestionario: [emptyQuestion()], combos: [] });
    setOpen(true);
  }
  function openEdit(p: CustomPracticeRow) {
    setEditor(editorFromRow(p));
    setOpen(true);
  }

  async function save(publish: boolean) {
    const errs = validation;
    if (errs.length > 0) {
      toast({ title: "Revise el formulario", description: errs[0], variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const content = {
        intro: editor.intro,
        teoria: editor.teoria,
        material: editor.material,
        procedimiento: editor.procedimiento,
        experimento: {
          materials: editor.materials,
          reagents: editor.reagents,
          steps: editor.stepsText.split("\n").map((s) => s.trim()).filter(Boolean),
          targetVolumeMl: editor.targetVolumeMl.trim() ? parseFloat(editor.targetVolumeMl) : null,
          targetToleranceMl: editor.targetToleranceMl.trim() ? Math.max(0.05, parseFloat(editor.targetToleranceMl) || 0.5) : 0.5,
          combos: editor.combos,
        },
        cuestionario: editor.cuestionario.filter((q) => q.q.trim()),
      };
      const body = {
        title: editor.title.trim(),
        subtitle: editor.subtitle.trim(),
        objective: editor.objective.trim(),
        hazards: editor.hazardsText.split("\n").map((h) => h.trim()).filter(Boolean),
        content,
        isPublished: publish,
      };
      const res = editor.id
        ? await apiFetch(`/api/custom-practices/${editor.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        : await apiFetch("/api/custom-practices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

      if (!res.ok) {
        const d = await res.json();
        toast({ title: "No se pudo guardar", description: d.error ?? "Intente nuevamente.", variant: "destructive" });
        return;
      }
      toast({
        title: publish ? "Práctica publicada" : "Práctica guardada",
        description: publish ? "Sus alumnos ya pueden verla y simularla." : "Puede continuarla más tarde y publicarla cuando esté lista.",
      });
      setOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(p: CustomPracticeRow) {
    setBusyId(p.id);
    try {
      const res = await apiFetch(`/api/custom-practices/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !p.isPublished }),
      });
      if (!res.ok) {
        const d = await res.json();
        toast({ title: "No se pudo cambiar", description: d.error ?? "Intente nuevamente.", variant: "destructive" });
        return;
      }
      toast({
        title: p.isPublished ? "Práctica retirada" : "Práctica publicada",
        description: p.isPublished ? "Ya no está disponible para sus alumnos." : "Sus alumnos ya pueden verla y simularla.",
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function remove(p: CustomPracticeRow) {
    if (!window.confirm(`¿Eliminar la práctica "${p.title}"? Se borrará junto con las sesiones de sus alumnos.`)) return;
    setBusyId(p.id);
    try {
      const res = await apiFetch(`/api/custom-practices/${p.id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json();
        toast({ title: "No se pudo eliminar", description: d.error ?? "Intente nuevamente.", variant: "destructive" });
        return;
      }
      toast({ title: "Práctica eliminada" });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  // ---------- Helpers del editor ----------
  const toggle = (arr: string[], id: string) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);

  const labwareByCat = useMemo(() => {
    const m = new Map<LabwareCategory, typeof LABWARE_CATALOG>();
    for (const l of LABWARE_CATALOG) {
      if (!m.has(l.category)) m.set(l.category, []);
      m.get(l.category)!.push(l);
    }
    return m;
  }, []);

  const reagentsByType = useMemo(() => {
    const m = new Map<ReagentType, typeof REAGENT_CATALOG>();
    for (const r of REAGENT_CATALOG) {
      if (!m.has(r.type)) m.set(r.type, []);
      m.get(r.type)!.push(r);
    }
    return m;
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Library className="h-5 w-5 text-emerald-600" /> Mis prácticas personalizadas
          </h2>
          <p className="text-sm text-slate-500">
            Arme prácticas con el material del catálogo, simúlelas con sus alumnos y publíquelas ({publishedCount} publicadas)
          </p>
        </div>
        <Button onClick={openNew} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
          <Plus className="h-4 w-4" /> Crear práctica
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-emerald-500" /></div>
      ) : rows.length === 0 ? (
        <Card>
          <CardContent className="py-14 text-center space-y-3">
            <div className="h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <FlaskConical className="h-7 w-7 text-emerald-600" />
            </div>
            <p className="font-medium text-slate-700">Aún no ha creado prácticas</p>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Use &quot;Crear práctica&quot; para armar una experiencia con la utillería y reactivos del catálogo, definir
              las indicaciones, las combinaciones esperadas y el cuestionario; después publíquela a sus alumnos.
            </p>
            <Button onClick={openNew} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
              <Plus className="h-4 w-4" /> Crear mi primera práctica
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rows.map((p) => (
            <Card key={p.id} className={`flex flex-col ${p.isPublished ? "border-emerald-300" : ""}`}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-[15px] leading-snug">{p.title}</CardTitle>
                  {p.isPublished ? (
                    <Badge className="gap-1 bg-emerald-100 text-emerald-700 border-emerald-200 shrink-0">
                      <Send className="h-3 w-3" /> Publicada
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-slate-400 shrink-0">Borrador</Badge>
                  )}
                </div>
                {p.subtitle && <CardDescription className="text-xs">{p.subtitle}</CardDescription>}
              </CardHeader>
              <CardContent className="space-y-3 flex-1">
                {p.objective && <p className="text-xs text-slate-600 line-clamp-3">{p.objective}</p>}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <Badge variant="outline" className="gap-1 text-[10px]"><Beaker className="h-3 w-3" /> {p.content.experimento.materials.length} materiales</Badge>
                  <Badge variant="outline" className="gap-1 text-[10px]"><FlaskConical className="h-3 w-3" /> {p.content.experimento.reagents.length} reactivos</Badge>
                  <Badge variant="outline" className="gap-1 text-[10px]"><ListChecks className="h-3 w-3" /> {p.content.experimento.combos.length} ensayos</Badge>
                  <Badge variant="outline" className="gap-1 text-[10px]"><BookOpen className="h-3 w-3" /> {p.content.cuestionario.length} preguntas</Badge>
                  {p.content.experimento.targetVolumeMl != null && (
                    <Badge variant="outline" className="gap-1 text-[10px] text-emerald-700 border-emerald-300"><Eye className="h-3 w-3" /> mide {p.content.experimento.targetVolumeMl} mL</Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button size="sm" variant="outline" className="gap-1.5 flex-1" onClick={() => openEdit(p)}>
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </Button>
                  <Button
                    size="sm"
                    variant={p.isPublished ? "outline" : "default"}
                    className={`gap-1.5 flex-1 ${p.isPublished ? "text-amber-700 border-amber-300 hover:bg-amber-50" : "bg-emerald-600 hover:bg-emerald-500"}`}
                    onClick={() => togglePublish(p)}
                    disabled={busyId === p.id}
                  >
                    {busyId === p.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : p.isPublished ? <Undo2 className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
                    {p.isPublished ? "Retirar" : "Publicar"}
                  </Button>
                  <Button size="sm" variant="outline" className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50" onClick={() => remove(p)} disabled={busyId === p.id}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ================= DIALOGO EDITOR (con scroll corregido) ================= */}
      <Dialog open={open} onOpenChange={(o) => !o && setOpen(false)}>
        <DialogContent className="sm:max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FlaskConical className="h-5 w-5 text-emerald-600" />
              {editor.id ? "Editar práctica" : "Crear nueva práctica"}
            </DialogTitle>
            <DialogDescription>
              Defina los datos, el material del catálogo, las indicaciones, las combinaciones esperadas del experimento
              y el cuestionario. Desplácese dentro de esta ventana para ver todas las secciones.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-1">
            {/* ---- Datos generales ---- */}
            <section className="space-y-3">
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">1 · Datos generales</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Título de la práctica *</Label>
                  <Input placeholder="Ej. Reacción de precipitación con nitrato de plata" value={editor.title} onChange={(e) => setEditor({ ...editor, title: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Subtítulo</Label>
                  <Input placeholder="Ej. Identificación de cloruros" value={editor.subtitle} onChange={(e) => setEditor({ ...editor, subtitle: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Peligros específicos (uno por línea)</Label>
                  <Textarea rows={2} placeholder={"AgNO₃ mancha la piel y la ropa\nHNO₃ es corrosivo y emite vapores"} value={editor.hazardsText} onChange={(e) => setEditor({ ...editor, hazardsText: e.target.value })} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Objetivo de la práctica</Label>
                  <Textarea rows={2} placeholder="Competencia que desarrollará el alumno…" value={editor.objective} onChange={(e) => setEditor({ ...editor, objective: e.target.value })} />
                </div>
              </div>
            </section>

            <Separator />

            {/* ---- Contenido teórico ---- */}
            <section className="space-y-3">
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">2 · Contenido por apartados</p>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5 text-emerald-600" />Introducción</Label>
                <Textarea rows={3} placeholder="Presente el fenómeno que el alumno va a estudiar…" value={editor.intro} onChange={(e) => setEditor({ ...editor, intro: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Atom className="h-3.5 w-3.5 text-emerald-600" />Marco teórico</Label>
                <Textarea rows={3} placeholder="Fundamento químico, ecuaciones y conceptos clave…" value={editor.teoria} onChange={(e) => setEditor({ ...editor, teoria: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Beaker className="h-3.5 w-3.5 text-emerald-600" />Material y reactivos (apartado de lectura)</Label>
                <Textarea rows={2} placeholder="Descripción textual del material y reactivos a emplear…" value={editor.material} onChange={(e) => setEditor({ ...editor, material: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><ListChecks className="h-3.5 w-3.5 text-emerald-600" />Indicaciones generales (procedimiento textual)</Label>
                <Textarea rows={3} placeholder="Precauciones, técnica, manejo de residuos…" value={editor.procedimiento} onChange={(e) => setEditor({ ...editor, procedimiento: e.target.value })} />
              </div>
            </section>

            <Separator />

            {/* ---- Experimento: catálogo ---- */}
            <section className="space-y-3">
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">3 · Experimento — material disponible en la mesa</p>
              <p className="text-xs text-slate-500">
                Seleccione la utillería (con medición de volúmenes) y los reactivos que el alumno encontrará en su banco de trabajo.
              </p>

              <div className="space-y-3">
                {[...labwareByCat.entries()].map(([cat, items]) => (
                  <div key={cat} className="rounded-lg border p-3 space-y-2">
                    <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">{LABWARE_CATEGORY_LABEL[cat]}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((l) => {
                        const on = editor.materials.includes(l.id);
                        return (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => setEditor((ed) => ({ ...ed, materials: toggle(ed.materials, l.id) }))}
                            className={`rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${on ? "border-emerald-500 bg-emerald-100 text-emerald-900" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                            title={l.desc}
                          >
                            {l.name}
                            {l.graduation ? <span className="text-[10px] text-emerald-700"> · {l.graduation} mL</span> : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                {[...reagentsByType.entries()].map(([type, items]) => (
                  <div key={type} className="rounded-lg border p-3 space-y-2">
                    <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">{REAGENT_TYPE_LABEL[type]}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((r) => {
                        const on = editor.reagents.includes(r.id);
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => setEditor((ed) => ({ ...ed, reagents: toggle(ed.reagents, r.id) }))}
                            className={`rounded-full border px-2.5 py-1 text-[11.5px] font-medium inline-flex items-center gap-1.5 transition-colors ${on ? "border-emerald-500 bg-emerald-100 text-emerald-900" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                            title={r.desc}
                          >
                            <span className="h-2.5 w-2.5 rounded-full border border-slate-300" style={{ background: r.color }} />
                            {r.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {(editor.materials.length === 0 || editor.reagents.length === 0) && (
                <Alert className="border-amber-300 bg-amber-50">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <AlertTitle className="text-sm">Banco incompleto</AlertTitle>
                  <AlertDescription className="text-xs">
                    Seleccione al menos un recipiente (vaso, matraz, probeta…) y los reactivos con los que el alumno trabajará.
                  </AlertDescription>
                </Alert>
              )}
            </section>

            <Separator />

            {/* ---- Pasos y volumen objetivo ---- */}
            <section className="space-y-3">
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">4 · Indicaciones paso a paso y medición de volumen</p>
              <div className="space-y-1.5">
                <Label>Pasos de la experiencia (uno por línea)</Label>
                <Textarea
                  rows={4}
                  placeholder={"Ej.\n1. Mida 25 mL de NaOH 0.1 M con la probeta y viértalos en el vaso.\n2. Agregue 3 gotas de fenolftaleína.\n3. Observe el cambio de color."}
                  value={editor.stepsText}
                  onChange={(e) => setEditor({ ...editor, stepsText: e.target.value })}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Volumen objetivo a medir (mL, opcional)</Label>
                  <Input type="number" min={0} step="0.1" placeholder="Ej. 25" value={editor.targetVolumeMl} onChange={(e) => setEditor({ ...editor, targetVolumeMl: e.target.value })} />
                  <p className="text-[11px] text-slate-400">Si lo define, el motor evaluará la medición del alumno con utillería volumétrica.</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Tolerancia de la medición (± mL)</Label>
                  <Input type="number" min={0.05} step="0.05" placeholder="0.5" value={editor.targetToleranceMl} onChange={(e) => setEditor({ ...editor, targetToleranceMl: e.target.value })} />
                  <p className="text-[11px] text-slate-400">Margen aceptado alrededor del volumen objetivo.</p>
                </div>
              </div>
            </section>

            <Separator />

            {/* ---- Combinaciones ---- */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">5 · Combinaciones esperadas → observación</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  disabled={editor.reagents.length === 0}
                  onClick={() => setEditor((ed) => ({ ...ed, combos: [...ed.combos, emptyCombo()] }))}
                >
                  <Plus className="h-3.5 w-3.5" /> Agregar ensayo
                </Button>
              </div>
              <p className="text-xs text-slate-500">
                Cada ensayo = mezcla de reactivos (con volumen opcional) y lo que el alumno debe observar al realizarla. El motor
                lo reproduce en el banco de trabajo y pide registrar la observación con el patrón Comprobar → retroalimentación.
              </p>

              {editor.combos.map((c, i) => (
                <div key={c.id} className="rounded-lg border p-3 space-y-2.5 bg-slate-50/60">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] font-bold text-slate-700">Ensayo {i + 1}</p>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-[11.5px] text-slate-600 cursor-pointer">
                        <Checkbox
                          checked={c.ok}
                          onCheckedChange={(v) =>
                            setEditor((ed) => ({ ...ed, combos: ed.combos.map((x) => (x.id === c.id ? { ...x, ok: v === true } : x)) }))
                          }
                        />
                        Es parte del procedimiento
                      </label>
                      <button
                        type="button"
                        onClick={() => setEditor((ed) => ({ ...ed, combos: ed.combos.filter((x) => x.id !== c.id) }))}
                        className="text-red-500 hover:text-red-700"
                        aria-label="Quitar ensayo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[11px] text-slate-500">Reactivos de la mezcla</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {editor.reagents.map((rid) => {
                        const r = REAGENT_CATALOG.find((x) => x.id === rid)!;
                        const on = c.reagents.includes(rid);
                        return (
                          <button
                            key={rid}
                            type="button"
                            onClick={() =>
                              setEditor((ed) => ({
                                ...ed,
                                combos: ed.combos.map((x) =>
                                  x.id === c.id ? { ...x, reagents: on ? x.reagents.filter((y) => y !== rid) : [...x.reagents, rid] } : x
                                ),
                              }))
                            }
                            className={`rounded-full border px-2.5 py-1 text-[11.5px] inline-flex items-center gap-1.5 transition-colors ${on ? "border-emerald-500 bg-emerald-100 text-emerald-900" : "border-slate-200 text-slate-600 hover:bg-white"}`}
                          >
                            <span className="h-2.5 w-2.5 rounded-full border border-slate-300" style={{ background: r.color }} />
                            {r.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-[120px_1fr_1fr] gap-2.5">
                    <div className="space-y-1.5">
                      <Label className="text-[11px] text-slate-500">Volumen (mL, opcional)</Label>
                      <Input
                        type="number"
                        min={0}
                        step="0.1"
                        placeholder="—"
                        value={c.volumeMl ?? ""}
                        onChange={(e) =>
                          setEditor((ed) => ({
                            ...ed,
                            combos: ed.combos.map((x) => (x.id === c.id ? { ...x, volumeMl: e.target.value.trim() ? parseFloat(e.target.value) : null } : x)),
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[11px] text-slate-500">Observación esperada (lo que el alumno debe registrar)</Label>
                      <Input
                        placeholder="Ej. Se forma un precipitado blanco y la solución pierde color"
                        value={c.observation}
                        onChange={(e) =>
                          setEditor((ed) => ({ ...ed, combos: ed.combos.map((x) => (x.id === c.id ? { ...x, observation: e.target.value } : x)) }))
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[11px] text-slate-500">Color del resultado (opcional)</Label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={c.resultColor ?? "#ffffff"}
                          onChange={(e) =>
                            setEditor((ed) => ({ ...ed, combos: ed.combos.map((x) => (x.id === c.id ? { ...x, resultColor: e.target.value } : x)) }))
                          }
                          className="h-9 w-12 rounded border border-slate-300 bg-white cursor-pointer"
                          aria-label="Color visual del resultado"
                        />
                        <span className="text-[10.5px] text-slate-400 leading-tight">El líquido del recipiente toma este color cuando el ensayo ocurre.</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {editor.combos.length === 0 && (
                <p className="text-xs text-slate-400 italic">Sin ensayos definidos: el apartado Experimento funcionará como banco libre (sin cuaderno de registro).</p>
              )}
            </section>

            <Separator />

            {/* ---- Cuestionario ---- */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">6 · Cuestionario (opción múltiple)</p>
                <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setEditor((ed) => ({ ...ed, cuestionario: [...ed.cuestionario, emptyQuestion()] }))}>
                  <Plus className="h-3.5 w-3.5" /> Agregar pregunta
                </Button>
              </div>

              {editor.cuestionario.map((q, i) => (
                <div key={q.id} className="rounded-lg border p-3 space-y-2.5 bg-slate-50/60">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] font-bold text-slate-700">Pregunta {i + 1}</p>
                    <button
                      type="button"
                      onClick={() => setEditor((ed) => ({ ...ed, cuestionario: ed.cuestionario.filter((x) => x.id !== q.id) }))}
                      className="text-red-500 hover:text-red-700"
                      aria-label="Quitar pregunta"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Input placeholder="Redacte la pregunta…" value={q.q} onChange={(e) => setEditor((ed) => ({ ...ed, cuestionario: ed.cuestionario.map((x) => (x.id === q.id ? { ...x, q: e.target.value } : x)) }))} />
                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, j) => (
                      <label key={j} className="flex items-center gap-2">
                        <Checkbox
                          checked={q.correct === j}
                          onCheckedChange={(v) => v === true && setEditor((ed) => ({ ...ed, cuestionario: ed.cuestionario.map((x) => (x.id === q.id ? { ...x, correct: j } : x)) }))}
                          aria-label={`Correcta opción ${j + 1}`}
                        />
                        <Input
                          placeholder={`Opción ${j + 1}`}
                          value={opt}
                          onChange={(e) =>
                            setEditor((ed) => ({
                              ...ed,
                              cuestionario: ed.cuestionario.map((x) => (x.id === q.id ? { ...x, options: x.options.map((o, k) => (k === j ? e.target.value : o)) } : x)),
                            }))
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <p className="text-[10.5px] text-slate-400">Marque con la casilla cuál opción es la correcta.</p>
                  <Textarea
                    rows={2}
                    placeholder="Retroalimentación: ¿por qué la correcta es correcta?"
                    value={q.why}
                    onChange={(e) => setEditor((ed) => ({ ...ed, cuestionario: ed.cuestionario.map((x) => (x.id === q.id ? { ...x, why: e.target.value } : x)) }))}
                  />
                </div>
              ))}
            </section>

            <Separator />

            {/* ---- Publicación ---- */}
            <section className="space-y-2">
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">7 · Publicación</p>
              <Alert className="border-emerald-200 bg-emerald-50">
                <Users className="h-4 w-4 text-emerald-600" />
                <AlertTitle className="text-sm">Publicar a los alumnos</AlertTitle>
                <AlertDescription className="text-xs">
                  Al publicar, la práctica aparece en el inicio de sus alumnos con el banco de trabajo simulado. Puede
                  retirarla cuando quiera: dejará de estar disponible de inmediato (también por la vía de reportes).
                </AlertDescription>
              </Alert>
            </section>
          </div>

          {validation.length > 0 && (
            <Alert className="border-amber-200 bg-amber-50">
              <Info className="h-4 w-4 text-amber-600" />
              <AlertTitle className="text-sm">Pendientes por completar ({validation.length})</AlertTitle>
              <AlertDescription className="text-xs">
                <ul className="list-disc pl-4 space-y-0.5">
                  {validation.slice(0, 4).map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <DialogFooter className="gap-2 pt-2 border-t">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>Cancelar</Button>
            <Button variant="outline" onClick={() => save(false)} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pencil className="h-4 w-4" />} Guardar borrador
            </Button>
            <Button onClick={() => save(true)} disabled={saving} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Guardar y publicar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
