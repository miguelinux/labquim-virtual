"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Users,
  UserPlus,
  Pencil,
  Trash2,
  Download,
  ShieldCheck,
  GraduationCap,
  UserRound,
  ScrollText,
  Search,
  Loader2,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import type { Role, SafeUser } from "@/lib/types";
import { useAppStore } from "@/stores/appStore";
import { apiFetch } from "@/lib/api";

interface AuditEntry {
  id: string;
  actorEmail: string | null;
  action: string;
  target: string | null;
  details: string | null;
  createdAt: string;
}

const EMPTY_FORM = {
  id: "",
  email: "",
  fullName: "",
  role: "STUDENT" as Role,
  password: "",
  controlNumber: "",
  career: "",
  group: "",
  isActive: true,
};

export default function AdminView() {
  const currentUserId = useAppStore((s) => s.user?.id);
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirmDelete, setConfirmDelete] = useState<SafeUser | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, aRes] = await Promise.all([
        apiFetch("/api/users"),
        apiFetch("/api/audit?limit=200"),
      ]);
      const uData = await uRes.json();
      const aData = await aRes.json();
      if (!uRes.ok) {
        toast({ title: "Error", description: uData.error ?? "No se pudo cargar la lista de usuarios.", variant: "destructive" });
      }
      setUsers(uData.users ?? []);
      setAudit(aData.logs ?? []);
    } catch {
      toast({ title: "Error", description: "No se pudieron cargar los datos.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const okRole = roleFilter === "ALL" || u.role === roleFilter;
      const q = search.trim().toLowerCase();
      const okSearch =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.controlNumber ?? "").toLowerCase().includes(q) ||
        (u.group ?? "").toLowerCase().includes(q);
      return okRole && okSearch;
    });
  }, [users, roleFilter, search]);

  const stats = useMemo(
    () => ({
      total: users.length,
      admin: users.filter((u) => u.role === "ADMIN").length,
      teacher: users.filter((u) => u.role === "TEACHER").length,
      student: users.filter((u) => u.role === "STUDENT").length,
    }),
    [users]
  );

  function openCreate() {
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(u: SafeUser) {
    setForm({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      password: "",
      controlNumber: u.controlNumber ?? "",
      career: u.career ?? "",
      group: u.group ?? "",
      isActive: u.isActive,
    });
    setDialogOpen(true);
  }

  async function saveUser() {
    if (!form.fullName.trim() || !form.email.trim()) {
      toast({ title: "Datos incompletos", description: "Nombre y correo son obligatorios.", variant: "destructive" });
      return;
    }
    if (!form.id && form.password.length < 8) {
      toast({ title: "Contraseña inválida", description: "Mínimo 8 caracteres.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const isEdit = !!form.id;
      const res = await apiFetch(isEdit ? `/api/users/${form.id}` : "/api/users", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          role: form.role,
          ...(form.password ? { password: form.password } : {}),
          controlNumber: form.controlNumber,
          career: form.career,
          group: form.group,
          isActive: form.isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.error ?? "No se pudo guardar.", variant: "destructive" });
        return;
      }
      toast({ title: isEdit ? "Usuario actualizado" : "Usuario creado", description: data.user?.email });
      setDialogOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function doDelete() {
    if (!confirmDelete) return;
    const res = await apiFetch(`/api/users/${confirmDelete.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: "Error", description: data.error ?? "No se pudo eliminar.", variant: "destructive" });
    } else {
      toast({ title: "Usuario eliminado", description: confirmDelete.email });
      await load();
    }
    setConfirmDelete(null);
  }

  async function exportBackup() {
    const res = await apiFetch("/api/admin/export");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `labquim-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast({ title: "Respaldo generado", description: "Archivo JSON descargado." });
  }

  const roleBadge = (role: Role) =>
    role === "ADMIN" ? (
      <Badge className="gap-1 bg-violet-100 text-violet-700 border-violet-200"><ShieldCheck className="h-3 w-3" />Admin</Badge>
    ) : role === "TEACHER" ? (
      <Badge className="gap-1 bg-amber-100 text-amber-700 border-amber-200"><GraduationCap className="h-3 w-3" />Profesor</Badge>
    ) : (
      <Badge className="gap-1 bg-emerald-100 text-emerald-700 border-emerald-200"><UserRound className="h-3 w-3" />Alumno</Badge>
    );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      {/* Tarjetas de estadística */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">Total usuarios</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-slate-800">{stats.total}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">Administradores</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-violet-600">{stats.admin}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">Profesores</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-amber-600">{stats.teacher}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">Alumnos</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-emerald-600">{stats.student}</div></CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Gestión de usuarios */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5 text-emerald-600" />Gestión de usuarios</CardTitle>
              <CardDescription>Crear, editar y eliminar cuentas de profesores y alumnos</CardDescription>
            </div>
            <Button onClick={openCreate} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
              <UserPlus className="h-4 w-4" /> Nuevo
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Buscar por nombre, correo, control o grupo…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Todos los roles</SelectItem>
                  <SelectItem value="ADMIN">Administradores</SelectItem>
                  <SelectItem value="TEACHER">Profesores</SelectItem>
                  <SelectItem value="STUDENT">Alumnos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <ScrollArea className="h-[420px] rounded-md border">
              {loading ? (
                <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-emerald-500" /></div>
              ) : (
                <div className="divide-y">
                  {filtered.map((u) => (
                    <div key={u.id} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-slate-800 text-sm">{u.fullName}</span>
                          {roleBadge(u.role)}
                          {!u.isActive && <Badge variant="destructive">Inactivo</Badge>}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          {u.email}
                          {u.controlNumber && ` · No. Control ${u.controlNumber}`}
                          {u.group && ` · Grupo ${u.group}`}
                          {u.career && ` · ${u.career}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(u)} aria-label={`Editar ${u.fullName}`}>
                          <Pencil className="h-4 w-4 text-slate-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={u.id === currentUserId}
                          onClick={() => setConfirmDelete(u)}
                          aria-label={`Eliminar ${u.fullName}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {filtered.length === 0 && (
                    <p className="text-center text-sm text-slate-500 py-16">Sin resultados.</p>
                  )}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Auditoría + respaldo */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ScrollText className="h-5 w-5 text-violet-600" />Auditoría de accesos</CardTitle>
            <CardDescription>Bitácora de acciones del sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[340px] rounded-md border p-3">
              <div className="space-y-3">
                {audit.map((a) => (
                  <div key={a.id} className="text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant="outline"
                        className={
                          a.action.includes("FAILED") || a.action.includes("DELETE")
                            ? "text-red-600 border-red-200"
                            : a.action.includes("CREATE")
                              ? "text-emerald-600 border-emerald-200"
                              : "text-slate-600"
                        }
                      >
                        {a.action}
                      </Badge>
                      <span className="text-slate-400">{new Date(a.createdAt).toLocaleString("es-MX")}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{a.details ?? a.actorEmail ?? "sistema"}</p>
                    <Separator className="mt-3" />
                  </div>
                ))}
                {audit.length === 0 && <p className="text-sm text-slate-500 text-center py-8">Sin eventos.</p>}
              </div>
            </ScrollArea>
            <Button variant="outline" onClick={exportBackup} className="w-full mt-4 gap-2">
              <Download className="h-4 w-4" /> Respaldo de datos (JSON)
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Dialogo crear/editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar usuario" : "Nuevo usuario"}</DialogTitle>
            <DialogDescription>
              {form.id ? "Modifique los datos y guarde los cambios." : "Alta de cuenta con rol y datos académicos."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Nombre completo</Label>
                <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Rol</Label>
                <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as Role })} disabled={!!form.id}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Administrador</SelectItem>
                    <SelectItem value="TEACHER">Profesor</SelectItem>
                    <SelectItem value="STUDENT">Alumno</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Correo</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>{form.id ? "Nueva contraseña (opcional)" : "Contraseña"}</Label>
              <Input
                type="password"
                placeholder="Mínimo 8 caracteres"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            {form.role === "STUDENT" && (
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>No. Control</Label>
                  <Input value={form.controlNumber} onChange={(e) => setForm({ ...form, controlNumber: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Grupo</Label>
                  <Input value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} placeholder="7A" />
                </div>
                <div className="space-y-1.5">
                  <Label>Carrera</Label>
                  <Input value={form.career} onChange={(e) => setForm({ ...form, career: e.target.value })} />
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="active"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 accent-emerald-600"
              />
              <Label htmlFor="active">Cuenta activa</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={saveUser} disabled={saving} className="bg-emerald-600 hover:bg-emerald-500 gap-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmación de borrado */}
      <Dialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>¿Eliminar usuario?</DialogTitle>
            <DialogDescription>
              Se eliminará <strong>{confirmDelete?.fullName}</strong> ({confirmDelete?.email}) junto con sus
              sesiones, calificaciones y telemetría. Esta acción no puede deshacerse.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={doDelete}>Eliminar definitivamente</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
