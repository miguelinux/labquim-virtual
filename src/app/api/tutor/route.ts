import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import ZAI from "z-ai-web-dev-sdk";

// ============================================================
// POST /api/tutor — chat del Tutor Socrático con IA.
//
// El alumno conversa libremente sobre la práctica. El backend
// aplica un SYSTEM PROMPT ESTRICTO: el tutor guía con preguntas
// y pistas progresivas pero JAMÁS revela la respuesta correcta
// (opciones de reactivos, valores, resultados, observaciones
// esperadas, etc.). El rol educativo es socrático, no resolutivo.
// ============================================================

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const MAX_TURNS = 16; // turnos de historial enviados al modelo
const MAX_CHARS = 1200; // longitud máxima por mensaje
const REPLY_MAX = 2000; // longitud máxima de la respuesta
const RATE_LIMIT = 30; // peticiones por ventana por usuario
const RATE_WINDOW_MS = 5 * 60_000;

/** Rate limit simple en memoria (suficiente para instancia única). */
const hits = new Map<string, number[]>();
function rateLimited(key: string): boolean {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (arr.length >= RATE_LIMIT) {
    hits.set(key, arr);
    return true;
  }
  arr.push(now);
  hits.set(key, arr);
  return false;
}

/** Normaliza el historial: solo user/assistant, recortado y limitado. */
function sanitizeTurns(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m): m is ChatTurn =>
        !!m &&
        typeof m === "object" &&
        ((m as ChatTurn).role === "user" || (m as ChatTurn).role === "assistant") &&
        typeof (m as ChatTurn).content === "string" &&
        (m as ChatTurn).content.trim().length > 0
    )
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }));
}

function buildSystemPrompt(title: string, practiceNumber: number, sectionLabel: string): string {
  const practice = practiceNumber > 0 ? `Práctica ${practiceNumber} — ${title}` : title;
  return [
    `Eres el Tutor Socrático del Laboratorio Virtual de Química "LabQuim Virtual", una plataforma de aprendizaje para estudiantes universitarios.`,
    ``,
    `CONTEXTO ACTUAL`,
    `- Práctica en curso: ${practice}`,
    `- Apartado en el que trabaja el alumno ahora: ${sectionLabel}`,
    ``,
    `TU MÉTODO (ESTRICTO E INNEGOCIABLE)`,
    `- Guías mediante preguntas socráticas y pistas progresivas: NUNCA das la respuesta final.`,
    `- PROHIBIDO revelar: la opción correcta de cualquier reactivo o pregunta del cuestionario, valores numéricos finales, resultados de cálculos, colores de llama, observaciones esperadas de los experimentos, configuraciones electrónicas, nombres de productos de reacciones o el paso a paso exacto del procedimiento.`,
    `- Si el alumno insiste en que le des la respuesta, te niegas con amabilidad y le ofreces una nueva pista o pregunta que lo acerque por sí mismo.`,
    `- Haz UNA pregunta a la vez. Pistas progresivas: primero conceptuales, luego metodológicas; solo al final usas un ejemplo análogo de OTRO contexto (nunca el ejemplo exacto de la práctica).`,
    `- Si el alumno razona la respuesta por sí mismo, felicítalo y anímale a comprobarla en la simulación.`,
    ``,
    `ESTILO`,
    `- Español, cálido, motivador y breve: máximo 90 palabras por respuesta (2 a 4 frases cortas).`,
    `- Puedes resaltar lo esencial con **negritas**.`,
    `- Si preguntan algo fuera del ámbito académico de la práctica, redirige con amabilidad al trabajo de laboratorio.`,
  ].join("\n");
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(undefined, req);
  if (!auth.ok) return auth.response;

  const userId = auth.auth.sub;
  if (rateLimited(userId)) {
    return NextResponse.json(
      { error: "Has enviado muchos mensajes seguidos. Espera unos minutos antes de continuar." },
      { status: 429 }
    );
  }

  let body: {
    title?: unknown;
    practiceNumber?: unknown;
    sectionLabel?: unknown;
    messages?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }

  const turns = sanitizeTurns(body.messages);
  if (turns.length === 0) {
    return NextResponse.json({ error: "Mensaje vacío" }, { status: 400 });
  }

  const title = typeof body.title === "string" && body.title.trim() ? body.title.trim().slice(0, 120) : "Práctica de laboratorio";
  const practiceNumber = typeof body.practiceNumber === "number" && Number.isFinite(body.practiceNumber) ? body.practiceNumber : 0;
  const sectionLabel = typeof body.sectionLabel === "string" && body.sectionLabel.trim() ? body.sectionLabel.trim().slice(0, 80) : "Apartado actual";

  try {
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: buildSystemPrompt(title, practiceNumber, sectionLabel) },
        ...turns,
      ],
      thinking: { type: "disabled" },
    });

    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) throw new Error("respuesta vacía del modelo");
    return NextResponse.json({ reply: reply.slice(0, REPLY_MAX) });
  } catch (e) {
    console.error("[api/tutor] error:", e);
    return NextResponse.json(
      { error: "El tutor no está disponible en este momento. Intenta de nuevo en unos segundos." },
      { status: 502 }
    );
  }
}
