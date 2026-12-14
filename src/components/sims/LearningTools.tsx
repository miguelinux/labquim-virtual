"use client";

// ============================================================
// HERRAMIENTAS DE APRENDIZAJE COMPARTIDAS (nivel maestría)
//
// · LAB_RULES / LabRulesGate — normas obligatorias de seguridad
//   e higiene que el alumno debe aceptar ANTES de entrar a cada
//   práctica (telemetría RULES_ACK vía apiFetch).
// · QuizItem — reactivo de opción múltiple con flujo de
//   comprobación: la respuesta NO se revela al primer clic; el
//   alumno confirma con "Comprobar" y recibe retroalimentación
//   completa (incorrecta → correcta + explicación del porqué).
//   El puntaje se conservará en el estado del sim SOLO con el
//   primer intento comprometido (sin recompensa por adivinar).
// · SocraticTutor — tutor flotante CONVERSACIONAL (chat con IA):
//   el alumno pregunta libremente y el modelo guía con preguntas
//   socráticas y pistas; el system prompt del backend /api/tutor
//   le PROHÍBE revelar respuestas. Incluye pistas rápidas
//   estáticas por apartado como respaldo sin conexión.
// ============================================================

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import {
  AlertTriangle,
  CheckCircle2,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Loader2,
  Send,
  ShieldCheck,
  ShieldAlert,
  Target,
  X,
  RotateCcw,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

// ------------------------------------------------------------
// 1 · NORMAS OBLIGATORIAS DEL LABORATORIO
// ------------------------------------------------------------
export interface LabRule {
  code: string;
  text: string;
}

export const LAB_RULES: LabRule[] = [
  { code: "N1", text: "Conozco la ubicación de extintores, regadera, lavaojos y botiquín antes de iniciar cualquier trabajo." },
  { code: "N2", text: "Uso bata abotonada, lentes de seguridad y calzado cerrado durante TODA la práctica; cabello largo recogido." },
  { code: "N3", text: "Nunca pruebo ni ingiero sustancias; no como ni bebo en el laboratorio." },
  { code: "N4", text: "No aspire líquidos con la boca: utilizo la perilla (propipeta) con las pipetas." },
  { code: "N5", text: "Nunca apunto la boca de tubos o matraces hacia mi rostro o el de mis compañeros, sobre todo al calentar." },
  { code: "N6", text: "Leo la etiqueta de cada reactivo antes de usarlo y no mezclo sustancias fuera del procedimiento." },
  { code: "N7", text: "Manejo vapores tóxicos o gases bajo la campana de extracción, nunca sobre la mesa abierta." },
  { code: "N8", text: "Informo de inmediato al profesor cualquier derrame, fractura de vidrio o accidente, por pequeño que parezca." },
  { code: "N9", text: "Mantengo mi mesa ordenada y los pasillos libres de mochilas; trabajo sin prisas ni distracciones." },
  { code: "N10", text: "Uso pinzas o guantes para vidrio caliente: el vidrio caliente se ve igual que el frío." },
  { code: "N11", text: "Deposito los residuos en los contenedores señalizados; nunca al drenaje ni a la basura común." },
  { code: "N12", text: "Al terminar lavo el material, dejo mi área limpia y me lavo las manos antes de salir." },
];

const LS_PREFIX = "labquim_rules_p";

/** Insignia obligatoria de normas de laboratorio. Se muestra una vez
 *  por práctica (localStorage) y bloquea la simulación hasta aceptar.
 *  storageKey: clave opcional para prácticas personalizadas (evita
 *  compartir la aceptación entre distintas prácticas del docente). */
export function LabRulesGate({
  practiceNumber,
  practiceId,
  title,
  hazards = [],
  storageKey,
}: {
  practiceNumber: number;
  practiceId?: number;
  title: string;
  hazards?: string[];
  storageKey?: string;
}) {
  const lsKey = storageKey ?? `${LS_PREFIX}${practiceNumber}`;
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [checks, setChecks] = useState<boolean[]>(() => LAB_RULES.map(() => false));
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => {
      if (!alive) return;
      try {
        setAccepted(window.localStorage.getItem(lsKey) === "1");
      } catch {
        setAccepted(false);
      }
    });
    return () => {
      alive = false;
    };
  }, [lsKey]);

  const allRules = checks.every(Boolean);
  const pct = useMemo(
    () => Math.round(((checks.filter(Boolean).length + (confirm ? 1 : 0)) / (LAB_RULES.length + 1)) * 100),
    [checks, confirm]
  );

  if (accepted !== false) return null;

  function accept() {
    try {
      window.localStorage.setItem(lsKey, "1");
    } catch {
      /* almacenamiento no disponible: la norma se acepta solo en esta sesión */
    }
    apiFetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        practiceId: practiceId ?? null,
        type: "RULES_ACK",
        payload: { practice: practiceNumber, hazards: hazards.length, rules: LAB_RULES.length },
      }),
    }).catch(() => {});
    setAccepted(true);
  }

  return (
    <div className="fixed inset-x-0 top-0 z-[100] h-[100dvh] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl max-h-[94vh] flex flex-col border-emerald-900/40 shadow-2xl">
        <div className="px-6 pt-5 pb-4 border-b bg-gradient-to-r from-emerald-50 to-white rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Normas de seguridad e higiene del laboratorio</h2>
              <p className="text-sm text-slate-500">
                {storageKey ? title : `Práctica ${practiceNumber} · ${title}`} — <strong className="text-emerald-700">aceptación obligatoria</strong> antes de entrar
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Marque cada norma para confirmar que la leyó y la comprendió. Este registro se incluye en su telemetría de aprendizaje.
          </p>
        </div>
        <CardContent className="pt-4 pb-5 px-6 overflow-y-auto space-y-3">
          {LAB_RULES.map((r, i) => (
            <label
              key={r.code}
              className={`flex items-start gap-3 rounded-lg border p-2.5 cursor-pointer transition-colors ${
                checks[i] ? "border-emerald-300 bg-emerald-50/60" : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Checkbox
                checked={checks[i]}
                onCheckedChange={(v) => setChecks((c) => c.map((x, j) => (j === i ? v === true : x)))}
                className="mt-0.5"
                aria-label={`Norma ${r.code}`}
              />
              <span className="text-[13px] leading-snug text-slate-700">
                <strong className="text-emerald-700 font-semibold mr-1">{r.code}.</strong>
                {r.text}
              </span>
            </label>
          ))}

          {hazards.length > 0 && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 space-y-1.5">
              <p className="text-[13px] font-bold text-amber-800 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" /> Peligros específicos de esta práctica
              </p>
              <ul className="space-y-1">
                {hazards.map((h) => (
                  <li key={h} className="text-[12.5px] text-amber-900/90 flex gap-1.5 leading-snug">
                    <span className="text-amber-600 shrink-0">▸</span> {h}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
        <div className="px-6 py-4 border-t bg-slate-50 rounded-b-lg space-y-3">
          <Progress value={pct} className="h-1.5" />
          <label className="flex items-start gap-3 cursor-pointer">
            <Checkbox
              checked={confirm}
              disabled={!allRules}
              onCheckedChange={(v) => setConfirm(v === true)}
              className="mt-0.5"
              aria-label="Compromiso de cumplimiento"
            />
            <span className="text-[13px] leading-snug text-slate-700">
              <strong>Me comprometo</strong> a cumplir todas las normas durante la práctica y acepto que su incumplimiento se
              registre como error de seguridad en mi evaluación.
            </span>
          </label>
          <Button
            onClick={accept}
            disabled={!confirm}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white gap-2 h-11 text-[15px] font-semibold"
          >
            <ShieldCheck className="h-5 w-5" /> Entrar al laboratorio
          </Button>
          {!allRules && <p className="text-[11px] text-slate-400 text-center">Falta por marcar {LAB_RULES.length - checks.filter(Boolean).length} norma(s) para habilitar el compromiso.</p>}
        </div>
      </Card>
    </div>
  );
}

// ------------------------------------------------------------
// 2 · REACTIVO DE OPCIÓN MÚLTIPLE CON COMPROBACIÓN
// ------------------------------------------------------------
export interface QuizItemProps {
  /** Clave único del reactivo dentro de su bloque */
  idKey: string | number;
  question: string;
  options: readonly string[];
  correctIndex: number;
  /** Retroalimentación: por qué la respuesta correcta es la correcta */
  explanation?: string;
  /** Respuesta YA comprometida por el alumno (null mientras no compruebe). */
  committed: number | null | undefined;
  /** Se invoca UNA sola vez, al pulsar Comprobar. */
  onCommit: (sel: number) => void;
  disabled?: boolean;
  /** Puntos que otorga el reactivo (se muestran solo si acierta). */
  pts?: number;
  /** Etiqueta opcional previa a la pregunta (p. ej. "Pregunta 2"). */
  tag?: string;
}

const LETTERS = ["a", "b", "c", "d", "e", "f"];

/** Bloque estándar de pregunta: selección → Comprobar → feedback completo.
 *  Tras comprobar el reactivo queda bloqueado (primer intento = puntaje).
 *  Telemetría: emite QUIZ_RIGHT / QUIZ_WRONG al comprometer la respuesta
 *  (primer intento), con la sección y práctica si se proporcionan. */
export function QuizItem({
  idKey,
  question,
  options,
  correctIndex,
  explanation,
  committed,
  onCommit,
  disabled,
  pts,
  tag,
  practiceId = null,
  practiceNumber = null,
  section = null,
}: QuizItemProps & {
  practiceId?: number | null;
  practiceNumber?: number | null;
  section?: string | null;
}) {
  const [sel, setSel] = useState<number | null>(committed ?? null);
  const locked = committed !== null && committed !== undefined;

  const ok = locked && committed === correctIndex;
  const correct = options[correctIndex];

  return (
    <div className={`rounded-lg border p-3 space-y-2 transition-colors ${
      locked ? (ok ? "border-emerald-300 bg-emerald-50/50" : "border-red-200 bg-red-50/30") : "border-slate-200"
    }`}>
      <p className="text-[13px] font-medium leading-snug text-slate-800">
        {tag && <span className="text-emerald-700 font-semibold mr-1">{tag}</span>}
        {question}
      </p>
      <RadioGroup
        value={sel !== null ? String(sel) : ""}
        onValueChange={(v) => !locked && !disabled && setSel(+v)}
        className="gap-1.5"
      >
        {options.map((opt, j) => (
          <label
            key={opt}
            className={`flex items-start gap-2 rounded-md border px-2.5 py-1.5 text-[12.5px] leading-snug transition-colors ${
              locked && j === correctIndex
                ? "border-emerald-400 bg-emerald-100/60 text-emerald-900 font-medium"
                : locked && j === committed
                  ? "border-red-300 bg-red-100/50 text-red-900"
                  : "border-slate-200 hover:bg-slate-50 cursor-pointer"
            }`}
          >
            <RadioGroupItem value={String(j)} id={`qi-${idKey}-${j}`} className="mt-0.5 h-3.5 w-3.5" disabled={locked || disabled} />
            <span className="text-slate-600 font-semibold mr-0.5">{LETTERS[j] ?? j + 1}.</span>
            <span>{opt}</span>
          </label>
        ))}
      </RadioGroup>

      {!locked && !disabled && (
        <div className="flex items-center gap-2 pt-0.5">
          <Button
            size="sm"
            className="h-7 text-xs bg-emerald-600 hover:bg-emerald-500 gap-1.5"
            disabled={sel === null}
            onClick={() => {
              if (sel === null) return;
              const ok = sel === correctIndex;
              onCommit(sel);
              apiFetch("/api/telemetry", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  practiceId,
                  type: ok ? "QUIZ_RIGHT" : "QUIZ_WRONG",
                  payload: { item: String(idKey), sel, practice: practiceNumber, section },
                }),
              }).catch(() => {});
            }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Comprobar respuesta
          </Button>
          {sel === null && <span className="text-[11px] text-slate-400">Elija una opción y confirme; no hay recompensa por adivinar.</span>}
        </div>
      )}

      {locked && (
        <div className={`rounded-md border p-2.5 text-[12.5px] leading-snug space-y-1 ${
          ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900"
        }`}>
          {ok ? (
            <p className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ¡Correcto!{typeof pts === "number" && pts > 0 ? <span className="ml-1 text-emerald-700">+{pts} pts</span> : null}
            </p>
          ) : (
            <>
              <p className="font-bold">✗ Respuesta incorrecta.</p>
              <p>
                <strong>La respuesta correcta es:</strong> <span className="font-semibold">{correct}</span>
                {typeof pts === "number" && pts > 0 ? <span className="text-red-700/80"> (0/{pts} pts en este intento)</span> : null}
              </p>
            </>
          )}
          <p className="opacity-90">
            <strong className={ok ? "text-emerald-800" : "text-red-800"}>Retroalimentación:</strong>{" "}
            {explanation ?? "Repase el fundamento teórico del apartado y conecte cada concepto con la pregunta antes de continuar."}
          </p>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------
// 3 · TUTOR SOCRÁTICO — CHAT CON IA
// El alumno conversa libremente; el backend (/api/tutor) aplica
// un system prompt estricto que PROHÍBE al modelo revelar
// respuestas: guía con preguntas y pistas socráticas. Las
// "pistas rápidas" estáticas del apartado se conservan como
// respaldo inmediato (sin red ni si el modelo falla).
// ------------------------------------------------------------
export interface TutorSection {
  key: string;
  label: string;
  /** Pistas estáticas de respaldo: cada una guía más, NINGUNA revela la respuesta. */
  hints: string[];
}

interface ChatMsg {
  id: number;
  role: "user" | "assistant" | "note";
  content: string;
  tag?: string;
}

let _chatId = 1;
const HISTORY_TURNS = 16;
const INPUT_MAX = 800;

const GREETING: ChatMsg = {
  id: _chatId++,
  role: "assistant",
  content:
    "Soy tu tutor de esta práctica. **No te daré respuestas**: te guiaré con preguntas y pistas para que llegues tú mismo a la solución. Pregúntame lo que quieras sobre el apartado en el que estás.",
};

/** Render mínimo de negritas **así** y saltos de línea. */
function MsgText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <p className="text-[12.5px] leading-snug whitespace-pre-line">
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") && p.length > 4 ? <strong key={i}>{p.slice(2, -2)}</strong> : p
      )}
    </p>
  );
}

export function SocraticTutor({
  practiceNumber,
  title,
  sections,
  activeKey,
  practiceId = null,
}: {
  practiceNumber: number;
  title: string;
  sections: TutorSection[];
  activeKey: string;
  practiceId?: number | null;
}) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastSection = useRef<string | null>(null);
  const teleRef = useRef(false);
  const hintIdx = useRef<Record<string, number>>({});
  const lastPayload = useRef<{ title: string; practiceNumber: number; sectionLabel: string; messages: { role: "user" | "assistant"; content: string }[] } | null>(null);

  const section = sections.find((s) => s.key === activeKey) ?? sections[0];

  // Autoscroll al último mensaje.
  useEffect(() => {
    if (!open) return;
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs, busy, open]);

  // Al cambiar de apartado (con el chat abierto) se marca en la conversación.
  useEffect(() => {
    if (!section) return;
    if (!open) {
      lastSection.current = section.key;
      return;
    }
    if (lastSection.current !== section.key) {
      const first = lastSection.current === null;
      lastSection.current = section.key;
      if (!first) setMsgs((m) => [...m, { id: _chatId++, role: "note", content: section.label }]);
    }
  }, [open, section]);

  function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next && msgs.length === 0) {
      lastSection.current = section?.key ?? null;
      setMsgs([{ ...GREETING, id: _chatId++ }]);
    }
  }

  function resetChat() {
    if (busy) return;
    setErr(null);
    lastSection.current = section?.key ?? null;
    setMsgs([{ ...GREETING, id: _chatId++ }]);
  }

  async function callTutor(payload: NonNullable<typeof lastPayload.current>) {
    setBusy(true);
    setErr(null);
    if (!teleRef.current) {
      teleRef.current = true;
      apiFetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          practiceId,
          type: "TUTOR_CHAT",
          payload: { practice: practiceNumber, section: section?.key ?? "" },
        }),
      }).catch(() => {});
    }
    try {
      const res = await apiFetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) throw new Error(data.error ?? "Sin respuesta del tutor");
      setMsgs((m) => [...m, { id: _chatId++, role: "assistant", content: data.reply as string }]);
    } catch (e) {
      setErr(e instanceof Error && e.message ? e.message : "No pude conectar con el tutor. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function send(preset?: string) {
    const content = (preset ?? input).trim();
    if (!content || busy || !section) return;
    setInput("");
    setErr(null);
    setMsgs((m) => [...m, { id: _chatId++, role: "user", content: content.slice(0, INPUT_MAX) }]);
    const history: { role: "user" | "assistant"; content: string }[] = [
      ...msgs
        .filter((m): m is ChatMsg & { role: "user" | "assistant" } => m.role !== "note")
        .map((m) => ({ role: m.role, content: m.content }))
        .slice(-HISTORY_TURNS),
      { role: "user", content },
    ];
    const payload = { title, practiceNumber, sectionLabel: section.label, messages: history };
    lastPayload.current = payload;
    await callTutor(payload);
  }

  function retry() {
    if (busy || !lastPayload.current) return;
    void callTutor(lastPayload.current);
  }

  /** Pista rápida estática del apartado: respaldo sin IA. */
  function quickHint() {
    if (!section || busy) return;
    setErr(null);
    const i = hintIdx.current[section.key] ?? 0;
    if (i >= section.hints.length) {
      setMsgs((m) => [
        ...m,
        {
          id: _chatId++,
          role: "assistant",
          content:
            "Ya usaste todas las pistas rápidas de este apartado. Sigue conversando conmigo: dime exactamente qué parte te traba y lo razonamos juntos.",
          tag: "Pistas agotadas",
        },
      ]);
      return;
    }
    hintIdx.current[section.key] = i + 1;
    setMsgs((m) => [...m, { id: _chatId++, role: "assistant", content: section.hints[i], tag: `Pista rápida ${i + 1}` }]);
  }

  const quickAsk = (q: string, Icon: typeof HelpCircle) => (
    <button
      onClick={() => void send(q)}
      disabled={busy}
      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 transition-colors"
    >
      <Icon className="h-3 w-3" /> {q}
    </button>
  );

  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-5 z-50 w-[380px] max-w-[calc(100vw-2.5rem)] h-[560px] max-h-[calc(100dvh-7.5rem)] rounded-2xl border border-emerald-200 bg-white shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white flex items-center gap-2.5 shrink-0">
            <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold leading-tight">Tutor socrático · IA</p>
              <p className="text-[11px] text-emerald-50/90 leading-tight truncate">
                {practiceNumber > 0 ? `Práctica ${practiceNumber} · ${title}` : title}
              </p>
            </div>
            <button onClick={resetChat} aria-label="Reiniciar conversación" className="p-1 rounded-md hover:bg-white/15 disabled:opacity-50" disabled={busy}>
              <RotateCcw className="h-4 w-4" />
            </button>
            <button onClick={() => setOpen(false)} aria-label="Cerrar tutor" className="p-1 rounded-md hover:bg-white/15">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 bg-emerald-50/40">
            {msgs.map((m) =>
              m.role === "note" ? (
                <div key={m.id} className="flex justify-center py-0.5">
                  <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 border border-emerald-200 rounded-full px-3 py-1">
                    Apartado actual: {m.content}
                  </span>
                </div>
              ) : (
                <div key={m.id} className={`flex gap-2 items-start ${m.role === "user" ? "justify-end" : ""}`}>
                  {m.role === "assistant" && (
                    <div className="h-6 w-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <GraduationCap className="h-3.5 w-3.5" />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] rounded-lg px-2.5 py-2 shadow-sm border ${
                      m.role === "user"
                        ? "bg-emerald-600 text-white border-emerald-600 rounded-tr-none"
                        : "bg-white text-slate-700 border-emerald-200 rounded-tl-none"
                    }`}
                  >
                    {m.tag && <p className="text-[10.5px] font-bold text-emerald-700 uppercase tracking-wide mb-0.5">{m.tag}</p>}
                    {m.role === "user" ? (
                      <p className="text-[12.5px] leading-snug whitespace-pre-line break-words">{m.content}</p>
                    ) : (
                      <MsgText text={m.content} />
                    )}
                  </div>
                </div>
              )
            )}

            {busy && (
              <div className="flex gap-2 items-start">
                <div className="h-6 w-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <GraduationCap className="h-3.5 w-3.5" />
                </div>
                <div className="bg-white border border-emerald-200 rounded-lg rounded-tl-none px-3 py-2.5 shadow-sm flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                  <span className="ml-1.5 text-[11px] text-slate-400">El tutor está pensando…</span>
                </div>
              </div>
            )}

            {err && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-800 space-y-1.5">
                <p className="leading-snug">{err}</p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={retry}
                    disabled={busy}
                    className="inline-flex items-center gap-1 rounded-md bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white px-2 py-1 text-[11px] font-semibold"
                  >
                    <RotateCcw className="h-3 w-3" /> Reintentar
                  </button>
                  <button onClick={quickHint} disabled={busy} className="text-[11px] font-semibold text-red-700 underline underline-offset-2 disabled:opacity-50">
                    Usar pista rápida
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="px-3 pt-2 pb-1.5 bg-white border-t border-slate-100 flex gap-1.5 flex-wrap shrink-0">
            <button
              onClick={quickHint}
              disabled={busy}
              className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 transition-colors"
            >
              <Lightbulb className="h-3 w-3" /> Pista rápida
            </button>
            {quickAsk("No entiendo el objetivo de este apartado", HelpCircle)}
            {quickAsk("¿Cómo empiezo este apartado?", Target)}
          </div>

          <div className="p-3 bg-white border-t border-slate-100 flex items-end gap-2 shrink-0">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              placeholder="Pregunta al tutor… (Enter para enviar)"
              rows={2}
              maxLength={INPUT_MAX}
              className="flex-1 resize-none rounded-lg border border-slate-200 px-2.5 py-2 text-[12.5px] leading-snug focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-300 placeholder:text-slate-400"
            />
            <Button
              size="sm"
              onClick={() => void send()}
              disabled={busy || !input.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 text-white h-9 w-9 p-0 shrink-0"
              aria-label="Enviar mensaje al tutor"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      )}

      <button
        onClick={toggleOpen}
        className="fixed bottom-5 right-5 z-50 h-12 pl-3 pr-4 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl flex items-center gap-2 text-sm font-semibold transition-all hover:scale-105"
        aria-label="Abrir tutor con IA"
      >
        <span className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
          <GraduationCap className="h-5 w-5" />
        </span>
        Tutor
        {!open && <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse" />}
      </button>
    </>
  );
}
