"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { RevealOnScroll } from "./RevealOnScroll";

const faqs = [
  {
    id: "faq-1",
    question: "Preciso criar conta ou baixar aplicativo para agendar?",
    answer:
      "Não, de jeito nenhum. A experiência foi desenhada para ter zero atrito: você escolhe o corte ou barba, seleciona o dia e horário e informa apenas seu nome e WhatsApp. Em menos de 30 segundos seu horário está garantido.",
  },
  {
    id: "faq-2",
    question: "Como funciona caso eu precise cancelar ou reagendar?",
    answer:
      "Assim que você confirma a reserva, geramos um ticket com um link seguro e um código de cancelamento exclusivo enviado também pro seu WhatsApp. Se surgir algum imprevisto, você pode cancelar com apenas um clique sem precisar ligar ou esperar.",
  },
  {
    id: "faq-3",
    question: "Quais são as formas de pagamento aceitas?",
    answer:
      "O pagamento é feito diretamente na barbearia após o término do procedimento. Aceitamos PIX com QR Code dinâmico na bancada, cartões de crédito e débito de todas as bandeiras e dinheiro em espécie.",
  },
  {
    id: "faq-4",
    question: "O que acontece se eu me atrasar para o meu horário?",
    answer:
      "Como nosso compromisso com todos os clientes é a pontualidade britânica (sem filas), temos uma tolerância de cortesia de até 10 minutos. Acima disso, recomendamos reagendar para não comprometer a cadeira do próximo cliente.",
  },
  {
    id: "faq-5",
    question: "Qual o horário de funcionamento da Barbearia Guga?",
    answer:
      "Atendemos de terça a sábado, das 09:00 às 20:00. Nosso sistema de agenda online só exibe dias e horários em que o barbeiro está de fato disponível, respeitando intervalos e bloqueios de feriados.",
  },
  {
    id: "faq-6",
    question: "Este é um sistema real ou apenas uma demonstração?",
    answer:
      "É um sistema real em produção! Construído sob medida por David Silva para resolver a operação diária da Barbearia Guga, com arquitetura Next.js 16 App Router, TypeScript, Prisma ORM e proteção contra conflito de horários (zero double-booking).",
  },
];

export function FAQSection() {
  const [openId, setOpenId] = useState<string | null>("faq-1");

  const toggleFaq = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-24 px-4 sm:px-6 relative bg-[#0b0a08] border-t border-[#261b13]"
    >
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <RevealOnScroll className="text-center mb-16 space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#f5c542] px-3.5 py-1 rounded-full border border-[#8a652a] bg-[#24170e]">
            Tire Suas Dúvidas
          </span>
          <h2
            id="faq-heading"
            className="font-serif-vintage text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-wide"
          >
            Perguntas Frequentes
          </h2>
          <p className="text-sm sm:text-base text-[#a3968a] leading-relaxed">
            Tudo o que você precisa saber sobre o atendimento, pontualidade e agendamento na Barbearia Guga.
          </p>
        </RevealOnScroll>

        {/* Accordion */}
        <div className="space-y-3.5" role="region" aria-label="Perguntas frequentes">
          {faqs.map((faq, index) => {
            const isOpen = openId === faq.id;
            return (
              <RevealOnScroll
                key={faq.id}
                delay={index * 60}
                direction="up"
                className="rounded-2xl border transition-all duration-200 overflow-hidden bg-[#14100c]"
                style={{
                  borderColor: isOpen ? "#8a652a" : "#2b1f15",
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                >
                  <span className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wide text-white">
                    {faq.question}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full border border-[#4a3625] flex items-center justify-center text-[#d4af37] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 bg-[#24170e]" : "bg-[#0e0c0a]"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-[#d6c7b8] leading-relaxed border-t border-[#24170e]/60 animate-in fade-in duration-200 font-sans">
                    {faq.answer}
                  </div>
                )}
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export default FAQSection;
