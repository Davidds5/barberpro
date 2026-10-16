import type { Metadata } from "next";
import LandingNavbar from "@/components/landing/LandingNavbar";
import HeroSection from "@/components/landing/HeroSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import ServicesPricingSection from "@/components/landing/ServicesPricingSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import BookingSection from "@/components/landing/BookingSection";
import FAQSection from "@/components/landing/FAQSection";
import FeedbackSection from "@/components/landing/FeedbackSection";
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
      {/* 1. Navbar Limpa e Refinada */}
      <LandingNavbar />

      <main className="flex-1 w-full">
        {/* 2. Hero Section com Imagem Real e Sem Fake Reviews */}
        <HeroSection />

        {/* 3. Como Funciona em 3 Passos */}
        <HowItWorksSection />

        {/* 4. Serviços & Tabela de Preços da Bancada */}
        <ServicesPricingSection />

        {/* 5. Diferenciais & Biossegurança */}
        <FeaturesSection />

        {/* 6. Agendamento Interativo na Bancada */}
        <BookingSection />

        {/* 7. Dúvidas Frequentes (FAQ) */}
        <FAQSection />

        {/* 8. Avaliação Real & Contato / Suporte */}
        <FeedbackSection />
      </main>

      {/* 9. CTA Final Compacto & Rodapé */}
      <CTAFooter />
    </div>
  );
}
