"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  XCircle,
  MessageSquare,
  ArrowLeft,
  ShieldAlert,
  Clock,
  Calendar as CalendarIcon,
  X,
  AlertTriangle,
} from "lucide-react";
import BarberEmblem from "@/components/BarberEmblem";
import { formatCurrency, formatDateToBR } from "@/lib/utils";

interface BookingDetails {
  booking: {
    id: string;
    clientName: string;
    serviceName: string;
    price: number;
    duration: number;
    date: string;
    time: string;
    status: "CONFIRMED" | "CANCELLED" | "COMPLETED";
    cancellationCode: string;
  };
  barber: {
    name: string;
    phone: string | null;
    minCancelHours: number;
    whatsappUrl: string;
  };
  policy: {
    canCancel: boolean;
    isWithinGracePeriod?: boolean;
    hoursUntilStart: number;
    minCancelHours: number;
  };
}

export default function CancelBookingPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const resolvedParams = use(params);
  const code = resolvedParams.code;

  const [data, setData] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/public/bookings/${code}`);
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Agendamento não encontrado.");
      } else {
        setData(json);
      }
    } catch {
      setErrorMsg("Erro ao consultar agendamento.");
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    let isMounted = true;
    if (isMounted) {
      fetchDetails();
    }
    return () => {
      isMounted = false;
    };
  }, [fetchDetails]);

  const executeCancelBooking = async () => {
    setShowConfirmModal(false);
    try {
      setCancelling(true);
      setErrorMsg("");
      const res = await fetch(`/api/public/bookings/${code}/cancel`, {
        method: "POST",
      });
      const json = await res.json();

      if (!res.ok) {
        setErrorMsg(json.error || "Não foi possível cancelar o agendamento.");
      } else {
        setSuccessMsg(json.message || "Agendamento cancelado com sucesso.");
        fetchDetails();
      }
    } catch {
      setErrorMsg("Erro de conexão ao processar cancelamento.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090a] text-[#f5ede0] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Brilho Ambiente Dourado de Fundo Estilo 21st.dev */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 15%, rgba(212,175,55,0.12) 0%, transparent 65%), radial-gradient(circle at 80% 80%, rgba(92,56,30,0.15) 0%, transparent 60%)",
        }}
      />

      <div className="w-full max-w-lg relative z-10 animate-vintage-fade">
        {/* Glow atrás do Card */}
        <div
          aria-hidden="true"
          className="absolute -inset-2 bg-gradient-to-r from-[#d4af37]/15 via-[#5c381e]/20 to-[#d4af37]/15 rounded-3xl blur-xl pointer-events-none"
        />

        {/* Card Principal de Gerenciamento */}
        <div className="relative bg-[#120e0b]/95 backdrop-blur-xl border border-[#5c381e] rounded-3xl p-6 sm:p-9 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden">
          {/* Friso dourado superior */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent" />

          {/* Topo / Marca */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3">
              <div className="w-16 h-16 rounded-2xl bg-[#1e150f] border border-[#685023] flex items-center justify-center shadow-xl shadow-black/80">
                <BarberEmblem size={42} />
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif-vintage text-white tracking-wide">
              Gerenciar Reserva
            </h1>
            <p className="text-xs text-[#a3968a] mt-1 font-sans">
              {data?.barber.name || "Wesley"} · Atendimento com Hora Marcada
            </p>
          </div>

          {/* Loading com Skeleton Estilizado */}
          {loading ? (
            <div className="py-14 text-center text-[#c4b5a5] text-xs flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-[#d4af37] border-t-transparent rounded-full animate-spin"></div>
              <span className="font-oswald uppercase tracking-wider text-[11px] text-[#f5c542]">
                Localizando sua reserva na bancada...
              </span>
            </div>
          ) : errorMsg && !data ? (
            <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-800/40 text-rose-300 text-sm text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
              <p className="font-semibold">{errorMsg}</p>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs text-[#f5c542] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Voltar para a página inicial
              </Link>
            </div>
          ) : data ? (
            <div className="space-y-6">
              {/* Mensagem de sucesso */}
              {successMsg && (
                <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Mensagem de erro ao tentar cancelar */}
              {errorMsg && (
                <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/40 text-rose-300 text-xs flex items-center gap-2.5 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Resumo do Agendamento (Ticket / Detalhes) */}
              <div className="bg-[#0a0807]/90 rounded-2xl p-5 border border-[#2e2016] space-y-3.5 shadow-inner">
                <div className="flex justify-between items-center text-sm border-b border-[#24170e] pb-2.5">
                  <span className="text-[#a3968a]">Cliente</span>
                  <span className="font-bold text-white text-base">{data.booking.clientName}</span>
                </div>

                <div className="flex justify-between items-center text-sm border-b border-[#24170e] pb-2.5">
                  <span className="text-[#a3968a]">Serviço</span>
                  <span className="font-bold text-[#f5c542] text-base">{data.booking.serviceName}</span>
                </div>

                <div className="flex justify-between items-center text-sm border-b border-[#24170e] pb-2.5">
                  <span className="text-[#a3968a]">Data Marcada</span>
                  <span className="font-bold text-white text-base">{formatDateToBR(data.booking.date)}</span>
                </div>

                <div className="flex justify-between items-center text-sm border-b border-[#24170e] pb-2.5">
                  <span className="text-[#a3968a]">Horário</span>
                  <span className="font-black text-white text-base">{data.booking.time}</span>
                </div>

                <div className="flex justify-between items-center text-sm border-b border-[#24170e] pb-2.5">
                  <span className="text-[#a3968a]">Valor</span>
                  <span className="font-black text-[#f5c542] text-base">
                    {formatCurrency(data.booking.price)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm pt-1">
                  <span className="text-[#a3968a]">Status</span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-oswald uppercase tracking-wider px-3 py-1 rounded-full ${
                      data.booking.status === "CONFIRMED"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                        : data.booking.status === "CANCELLED"
                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                        : "bg-sky-500/10 text-sky-400 border border-sky-500/30"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        data.booking.status === "CONFIRMED"
                          ? "bg-emerald-400 animate-pulse"
                          : data.booking.status === "CANCELLED"
                          ? "bg-rose-400"
                          : "bg-sky-400"
                      }`}
                    />
                    <span>
                      {data.booking.status === "CONFIRMED"
                        ? "Confirmado"
                        : data.booking.status === "CANCELLED"
                        ? "Cancelado"
                        : "Concluído"}
                    </span>
                  </span>
                </div>
              </div>

              {/* Política e Ações de Cancelamento */}
              {data.booking.status === "CONFIRMED" && (
                <div className="space-y-4">
                  {/* Se pode cancelar (dentro do prazo mínimo) */}
                  {data.policy.canCancel ? (
                    <div className="space-y-3">
                      <div className="p-4 rounded-xl bg-[#24170e]/80 border border-[#4a3625] text-xs text-[#d4c7b8] space-y-1.5">
                        <p className="font-bold text-[#f5c542] font-oswald uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <span>ℹ️</span> Política de Cancelamento Online
                        </p>
                        {data.policy.isWithinGracePeriod ? (
                          <p className="leading-relaxed">
                            ⚡ <strong className="text-emerald-400">Tolerância de arrependimento ativa:</strong> Como você acabou de realizar este agendamento (menos de 15 minutos), o cancelamento imediato está liberado.
                          </p>
                        ) : (
                          <p className="leading-relaxed">
                            Você pode cancelar gratuitamente pelo site até{" "}
                            <strong className="text-[#f5c542]">
                              {data.barber.minCancelHours} horas antes
                            </strong>{" "}
                            do horário (faltam aprox. {data.policy.hoursUntilStart}h).
                          </p>
                        )}
                      </div>

                      {/* Botão de Cancelar Elegante Oxblood/Vinho */}
                      <button
                        type="button"
                        onClick={() => setShowConfirmModal(true)}
                        disabled={cancelling}
                        className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#4a141a] via-[#661b24] to-[#4a141a] hover:brightness-110 text-rose-100 border border-[#8a2530]/60 font-oswald text-xs uppercase tracking-wider font-bold shadow-lg shadow-black/60 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                      >
                        {cancelling ? "Cancelando..." : "Cancelar Meu Agendamento"}
                      </button>
                    </div>
                  ) : (
                    /* Prazo expirado: instrução WhatsApp */
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-[#d6c7b8] space-y-3">
                      <div className="flex items-start gap-2.5">
                        <ShieldAlert className="w-5 h-5 text-[#f5c542] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-white text-sm font-oswald uppercase tracking-wide">
                            Prazo de cancelamento online encerrado
                          </p>
                          <p className="mt-1 leading-relaxed text-[#c4b5a5]">
                            O cancelamento pelo site só é permitido com no mínimo{" "}
                            <strong className="text-[#f5c542]">
                              {data.barber.minCancelHours}h de antecedência
                            </strong>
                            . Para avisar o barbeiro ou solicitar alteração, fale diretamente pelo WhatsApp.
                          </p>
                        </div>
                      </div>

                      <a
                        href={data.barber.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:brightness-110 text-[#0d0d0e] font-oswald text-xs uppercase tracking-wider font-black transition-all shadow-md active:scale-[0.98]"
                      >
                        <MessageSquare className="w-4 h-4 fill-current" />
                        <span>Falar com o Barbeiro no WhatsApp</span>
                      </a>
                    </div>
                  )}

                  {/* Reagendamento explícito */}
                  <div className="p-3.5 rounded-xl bg-[#0e0c0a] border border-[#261b13] text-center text-xs text-[#a3968a]">
                    <p className="font-semibold text-[#f5c542] mb-0.5">
                      Precisa mudar o horário?
                    </p>
                    <p>
                      Cancele a reserva acima e agende um novo horário, ou converse diretamente com o barbeiro.
                    </p>
                  </div>
                </div>
              )}

              {/* Caso já esteja cancelado */}
              {data.booking.status === "CANCELLED" && (
                <div className="p-5 rounded-2xl bg-[#140e0b] border border-[#3d2019] text-center space-y-3">
                  <XCircle className="w-8 h-8 text-rose-400 mx-auto" />
                  <p className="text-sm font-bold text-white font-oswald uppercase tracking-wide">
                    Este horário foi cancelado
                  </p>
                  <p className="text-xs text-[#c4b5a5]">
                    O horário foi liberado na agenda da barbearia. Se desejar, você pode realizar um novo agendamento a qualquer momento.
                  </p>
                  <Link
                    href="/#agendar"
                    className="inline-block py-3 px-5 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#f5c542] to-[#d4af37] text-[#0d0d0e] font-oswald font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all active:scale-[0.98]"
                  >
                    Fazer Novo Agendamento
                  </Link>
                </div>
              )}

              {/* Voltar para início */}
              <div className="pt-2 text-center">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs text-[#a3968a] hover:text-[#f5c542] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar para a página da barbearia</span>
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* MODAL DE CONFIRMAÇÃO ESTILO PROJETO FINANÇAS / 21ST.DEV */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-sm bg-[#14100c] border border-[#5c381e] rounded-3xl p-6 shadow-2xl space-y-5 text-left relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowConfirmModal(false)}
              className="absolute top-4 right-4 p-1.5 text-[#a3968a] hover:text-white rounded-lg transition-colors cursor-pointer"
              aria-label="Fechar modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-serif-vintage text-lg font-bold text-white tracking-wide">
                Confirmar Cancelamento?
              </h3>
              <p className="text-xs text-[#c4b5a5] mt-1.5 leading-relaxed">
                Essa ação é imediata e seu horário será liberado na agenda da Barbearia Guga.
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-oswald font-bold uppercase tracking-wider text-[#d6c7b8] hover:text-white bg-[#1a1410] hover:bg-[#251b14] border border-[#3d2c1e] transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={executeCancelBooking}
                disabled={cancelling}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-oswald font-black uppercase tracking-wider text-white bg-gradient-to-r from-[#6b1d24] to-[#8a2530] hover:brightness-110 shadow-lg shadow-black/60 transition-all cursor-pointer disabled:opacity-50"
              >
                {cancelling ? "Cancelando..." : "Sim, Cancelar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
