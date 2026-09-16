import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://barberpro-rose.vercel.app"),
  title: {
    default: "✂️ Wesley Barber | Agendamento Online & Barbearia Clássica",
    template: "%s | Wesley Barber",
  },
  description:
    "Cortes degradê de alta precisão, barba na toalha quente e atendimento exclusivo. Garanta seu horário em 30 segundos sem filas!",
  keywords: [
    "Wesley Barber",
    "barbearia sao paulo",
    "corte de cabelo masculino",
    "barba terapia",
    "degradê",
    "agendamento barbearia",
    "barbeiro zona leste",
  ],
  authors: [{ name: "Wesley Barber" }],
  creator: "Wesley Barber",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://barberpro-rose.vercel.app",
    siteName: "Wesley Barber",
    title: "✂️ Wesley Barber — Barbearia & Agendamento Online",
    description:
      "Cortes na régua, barba na toalha quente e atendimento exclusivo. Escolha seu horário e garanta sua cadeira sem filas!",
  },
  twitter: {
    card: "summary_large_image",
    title: "✂️ Wesley Barber — Barbearia & Agendamento Online",
    description:
      "Cortes na régua, barba na toalha quente e atendimento exclusivo. Agende online sem filas!",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#d4af37",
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
