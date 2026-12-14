"use client";
// ============================================================
// Store global (Zustand) — navegación interna de la SPA y
// estado de sesión del usuario autenticado.
// ============================================================
import { create } from "zustand";
import type { CustomPracticeRow, PracticeWithState, SafeUser } from "@/lib/types";

export type AppView =
  | "LOGIN"
  | "ADMIN"
  | "TEACHER"
  | "STUDENT_HOME"
  | "PRACTICE"
  | "REPORT"
  | "CUSTOM_PRACTICE";

interface AppState {
  user: SafeUser | null;
  view: AppView;
  activePractice: PracticeWithState | null;
  /** Práctica personalizada del docente en curso */
  activeCustom: CustomPracticeRow | null;
  booted: boolean;
  setUser: (u: SafeUser | null) => void;
  setView: (v: AppView) => void;
  openPractice: (p: PracticeWithState) => void;
  /** Abre SOLO el reporte de la práctica (nunca la simulación). */
  openReport: (p: PracticeWithState) => void;
  openCustomPractice: (p: CustomPracticeRow) => void;
  backToHome: () => void;
  setBooted: (b: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  view: "LOGIN",
  activePractice: null,
  activeCustom: null,
  booted: false,
  setUser: (u) =>
    set({
      user: u,
      view: u ? (u.role === "ADMIN" ? "ADMIN" : u.role === "TEACHER" ? "TEACHER" : "STUDENT_HOME") : "LOGIN",
    }),
  setView: (v) => set({ view: v }),
  openPractice: (p) => set({ activePractice: p, view: "PRACTICE" }),
  openReport: (p) => set({ activePractice: p, view: "REPORT" }),
  openCustomPractice: (p) => set({ activeCustom: p, view: "CUSTOM_PRACTICE" }),
  backToHome: () =>
    set((s) => ({
      view: s.user?.role === "ADMIN" ? "ADMIN" : s.user?.role === "TEACHER" ? "TEACHER" : "STUDENT_HOME",
      activePractice: null,
      activeCustom: null,
    })),
  setBooted: (b) => set({ booted: b }),
}));
