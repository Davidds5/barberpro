import type { Metadata } from "next";
import LandingNavbar from "@/components/landing/LandingNavbar";
import HeroSection from "@/components/landing/HeroSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import ServicesPricingSection from "@/components/landing/ServicesPricingSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import BuiltBySection from "@/components/landing/BuiltBySection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import BookingSection from "@/components/landing/BookingSection";
import FAQSection from "@/components/landing/FAQSection";
import CTAFooter from "@/components/landing/CTAFooter";

export const metadata: Metadata = {
  title: "✂️ Barbearia Guga | Cortes Masculinos & Barba (Agendamento Online)",
  description:
    "Barbearia clássica e moderna em São Paulo com atendimento estritamente com hora marcada. Degradês de precisão, barba na navalha com toalha quente e confirmação instantânea no WhatsApp sem filas.",
  keywords: [
    "Barbearia Guga",
    "barbearia agendamento online",
    "corte degradê sao paulo",
    "barba terapia toalha quente",
    "barbearia sem filas",
    "barberpro",
    "agendar corte masculino",
  ],
  authors: [{ name: "David Silva", url: "https://github.com/Davidds5" }],
  openGraph: {
    title: "✂️ Barbearia Guga — Tradição, Estilo & Hora Marcada",
    description:
      "Garanta seu horário na bancada em 30 segundos sem filas. Toalha quente, navalhete afiado e acabamento impecável.",
    url: "https://barberpro-rose.vercel.app",
    siteName: "Barbearia Guga",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "https://barberpro-rose.vercel.app/images/og-barbearia-guga-v6.png",
        width: 1200,
        height: 630,
        alt: "Barbearia Guga - Agendamento Online",
      },
    ],
  },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-[#09090a] text-[#f5ede0] selection:bg-[#d4af37] selection:text-[#0a0a0b] flex flex-col">
      {/* 1. Navbar Fixa Vintage Gold */}
      <LandingNavbar />

      <main className="flex-1 w-full">
        {/* 2. Hero Section com Showcase Interativo */}
        <HeroSection />

        {/* 3. Como Funciona em 3 Passos */}
        <HowItWorksSection />

        {/* 4. Serviços & Tabela de Preços */}
        <ServicesPricingSection />

        {/* 5. Diferenciais & Biossegurança */}
        <FeaturesSection />

        {/* 6. Engenharia & Arquitetura (Para Recrutadores) */}
        <BuiltBySection />

        {/* 7. Depoimentos & Avaliações de Clientes */}
        <TestimonialsSection />

        {/* 8. Agendamento Interativo na Bancada (Passos 1 a 4) */}
        <BookingSection />

        {/* 9. FAQ em Accordion */}
        <FAQSection />
      </main>

      {/* 10. CTA Final & Rodapé Completo */}
      <CTAFooter />
    </div>
  );
}
