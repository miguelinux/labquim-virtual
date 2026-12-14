"use client";

// ============================================================
// FICHA INTERACTIVA — Prácticas 5 y 7 del manual
// Tablas de resultados por práctica, marco teórico, cálculo
// estequiométrico automatizado (P7) y conclusiones.
// ============================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BookOpen, Save, CheckCircle2, FileDown, Info, Loader2, FlaskConical } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import type { PracticeWithState } from "@/lib/types";
import { FICHA_EQUATIONS } from "@/lib/chemistry/practices";
import { mulberry32 } from "@/lib/rng";
import { apiFetch } from "@/lib/api";

// ---------- Configuración de tablas por práctica ----------
const P5_REACTIONS = [
  { label: "2 Mg + O₂ → ?", product: "2 MgO", type: "Combinación (síntesis)" },
  { label: "CuSO₄ + 2 NaOH → ?", product: "Cu(OH)₂↓ + Na₂SO₄", type: "Doble sustitución (precipitación)" },
  { label: "BaCl₂ + H₂SO₄ → ?", product: "BaSO₄↓ + 2 HCl", type: "Doble sustitución (precipitación)" },
  { label: "2 AgNO₃ + Cu → ?", product: "Cu(NO₃)₂ + 2 Ag↓", type: "Desplazamiento (redox)" },
  { label: "Zn + S → ?", product: "ZnS", type: "Combinación directa" },
];

/** P7: cálculo estequiométrico por tubo (CuSO₄ 0.05 M 3 mL + NaOH 0.05 M n mL) */
function p7Table() {
  const MM_CUSO4 = 249.68;
  const MM_CUOH2 = 97.56;
  const MM_NAOH = 40;
  const rows: { tube: number; mCu: number; mNaoh: number; limiting: string; mTeo: number }[] = [];
  for (let tube = 1; tube <= 7; tube++) {
    const vNaoh = tube; // mL
    const nCu = (3 / 1000) * 0.05; // mol
    const nNaoh = (vNaoh / 1000) * 0.05;
    const mCu = nCu * MM_CUSO4;
    const mNaoh = nNaoh * MM_NAOH;
    // CuSO4 + 2 NaOH → Cu(OH)2 + Na2SO4
    const limiting = nNaoh < 2 * nCu ? "NaOH" : nNaoh > 2 * nCu ? "CuSO₄" : "Ninguno (estequiométrico)";
    const nCuoh2 = Math.min(nCu, nNaoh / 2);
    const mTeo = nCuoh2 * MM_CUOH2;
    rows.push({
      tube,
      mCu: Math.round(mCu * 10000) / 10000,
      mNaoh: Math.round(mNaoh * 10000) / 10000,
      limiting,
      mTeo: Math.round(mTeo * 10000) / 10000,
    });
  }
  return rows;
}

export default function FichaSim({ practice }: { practice: PracticeWithState }) {
  const setView = useAppStore((s) => s.setView);
  const [session, setSession] = useState<{ id: string; seed: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [conclusions, setConclusions] = useState(practice.session?.conclusions ?? "");
  const [theoryAnswers, setTheoryAnswers] = useState<Record<string, string>>({});
  const [p5Products, setP5Products] = useState<Record<number, string>>({});
  const [p5Types, setP5Types] = useState<Record<number, string>>({});
  const [p7RealMass, setP7RealMass] = useState<Record<number, number>>({});

  const p7rows = useMemo(() => p7Table(), []);
  const realFactor = useMemo(() => {
    // masa "obtenida" estocástica 84–96% del teórico (tubo 3, en exceso de CuSO₄)
    if (!session) return 0.9;
    const rng = mulberry32(session.seed ^ 0x51ed270b);
    return 0.84 + rng() * 0.12;
  }, [session]);

  useEffect(() => {
    (async () => {
      const res = await apiFetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ practiceId: practice.id }),
      });
      const data = await res.json();
      if (res.ok) setSession({ id: data.session.id, seed: data.session.seed });
    })();
  }, [practice.id]);

  const equations = FICHA_EQUATIONS[practice.number] ?? [];

  // ---------- Evaluación ----------
  const evaluation = useMemo(() => {
    if (practice.number === 5) {
      const total = P5_REACTIONS.length * 2;
      let ok = 0;
      P5_REACTIONS.forEach((r, i) => {
        if ((p5Products[i] ?? "").trim().toUpperCase() === r.product.toUpperCase()) ok++;
        if (p5Types[i] === r.type) ok++;
      });
      return { ok, total, pct: (ok / total) * 100 };
    }
    if (practice.number === 7) {
      const row = p7rows[2]; // tubo 3: NaOH limitante
      const mReal = row.mTeo * realFactor;
      const total = p7rows.length + 1;
      let ok = 0;
      for (const r of p7rows) {
        const v = p7RealMass[r.tube];
        if (v !== undefined && Math.abs(v - r.mTeo * realFactor) / (r.mTeo * realFactor) <= 0.05) ok++;
      }
      const rendInput = p7RealMass[0]; // rendimiento % en la clave 0
      const correctRend = rendInput !== undefined && Math.abs(rendInput - realFactor * 100) <= 2;
      if (correctRend) ok++;
      return { ok, total, pct: (ok / total) * 100, mReal, correctRend };
    }
    return { ok: 1, total: 1, pct: 100 };
  }, [practice.number, p5Products, p5Types, p7RealMass, p7rows, realFactor]);

  async function saveAll() {
    if (!session) return;
    setSaving(true);
    try {
      await apiFetch(`/api/sessions/${session.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_ATTEMPT",
          attemptNo: 1,
          score: Math.round(evaluation.pct * 10) / 10,
          data: {
            p5Products,
            p5Types,
            p7RealMass,
            theoryAnswers,
            evaluation: { ok: evaluation.ok, total: evaluation.total },
          },
        }),
      });
      if (conclusions.trim())
        await apiFetch(`/api/sessions/${session.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "SAVE_CONCLUSIONS", conclusions }),
        });
      toast({ title: "Resultados guardados", description: `Aciertos: ${evaluation.ok}/${evaluation.total}` });
    } finally {
      setSaving(false);
    }
  }

  async function completePractice() {
    if (!session) return;
    if (evaluation.pct < 50) {
      toast({
        title: "Revise sus respuestas",
        description: "Aciertos insuficientes para completar la práctica.",
        variant: "destructive",
      });
      return;
    }
    await saveAll();
    await apiFetch(`/api/sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "COMPLETE" }),
    });
    toast({ title: "Práctica completada" });
    setView("REPORT");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-emerald-600" /> Práctica {practice.number} · {practice.title}
        </h1>
        <p className="text-sm text-slate-500">{practice.subtitle}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Competencia</CardTitle></CardHeader>
          <CardContent><p className="text-xs text-slate-600">{practice.objectives}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Descripción</CardTitle></CardHeader>
          <CardContent><p className="text-xs text-slate-600">{practice.description}</p></CardContent>
        </Card>
        <Card className="border-amber-200">
          <CardHeader className="pb-2"><CardTitle className="text-sm text-amber-700">⚠ Seguridad</CardTitle></CardHeader>
          <CardContent><p className="text-xs text-slate-600">{practice.safetyNotes}</p></CardContent>
        </Card>
      </div>

      {/* ---- Práctica 5 ---- */}
      {practice.number === 5 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Complete las ecuaciones y clasifique las reacciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {P5_REACTIONS.map((r, i) => (
              <div key={i} className="rounded-lg border p-3 space-y-2">
                <p className="text-sm font-mono text-slate-700">{r.label}</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  <Input
                    placeholder="Producto(s) formado(s)"
                    value={p5Products[i] ?? ""}
                    onChange={(e) => setP5Products({ ...p5Products, [i]: e.target.value })}
                  />
                  <Select value={p5Types[i] ?? ""} onValueChange={(v) => setP5Types({ ...p5Types, [i]: v })}>
                    <SelectTrigger><SelectValue placeholder="Tipo de reacción…" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Combinación (síntesis)">Combinación (síntesis)</SelectItem>
                      <SelectItem value="Doble sustitución (precipitación)">Doble sustitución (precipitación)</SelectItem>
                      <SelectItem value="Desplazamiento (redox)">Desplazamiento (redox)</SelectItem>
                      <SelectItem value="Descomposición">Descomposición</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
            {equations.length > 0 && (
              <div className="text-xs text-slate-500 border rounded p-3 bg-slate-50 space-y-1">
                <p className="font-medium text-slate-700">Referencia de las ecuaciones del manual:</p>
                {equations.map((eq) => (
                  <p key={eq} className="font-mono">{eq}</p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* ---- Práctica 7 ---- */}
      {practice.number === 7 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Serie de 7 tubos: reactivo limitante y rendimiento</CardTitle>
            <CardDescription>
              CuSO₄ 0.05 M (3 mL en todos) + NaOH 0.05 M (1–7 mL). Balance: CuSO₄ + 2 NaOH → Cu(OH)₂↓ + Na₂SO₄
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tubo</TableHead>
                  <TableHead>CuSO₄ (g)</TableHead>
                  <TableHead>NaOH (g)</TableHead>
                  <TableHead>Reactivo limitante</TableHead>
                  <TableHead>Cu(OH)₂ teórico (g)</TableHead>
                  <TableHead>Cu(OH)₂ real (g) — balanza</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {p7rows.map((r) => (
                  <TableRow key={r.tube}>
                    <TableCell className="font-semibold">{r.tube}</TableCell>
                    <TableCell>{r.mCu}</TableCell>
                    <TableCell>{r.mNaoh}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={r.limiting === "NaOH" ? "border-amber-300 text-amber-700" : "border-emerald-300 text-emerald-700"}>
                        {r.limiting}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold">{r.mTeo}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.0001"
                        className="w-28 h-8"
                        placeholder="0.0000"
                        value={p7RealMass[r.tube] ?? ""}
                        onChange={(e) => setP7RealMass({ ...p7RealMass, [r.tube]: parseFloat(e.target.value) })}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="mt-4 rounded-lg border p-4 bg-slate-50 space-y-2">
              <p className="text-sm text-slate-700">
                <strong>Dato de balanza:</strong> tras filtrar y secar el contenido en la estufa, el tubo con mayor
                producción rindió <strong>{((p7rows[2].mTeo * realFactor)).toFixed(4)} g</strong> de Cu(OH)₂ real.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm">% de rendimiento = (m real / m teórico) × 100 →</p>
                <Input
                  type="number"
                  step="0.1"
                  className="w-28"
                  placeholder="%"
                  value={p7RealMass[0] ?? ""}
                  onChange={(e) => setP7RealMass({ ...p7RealMass, [0]: parseFloat(e.target.value) })}
                />
                {p7RealMass[0] !== undefined && (
                  <span className={`text-sm font-semibold ${evaluation.correctRend ? "text-emerald-600" : "text-amber-600"}`}>
                    {evaluation.correctRend ? "✓ Correcto" : "Verifique su cálculo"}
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Marco teórico */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><BookOpen className="h-4 w-4 text-emerald-600" />Marco teórico</CardTitle>
          <CardDescription>Conteste las preguntas del manual antes de las conclusiones</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {practice.theoryQuestions.map((q) => (
            <div key={q.id} className="space-y-1.5">
              <p className="text-sm font-medium text-slate-700">{q.question}</p>
              <Textarea
                rows={2}
                value={theoryAnswers[q.id] ?? ""}
                onChange={(e) => setTheoryAnswers({ ...theoryAnswers, [q.id]: e.target.value })}
                placeholder="Su respuesta…"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Conclusiones · Aciertos: {evaluation.ok}/{evaluation.total} ({evaluation.pct.toFixed(0)}%)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            rows={4}
            placeholder="Redacte sus conclusiones de la práctica…"
            value={conclusions}
            onChange={(e) => setConclusions(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={saveAll} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Guardar resultados
            </Button>
            <Button onClick={completePractice} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
              <CheckCircle2 className="h-4 w-4" /> Completar práctica
            </Button>
            <Button variant="outline" onClick={() => setView("REPORT")} className="gap-2">
              <FileDown className="h-4 w-4" /> Reporte PDF
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
