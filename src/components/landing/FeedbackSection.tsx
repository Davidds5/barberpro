"use client";

import React, { useState } from "react";
import { Star, MessageSquare, Send, CheckCircle2, ShieldAlert } from "lucide-react";
import { RevealOnScroll } from "./RevealOnScroll";

interface FeedbackSectionProps {
  barberPhone?: string;
}

export function FeedbackSection({ barberPhone }: FeedbackSectionProps) {
  const rawPhone = (barberPhone ?? process.env.NEXT_PUBLIC_BARBER_PHONE ?? "").replace(/\D/g, "");
  const whatsappPhone = rawPhone.length === 10 || rawPhone.length === 11 ? `55${rawPhone}` : rawPhone;
  const whatsappUrl = `https://wa.me/${whatsappPhone}`;
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    // Formata o link do WhatsApp com a avaliação real do cliente
    const starsText = "⭐".repeat(rating);
    const text = encodeURIComponent(
      `Olá Barbearia Guga! Gostaria de enviar meu feedback sobre o atendimento:\n\nAvaliação: ${starsText} (${rating}/5 estrelas)\nComentário: "${comment}"`
    );
    window.open(`${whatsappUrl}?text=${text}`, "_blank", "noopener,noreferrer");
    setSubmitted(true);
  };

  return (
    <section
      id="feedback"
      aria-labelledby="feedback-heading"
      className="py-14 px-4 sm:px-6 relative bg-[#090807] border-t border-[#261b13]"
    >
      <div className="max-w-2xl mx-auto">
        <RevealOnScroll direction="page" delay={60}>
          <div className="bg-[#120e0b] border border-[#3d2c1e] rounded-2xl p-6 sm:p-8 shadow-xl">
            {/* Cabeçalho Compacto */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#24170e] border border-[#685023] flex items-center justify-center text-[#f5c542] shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3
                  id="feedback-heading"
                  className="font-serif-vintage text-xl sm:text-2xl font-bold text-white tracking-wide"
                >
                  Avaliação & Contato
                </h3>
                <p className="text-xs text-[#a3968a]">
                  Já sentou na nossa cadeira? Conte como foi ou relate qualquer dúvida diretamente ao barbeiro.
                </p>
              </div>
            </div>

            {submitted ? (
              <div className="p-4 rounded-xl bg-[#1a2e1d] border border-[#2e7d32] text-center space-y-2 animate-in fade-in">
                <div className="flex items-center justify-center gap-2 text-[#4ade80] font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Mensagem pronta no WhatsApp!</span>
                </div>
                <p className="text-xs text-[#d1e7dd]">
                  Obrigado por nos ajudar a manter o padrão impecável na Barbearia Guga.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setComment("");
                  }}
                  className="text-xs text-[#f5c542] underline hover:text-white pt-1"
                >
                  Enviar outra mensagem
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Seleção Interativa de Estrelas */}
                <div className="flex items-center justify-between flex-wrap gap-2 pt-1 pb-1">
                  <span className="text-xs font-semibold text-[#d6c7b8]">
                    Sua nota para o atendimento:
                  </span>
                  <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Avaliação em estrelas">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 focus:outline-none focus:ring-1 focus:ring-[#d4af37] rounded"
                        aria-label={`${star} estrelas`}
                      >
                        <Star
                          size={22}
                          className={`transition-colors ${
                            (hoverRating || rating) >= star
                              ? "text-[#f5c542] fill-[#f5c542]"
                              : "text-[#3d2c1e] hover:text-[#8a652a]"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-[#f5c542] ml-1.5">
                      {hoverRating || rating}/5
                    </span>
                  </div>
                </div>

                {/* Campo de Texto Real */}
                <div>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Deixe seu feedback, elogio ou sugestão..."
                    className="w-full bg-[#18130f] border border-[#3d2c1e] focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-[#6d5b4d] outline-none transition-all resize-none"
                    required
                  />
                </div>

                {/* Ações */}
                <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#f5c542] to-[#d4af37] text-[#0d0d0e] font-oswald text-xs uppercase font-bold tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-md shadow-black/50"
                  >
                    <Send className="w-3.5 h-3.5 text-[#0d0d0e]" />
                    <span>Enviar Feedback</span>
                  </button>

                  <a
                    href={`${whatsappUrl}?text=${encodeURIComponent(
                      "Olá, encontrei um problema técnico no sistema da Barbearia Guga."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-[#8a7a6c] hover:text-[#d4af37] transition-colors flex items-center gap-1"
                  >
                    <ShieldAlert size={12} />
                    <span>Relatar problema técnico</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
export default FeedbackSection;
