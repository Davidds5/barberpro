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
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "✂️ Barbearia Guga Agendamento | Horário Marcado Sem Filas",
  description:
    "Barbearia Guga Agendamento — Garanta seu horário na bancada em 30 segundos sem filas. Toalha quente, navalhete afiado e acabamento impecável.",
  keywords: [
    "Barbearia Guga",
    "Barbearia Guga Agendamento",
    "barbearia agendamento online",
    "corte degradê sao paulo",
    "barba terapia toalha quente",
    "barbearia sem filas",
    "barberpro",
    "agendar corte masculino",
  ],
  authors: [{ name: "David Silva", url: "https://github.com/Davidds5" }],
  openGraph: {
    title: "✂️ Barbearia Guga Agendamento",
    description:
      "Garanta seu horário na bancada em 30 segundos sem filas. Escolha o serviço, selecione o dia e receba a confirmação no WhatsApp.",
    url: "https://barberpro-rose.vercel.app",
    siteName: "Barbearia Guga Agendamento",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "https://barberpro-rose.vercel.app/images/og-barbearia-guga-v6.png",
        width: 1200,
        height: 630,
        alt: "Barbearia Guga Agendamento",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "✂️ Barbearia Guga Agendamento",
    description:
      "Garanta seu horário na bancada em 30 segundos sem filas. Escolha o serviço, selecione o dia e receba a confirmação no WhatsApp.",
    images: ["https://barberpro-rose.vercel.app/images/og-barbearia-guga-v6.png"],
  },
};

import { ScrollReveal } from "@/components/ScrollReveal";

export default async function Home() {
  // Busca o número do WhatsApp diretamente do banco (sempre atualizado)
  const barber = await db.barber.findFirst({ select: { phone: true } });
  const barberPhone = barber?.phone ?? process.env.NEXT_PUBLIC_BARBER_PHONE ?? "11999998888";

  return (
    <div className="min-h-screen bg-[#09090a] text-[#f5ede0] selection:bg-[#d4af37] selection:text-[#0a0a0b] flex flex-col">
      {/* 1. Navbar Limpa e Refinada */}
      <LandingNavbar />

      <main className="flex-1 w-full">
        {/* 2. Hero Section com Imagem Real e Sem Fake Reviews */}
        <HeroSection />

        {/* 3. Como Funciona em 3 Passos */}
        <ScrollReveal delay={0} offset={20}>
          <HowItWorksSection />
        </ScrollReveal>

        {/* 4. Serviços & Tabela de Preços da Bancada */}
        <ScrollReveal delay={0} offset={20}>
          <ServicesPricingSection />
        </ScrollReveal>

        {/* 5. Diferenciais & Biossegurança */}
        <ScrollReveal delay={0} offset={20}>
          <FeaturesSection />
        </ScrollReveal>

        {/* 6. Agendamento Interativo na Bancada */}
        <ScrollReveal delay={0} offset={24}>
          <BookingSection />
        </ScrollReveal>

        {/* 7. Dúvidas Frequentes (FAQ) */}
        <ScrollReveal delay={0} offset={20}>
          <FAQSection />
        </ScrollReveal>

        {/* 8. Avaliação Real & Contato / Suporte */}
        <ScrollReveal delay={0} offset={20}>
          <FeedbackSection barberPhone={barberPhone} />
        </ScrollReveal>
      </main>

      {/* 9. CTA Final Compacto & Rodapé */}
      <ScrollReveal delay={0} offset={16}>
        <CTAFooter barberPhone={barberPhone} />
      </ScrollReveal>
    </div>
  );
}
