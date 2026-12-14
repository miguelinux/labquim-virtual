"use client";

// ============================================================
// LOGIN MINIMALISTA — LabQuim Virtual
// Solo el nombre de la app sobre un fondo de química animado
// (imágenes con fundido cruzado, burbujas y moléculas a la deriva).
// Lógica de autenticación intacta.
// ============================================================

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FlaskConical,
  Loader2,
  UserPlus,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  KeyRound,
  Lock,
  Atom,
  ShieldCheck,
  GraduationCap,
  UserRound,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import { setToken } from "@/lib/api";
import type { SafeUser } from "@/lib/types";

const CAREERS = [
  "Ing. Electromecánica",
  "Ing. Electrónica",
  "Ing. Sistemas Computacionales",
  "Ing. Civil",
  "Ing. Gestión Empresarial",
  "Ing. Industrial",
  "Lic. Arquitectura",
  "Lic. Gastronomía",
  
  "Otra",
];

const EMPTY_REG = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  controlNumber: "",
  career: "",
  group: "",
};

// Cuentas del modo demostración (se crean con `npm run seed:demo`).
// El panel solo se muestra si el servidor tiene SHOW_DEMO_PANEL=true.
const DEMO_ACCOUNTS = [
  { label: "Administrador", email: "admin@itsz.edu.mx", password: "Admin123*", icon: ShieldCheck },
  { label: "Maestro", email: "maestro@itsz.edu.mx", password: "Maestro123*", icon: GraduationCap },
  { label: "Alumno", email: "alumno1@itsz.edu.mx", password: "Alumno123*", icon: UserRound },
];

// Configuraciones fijas (sin aleatorio en render → sin mismatch de hidratación)
const BUBBLES = [
  { left: "8%",  size: 10, delay: 0,  dur: 16, op: 0.35 },
  { left: "18%", size: 6,  delay: 4,  dur: 20, op: 0.25 },
  { left: "31%", size: 14, delay: 9,  dur: 18, op: 0.30 },
  { left: "45%", size: 8,  delay: 2,  dur: 22, op: 0.22 },
  { left: "57%", size: 12, delay: 12, dur: 17, op: 0.32 },
  { left: "69%", size: 7,  delay: 6,  dur: 21, op: 0.24 },
  { left: "82%", size: 11, delay: 15, dur: 19, op: 0.28 },
  { left: "92%", size: 9,  delay: 10, dur: 23, op: 0.26 },
];

/** Anillo bencénico flotante (SVG decorativo a la deriva). */
function FloatMolecule({ className, opacity = 0.5 }: { className?: string; opacity?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={{ opacity }} aria-hidden="true">
      <polygon
        points="50,12 83,31 83,69 50,88 17,69 17,31"
        fill="none" stroke="#34d399" strokeWidth="2.4"
      />
      <circle cx="50" cy="12" r="6" fill="#10b981" />
      <circle cx="83" cy="31" r="6" fill="#34d399" />
      <circle cx="83" cy="69" r="6" fill="#10b981" />
      <circle cx="50" cy="88" r="6" fill="#34d399" />
      <circle cx="17" cy="69" r="6" fill="#10b981" />
      <circle cx="17" cy="31" r="6" fill="#34d399" />
      <circle cx="50" cy="50" r="14" fill="none" stroke="#38bdf8" strokeWidth="2" />
    </svg>
  );
}

/** Fondo de química animado: imágenes con fundido cruzado + Ken Burns,
 *  burbujas ascendentes y moléculas a la deriva sobre velo oscuro. */
function ChemistryBackdrop() {
  return (
    <div className="fixed inset-0 overflow-hidden bg-slate-950" aria-hidden="true">
      {/* Imagen A */}
      <div className="absolute inset-0 login-cross-a">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/login-bg-1.png"
          alt=""
          className="h-full w-full object-cover login-kenburns"
        />
      </div>
      {/* Imagen B (fundido cruzado) */}
      <div className="absolute inset-0 login-cross-b">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/login-bg-2.png"
          alt=""
          className="h-full w-full object-cover login-kenburns"
        />
      </div>

      {/* Velo oscuro para legibilidad */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/55 to-slate-950/85" />
      {/* Resplandor esmeralda */}
      <div className="absolute -bottom-40 left-1/2 -translate-x-1/2 h-[520px] w-[820px] rounded-full bg-emerald-500/20 blur-[140px] login-glow" />

      {/* Burbujas ascendentes */}
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="absolute bottom-[-30px] rounded-full border border-emerald-300/60 bg-emerald-400/10"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            opacity: b.op,
            animation: `loginBubble ${b.dur}s linear ${b.delay}s infinite`,
          }}
        />
      ))}

      {/* Moléculas a la deriva */}
      <FloatMolecule className="absolute top-[12%] left-[6%] h-24 w-24 login-drift" opacity={0.35} />
      <FloatMolecule className="absolute top-[62%] left-[84%] h-32 w-32 login-drift" opacity={0.30} />
      <FloatMolecule className="absolute top-[78%] left-[14%] h-16 w-16 login-drift" opacity={0.25} />
      <FloatMolecule className="absolute top-[8%] left-[76%] h-20 w-20 login-drift" opacity={0.28} />
    </div>
  );
}

export default function LoginView() {
  const setUser = useAppStore((s) => s.setUser);
  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("LOGIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reg, setReg] = useState(EMPTY_REG);
  const [regLoading, setRegLoading] = useState(false);
  const [regShowPass, setRegShowPass] = useState(false);

  // Panel de acceso rápido con cuentas demo (defensa/demos).
  // Solo aparece si el servidor responde demoPanel=true — controlado
  // con SHOW_DEMO_PANEL en el .env, sin reconstruir la imagen.
  const [demoPanel, setDemoPanel] = useState(false);
  useEffect(() => {
    fetch("/api/auth/demo-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setDemoPanel(Boolean(d?.demoPanel)))
      .catch(() => setDemoPanel(false));
  }, []);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit = emailOk && password.length > 0;
  const passStrength = reg.password.length >= 8 && /\d/.test(reg.password) && /[A-Za-z]/.test(reg.password);

  async function handleLogin(e?: React.FormEvent, creds?: { email: string; password: string }) {
    e?.preventDefault();
    const em = creds?.email ?? email.trim();
    const pw = creds?.password ?? password;
    if (!em || !pw) {
      toast({ title: "Campos requeridos", description: "Ingrese su correo institucional y contraseña.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: em, password: pw }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Acceso denegado", description: data.error ?? "Credenciales inválidas", variant: "destructive" });
        return;
      }
      setUser(data.user as SafeUser);
      setToken(data.token ?? null);
    } catch {
      toast({ title: "Error de red", description: "No fue posible conectar con el servidor.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e?: React.FormEvent) {
    e?.preventDefault();
    if (!reg.fullName.trim() || !reg.email.trim() || !reg.password || !reg.controlNumber.trim() || !reg.career || !reg.group.trim()) {
      toast({ title: "Datos incompletos", description: "Complete todos los campos del formulario.", variant: "destructive" });
      return;
    }
    if (reg.password !== reg.confirmPassword) {
      toast({ title: "Contraseñas distintas", description: "La confirmación no coincide con la contraseña.", variant: "destructive" });
      return;
    }
    setRegLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reg),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "No se pudo registrar", description: data.error ?? "Intente nuevamente.", variant: "destructive" });
        return;
      }
      toast({ title: "¡Cuenta creada!", description: `Bienvenido/a ${data.user.fullName}. Ya puede realizar sus prácticas.` });
      setToken(data.token ?? null);
      setUser(data.user as SafeUser);
    } catch {
      toast({ title: "Error de red", description: "No fue posible conectar con el servidor.", variant: "destructive" });
    } finally {
      setRegLoading(false);
    }
  }

  return (
    <div className="relative min-h-[100dvh] w-full">
      <ChemistryBackdrop />

      <div className="relative z-10 min-h-[100dvh] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          {/* Nombre de la app */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="h-16 w-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 backdrop-blur flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <FlaskConical className="h-9 w-9 text-emerald-400" />
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white drop-shadow-lg">
              LabQuim <span className="text-emerald-400">Virtual</span>
            </h1>
            <p className="mt-1 text-sm text-emerald-200/80">Laboratorio de Química · TSJ Zapopan</p>
          </div>

          {/* Tarjeta de acceso */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 backdrop-blur-xl shadow-2xl shadow-black/50 overflow-hidden">
            {mode === "LOGIN" ? (
              <div className="p-6 sm:p-7">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-slate-200">Correo institucional</Label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="usuario@tsj.edu.mx"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        className="pl-9 bg-slate-900/70 border-white/15 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500 focus-visible:border-emerald-400/50"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-slate-200">Contraseña</Label>
                    <div className="relative">
                      <KeyRound className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        id="password"
                        type={showPass ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        className="pl-9 pr-10 bg-slate-900/70 border-white/15 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500 focus-visible:border-emerald-400/50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                        aria-label={showPass ? "Ocultar contraseña" : "Mostrar contraseña"}
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={loading || !canSubmit}
                    className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white text-[15px] font-semibold gap-2"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Lock className="h-4 w-4" />}
                    Ingresar al laboratorio
                  </Button>
                </form>

                <button
                  type="button"
                  onClick={() => setMode("REGISTER")}
                  className="mt-4 w-full text-center text-xs text-slate-400 hover:text-emerald-300 transition-colors flex items-center justify-center gap-1.5"
                >
                  <UserPlus className="h-3.5 w-3.5" /> ¿Eres alumno? Regístrate aquí
                </button>

                {demoPanel && (
                  <div className="mt-5 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-300/90 mb-2.5 text-center">
                      Modo demostración · acceso rápido
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {DEMO_ACCOUNTS.map((d) => (
                        <Button
                          key={d.email}
                          type="button"
                          variant="outline"
                          disabled={loading}
                          onClick={() => {
                            setEmail(d.email);
                            setPassword(d.password);
                            handleLogin(undefined, { email: d.email, password: d.password });
                          }}
                          className="h-auto flex-col gap-1 bg-slate-900/60 border-amber-400/25 hover:bg-amber-400/10 hover:border-amber-400/50 text-slate-200 py-2.5"
                        >
                          <d.icon className="h-4 w-4 text-amber-300" />
                          <span className="text-[11px] leading-tight">{d.label}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 sm:p-7">
                <div className="flex items-center gap-2 mb-4">
                  <Atom className="h-5 w-5 text-emerald-400" />
                  <h2 className="text-lg font-semibold text-white">Registro de alumno</h2>
                </div>
                <form onSubmit={handleRegister} className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-name" className="text-slate-200">Nombre completo</Label>
                    <Input
                      id="reg-name"
                      placeholder="Ej. Ana Sofía Ramírez Gómez"
                      value={reg.fullName}
                      onChange={(e) => setReg({ ...reg, fullName: e.target.value })}
                      autoComplete="name"
                      className="bg-slate-900/70 border-white/15 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-control" className="text-slate-200">No. de control</Label>
                      <Input
                        id="reg-control"
                        placeholder="23450199"
                        value={reg.controlNumber}
                        onChange={(e) => setReg({ ...reg, controlNumber: e.target.value })}
                        className="bg-slate-900/70 border-white/15 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-group" className="text-slate-200">Grupo</Label>
                      <Input
                        id="reg-group"
                        placeholder="7A"
                        value={reg.group}
                        onChange={(e) => setReg({ ...reg, group: e.target.value })}
                        className="bg-slate-900/70 border-white/15 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-200">Carrera</Label>
                    <Select
                      value={reg.career || undefined}
                      onValueChange={(v) => setReg({ ...reg, career: v })}
                    >
                      <SelectTrigger className="bg-slate-900/70 border-white/15 text-white w-full focus-visible:ring-emerald-500">
                        <SelectValue placeholder="Seleccione su carrera" className="text-slate-400" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {CAREERS.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-email" className="text-slate-200">Correo electrónico</Label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="alumno@itsz.edu.mx"
                        value={reg.email}
                        onChange={(e) => setReg({ ...reg, email: e.target.value })}
                        autoComplete="email"
                        className="pl-9 bg-slate-900/70 border-white/15 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-pass" className="text-slate-200">Contraseña</Label>
                      <div className="relative">
                        <Input
                          id="reg-pass"
                          type={regShowPass ? "text" : "password"}
                          placeholder="Mín. 8, letras y números"
                          value={reg.password}
                          onChange={(e) => setReg({ ...reg, password: e.target.value })}
                          autoComplete="new-password"
                          className="pr-9 bg-slate-900/70 border-white/15 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => setRegShowPass((s) => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                          aria-label="Mostrar u ocultar contraseña"
                        >
                          {regShowPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-pass2" className="text-slate-200">Confirmar</Label>
                      <Input
                        id="reg-pass2"
                        type="password"
                        placeholder="Repita la contraseña"
                        value={reg.confirmPassword}
                        onChange={(e) => setReg({ ...reg, confirmPassword: e.target.value })}
                        autoComplete="new-password"
                        className="bg-slate-900/70 border-white/15 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                  </div>
                  {reg.password.length > 0 && (
                    <p className={`text-[11px] flex items-center gap-1.5 ${passStrength ? "text-emerald-400" : "text-amber-400"}`}>
                      <Atom className="h-3.5 w-3.5" />
                      {passStrength ? "Contraseña válida: 8+ caracteres, letras y números." : "Sugerencia: 8+ caracteres con letras y números."}
                    </p>
                  )}
                  <Button
                    type="submit"
                    disabled={regLoading}
                    className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white text-[15px] font-semibold gap-2"
                  >
                    {regLoading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <UserPlus className="h-4 w-4" />}
                    Crear cuenta y entrar
                  </Button>
                </form>
                <button
                  type="button"
                  onClick={() => setMode("LOGIN")}
                  className="mt-3 w-full text-center text-xs text-slate-400 hover:text-emerald-300 transition-colors flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Volver a iniciar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
