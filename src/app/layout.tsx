import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BarberPro | Agendamento Online",
  description: "Agende seu horário com os melhores profissionais de forma rápida e prática.",
  keywords: ["barbearia", "cabeleireiro", "agendamento", "corte de cabelo", "barba", "degradê"],
  authors: [{ name: "Wesley" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${inter.className} h-full dark`}>
      <body className="min-h-full flex flex-col bg-[#0a0c10] text-[#f8fafc] antialiased selection:bg-amber-500/30 selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
