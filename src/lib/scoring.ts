// ============================================================
// CALIFICACIÓN EN SERVIDOR (anti-trampa)
//
// El cliente ya NO define el puntaje: cada simulación envía sus
// RESPUESTAS CRUDAS (`answers`) y el servidor las recalifica con
// las claves de respuesta y las semillas estocásticas de la
// sesión. El `score` que el cliente envía solo se conserva como
// "claimed" en telemetría para detectar divergencias.
//
// Rúbrica oficial por práctica (100 pts):
//   P1–P3, P5–P7: teoría 15 · material 15 · procedimiento 15 ·
//                 experimento 40 · cuestionario 15
//   P4:           teoría 15 · material 15 · procedimiento 15 ·
//                 experimento 34 · electrólisis 6 · cuestionario 15
// ============================================================

import { buildOptions, BURNER_PARTS, EQUIPMENT, SCENES } from "@/components/sims/p1Data";
import { FINAL_QUIZ as P1_QUIZ } from "@/components/sims/p1Data";
import { FINAL_QUIZ as P2_QUIZ, MATERIAL_QUIZ as P2_MAT, P2_SCENES, THEORY_QUIZ as P2_TEO } from "@/components/sims/p2Data";
import { FINAL_QUIZ as P3_QUIZ, MATERIAL_QUIZ as P3_MAT, P3_SCENES, THEORY_QUIZ as P3_TEO } from "@/components/sims/p3Data";
import { ELEC_QUESTIONS, FINAL_QUIZ as P4_QUIZ, MATERIAL_QUIZ as P4_MAT, P4_SCENES, P4_SOLUTIONS, THEORY_QUIZ as P4_TEO } from "@/components/sims/p4Data";
import { FINAL_QUIZ as P5_QUIZ, MATERIAL_QUIZ as P5_MAT, P5_ESSAYS, P5_SCENES, THEORY_QUIZ as P5_TEO } from "@/components/sims/p5Data";
import { FINAL_QUIZ as P6_QUIZ, MATERIAL_QUIZ as P6_MAT, P6_SCENES, P6_TITRATIONS, THEORY_QUIZ as P6_TEO } from "@/components/sims/p6Data";
import { EQUATION_REGISTER, FINAL_QUIZ as P7_QUIZ, fmtMg, MATERIAL_QUIZ as P7_MAT, P7_SCENES, P7_TUBES, THEORY_QUIZ as P7_TEO } from "@/components/sims/p7Data";
import { DENSITY_OBJECTS } from "@/lib/chemistry/density";
import { REACTIVITY_METALS } from "@/lib/chemistry/reactivity";
import { SPECTRA_SALTS } from "@/lib/chemistry/spectra";
import { buildSample, endpointErrorPct, equivalenceVolume, SAMPLES } from "@/lib/chemistry/titration";
import { mulberry32, randRange } from "@/lib/rng";
import type { CustomContent, CustomProgress } from "@/lib/types";

// ------------------------------------------------------------
// Contrato de respuestas crudas (lo que el cliente debe enviar)
// ------------------------------------------------------------
export interface AttemptAnswers {
  teoria?: Record<string, number>;
  material?: Record<string, number>;
  escenas?: Record<string, string>;
  quiz?: Record<string, number>;
  // P1 · densidad
  equipoName?: Record<string, string>;
  equipoUse?: Record<string, string>;
  mecheroParts?: Record<string, string>;
  mecheroZona?: string;
  densidad?: { volumeRead?: number | null; eyeView?: string | null };
  // P2 / P3 · experimento
  flamaRegulada?: boolean;
  sales?: Record<string, { zone?: string | null; cleaned?: boolean; colorSel?: string | null; lambdaSel?: string | null; configSel?: string | null }>;
  tecnicaSegura?: boolean;
  metales?: Record<string, { tool?: string | null; fresh?: boolean; obsSel?: string | null; prodSel?: string | null; posSel?: string | null }>;
  // P4
  soluciones?: Record<string, { lumSel?: string | null; bondSel?: string | null }>;
  electrolisis?: Record<string, number>;
  // P5
  registros?: Record<string, Record<string, string>>;
  // P6
  titulaciones?: Record<string, { intentos?: { vEnd?: number | null; calcInput?: number | null }[]; registros?: Record<string, string> }>;
  // P7
  ecuacion?: string | null;
  tubos?: Record<string, { limitante?: string | null; teorico?: string | null; pct?: string | null }>;
}

export interface GradeResult {
  /** Puntaje 0–100 calculado en servidor. */
  score: number;
  /** Desglose por sección (para el reporte del alumno). */
  breakdown: Record<string, number>;
  verified: true;
}

// ------------------------------------------------------------
// Auxiliares genéricos
// ------------------------------------------------------------
interface MCQ {
  answer: number;
}
interface Scene {
  key: string;
  correct: string;
}

/** Aciertos de un bloque de opción múltiple (claves "0","1",…). */
function mcqOk(list: MCQ[], answers?: Record<string, number> | null): number {
  if (!answers) return 0;
  return list.reduce((n, q, i) => (answers[String(i)] === q.answer ? n + 1 : n), 0);
}

/** Aciertos de escenas CORRECTO/INCORRECTO. */
function scenesOk(list: Scene[], answers?: Record<string, string> | null): number {
  if (!answers) return 0;
  return list.reduce((n, s) => (answers[s.key] === s.correct ? n + 1 : n), 0);
}

/** Sección de 15 pts proporcional a los aciertos. */
function sec15(ok: number, len: number): number {
  return len > 0 ? (ok * 15) / len : 0;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function total(breakdown: Record<string, number>): number {
  return Math.round(Object.values(breakdown).reduce((a, b) => a + b, 0));
}

// ------------------------------------------------------------
// P1 · DENSIDAD
// ------------------------------------------------------------
function gradeP1(a: AttemptAnswers, seed: number): GradeResult {
  const breakdown: Record<string, number> = {};

  // A · equipo (20 artículos × 2 = 40)
  const nameOk = EQUIPMENT.filter((e, i) => a.equipoName?.[String(i)] === e.name).length;
  const useOk = EQUIPMENT.filter((e, i) => a.equipoUse?.[String(i)] === e.use).length;
  breakdown.equipo = nameOk + useOk; // 0–40

  // B · mechero (6 partes × 2 + zona 3 = 15)
  const partsOk = BURNER_PARTS.filter((p) => a.mecheroParts?.[String(p.n)] === p.answer).length;
  breakdown.mechero = partsOk * 2 + (a.mecheroZona === "CONO_EXTERIOR" ? 3 : 0);

  // C · escenas (15)
  breakdown.escenas = round1(sec15(scenesOk(SCENES, a.escenas), SCENES.length));

  // D · densidad experimental (15) — el objeto, la masa y el agua
  // inicial se REGENERAN de la semilla; del cliente solo se aceptan
  // la lectura de volumen y la vista del menisco.
  let densPts = 0;
  const rng = mulberry32(seed);
  const obj = DENSITY_OBJECTS[Math.floor(rng() * DENSITY_OBJECTS.length)] ?? DENSITY_OBJECTS[0];
  const mass = randRange(rng, 18, 55, 1);
  const waterInit = Math.round(randRange(rng, 25, 35, 0));
  const vR = Number(a.densidad?.volumeRead);
  const eyeView = a.densidad?.eyeView ?? "";
  if (Number.isFinite(vR) && vR > waterInit && vR <= waterInit + 100 && ["CORRECTO", "ARRIBA", "ABAJO"].includes(eyeView)) {
    const measured = mass / (vR - waterInit);
    const err = (Math.abs(measured - obj.realDensity) / obj.realDensity) * 100;
    densPts = Math.min(15, Math.max(0, 13 - err) + (eyeView === "CORRECTO" ? 2 : 0));
  }
  breakdown.densidad = round1(densPts);

  // E · cuestionario (15)
  breakdown.quiz = round1(sec15(mcqOk(P1_QUIZ, a.quiz), P1_QUIZ.length));

  return { score: total(breakdown), breakdown, verified: true };
}

// ------------------------------------------------------------
// P2 · ESPECTROS DE EMISIÓN
// ------------------------------------------------------------
function gradeP2(a: AttemptAnswers): GradeResult {
  const breakdown: Record<string, number> = {};
  breakdown.teoria = round1(sec15(mcqOk(P2_TEO, a.teoria), P2_TEO.length));
  breakdown.material = round1(sec15(mcqOk(P2_MAT, a.material), P2_MAT.length));
  breakdown.procedimiento = round1(sec15(scenesOk(P2_SCENES, a.escenas), P2_SCENES.length));

  // Experimento: 6 sales × 6 pts + 4 de flama regulada al primer ensayo.
  let exp = 0;
  for (const s of SPECTRA_SALTS) {
    const r = a.sales?.[s.id];
    if (!r) continue;
    exp +=
      (r.cleaned ? 1 : 0) +
      (r.zone === "OX" ? 1 : 0) +
      (r.colorSel === s.color ? 1 : 0) +
      (r.lambdaSel === `${s.lambdaMain} nm` ? 1 : 0) +
      (r.configSel === s.config ? 2 : 0);
  }
  if (a.flamaRegulada === true) exp += 4;
  breakdown.experimento = round1(exp);

  breakdown.quiz = round1(sec15(mcqOk(P2_QUIZ, a.quiz), P2_QUIZ.length));
  return { score: total(breakdown), breakdown, verified: true };
}

// ------------------------------------------------------------
// P3 · REACTIVIDAD DE METALES
// ------------------------------------------------------------
function gradeP3(a: AttemptAnswers): GradeResult {
  const breakdown: Record<string, number> = {};
  breakdown.teoria = round1(sec15(mcqOk(P3_TEO, a.teoria), P3_TEO.length));
  breakdown.material = round1(sec15(mcqOk(P3_MAT, a.material), P3_MAT.length));
  breakdown.procedimiento = round1(sec15(scenesOk(P3_SCENES, a.escenas), P3_SCENES.length));

  // Experimento: 4 metales × 9 + 4 de técnica segura.
  let exp = 0;
  let registrados = 0;
  for (const m of REACTIVITY_METALS) {
    const r = a.metales?.[m.id];
    if (!r) continue;
    registrados += 1;
    exp +=
      (r.tool === "PINZA" ? 2 : 0) +
      (r.fresh ? 1 : 0) +
      (r.obsSel === m.reaction ? 2 : 0) +
      (r.prodSel === m.product ? 2 : 0) +
      (r.posSel === m.position ? 2 : 0);
  }
  if (a.tecnicaSegura === true && registrados > 0) exp += 4;
  breakdown.experimento = round1(exp);

  breakdown.quiz = round1(sec15(mcqOk(P3_QUIZ, a.quiz), P3_QUIZ.length));
  return { score: total(breakdown), breakdown, verified: true };
}

// ------------------------------------------------------------
// P4 · ENLACES Y ELECTRÓLISIS
// ------------------------------------------------------------
function gradeP4(a: AttemptAnswers): GradeResult {
  const breakdown: Record<string, number> = {};
  breakdown.teoria = round1(sec15(mcqOk(P4_TEO, a.teoria), P4_TEO.length));
  breakdown.material = round1(sec15(mcqOk(P4_MAT, a.material), P4_MAT.length));
  breakdown.procedimiento = round1(sec15(scenesOk(P4_SCENES, a.escenas), P4_SCENES.length));

  // D · 8 soluciones × 4 + 2 de técnica segura (34)
  let exp = 0;
  let registradas = 0;
  for (const s of P4_SOLUTIONS) {
    const r = a.soluciones?.[s.id];
    if (!r) continue;
    registradas += 1;
    exp += (r.lumSel === s.conduction ? 2 : 0) + (r.bondSel === s.bond ? 2 : 0);
  }
  if (a.tecnicaSegura === true && registradas === P4_SOLUTIONS.length) exp += 2;
  breakdown.experimento = round1(exp);

  // E · electrólisis: 3 preguntas del manual × 2 (6)
  let elec = 0;
  ELEC_QUESTIONS.forEach((q, i) => {
    const options = buildOptions(q.correct, q.wrongs, i, 4);
    if (a.electrolisis?.[String(i)] === options.indexOf(q.correct)) elec += 2;
  });
  breakdown.electrolisis = round1(elec);

  breakdown.quiz = round1(sec15(mcqOk(P4_QUIZ, a.quiz), P4_QUIZ.length));
  return { score: total(breakdown), breakdown, verified: true };
}

// ------------------------------------------------------------
// P5 · REACCIONES Y SALES
// ------------------------------------------------------------
function gradeP5(a: AttemptAnswers): GradeResult {
  const breakdown: Record<string, number> = {};
  breakdown.teoria = round1(sec15(mcqOk(P5_TEO, a.teoria), P5_TEO.length));
  breakdown.material = round1(sec15(mcqOk(P5_MAT, a.material), P5_MAT.length));
  breakdown.procedimiento = round1(sec15(scenesOk(P5_SCENES, a.escenas), P5_SCENES.length));

  // Experimento: los registros se califican por el TEXTO elegido
  // contra la respuesta correcta del ensayo (pts vienen del manual).
  let exp = 0;
  for (const e of P5_ESSAYS) {
    const regs = a.registros?.[e.id];
    if (!regs) continue;
    for (const r of e.registers) {
      if (regs[r.key] === r.correct) exp += r.pts;
    }
  }
  breakdown.experimento = round1(exp);

  breakdown.quiz = round1(sec15(mcqOk(P5_QUIZ, a.quiz), P5_QUIZ.length));
  return { score: total(breakdown), breakdown, verified: true };
}

// ------------------------------------------------------------
// P6 · TITULACIÓN (motor volumétrico con semilla de sesión)
// ------------------------------------------------------------
function makeSample6(titId: string, seed: number) {
  const spec = SAMPLES.find((s) => s.id === titId) ?? SAMPLES[0];
  const hash = titId.split("").reduce((acc, c) => acc + c.charCodeAt(0) * 31, 7);
  const rng = mulberry32(seed ^ 0x9e3779b9 ^ hash);
  const conc = randRange(rng, spec.undilutedRange[0], spec.undilutedRange[1], 4);
  return buildSample(spec, conc);
}

function gradeP6(a: AttemptAnswers, seed: number): GradeResult {
  const breakdown: Record<string, number> = {};
  breakdown.teoria = round1(sec15(mcqOk(P6_TEO, a.teoria), P6_TEO.length));
  breakdown.material = round1(sec15(mcqOk(P6_MAT, a.material), P6_MAT.length));
  breakdown.procedimiento = round1(sec15(scenesOk(P6_SCENES, a.escenas), P6_SCENES.length));

  // Experimento: 4 titulaciones × 10 (técnica 4 + cálculo 2 + registros 4).
  let exp = 0;
  for (const t of P6_TITRATIONS) {
    const ta = a.titulaciones?.[t.id];
    const intentos = (ta?.intentos ?? []).filter((x) => Number.isFinite(Number(x?.vEnd)));
    if (intentos.length === 0) continue;
    const sample = makeSample6(t.id, seed);
    const vEq = equivalenceVolume(sample);
    const errores: number[] = [];
    let calcsOk = 0;
    for (const it of intentos) {
      const vEnd = Math.min(50, Math.max(0.01, Number(it.vEnd)));
      errores.push(Math.round(endpointErrorPct(vEnd, vEq) * 100) / 100);
      if (it.calcInput !== null && it.calcInput !== undefined && Number.isFinite(Number(it.calcInput))) {
        const trueConc = (sample.baseConc * vEnd) / sample.aliquotMl;
        if (Math.abs(Number(it.calcInput) - trueConc) / trueConc <= 0.02) calcsOk += 1;
      }
    }
    const best = Math.min(...errores);
    exp += best <= 2 ? 4 : best <= 6 ? 2 : 0;
    exp += calcsOk === intentos.length ? 2 : calcsOk > 0 ? 1 : 0;
    for (const r of t.registers) {
      if (ta?.registros?.[r.key] === r.correct) exp += r.pts;
    }
  }
  breakdown.experimento = round1(exp);

  breakdown.quiz = round1(sec15(mcqOk(P6_QUIZ, a.quiz), P6_QUIZ.length));
  return { score: total(breakdown), breakdown, verified: true };
}

/** Verificación de UN intento individual de titulación (guardado
 *  parcial de P6): técnica (0–4) + cálculo (0–2). */
export function gradeTitrationAttempt(
  answers: AttemptAnswers | undefined,
  seed: number
): { score: number; breakdown: Record<string, number> } | null {
  const titulaciones = answers?.titulaciones ?? {};
  let score = 0;
  const breakdown: Record<string, number> = {};
  for (const [titId, ta] of Object.entries(titulaciones)) {
    const intentos = (ta?.intentos ?? []).filter((x) => Number.isFinite(Number(x?.vEnd)));
    if (intentos.length === 0) continue;
    const sample = makeSample6(titId, seed);
    const vEq = equivalenceVolume(sample);
    const errores: number[] = [];
    let calcsOk = 0;
    for (const it of intentos) {
      const vEnd = Math.min(50, Math.max(0.01, Number(it.vEnd)));
      errores.push(Math.round(endpointErrorPct(vEnd, vEq) * 100) / 100);
      if (it.calcInput !== null && it.calcInput !== undefined && Number.isFinite(Number(it.calcInput))) {
        const trueConc = (sample.baseConc * vEnd) / sample.aliquotMl;
        if (Math.abs(Number(it.calcInput) - trueConc) / trueConc <= 0.02) calcsOk += 1;
      }
    }
    const best = Math.min(...errores);
    const tec = best <= 2 ? 4 : best <= 6 ? 2 : 0;
    const calc = calcsOk === intentos.length ? 2 : calcsOk > 0 ? 1 : 0;
    score += tec + calc;
    breakdown[titId] = tec + calc;
  }
  return Object.keys(breakdown).length > 0 ? { score: Math.round(score), breakdown } : null;
}

// ------------------------------------------------------------
// P7 · ESTEQUIOMETRÍA Y RENDIMIENTO
// ------------------------------------------------------------
function gradeP7(a: AttemptAnswers, seed: number): GradeResult {
  const breakdown: Record<string, number> = {};
  breakdown.teoria = round1(sec15(mcqOk(P7_TEO, a.teoria), P7_TEO.length));
  breakdown.material = round1(sec15(mcqOk(P7_MAT, a.material), P7_MAT.length));
  breakdown.procedimiento = round1(sec15(scenesOk(P7_SCENES, a.escenas), P7_SCENES.length));

  // Motor de la sesión: mismas fórmulas que el cliente.
  const rng = mulberry32((seed * 7919 + 104729) | 0);
  const pcts: number[] = [];
  for (let i = 0; i < 7; i++) {
    pcts.push(Math.round((80 + rng() * 16) * 10) / 10);
    rng(); // consume el tick de "papeles" para mantener la secuencia
  }
  let exp = 0;

  // Ecuación balanceada (5)
  if (a.ecuacion === EQUATION_REGISTER.correct) exp += 5;

  // Por tubo: limitante 2 + teórico 2 + % rendimiento 1
  P7_TUBES.forEach((t, i) => {
    const r = a.tubos?.[t.id];
    if (!r) return;
    if (r.limitante === t.registers[0].correct) exp += 2;
    if (r.teorico === t.registers[1].correct) exp += 2;
    const real = Math.round(t.chem.mgTeorico * (pcts[i] / 100) * 100) / 100;
    const pctCorrect = `(${fmtMg(real)} / ${fmtMg(t.chem.mgTeorico)}) × 100 = ${pcts[i].toFixed(1)} %`;
    if (r.pct === pctCorrect) exp += 1;
  });
  breakdown.experimento = round1(exp);

  breakdown.quiz = round1(sec15(mcqOk(P7_QUIZ, a.quiz), P7_QUIZ.length));
  return { score: total(breakdown), breakdown, verified: true };
}

// ------------------------------------------------------------
// Punto de entrada por práctica
// ------------------------------------------------------------
export function gradeAttempt(
  practiceNumber: number,
  answers: AttemptAnswers | undefined | null,
  seed: number
): GradeResult | null {
  if (!answers || typeof answers !== "object") return null;
  switch (practiceNumber) {
    case 1:
      return gradeP1(answers, seed);
    case 2:
      return gradeP2(answers);
    case 3:
      return gradeP3(answers);
    case 4:
      return gradeP4(answers);
    case 5:
      return gradeP5(answers);
    case 6:
      return gradeP6(answers, seed);
    case 7:
      return gradeP7(answers, seed);
    default:
      return null;
  }
}

// ------------------------------------------------------------
// Prácticas personalizadas del docente (recalificación desde BD)
// ------------------------------------------------------------
export interface CustomGradeResult {
  /** Puntaje 0–100 verificado contra el contenido en BD. */
  score: number;
  /** Progreso con las banderas `ok` REVERIFICADAS en servidor. */
  progress: CustomProgress;
}

/**
 * Recalifica el progreso de una práctica personalizada con su
 * `CustomContent` (que vive en la BD del docente): las banderas
 * ok del cliente se descartan y se vuelven a calcular.
 * Devuelve null si la práctica no tiene nada verificable
 * (sin combos, sin volumen objetivo y sin cuestionario).
 */
export function gradeCustomProgress(content: CustomContent, incoming: CustomProgress): CustomGradeResult | null {
  const combos = content.experimento?.combos ?? [];
  const quiz = content.cuestionario ?? [];
  const hasVolume = content.experimento?.targetVolumeMl != null;
  const n = (combos.length > 0 ? 1 : 0) + (hasVolume ? 1 : 0) + (quiz.length > 0 ? 1 : 0);
  if (n === 0) return null;
  const w = 100 / n;

  // 1 · Registros: el texto de la observación debe coincidir con la
  // observación esperada de CADA combo.
  const registros: CustomProgress["registros"] = {};
  let regsOk = 0;
  for (const c of combos) {
    const r = incoming.registros?.[c.id];
    const ok = !!r && r.obs === c.observation;
    if (ok) regsOk += 1;
    registros[c.id] = { obs: r?.obs ?? "", ok };
  }

  // 2 · Volumen: medición dentro de la tolerancia del docente.
  const vm = Number(incoming.volumeMeasured);
  const volumeOk =
    hasVolume && Number.isFinite(vm) && vm > 0
      ? Math.abs(vm - Number(content.experimento.targetVolumeMl)) <= Number(content.experimento.targetToleranceMl ?? 0)
      : false;

  // 3 · Cuestionario: el índice elegido contra `correct`.
  const quizOut: CustomProgress["quiz"] = {};
  let quizOkCount = 0;
  for (const q of quiz) {
    const r = incoming.quiz?.[q.id];
    const ok = !!r && r.picked === q.correct;
    if (ok) quizOkCount += 1;
    quizOut[q.id] = { picked: r?.picked ?? -1, ok };
  }

  let score = 0;
  if (combos.length > 0) score += (regsOk / combos.length) * w;
  if (hasVolume) score += volumeOk ? w : 0;
  if (quiz.length > 0) score += (quizOkCount / quiz.length) * w;

  const progress: CustomProgress = {
    stepsDone: Array.isArray(incoming.stepsDone) ? incoming.stepsDone.slice(0, 500) : [],
    foundCombos: Array.isArray(incoming.foundCombos) ? incoming.foundCombos.slice(0, 500) : [],
    registros,
    volumeMeasured: Number.isFinite(vm) ? vm : null,
    volumeOk: hasVolume ? volumeOk : null,
    quiz: quizOut,
    conclusions: typeof incoming.conclusions === "string" ? incoming.conclusions.slice(0, 5000) : undefined,
  };

  return { score: Math.round(score * 10) / 10, progress };
}
