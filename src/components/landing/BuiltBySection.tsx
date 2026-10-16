"use client";

import React from "react";
import { ExternalLink, Terminal, ShieldCheck, Cpu, Code2 } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./SocialIcons";
import { RevealOnScroll } from "./RevealOnScroll";

const techBadges = [
  { label: "Next.js 16 (App Router)", color: "bg-[#1A1A1A] text-white border-[#333]" },
  { label: "React 19", color: "bg-[#087ea4]/20 text-[#149eca] border-[#087ea4]/40" },
  { label: "TypeScript (Zero Any)", color: "bg-[#3178C6]/20 text-[#599ced] border-[#3178C6]/40" },
  { label: "Prisma ORM", color: "bg-[#2D3748] text-white border-[#4A5568]" },
  { label: "PostgreSQL / SQLite", color: "bg-[#336791]/20 text-[#60a5fa] border-[#336791]/40" },
  { label: "Zod 4 (Validação Segura)", color: "bg-[#3E67B1]/20 text-[#93c5fd] border-[#3E67B1]/40" },
  { label: "Tailwind CSS", color: "bg-[#06B6D4]/20 text-[#38bdf8] border-[#06B6D4]/40" },
  { label: "JWT / Jose (Admin Auth)", color: "bg-[#7D4D33]/30 text-[#f5c542] border-[#8a652a]/40" },
  { label: "Double-Booking Engine", color: "bg-[#10B981]/20 text-[#34d399] border-[#10B981]/40" },
];

export function BuiltBySection() {
  return (
    <section
      id="sobre-o-projeto"
      aria-labelledby="built-by-heading"
      className="py-24 px-4 sm:px-6 relative"
    >
      <RevealOnScroll direction="up" delay={50} className="max-w-4xl mx-auto">
        <div className="bg-[#14100c] border-2 border-[#5c381e] rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-2xl">
          {/* Luz decorativa suave */}
          <div
            aria-hidden="true"
            className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10 blur-3xl bg-[#d4af37] translate-x-1/3 -translate-y-1/3 pointer-events-none"
          />

          <div className="relative z-10 space-y-8">
            {/* Badge de Recrutador */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#f5c542] px-3.5 py-1 rounded-full border border-[#8a652a] bg-[#24170e]">
                Engenharia de Software · Para Recrutadores
              </span>
              <span className="text-[11px] font-mono text-[#a3968a] flex items-center gap-1.5">
                <Terminal size={13} className="text-[#d4af37]" />
                Single-Tenant Architecture · BarberPro
              </span>
            </div>

            {/* Texto Principal */}
            <div className="space-y-4">
              <h2
                id="built-by-heading"
                className="font-serif-vintage text-3xl sm:text-4xl font-bold text-white tracking-wide"
              >
                Feito por quem constrói produtos de verdade
              </h2>
              <p className="text-[#d6c7b8] leading-relaxed text-sm sm:text-base">
                O <strong className="text-white font-semibold">BarberPro (Barbearia Guga)</strong> foi desenvolvido por{" "}
                <strong className="text-white font-semibold">David Silva</strong> como uma solução completa de produção para negócios locais. Não é um clone de YouTube nem um CRUD estático de estudos: é uma aplicação com motor de cálculo de agenda em tempo real, prevenção rigorosa contra conflito de horários (zero double-booking), proteção de rotas com JWT e interface mobile-first de alto impacto.
              </p>
              <p className="text-[#a3968a] leading-relaxed text-sm">
                O projeto resolve as dores reais do profissional: bloqueio manual de datas, cancelamento de agendamento por código único, confirmação automática via link formatado do WhatsApp e painel administrativo protegido.
              </p>
            </div>

            {/* Badges da Stack Técnica */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#a3968a]">
                Tecnologias & Arquitetura Utilizada
              </p>
              <div className="flex flex-wrap gap-2" role="list" aria-label="Tecnologias utilizadas no projeto">
                {techBadges.map(({ label, color }) => (
                  <span
                    key={label}
                    role="listitem"
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border ${color} transition-transform hover:scale-105`}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Links para GitHub e LinkedIn */}
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                id="portfolio-github-link"
                href="https://github.com/Davidds5"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#4a3625] bg-[#1a120c] text-sm font-semibold text-white hover:border-[#d4af37] hover:bg-[#26180f] transition-all shadow-md active:scale-95"
                aria-label="Ver perfil de David Silva no GitHub"
              >
                <GithubIcon size={16} />
                <span>GitHub @Davidds5</span>
                <ExternalLink size={12} className="text-[#a3968a]" />
              </a>

              <a
                id="portfolio-linkedin-link"
                href="https://www.linkedin.com/in/david-silva-17b2882bb"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#0077B5]/40 bg-[#0077B5]/10 text-sm font-semibold text-[#60a5fa] hover:border-[#0077B5] hover:bg-[#0077B5]/20 transition-all shadow-md active:scale-95"
                aria-label="Ver perfil de David Silva no LinkedIn"
              >
                <LinkedinIcon size={16} />
                <span>LinkedIn /david-silva</span>
                <ExternalLink size={12} className="text-[#60a5fa]/70" />
              </a>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
export default BuiltBySection;
