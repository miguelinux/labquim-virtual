"use client";

import { useEffect } from "react";
import { useAppStore } from "@/stores/appStore";
import LoginView from "@/components/views/LoginView";
import AdminView from "@/components/views/AdminView";
import TeacherView from "@/components/views/TeacherView";
import StudentView from "@/components/views/StudentView";
import { AppHeader } from "@/components/views/AppHeader";
import { apiFetch } from "@/lib/api";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { user, booted, setUser, setBooted, view } = useAppStore();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch("/api/auth/me");
        const data = await res.json();
        if (!cancelled && data.user) {
          setUser(data.user);
        }
      } catch {
        /* red */
      } finally {
        if (!cancelled) setBooted(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setUser, setBooted]);

  if (!booted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3 text-slate-300">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          <p className="text-sm">Inicializando laboratorio virtual…</p>
        </div>
      </div>
    );
  }

  if (!user || view === "LOGIN") return <LoginView />;

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <AppHeader />
      <main className="flex-1">
        {view === "ADMIN" && <AdminView />}
        {view === "TEACHER" && <TeacherView />}
        {view === "STUDENT_HOME" && <StudentView />}
        {view === "PRACTICE" && <StudentView />}
        {view === "REPORT" && <StudentView />}
        {view === "CUSTOM_PRACTICE" && <StudentView />}
      </main>
      <footer className="mt-auto py-3 text-center text-xs text-slate-500 bg-white border-t">
        LabQuim Virtual v1.0 · Laborario Virtual de Química · TSJ Campus Zapopan © 2026
      </footer>
    </div>
  );
}
