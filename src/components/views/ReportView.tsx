"use client";

// ============================================================
// VISTA DE REPORTE — Generación del reporte de práctica en PDF
// (jsPDF del lado del cliente, con portada, tablas de
// resultados, telemetría y conclusiones del alumno)
// ============================================================

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileDown, Loader2, FileText } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAppStore } from "@/stores/appStore";
import { apiFetch } from "@/lib/api";

interface SessionDetail {
  id: string;
  practiceId: number;
  practiceNumber: number;
  practiceTitle: string;
  status: string;
  seed: number;
  attempts: number;
  bestScore: number | null;
  conclusions: string | null;
  totalTimeMs: number;
  startedAt: string;
  completedAt: string | null;
  results: { attemptNo: number; data: Record<string, unknown>; score: number | null; volumeUsed: number | null; errorPct: number | null; createdAt: string }[];
}

export default function ReportView() {
  const activePractice = useAppStore((s) => s.activePractice);
  const user = useAppStore((s) => s.user);
  const [detail, setDetail] = useState<SessionDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!activePractice?.session) {
      setLoading(false);
      return;
    }
    const res = await apiFetch(`/api/sessions/${activePractice.session.id}`);
    const data = await res.json();
    if (res.ok) setDetail(data.session);
    setLoading(false);
  }, [activePractice]);

  useEffect(() => {
    load();
  }, [load]);

  function generatePdf() {
    if (!detail || !user) return;
    import("jspdf").then(({ jsPDF }) => {
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const W = 210;
      let y = 20;

      // Portada / encabezado
      doc.setFillColor(4, 120, 87);
      doc.rect(0, 0, W, 34, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.text("LabQuim Virtual — Reporte de Práctica", 14, 16);
      doc.setFontSize(10);
      doc.text("Tecnológico Superior de Jalisco · Campus Zapopan — Manual oficial de la Academia de Química", 14, 25);

      doc.setTextColor(30, 41, 59);
      doc.setFontSize(12);
      y = 46;
      doc.text(`Alumno: ${user.fullName}`, 14, y); y += 6;
      doc.text(`No. Control: ${user.controlNumber ?? "—"}    Grupo: ${user.group ?? "—"}    Carrera: ${user.career ?? "—"}`, 14, y); y += 6;
      doc.text(`Práctica ${detail.practiceNumber}: ${detail.practiceTitle}`, 14, y); y += 6;
      doc.text(`Estado: ${detail.status === "COMPLETED" ? "Completada" : "En progreso"}    Intentos: ${detail.attempts}    Mejor puntaje: ${detail.bestScore ?? "—"}`, 14, y); y += 6;
      doc.text(`Inicio: ${new Date(detail.startedAt).toLocaleString("es-MX")}`, 14, y); y += 6;
      if (detail.completedAt) {
        doc.text(`Cierre: ${new Date(detail.completedAt).toLocaleString("es-MX")}`, 14, y); y += 6;
      }
      doc.text(`Semilla estocástica de la sesión: ${detail.seed} (verificable por el docente)`, 14, y); y += 10;

      // Resultados por intento
      doc.setFontSize(13);
      doc.text("Resultados registrados", 14, y); y += 4;
      doc.setDrawColor(4, 120, 87);
      doc.line(14, y, W - 14, y); y += 7;
      doc.setFontSize(10);

      for (const r of detail.results) {
        if (y > 250) {
          doc.addPage();
          y = 20;
        }
        const d = r.data as Record<string, unknown>;
        doc.setFont("helvetica", "bold");
        doc.text(`Intento ${r.attemptNo} — Puntaje: ${r.score ?? "—"}  (${new Date(r.createdAt).toLocaleString("es-MX")})`, 14, y);
        y += 5;
        doc.setFont("helvetica", "normal");
        for (const [k, v] of Object.entries(d)) {
          const val = typeof v === "object" ? JSON.stringify(v) : String(v);
          const lines = doc.splitTextToSize(`${k}: ${val}`, W - 34) as string[];
          for (const ln of lines.slice(0, 3)) {
            doc.text(ln, 18, y);
            y += 4.5;
          }
          if (y > 260) {
            doc.addPage();
            y = 20;
          }
        }
        y += 4;
      }

      // Conclusiones
      if (detail.conclusions) {
        if (y > 230) {
          doc.addPage();
          y = 20;
        }
        doc.setFontSize(13);
        doc.text("Conclusiones del alumno", 14, y); y += 4;
        doc.setDrawColor(4, 120, 87);
        doc.line(14, y, W - 14, y); y += 7;
        doc.setFontSize(10);
        const lines = doc.splitTextToSize(detail.conclusions, W - 28) as string[];
        for (const ln of lines) {
          doc.text(ln, 14, y);
          y += 4.6;
          if (y > 275) {
            doc.addPage();
            y = 20;
          }
        }
      }

      // Firma
      y = Math.max(y + 12, 262);
      doc.setDrawColor(100, 116, 139);
      doc.line(30, y, 85, y);
      doc.line(115, y, 175, y);
      doc.setFontSize(9);
      doc.text("Alumno", 48, y + 4);
      doc.text("Docente", 138, y + 4);

      doc.save(`reporte-practica-${detail.practiceNumber}-${user.controlNumber ?? user.id}.pdf`);
      toast({ title: "Reporte PDF generado", description: "Revise sus descargas." });
    });
  }

  if (loading)
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    );

  if (!detail)
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-slate-500">Aún no hay una sesión activa para esta práctica. Inicie la práctica primero.</p>
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-600" /> Reporte de la Práctica {detail.practiceNumber}
          </h1>
          <p className="text-sm text-slate-500">{detail.practiceTitle}</p>
        </div>
        <Button onClick={generatePdf} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
          <FileDown className="h-4 w-4" /> Descargar PDF
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Resumen de la sesión</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div><p className="text-xs text-slate-500">Estado</p><Badge className={detail.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>{detail.status === "COMPLETED" ? "Completada" : "En progreso"}</Badge></div>
          <div><p className="text-xs text-slate-500">Intentos</p><p className="font-semibold">{detail.attempts}</p></div>
          <div><p className="text-xs text-slate-500">Mejor puntaje</p><p className="font-semibold">{detail.bestScore ?? "—"}</p></div>
          <div><p className="text-xs text-slate-500">Semilla estocástica</p><p className="font-mono text-xs">{detail.seed}</p></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Resultados por intento</CardTitle>
          <CardDescription>Datos registrados en cada titulación / ensayo</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Intento</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Puntaje</TableHead>
                <TableHead>V / Dato clave</TableHead>
                <TableHead>Error</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.results.map((r) => (
                <TableRow key={r.attemptNo}>
                  <TableCell>{r.attemptNo}</TableCell>
                  <TableCell className="text-xs">{new Date(r.createdAt).toLocaleString("es-MX")}</TableCell>
                  <TableCell className="font-semibold">{r.score ?? "—"}</TableCell>
                  <TableCell>{r.volumeUsed !== null ? `${r.volumeUsed.toFixed(2)} mL` : "—"}</TableCell>
                  <TableCell>{r.errorPct !== null ? `${r.errorPct.toFixed(2)}%` : "—"}</TableCell>
                </TableRow>
              ))}
              {detail.results.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-sm text-slate-400 py-6">Sin intentos registrados</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Conclusiones</CardTitle>
        </CardHeader>
        <CardContent>
          {detail.conclusions ? (
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{detail.conclusions}</p>
          ) : (
            <p className="text-sm text-slate-400 italic">Sin conclusiones registradas.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
