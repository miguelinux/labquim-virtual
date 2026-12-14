"use client";

// ============================================================
// GroupsPanel — pestaña "Grupos y calendario" del panel docente.
// Permite crear grupos con código de invitación, ver a sus
// miembros y habilitar las 7 prácticas con ventana de
// disponibilidad (apertura/cierre) según el calendario del curso.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Users,
  Plus,
  Copy,
  CalendarClock,
  Loader2,
  Trash2,
  KeyRound,
  Lock,
  LockOpen,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import type { GroupAssignmentInfo, GroupInfo, SafeUser } from "@/lib/types";
import { PRACTICES_SEED } from "@/lib/chemistry/practices";

/** ISO → valor para <input type="datetime-local"> en hora local */
function isoToLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** valor del input datetime-local → ISO (o null) */
function localInputToIso(v: string): string | null {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

interface DraftAssignment {
  practiceId: number;
  enabled: boolean;
  opensAt: string; // formato datetime-local
  closesAt: string;
}

export default function GroupsPanel() {
  const [groups, setGroups] = useState<GroupInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [detail, setDetail] = useState<{ group: GroupInfo; members: SafeUser[] } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, DraftAssignment>>({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<GroupInfo | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/teacher/groups");
      const data = await res.json();
      setGroups(data.groups ?? []);
    } catch {
      toast({ title: "Error", description: "No se pudieron cargar los grupos.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function openDetail(g: GroupInfo) {
    setDetailId(g.id);
    setDetailLoading(true);
    try {
      const res = await apiFetch(`/api/teacher/groups/${g.id}`);
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.error ?? "No se pudo abrir el grupo.", variant: "destructive" });
        setDetailId(null);
        return;
      }
      setDetail(data);
      const d: Record<number, DraftAssignment> = {};
      for (const p of PRACTICES_SEED) {
        const a = (data.group.assignments as GroupAssignmentInfo[]).find((x) => x.practiceId === p.number);
        d[p.number] = {
          practiceId: p.number,
          enabled: a?.enabled ?? true,
          opensAt: isoToLocalInput(a?.opensAt ?? null),
          closesAt: isoToLocalInput(a?.closesAt ?? null),
        };
      }
      setDrafts(d);
    } finally {
      setDetailLoading(false);
    }
  }

  async function createGroup() {
    if (newName.trim().length < 2) {
      toast({ title: "Nombre inválido", description: "Escriba un nombre de grupo (p. ej. 7A, 5B, Prácticas-Lunes).", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      const res = await apiFetch("/api/teacher/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "No se pudo crear", description: data.error ?? "Intente otro nombre.", variant: "destructive" });
        return;
      }
      toast({ title: "Grupo creado", description: `Código de invitación: ${data.group.code}` });
      setCreateOpen(false);
      setNewName("");
      await load();
    } finally {
      setCreating(false);
    }
  }

  async function saveCalendar() {
    if (!detail) return;
    const assignments = Object.values(drafts).map((d) => ({
      practiceId: d.practiceId,
      enabled: d.enabled,
      opensAt: localInputToIso(d.opensAt),
      closesAt: localInputToIso(d.closesAt),
    }));
    setSaving(true);
    try {
      const res = await apiFetch(`/api/teacher/groups/${detail.group.id}/practices`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignments }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.error ?? "No se pudo guardar el calendario.", variant: "destructive" });
        return;
      }
      toast({ title: "Calendario guardado", description: `Grupo ${detail.group.name}: ${assignments.length} prácticas configuradas.` });
      setDetailId(null);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function doDelete() {
    if (!confirmDelete) return;
    const res = await apiFetch(`/api/teacher/groups/${confirmDelete.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast({ title: "Error", description: data.error ?? "No se pudo eliminar.", variant: "destructive" });
    } else {
      toast({ title: "Grupo eliminado", description: confirmDelete.name });
      await load();
    }
    setConfirmDelete(null);
  }

  function copyCode(code: string) {
    navigator.clipboard?.writeText(code).then(
      () => toast({ title: "Código copiado", description: code }),
      () => toast({ title: code, description: "Cópielo manualmente." })
    );
  }

  const activeAssignments = useMemo(
    () => Object.values(drafts).filter((d) => d.enabled).length,
    [drafts]
  );

  return (
    <div className="space-y-4">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-600" /> Mis grupos
          </h2>
          <p className="text-sm text-slate-500">
            Cree grupos, comparta el código con sus alumnos y habilite las prácticas por calendario.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
          <Plus className="h-4 w-4" /> Nuevo grupo
        </Button>
      </div>

      {/* Lista de grupos */}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-emerald-500" /></div>
      ) : groups.length === 0 ? (
        <Card>
          <CardContent className="py-14 text-center space-y-2">
            <Users className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm text-slate-500">
              Aún no tiene grupos. Cree uno y comparta el código de invitación con sus alumnos.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((g) => (
            <Card key={g.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Grupo {g.name}</CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => setConfirmDelete(g)} aria-label={`Eliminar grupo ${g.name}`}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
                <CardDescription className="flex items-center gap-1.5">
                  <KeyRound className="h-3.5 w-3.5 text-emerald-600" />
                  <button
                    type="button"
                    onClick={() => copyCode(g.code)}
                    className="font-mono font-semibold text-emerald-700 hover:underline"
                    title="Clic para copiar"
                  >
                    {g.code}
                  </button>
                  <Copy className="h-3 w-3 text-slate-400" />
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-4 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-slate-400" />{g.memberCount} alumno(s)</span>
                  <span className="flex items-center gap-1.5"><CalendarClock className="h-4 w-4 text-slate-400" />{g.assignments.length} práctica(s) config.</span>
                </div>
                <Button variant="outline" className="w-full gap-2" onClick={() => openDetail(g)}>
                  <CalendarClock className="h-4 w-4" /> Gestionar calendario
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Diálogo: crear grupo */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nuevo grupo</DialogTitle>
            <DialogDescription>
              Se generará un código de invitación que sus alumnos usarán para unirse (desde su pantalla de inicio).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label>Nombre del grupo</Label>
            <Input
              placeholder="Ej. 7A, 5B, Sabatino-1"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createGroup()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancelar</Button>
            <Button onClick={createGroup} disabled={creating} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
              {creating && <Loader2 className="h-4 w-4 animate-spin" />} Crear grupo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo: detalle + calendario */}
      <Dialog open={!!detailId} onOpenChange={(o) => !o && setDetailId(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Grupo {detail?.group.name}
              <button
                type="button"
                onClick={() => detail && copyCode(detail.group.code)}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-xs text-emerald-700 hover:bg-emerald-100"
              >
                <KeyRound className="h-3 w-3" /> {detail?.group.code} <Copy className="h-3 w-3" />
              </button>
            </DialogTitle>
            <DialogDescription>
              {detail?.members.length ?? 0} alumno(s) · Active las prácticas y defina la ventana de disponibilidad.
              Si deja una práctica activa sin fechas, estará siempre disponible.
            </DialogDescription>
          </DialogHeader>

          {detailLoading || !detail ? (
            <div className="flex justify-center py-14"><Loader2 className="h-6 w-6 animate-spin text-emerald-500" /></div>
          ) : (
            <div className="overflow-y-auto pr-1 space-y-4">
              {/* Miembros */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Alumnos del grupo</p>
                {detail.members.length === 0 ? (
                  <p className="text-sm text-slate-500 italic">
                    Todavía ningún alumno se ha unido con el código {detail.group.code}.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {detail.members.map((m) => (
                      <Badge key={m.id} variant="outline" className="gap-1.5 py-1">
                        <Users className="h-3 w-3 text-slate-400" />{m.fullName}
                        {m.controlNumber ? <span className="text-slate-400">· {m.controlNumber}</span> : null}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <Separator />

              {/* Calendario por práctica */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Calendario de prácticas · {activeAssignments} activa(s)
                </p>
                {PRACTICES_SEED.map((p) => {
                  const d = drafts[p.number];
                  if (!d) return null;
                  return (
                    <div key={p.number} className={`rounded-lg border p-3 ${d.enabled ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200 bg-slate-50"}`}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          {d.enabled ? (
                            <LockOpen className="h-4 w-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                          )}
                          <span className="text-sm font-medium text-slate-700 truncate">
                            P{p.number} · {p.title}
                          </span>
                        </div>
                        <Switch
                          checked={d.enabled}
                          onCheckedChange={(v) =>
                            setDrafts((prev) => ({ ...prev, [p.number]: { ...prev[p.number], enabled: v } }))
                          }
                        />
                      </div>
                      {d.enabled && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                          <div className="space-y-1">
                            <Label className="text-xs text-slate-500">Abre (opcional)</Label>
                            <Input
                              type="datetime-local"
                              value={d.opensAt}
                              onChange={(e) =>
                                setDrafts((prev) => ({ ...prev, [p.number]: { ...prev[p.number], opensAt: e.target.value } }))
                              }
                              className="text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs text-slate-500">Cierra (opcional)</Label>
                            <Input
                              type="datetime-local"
                              value={d.closesAt}
                              onChange={(e) =>
                                setDrafts((prev) => ({ ...prev, [p.number]: { ...prev[p.number], closesAt: e.target.value } }))
                              }
                              className="text-xs"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailId(null)}>Cancelar</Button>
            <Button onClick={saveCalendar} disabled={saving || detailLoading || !detail} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarClock className="h-4 w-4" />} Guardar calendario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmar borrado de grupo */}
      <Dialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>¿Eliminar el grupo {confirmDelete?.name}?</DialogTitle>
            <DialogDescription>
              El calendario configurado se borrará y los alumnos quedarán sin grupo (podrán unirse después con otro código).
              Sus sesiones y calificaciones se conservan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={doDelete}>Eliminar grupo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
