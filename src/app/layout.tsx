import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LabQuim Virtual — Laboratorio de Química | TSJ Zapopan",
  description:
    "Laboratorio de química virtual de nivel maestría: simulaciones interactivas de titulación volumétrica, espectros de emisión y densidades, con RBAC, motor estocástico anti-plagio y telemetría de aprendizaje. Basado en el manual oficial del Tecnológico Superior de Jalisco (Campus Zapopan).",
  keywords: ["laboratorio virtual", "química", "titulación", "volumetría", "ITSZ", "simulaciones", "educación"],
  icons: {
    icon: "https://img.icons8.com/color/1200/acid-flask.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
