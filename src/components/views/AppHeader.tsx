"use client";

import { useAppStore } from "@/stores/appStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, LogOut, ArrowLeft, ShieldCheck, GraduationCap, UserRound } from "lucide-react";
import { ROLE_LABEL } from "@/lib/types";
import { apiFetch, setToken } from "@/lib/api";
import type { Role } from "@/lib/types";

const ROLE_ICON: Record<Role, typeof ShieldCheck> = {
  ADMIN: ShieldCheck,
  TEACHER: GraduationCap,
  STUDENT: UserRound,
};

export function AppHeader() {
  const { user, setView, setUser, view, backToHome, activePractice, activeCustom } = useAppStore();
  if (!user) return null;
  const Icon = ROLE_ICON[user.role];

  async function logout() {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* seguir cerrando sesión local aunque falle la red */
    }
    setToken(null);
    setUser(null);
  }

  const inPractice = (view === "PRACTICE" || view === "REPORT" || view === "CUSTOM_PRACTICE") && (!!activePractice || !!activeCustom);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto max-w-7xl px-4 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {inPractice ? (
            <Button variant="ghost" size="sm" onClick={backToHome} className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Volver
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center">
                <FlaskConical className="h-5 w-5 text-white" />
              </div>
              <span className="font-semibold text-slate-800 hidden sm:block">LabQuim Virtual</span>
            </div>
          )}
          {inPractice && (
            <span className="text-sm font-medium text-slate-600 truncate">
              {activeCustom ? activeCustom.title : `Práctica ${activePractice?.number} · ${activePractice?.title}`}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 border-emerald-300 text-emerald-700 bg-emerald-50">
            <Icon className="h-3.5 w-3.5" />
            {ROLE_LABEL[user.role]}
          </Badge>
          <span className="text-sm text-slate-600 hidden md:block max-w-[220px] truncate">{user.fullName}</span>
          <Button variant="ghost" size="sm" onClick={logout} className="gap-1.5 text-slate-600">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Salir</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
