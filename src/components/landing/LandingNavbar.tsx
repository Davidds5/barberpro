"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, Calendar, Menu, X, Scissors } from "lucide-react";
import BarberEmblem from "@/components/BarberEmblem";

export function LandingNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Serviços", href: "#servicos" },
    { label: "Como Funciona", href: "#como-funciona" },
    { label: "Diferenciais", href: "#diferenciais" },
    { label: "Sobre o Projeto", href: "#sobre-o-projeto" },
    { label: "Depoimentos", href: "#depoimentos" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <>
      <div className="h-2 w-full vintage-trim fixed top-0 left-0 right-0 z-50"></div>
      <header
        className={`fixed top-2 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "bg-[#0d0b09]/95 backdrop-blur-md shadow-2xl border-b border-[#4a3625] py-2 sm:py-3"
            : "bg-[#0d0b09]/80 backdrop-blur-sm border-b border-[#2b1f15] py-3 sm:py-4"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Logo & Marca */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3.5 group">
            <BarberEmblem size={isScrolled ? 38 : 46} className="transition-transform group-hover:scale-105 duration-200" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-condensed text-xl sm:text-2xl md:text-3xl font-black tracking-wider text-white uppercase leading-none">
                  Barbearia Guga
                </span>
                <span className="hidden sm:inline-block text-[10px] font-oswald tracking-widest px-2 py-0.5 border border-[#8a652a] bg-[#24170e] text-[#f5c542] uppercase rounded font-bold">
                  EST. 2024
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-[#a3968a] font-serif-vintage italic mt-0.5">
                Cortes Masculinos & Hora Marcada
              </p>
            </div>
          </Link>

          {/* Links Desktop */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Navegação Principal">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-semibold uppercase tracking-wider text-[#d6c7b8] hover:text-[#f5c542] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* CTAs Desktop */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href="#agendar"
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#f5c542] to-[#d4af37] hover:brightness-110 text-[#0d0d0e] font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#d4af37]/20 transition-all active:scale-[0.98]"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Agendar Horário</span>
            </a>

            <Link
              href="/admin/login"
              className="flex items-center gap-1.5 text-xs text-[#c4b5a5] hover:text-[#f5c542] transition-colors py-2 px-3 rounded-xl border border-[#36281e] bg-[#16120e] hover:bg-[#24170e]"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
              <span className="font-oswald tracking-wider uppercase text-[11px]">Área do Barbeiro</span>
            </Link>
          </div>

          {/* Menu Mobile Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-[#d4af37] border border-[#36281e] bg-[#16120e] hover:bg-[#24170e]"
            aria-label="Abrir menu mobile"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Gaveta Mobile */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0d0b09]/98 border-b border-[#36281e] px-4 pt-3 pb-6 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <nav className="flex flex-col gap-2.5 pt-2">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold uppercase tracking-wider text-[#d6c7b8] hover:text-[#f5c542] py-1.5 transition-colors border-b border-[#1f1610]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 flex flex-col gap-2.5">
              <a
                href="#agendar"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#f5c542] to-[#d4af37] text-[#0d0d0e] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
              >
                <Calendar className="w-4 h-4" />
                <span>Agendar Horário Agora</span>
              </a>

              <Link
                href="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 rounded-xl border border-[#36281e] bg-[#16120e] text-[#c4b5a5] hover:text-white font-oswald text-xs uppercase font-bold flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
                <span>Acessar Painel do Barbeiro</span>
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
export default LandingNavbar;
