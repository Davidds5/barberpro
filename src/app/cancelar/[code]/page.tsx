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
    <div className="min-h-screen bg-[#09090a] text-[#f5ede0] flex flex-col justify-center items-center px-4 py-12 relative">
      {/* Luz ambiente dourada de fundo */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#d4af37]/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-lg vintage-frame rounded-2xl p-6 sm:p-8 shadow-2xl relative z-10">
        {/* Topo / Marca */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <BarberEmblem size={56} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif-vintage uppercase text-[#f5ede0] tracking-wide">
            Gerenciar Reserva
          </h1>
          <p className="text-xs text-[#b8aba0] mt-1 font-cinzel">
            {data?.barber.name || "Wesley"} • Atendimento com Hora Marcada
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="py-12 text-center text-[#c9c9c9] text-sm flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-[#d4a24e] border-t-transparent rounded-full animate-spin"></div>
            <span>Localizando sua reserva...</span>
          </div>
        ) : errorMsg && !data ? (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
            <p className="font-semibold">{errorMsg}</p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#d4a24e] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Voltar para a página inicial
            </Link>
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Mensagem de sucesso */}
            {successMsg && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Mensagem de erro ao tentar cancelar */}
            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Resumo do Agendamento */}
            <div className="bg-[#171513] rounded-xl p-5 border border-[#2b241e] space-y-3 relative overflow-hidden">
              <div className="flex justify-between items-center text-sm border-b border-[#2b241e] pb-2.5">
                <span className="text-[#c9c9c9]">Cliente</span>
                <span className="font-bold text-white">{data.booking.clientName}</span>
              </div>

              <div className="flex justify-between items-center text-sm border-b border-[#2b241e] pb-2.5">
                <span className="text-[#c9c9c9]">Serviço</span>
                <span className="font-bold text-[#d4a24e]">{data.booking.serviceName}</span>
              </div>

              <div className="flex justify-between items-center text-sm border-b border-[#2b241e] pb-2.5">
                <span className="text-[#c9c9c9]">Data Marcada</span>
                <span className="font-bold text-white">{formatDateToBR(data.booking.date)}</span>
              </div>

              <div className="flex justify-between items-center text-sm border-b border-[#2b241e] pb-2.5">
                <span className="text-[#c9c9c9]">Horário</span>
                <span className="font-extrabold text-white text-base">{data.booking.time}</span>
              </div>

              <div className="flex justify-between items-center text-sm border-b border-[#2b241e] pb-2.5">
                <span className="text-[#c9c9c9]">Valor</span>
                <span className="font-black text-[#d4a24e] text-base">
                  {formatCurrency(data.booking.price)}
                </span>
              </div>

              <div className="flex justify-between items-center text-sm pt-1">
                <span className="text-[#c9c9c9]">Status</span>
                <span
                  className={`text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    data.booking.status === "CONFIRMED"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : data.booking.status === "CANCELLED"
                      ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      : "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                  }`}
                >
                  {data.booking.status === "CONFIRMED"
                    ? "Confirmado"
                    : data.booking.status === "CANCELLED"
                    ? "Cancelado"
                    : "Concluído"}
                </span>
              </div>
            </div>

            {/* Política e Ações de Cancelamento */}
            {data.booking.status === "CONFIRMED" && (
              <div className="space-y-4">
                {/* Regra 1: Se pode cancelar (dentro do prazo mínimo) */}
                {data.policy.canCancel ? (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-[#6b4226]/15 border border-[#8b5a2b]/30 text-xs text-[#c9c9c9] space-y-1">
                      <p className="font-semibold text-[#f5eedc]">
                        ℹ️ Política de Cancelamento Online
                      </p>
                      {data.policy.isWithinGracePeriod ? (
                        <p>
                          ⚡ <strong className="text-emerald-400">Tolerância de arrependimento ativa:</strong> Como você acabou de realizar este agendamento (menos de 15 minutos), o cancelamento imediato está liberado.
                        </p>
                      ) : (
                        <p>
                          Você pode cancelar gratuitamente pelo site até{" "}
                          <strong className="text-[#d4a24e]">
                            {data.barber.minCancelHours} horas antes
                          </strong>{" "}
                          do horário (faltam aprox. {data.policy.hoursUntilStart}h).
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowConfirmModal(true)}
                      disabled={cancelling}
                      className="w-full py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-sm uppercase tracking-wider transition-all shadow-lg shadow-rose-950/40 disabled:opacity-50 cursor-pointer"
                    >
                      {cancelling ? "Cancelando..." : "Cancelar Meu Agendamento"}
                    </button>
                  </div>
                ) : (
                  /* Regra 1 (Prazo expirado): O botão de cancelar some e mostra instrução WhatsApp */
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-[#c9c9c9] space-y-3">
                    <div className="flex items-start gap-2.5">
                      <ShieldAlert className="w-5 h-5 text-[#d4a24e] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-white text-sm">
                          Prazo de cancelamento online encerrado
                        </p>
                        <p className="mt-1 leading-relaxed">
                          O cancelamento pelo site só é permitido com no mínimo{" "}
                          <strong className="text-[#d4a24e]">
                            {data.barber.minCancelHours}h de antecedência
                          </strong>
                          . Para avisar o barbeiro ou solicitar encaixe, fale diretamente pelo WhatsApp.
                        </p>
                      </div>
                    </div>

                    <a
                      href={data.barber.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-black font-extrabold text-xs uppercase tracking-wider transition-colors shadow-md"
                    >
                      <MessageSquare className="w-4 h-4 fill-black" />
                      <span>Falar com o Barbeiro no WhatsApp</span>
                    </a>
                  </div>
                )}

                {/* Regra 2: Reagendamento explícito */}
                <div className="p-3.5 rounded-xl bg-[#171513] border border-[#2b241e] text-center text-xs text-[#c9c9c9]">
                  <p className="font-semibold text-[#f5eedc] mb-0.5">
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
              <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 text-center space-y-3">
                <XCircle className="w-8 h-8 text-rose-400 mx-auto" />
                <p className="text-sm font-bold text-white">Este horário foi cancelado</p>
                <p className="text-xs text-[#c9c9c9]">
                  O horário foi liberado na agenda. Se desejar, você pode realizar um novo agendamento a qualquer momento.
                </p>
                <Link
                  href="/"
                  className="inline-block py-2.5 px-5 rounded-xl bg-[#6b4226] hover:bg-[#8b5a2b] text-white font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Fazer Novo Agendamento
                </Link>
              </div>
            )}

            {/* Voltar para início */}
            <div className="pt-2 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs text-[#c9c9c9] hover:text-[#d4a24e] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar para a página da barbearia</span>
              </Link>
            </div>
          </div>
        ) : null}
      </div>

      {/* MODAL DE CONFIRMAÇÃO ESTILIZADO DE CANCELAMENTO */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#161210] border-2 border-[#5a422d] rounded-2xl p-6 sm:p-7 shadow-2xl space-y-5 text-left relative animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 pr-2">
                <h3 className="font-oswald text-lg font-bold uppercase text-white tracking-wide">
                  Confirmar Cancelamento?
                </h3>
                <p className="text-xs sm:text-sm text-[#d4c7b8] leading-relaxed">
                  Tem certeza que deseja cancelar seu horário? Essa ação é imediata e liberará o horário na agenda da barbearia.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#36271a]">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-[#c4b5a5] hover:text-white hover:bg-[#251b14] border border-[#4a3625] transition-colors cursor-pointer"
              >
                Voltar / Manter
              </button>
              <button
                type="button"
                onClick={executeCancelBooking}
                disabled={cancelling}
                className="py-2.5 px-5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-950/40 transition-all cursor-pointer disabled:opacity-50"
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
