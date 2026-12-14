// ============================================================
// Tipos compartidos del sistema
// ============================================================
export type Role = "ADMIN" | "TEACHER" | "STUDENT";

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: Role;
  exp: number;
}

export interface SafeUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  controlNumber: string | null;
  career: string | null;
  group: string | null;
  isActive: boolean;
  mustChangePw: boolean;
  createdAt: string;
}

export interface SessionSummary {
  id: string;
  practiceId: number;
  status: string;
  attempts: number;
  bestScore: number | null;
  conclusions: string | null;
  totalTimeMs: number;
  startedAt: string;
  completedAt: string | null;
}

export interface PracticeWithState {
  id: number;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  objectives: string;
  safetyNotes: string;
  theoryQuestions: TheoryQuestion[];
  simMode: string;
  session: SessionSummary | null;
  /** Bloqueada por el calendario de su grupo */
  locked?: boolean;
  /** Motivo/ventana del calendario (si aplica) */
  schedule?: GroupSchedule | null;
}

export interface GroupSchedule {
  enabled: boolean;
  opensAt: string | null;
  closesAt: string | null;
}

export interface GroupInfo {
  id: string;
  name: string;
  code: string;
  teacherId: string;
  teacherName: string | null;
  memberCount: number;
  createdAt: string;
  assignments: GroupAssignmentInfo[];
}

export interface GroupAssignmentInfo {
  practiceId: number;
  enabled: boolean;
  opensAt: string | null;
  closesAt: string | null;
}

export interface TheoryQuestion {
  id: string;
  question: string;
}

export interface StudentOverview {
  id: string;
  fullName: string;
  email: string;
  controlNumber: string | null;
  group: string | null;
  isActive: boolean;
  grades: { practiceId: number; score: number; source: string; feedback: string | null }[];
  sessions: {
    practiceId: number;
    attempts: number;
    bestScore: number | null;
    totalTimeMs: number;
    status: string;
    completedAt: string | null;
  }[];
  telemetry: {
    total: number;
    overshoots: number;
    safetyErrors: number;
    contaminations: number;
    avgAttemptMs: number | null;
  };
}

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Administrador",
  TEACHER: "Profesor",
  STUDENT: "Alumno",
};

// ============================================================
// PRÁCTICAS PERSONALIZADAS DEL DOCENTE (motor de simulación genérico)
// ============================================================

/** Pregunta MCQ del cuestionario de la práctica del profesor. */
export interface CustomQuestion {
  id: string;
  q: string;
  options: string[];
  correct: number; // índice de la opción correcta
  why: string; // retroalimentación pedagógica
}

/** Combinación esperada del experimento: reactivos mezclados
 *  (opcionalmente con volumen medido) → observación esperada. */
export interface ExpCombo {
  id: string;
  reagents: string[]; // ids del catálogo de reactivos
  volumeMl: number | null; // volumen objetivo a medir (opcional)
  observation: string; // observación esperada (la que vería el alumno)
  ok: boolean; // ¿es la combinación correcta del procedimiento?
  resultColor?: string; // color que toma el líquido al ocurrir (opcional, hex)
}

/** Definición del experimento que interpreta el motor de simulación. */
export interface ExperimentDef {
  materials: string[]; // ids del catálogo de utillería/equipo disponibles
  reagents: string[]; // ids del catálogo de reactivos disponibles
  steps: string[]; // indicaciones/pasos del procedimiento experimental
  targetVolumeMl: number | null; // volumen objetivo a medir (si aplica)
  targetToleranceMl: number; // tolerancia de la medición (mL)
  combos: ExpCombo[];
}

/** Contenido completo de la práctica personalizada por secciones. */
export interface CustomContent {
  intro: string;
  teoria: string;
  material: string;
  procedimiento: string;
  experimento: ExperimentDef;
  cuestionario: CustomQuestion[];
}

/** Progreso del alumno en una práctica personalizada. */
export interface CustomProgress {
  stepsDone: number[]; // índices de pasos completados
  foundCombos: string[]; // combos realizados en el banco
  registros: Record<string, { obs: string; ok: boolean | null }>; // comboId → registro del alumno
  volumeMeasured: number | null; // mejor medición lograda (mL)
  volumeOk: boolean | null; // ¿la medición entró en tolerancia?
  quiz: Record<string, { picked: number; ok: boolean }>; // questionId → respuesta
  conclusions?: string;
}

export const EMPTY_CUSTOM_PROGRESS: CustomProgress = {
  stepsDone: [],
  foundCombos: [],
  registros: {},
  volumeMeasured: null,
  volumeOk: null,
  quiz: {},
};

export interface CustomSessionState {
  id: string;
  practiceId: string;
  status: string;
  bestScore: number | null;
  progress: CustomProgress;
  startedAt: string;
  completedAt: string | null;
}

export interface CustomPracticeRow {
  id: string;
  title: string;
  subtitle: string;
  objective: string;
  hazards: string[];
  content: CustomContent;
  isPublished: boolean;
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  session: CustomSessionState | null;
}
