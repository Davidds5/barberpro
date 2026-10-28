"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Clock,
  Calendar as CalendarIcon,
  CheckCircle2,
  Phone,
  User,
  AlertCircle,
  ChevronRight,
  MessageSquare,
  ShieldCheck,
  MapPin,
  Sparkles,
  X,
  Scissors,
  Check,
  Copy,
  ExternalLink,
} from "lucide-react";
import BarberEmblem from "@/components/BarberEmblem";
import {
  MustacheIcon,
  RazorIcon,
  ShearsIcon,
  BeardBrushIcon,
  ClipperIcon,
  VintagePinIcon,
  VintagePhoneIcon,
  VintagePocketWatchIcon,
  VintageRazorIcon,
  VintageBrushIcon,
} from "@/components/BarberIcons";
import { formatCurrency, maskPhone, formatDateToBR } from "@/lib/utils";

export interface Service {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number;
}

export interface TimeSlot {
  time: string;
  formattedTime: string;
  available: boolean;
  reason?: "past" | "booked" | "insufficient_time";
}

export interface BarberInfo {
  id: string;
  name: string;
  phone: string | null;
}

export const INITIAL_SERVICES: Service[] = [
  {
    id: "f0449d18-715b-491b-9110-f453948e59ee",
    name: "Corte Tradicional / Degradê",
    description: "Corte com tesoura e máquina, degradê suave, finalização com pomada e alinhamento do pezinho.",
    duration: 30,
    price: 45,
  },
  {
    id: "08f44a73-437b-4131-bd64-8df63432bbe6",
    name: "Barba Terapia Premium",
    description: "Toalha quente, óleos essenciais, hidratação profunda da pele, corte na navalha e pós-barba refrescante.",
    duration: 30,
    price: 35,
  },
  {
    id: "94710c86-81ac-4366-972b-18856104bb83",
    name: "Combo Completo: Cabelo + Barba",
    description: "O serviço completo mais pedido. Corte completo com estilização e barba terapia completa.",
    duration: 60,
    price: 75,
  },
  {
    id: "b009d11e-299d-4a44-a5c0-7b2f097c49ad",
    name: "Acabamento & Pezinho",
    description: "Manutenção rápida das linhas de contorno do cabelo e costeletas com navalhete afiado.",
    duration: 15,
    price: 20,
  },
];

export function generateUpcomingDays(count = 14) {
  const list: Array<{ dateStr: string; weekday: string; dayNumber: string; isToday: boolean }> = [];
  const weekdayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;

    list.push({
      dateStr,
      weekday: i === 0 ? "Hoje" : i === 1 ? "Amanhã" : weekdayNames[d.getDay()],
      dayNumber: `${day}/${month}`,
      isToday: i === 0,
    });
  }
  return list;
}

const INITIAL_DAYS = generateUpcomingDays(14);

interface BookingWizardProps {
  isEmbedded?: boolean;
}

export default function BookingWizard({ isEmbedded = false }: BookingWizardProps) {
  const [barber, setBarber] = useState<BarberInfo | null>({
    id: "default-barber",
    name: process.env.NEXT_PUBLIC_BARBER_NAME || "Wesley",
    phone: process.env.NEXT_PUBLIC_BARBER_PHONE || "11999998888",
  });
  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);
  const [selectedService, setSelectedService] = useState<Service | null>(INITIAL_SERVICES[0]);

  // Header scroll state
  const [isScrolled, setIsScrolled] = useState(false);

  // Lista dos próximos 14 dias calculada dinamicamente
  const daysList = useMemo(() => generateUpcomingDays(14), []);

  // Data selecionada (YYYY-MM-DD)
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const todayDay = new Date().getDay();
    if (todayDay === 0 && INITIAL_DAYS.length > 1) {
      return INITIAL_DAYS[1].dateStr;
    }
    return INITIAL_DAYS[0]?.dateStr || "";
  });

  // Horários
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedTime, setSelectedTime] = useState<string>("");

  // Formulário do cliente
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Estado de Sucesso
  const [bookingSuccess, setBookingSuccess] = useState<{
    clientName: string;
    serviceName: string;
    date: string;
    time: string;
    price: string;
    whatsappUrl: string;
    cancellationCode: string;
    cancelLink: string;
  } | null>(null);

  const [copiedCode, setCopiedCode] = useState(false);
  const ticketRef = useRef<HTMLDivElement>(null);

  // Mantém a tela focada no Ticket sem empurrar o usuário para o rodapé
  useEffect(() => {
    if (bookingSuccess) {
      const timer = setTimeout(() => {
        const el = document.getElementById("ticket-sucesso") || ticketRef.current || document.getElementById("agendar");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [bookingSuccess]);

  // Auto-dismiss do aviso após 9 segundos
  useEffect(() => {
    if (!errorMessage) return;
    const timer = setTimeout(() => {
      setErrorMessage("");
    }, 9000);
    return () => clearTimeout(timer);
  }, [errorMessage]);

  // Monitorar scroll
  useEffect(() => {
    if (isEmbedded) return;
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isEmbedded]);

  // 2. Carregar serviços ativos do barbeiro via API
  useEffect(() => {
    async function loadServices() {
      try {
        const res = await fetch("/api/public/services");
        if (res.ok) {
          const data = await res.json();
          if (data.barber) setBarber(data.barber);
          if (data.services && data.services.length > 0) {
            setServices(data.services);
            setSelectedService(data.services[0]);
          }
        }
      } catch (err) {
        console.error("Erro ao carregar serviços:", err);
      }
    }
    loadServices();
  }, []);

  // 3. Buscar horários livres sempre que mudar a data ou o serviço
  useEffect(() => {
    if (!selectedService || !selectedDate) return;

    async function loadAvailability() {
      try {
        setLoadingSlots(true);
        setSelectedTime("");
        setErrorMessage("");
        const res = await fetch(
          `/api/public/availability?date=${selectedDate}&serviceId=${selectedService?.id}`
        );
        const data = await res.json();
        if (res.ok) {
          const slotList = data.slots || [];
          setSlots(slotList);
          const firstAvailable = slotList.find((s: TimeSlot) => s.available);
          if (firstAvailable) {
            setSelectedTime(firstAvailable.time);
          }
        } else {
          setSlots([]);
        }
      } catch (err) {
        console.error("Erro ao carregar horários:", err);
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    }

    loadAvailability();
  }, [selectedService, selectedDate]);

  // 4. Submeter agendamento
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!selectedService) {
      setErrorMessage("Por favor, selecione um serviço.");
      return;
    }
    if (!selectedDate) {
      setErrorMessage("Por favor, escolha uma data.");
      return;
    }
    if (!selectedTime) {
      setErrorMessage("Por favor, selecione um horário disponível no Passo 03 acima.");
      const el = document.getElementById("passo-horarios");
      if (el) el.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (clientName.trim().length < 2) {
      setErrorMessage("Por favor, informe seu nome completo.");
      return;
    }
    if (clientPhone.replace(/\D/g, "").length < 10) {
      setErrorMessage("Por favor, informe um WhatsApp válido com DDD.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/public/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim(),
          date: selectedDate,
          time: selectedTime,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Não foi possível confirmar o agendamento.");
        if (res.status === 409) {
          setSelectedTime("");
          const refetch = await fetch(
            `/api/public/availability?date=${selectedDate}&serviceId=${selectedService.id}`
          );
          const refetchData = await refetch.json();
          setSlots(refetchData.slots || []);
        }
        return;
      }

      setBookingSuccess({
        clientName: data.booking.clientName,
        serviceName: data.booking.serviceName,
        date: data.booking.date,
        time: data.booking.time,
        price: data.booking.price,
        whatsappUrl: data.whatsappUrl,
        cancellationCode: data.booking.cancellationCode,
        cancelLink: data.booking.cancelLink,
      });
    } catch (err) {
      console.error(err);
      setErrorMessage("Ocorreu uma falha de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetBooking = () => {
    setBookingSuccess(null);
    setSelectedTime("");
    setClientName("");
    setClientPhone("");
    setNotes("");
    if (selectedService && selectedDate) {
      fetch(`/api/public/availability?date=${selectedDate}&serviceId=${selectedService.id}`)
        .then((r) => r.json())
        .then((d) => setSlots(d.slots || []));
    }
  };

  const morningSlots = slots.filter((s) => parseInt(s.time.split(":")[0], 10) < 12);
  const afternoonSlots = slots.filter((s) => parseInt(s.time.split(":")[0], 10) >= 12);

  // Helper de ícone personalizado por serviço
  const getServiceIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("barba") && !lower.includes("corte")) {
      return <VintageBrushIcon className="w-6 h-6 text-[#d4af37]" />;
    }
    if (lower.includes("combo") || (lower.includes("cabelo") && lower.includes("barba"))) {
      return <VintageRazorIcon className="w-6 h-6 text-[#d4af37]" />;
    }
    if (lower.includes("navalha") || lower.includes("pezinho") || lower.includes("acabamento") || lower.includes("sobrancelha")) {
      return <RazorIcon className="w-6 h-6 text-[#d4af37]" />;
    }
    if (lower.includes("máquina") || lower.includes("maquina") || lower.includes("pigmenta")) {
      return <ClipperIcon className="w-6 h-6 text-[#d4af37]" />;
    }
    return <ShearsIcon className="w-6 h-6 text-[#d4af37]" />;
  };

  return (
    <div className={isEmbedded ? "w-full text-[#f5ede0]" : "min-h-screen bg-[#0d0d0e] text-[#f5ede0] flex flex-col relative selection:bg-[#d4af37] selection:text-[#0a0a0b]"}>
      {/* NOTIFICAÇÃO FLUTUANTE DE ALTO IMPACTO (TOAST) */}
      {errorMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[999] w-[92%] max-w-lg animate-bounce-subtle pointer-events-auto transition-all">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#1c0c0e]/95 backdrop-blur-xl border-2 border-rose-500 shadow-[0_10px_40px_rgba(244,63,94,0.4)] ring-4 ring-rose-500/20 text-white flex items-start gap-3.5 relative">
            <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 shrink-0">
              <AlertCircle className="w-6 h-6 animate-pulse" />
            </div>
            <div className="flex-1 pr-6 space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-oswald uppercase tracking-wider text-sm font-bold text-rose-300">
                  Aviso do Sistema
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-200 border border-rose-500/40 font-bold uppercase tracking-wider">
                  Atenção
                </span>
              </div>
              <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed font-medium">
                {errorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage("")}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-rose-300 hover:text-white hover:bg-rose-500/25 transition-all cursor-pointer"
              title="Fechar aviso"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Standalone Header (apenas quando não embutido) */}
      {!isEmbedded && (
        <>
          <div className="h-2 w-full vintage-trim"></div>
          <header
            className={`sticky top-0 z-50 transition-all duration-200 border-b ${
              isScrolled
                ? "bg-[#110f0d]/95 backdrop-blur-md shadow-2xl border-[#4a3625] py-2 sm:py-2.5"
                : "bg-[#110f0d] border-[#36271a] py-2 sm:py-3"
            }`}
          >
            <div className="max-w-4xl mx-auto px-3 sm:px-4 flex items-center justify-between gap-2">
              <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 hover:opacity-90 transition-opacity">
                <BarberEmblem size={isScrolled ? 36 : 44} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="font-condensed text-lg sm:text-2xl md:text-3xl font-black tracking-wider text-white uppercase leading-none truncate">
                      Barbearia Guga
                    </span>
                    <span className="hidden sm:inline-block text-[10px] font-oswald tracking-widest px-2 py-0.5 border border-[#8a652a] bg-[#24170e] text-[#f5c542] uppercase rounded font-bold">
                      EST. 2024
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-[#c4b5a5] font-serif-vintage italic mt-0.5 truncate">
                    Cortes Masculinos & Hora Marcada
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-2">
                <Link
                  href="/"
                  className="hidden sm:inline-flex items-center gap-1 text-xs text-[#c4b5a5] hover:text-[#f5c542] transition-colors py-2 px-3 rounded-lg border border-[#36281e] bg-[#16120e]"
                >
                  Página Inicial
                </Link>
                <Link
                  href="/admin/login"
                  className="flex items-center gap-1.5 text-[10px] sm:text-xs text-[#f5c542] hover:text-white transition-colors py-1.5 sm:py-2 px-2.5 sm:px-3.5 rounded-lg border border-[#8a652a] bg-[#22160d] hover:bg-[#332013] font-bold shadow-md shrink-0"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#f5c542]" />
                  <span className="font-oswald tracking-wider uppercase text-[10px] sm:text-xs">Área do Barbeiro</span>
                </Link>
              </div>
            </div>
          </header>
        </>
      )}

      {/* Conteúdo Principal */}
      <main className={isEmbedded ? "w-full" : "flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8"}>
        {/* TELA DE SUCESSO: TICKET DE AGENDAMENTO CLÁSSICO */}
        {bookingSuccess ? (
          <div
            id="ticket-sucesso"
            ref={ticketRef}
            className="max-w-md sm:max-w-lg mx-auto my-6 relative animate-vintage-fade"
          >
            {/* Brilho Dourado de Fundo Estilo 21st.dev */}
            <div
              aria-hidden="true"
              className="absolute -inset-4 bg-gradient-to-r from-[#d4af37]/20 via-[#f5c542]/25 to-[#5c381e]/30 rounded-3xl blur-2xl pointer-events-none"
            />

            {/* Container VIP Pass da Barbearia Guga */}
            <div className="relative bg-[#120e0b] border-2 border-[#685023] rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.95)] overflow-hidden">
              {/* Friso dourado luminoso superior */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#1f140c] via-[#d4af37] to-[#1f140c]" />

              {/* Recortes Laterais de Ingresso (Ticket Notches) */}
              <div
                aria-hidden="true"
                className="absolute -left-3.5 top-[230px] w-7 h-7 rounded-full bg-[#09090a] border-r border-[#685023] z-20 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute -right-3.5 top-[230px] w-7 h-7 rounded-full bg-[#09090a] border-l border-[#685023] z-20 pointer-events-none"
              />

              {/* Parte Superior do Ticket: Cabeçalho & Confirmação */}
              <div className="p-6 sm:p-8 pb-5">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    <BarberEmblem size={32} />
                    <div>
                      <span className="font-condensed text-base font-black tracking-wider text-white uppercase block leading-none">
                        Barbearia Guga
                      </span>
                      <span className="text-[11px] font-serif-vintage italic text-[#d8c7b8]">
                        VIP Pass · Atendimento Individual
                      </span>
                    </div>
                  </div>

                  {/* Badge de Status Pulsante */}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-[#4ade80] font-oswald text-[11px] font-black uppercase tracking-wider shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
                    <span>Confirmado</span>
                  </span>
                </div>

                <div className="text-center py-2">
                  <h2 className="text-2xl sm:text-3xl font-bold font-serif-vintage text-white tracking-wide">
                    Cadeira Garantida!
                  </h2>
                  <p className="text-xs sm:text-sm text-[#d8c7b8] mt-1 font-medium">
                    Seu horário foi reservado com pontualidade na bancada.
                  </p>
                </div>

                {/* Bento Grid 2x2 com Dados do Agendamento */}
                <div className="grid grid-cols-2 gap-2.5 mt-5">
                  {/* Card 1: Serviço */}
                  <div className="p-3.5 rounded-2xl bg-[#140e0a] border border-[#3d2a1b] shadow-inner flex flex-col justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4c5b5] flex items-center gap-1.5">
                      <Scissors size={12} className="text-[#f5c542]" />
                      Serviço
                    </span>
                    <strong className="text-white text-xs sm:text-sm font-bold truncate mt-1">
                      {bookingSuccess.serviceName}
                    </strong>
                  </div>

                  {/* Card 2: Valor */}
                  <div className="p-3.5 rounded-2xl bg-[#140e0a] border border-[#3d2a1b] shadow-inner flex flex-col justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4c5b5] flex items-center gap-1.5">
                      <Sparkles size={12} className="text-[#f5c542]" />
                      Valor
                    </span>
                    <strong className="text-[#f5c542] text-sm sm:text-base font-black mt-1">
                      {bookingSuccess.price}
                    </strong>
                  </div>

                  {/* Card 3: Data */}
                  <div className="p-3.5 rounded-2xl bg-[#140e0a] border border-[#3d2a1b] shadow-inner flex flex-col justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4c5b5] flex items-center gap-1.5">
                      <CalendarIcon size={12} className="text-[#f5c542]" />
                      Data
                    </span>
                    <strong className="text-white text-xs sm:text-sm font-bold mt-1">
                      {formatDateToBR(bookingSuccess.date)}
                    </strong>
                  </div>

                  {/* Card 4: Horário */}
                  <div className="p-3.5 rounded-2xl bg-[#140e0a] border border-[#3d2a1b] shadow-inner flex flex-col justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4c5b5] flex items-center gap-1.5">
                      <Clock size={12} className="text-[#f5c542]" />
                      Horário
                    </span>
                    <strong className="text-white text-sm sm:text-base font-black mt-1 flex items-center gap-1.5">
                      <span>{bookingSuccess.time}</span>
                      <span className="text-[10px] bg-emerald-950/80 border border-emerald-500/40 text-[#4ade80] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">
                        Sem Fila
                      </span>
                    </strong>
                  </div>
                </div>
              </div>

              {/* Linha Perfurada de Destaque / Cupom */}
              <div className="relative my-1">
                <div className="border-b-2 border-dashed border-[#5a3f28] mx-4" />
              </div>

              {/* Parte Inferior do Ticket: Cliente & Código */}
              <div className="p-6 sm:p-8 pt-4 space-y-5 bg-[#120d09]">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-[#26170d] border-2 border-[#b8860b] text-[#fce289] font-black text-xs flex items-center justify-center font-oswald uppercase shadow-md">
                      {bookingSuccess.clientName.slice(0, 2)}
                    </div>
                    <div>
                      <span className="text-[#c4b3a3] text-[10px] block uppercase font-bold tracking-wider">
                        Cliente Titular
                      </span>
                      <strong className="text-white text-sm sm:text-base font-bold">
                        {bookingSuccess.clientName}
                      </strong>
                    </div>
                  </div>

                  {/* Código da Reserva */}
                  <div className="text-right">
                    <span className="text-[#c4b3a3] text-[10px] block uppercase font-bold tracking-wider">
                      Código da Reserva
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (bookingSuccess.cancellationCode) {
                          navigator.clipboard.writeText(bookingSuccess.cancellationCode);
                          setCopiedCode(true);
                          setTimeout(() => setCopiedCode(false), 2000);
                        }
                      }}
                      title="Clique para copiar o código"
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#fce289] bg-[#1f150d] px-3 py-1.5 rounded-lg border border-[#7a582e] hover:border-[#d4af37] hover:bg-[#2c1d12] transition-all cursor-pointer mt-0.5 shadow-sm"
                    >
                      <span className="tracking-tight">{bookingSuccess.cancellationCode}</span>
                      {copiedCode ? (
                        <Check size={13} className="text-[#4ade80] shrink-0" />
                      ) : (
                        <Copy size={13} className="text-[#c4b3a3] hover:text-white shrink-0" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Código de Barras Decorativo Vintage com Alto Contraste */}
                <div className="py-2 px-4 bg-[#140e0a] rounded-xl border border-[#3d2a1b] flex flex-col items-center justify-center shadow-inner">
                  <div className="flex items-center gap-[3px] h-7 w-full justify-center">
                    {[2, 4, 1, 3, 2, 5, 1, 3, 4, 2, 1, 4, 3, 2, 5, 2, 1, 4, 2, 3, 1, 4, 2, 5].map((w, i) => (
                      <div
                        key={i}
                        className="bg-[#f0c354] h-full rounded-xs"
                        style={{ width: `${w}px` }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[10px] text-[#baa897] font-semibold tracking-widest uppercase mt-1">
                    BARBERPRO · PASS #{bookingSuccess.cancellationCode}
                  </span>
                </div>

                {/* Botões de Ação com Alto Contraste */}
                <div className="space-y-3 pt-1">
                  <a
                    href={bookingSuccess.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-4 px-5 rounded-xl bg-gradient-to-r from-[#22c55e] via-[#16a34a] to-[#15803d] hover:brightness-110 text-white font-oswald uppercase tracking-wider text-sm font-black flex items-center justify-center gap-2.5 shadow-[0_8px_20px_rgba(34,197,94,0.35)] transition-all active:scale-[0.98]"
                  >
                    <MessageSquare className="w-5 h-5 fill-current" />
                    <span>Enviar Comprovante via WhatsApp</span>
                  </a>

                  {/* Botão Secundário com Relevo e Destaque Real */}
                  <button
                    type="button"
                    onClick={handleResetBooking}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#241a12] hover:bg-[#322317] text-[#f5ede0] border-2 border-[#8a652a] hover:border-[#d4af37] font-oswald text-xs uppercase tracking-widest font-bold shadow-md shadow-black/50 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Fazer Outro Agendamento
                  </button>

                  {/* Link de Cancelamento com Alto Contraste e Sublinhado */}
                  <div className="text-center pt-2">
                    <Link
                      href={bookingSuccess.cancelLink || `/cancelar/${bookingSuccess.cancellationCode}`}
                      className="inline-flex items-center gap-1.5 text-xs text-[#d8c7b8] hover:text-[#fce289] underline underline-offset-4 decoration-[#6d5640] hover:decoration-[#fce289] font-medium transition-colors"
                    >
                      <span>Precisa cancelar ou alterar o horário? Clique aqui</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div id="fluxo-agendamento" className="space-y-6 sm:space-y-8">
            {/* ETAPA 1: ESCOLHA DO SERVIÇO */}
            <section className="bg-[#14100c] border border-[#3d2c1e] rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[#2b1e14]">
                <div className="w-7 h-7 rounded-full bg-[#d4af37] text-[#0d0d0e] font-black text-xs flex items-center justify-center font-oswald">
                  01
                </div>
                <div>
                  <h3 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wide text-white">
                    Escolha o Serviço Desejado
                  </h3>
                  <p className="text-xs text-[#a3968a]">Selecione o corte ou procedimento na bancada</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {services.map((srv) => {
                  const isSelected = selectedService?.id === srv.id;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => setSelectedService(srv)}
                      className={`text-left p-4 rounded-xl border transition-all duration-150 flex items-start gap-3.5 relative cursor-pointer ${
                        isSelected
                          ? "bg-[#24160d] border-[#d4af37] shadow-lg shadow-[#d4af37]/10 ring-1 ring-[#d4af37]"
                          : "bg-[#0e0c0a] border-[#2b1f15] hover:border-[#523b28] hover:bg-[#18130f]"
                      }`}
                    >
                      <div className={`p-2.5 rounded-lg shrink-0 ${isSelected ? "bg-[#382315] border border-[#8a652a]" : "bg-[#181410] border border-[#2b1f15]"}`}>
                        {getServiceIcon(srv.name)}
                      </div>

                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-bold text-sm sm:text-base text-white tracking-wide truncate">
                            {srv.name}
                          </h4>
                        </div>
                        {srv.description && (
                          <p className="text-xs text-[#a3968a] line-clamp-2 mt-1 leading-relaxed">
                            {srv.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs font-semibold">
                          <span className="text-[#f5c542] text-sm font-bold">
                            {formatCurrency(srv.price)}
                          </span>
                          <span className="text-[#87786b] flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {srv.duration} min
                          </span>
                        </div>
                      </div>

                      <div className="absolute top-4 right-4">
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                            isSelected
                              ? "border-[#d4af37] bg-[#d4af37] text-[#0d0d0e]"
                              : "border-[#4a3625] bg-[#140e0a]"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ETAPA 2: ESCOLHA DA DATA */}
            <section className="bg-[#14100c] border border-[#3d2c1e] rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[#2b1e14]">
                <div className="w-7 h-7 rounded-full bg-[#d4af37] text-[#0d0d0e] font-black text-xs flex items-center justify-center font-oswald">
                  02
                </div>
                <div>
                  <h3 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wide text-white">
                    Escolha a Data da Sessão
                  </h3>
                  <p className="text-xs text-[#a3968a]">Próximos 14 dias disponíveis na agenda</p>
                </div>
              </div>

              {/* Carrossel de datas com scroll horizontal fluido */}
              <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1 no-scrollbar scroll-smooth">
                {daysList.map((d) => {
                  const isSelected = selectedDate === d.dateStr;
                  return (
                    <button
                      key={d.dateStr}
                      type="button"
                      onClick={() => setSelectedDate(d.dateStr)}
                      className={`shrink-0 flex flex-col items-center justify-center min-w-[72px] sm:min-w-[80px] py-3 px-2 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#d4af37] border-[#d4af37] text-[#0d0d0e] shadow-lg shadow-[#d4af37]/20 transform -translate-y-0.5"
                          : "bg-[#0e0c0a] border-[#2b1f15] text-[#d6c7b8] hover:border-[#523b28] hover:bg-[#18130f]"
                      }`}
                    >
                      <span className={`text-[11px] font-bold uppercase tracking-wider ${isSelected ? "text-[#0d0d0e]" : "text-[#8a7a6c]"}`}>
                        {d.weekday}
                      </span>
                      <span className="font-condensed text-lg sm:text-xl font-black my-0.5">
                        {d.dayNumber.split("/")[0]}
                      </span>
                      <span className={`text-[10px] ${isSelected ? "text-[#2e2316] font-semibold" : "text-[#706254]"}`}>
                        {d.dayNumber.split("/")[1] === "01" ? "Jan" :
                         d.dayNumber.split("/")[1] === "02" ? "Fev" :
                         d.dayNumber.split("/")[1] === "03" ? "Mar" :
                         d.dayNumber.split("/")[1] === "04" ? "Abr" :
                         d.dayNumber.split("/")[1] === "05" ? "Mai" :
                         d.dayNumber.split("/")[1] === "06" ? "Jun" :
                         d.dayNumber.split("/")[1] === "07" ? "Jul" :
                         d.dayNumber.split("/")[1] === "08" ? "Ago" :
                         d.dayNumber.split("/")[1] === "09" ? "Set" :
                         d.dayNumber.split("/")[1] === "10" ? "Out" :
                         d.dayNumber.split("/")[1] === "11" ? "Nov" : "Dez"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ETAPA 3: ESCOLHA DO HORÁRIO */}
            <section id="passo-horarios" className="bg-[#14100c] border border-[#3d2c1e] rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[#2b1e14]">
                <div className="w-7 h-7 rounded-full bg-[#d4af37] text-[#0d0d0e] font-black text-xs flex items-center justify-center font-oswald">
                  03
                </div>
                <div>
                  <h3 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wide text-white">
                    Escolha o Horário Disponível
                  </h3>
                  <p className="text-xs text-[#a3968a]">
                    Horários livres calculados em tempo real sem conflito de agenda
                  </p>
                </div>
              </div>

              {loadingSlots ? (
                <div className="py-10 text-center flex flex-col items-center justify-center gap-2">
                  <div className="w-6 h-6 border-2 border-[#d4af37] border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-[#a3968a]">Consultando agenda do barbeiro...</span>
                </div>
              ) : slots.length === 0 ? (
                <div className="py-8 text-center bg-[#0e0c0a] rounded-xl border border-[#2b1f15] p-4">
                  <p className="text-sm font-semibold text-white">Barbearia Fechada ou Sem Vagas</p>
                  <p className="text-xs text-[#87786b] mt-1">
                    Não há horários disponíveis para a data selecionada. Escolha outro dia acima.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Manhã */}
                  {morningSlots.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#d4af37] block mb-2">
                        Período da Manhã
                      </span>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                        {morningSlots.map((slot) => {
                          const isSelected = selectedTime === slot.time;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setSelectedTime(slot.time)}
                              className={`py-2 px-2 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                                !slot.available
                                  ? "bg-[#100d0b] text-[#4d3c30] border border-[#211710] cursor-not-allowed line-through opacity-60"
                                  : isSelected
                                  ? "bg-[#d4af37] text-[#0d0d0e] border border-[#d4af37] shadow-md shadow-[#d4af37]/20"
                                  : "bg-[#0e0c0a] text-white border border-[#2b1f15] hover:border-[#d4af37]/50 hover:bg-[#1c140e]"
                              }`}
                            >
                              {slot.formattedTime}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Tarde */}
                  {afternoonSlots.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#d4af37] block mb-2">
                        Período da Tarde & Noite
                      </span>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                        {afternoonSlots.map((slot) => {
                          const isSelected = selectedTime === slot.time;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setSelectedTime(slot.time)}
                              className={`py-2 px-2 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                                !slot.available
                                  ? "bg-[#100d0b] text-[#4d3c30] border border-[#211710] cursor-not-allowed line-through opacity-60"
                                  : isSelected
                                  ? "bg-[#d4af37] text-[#0d0d0e] border border-[#d4af37] shadow-md shadow-[#d4af37]/20"
                                  : "bg-[#0e0c0a] text-white border border-[#2b1f15] hover:border-[#d4af37]/50 hover:bg-[#1c140e]"
                              }`}
                            >
                              {slot.formattedTime}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* ETAPA 4: SEUS DADOS & CONFIRMAÇÃO */}
            <section className="bg-[#14100c] border border-[#3d2c1e] rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[#2b1e14]">
                <div className="w-7 h-7 rounded-full bg-[#d4af37] text-[#0d0d0e] font-black text-xs flex items-center justify-center font-oswald">
                  04
                </div>
                <div>
                  <h3 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wide text-white">
                    Identificação & Confirmação Instantânea
                  </h3>
                  <p className="text-xs text-[#a3968a]">
                    Sem cadastro, sem e-mails e sem burocracia. Apenas nome e WhatsApp.
                  </p>
                </div>
              </div>

              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nome */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#c4b5a5] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#d4af37]" />
                      Seu Nome Completo
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: David Silva"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full bg-[#0a0a0b] border border-[#382618] rounded-xl px-4 py-3 text-sm text-white placeholder-[#544336] focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] transition-all"
                    />
                  </div>

                  {/* WhatsApp */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#c4b5a5] flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#d4af37]" />
                      WhatsApp com DDD
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="(11) 98765-4321"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(maskPhone(e.target.value))}
                      className="w-full bg-[#0a0a0b] border border-[#382618] rounded-xl px-4 py-3 text-sm text-white placeholder-[#544336] focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] transition-all"
                    />
                  </div>
                </div>

                {/* Observações Opcionais */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#c4b5a5] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                    Algum detalhe ou preferência? (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Barba desenhada bem alinhada, degradê navalhado na zero..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-[#0a0a0b] border border-[#382618] rounded-xl px-4 py-3 text-sm text-white placeholder-[#544336] focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] transition-all"
                  />
                </div>

                {/* Resumo da Escolha */}
                <div className="bg-[#0b0908] p-3.5 rounded-xl border border-[#2b1f15] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="text-[#8a796b] block">Serviço Selecionado:</span>
                    <strong className="text-white text-sm">
                      {selectedService?.name || "Nenhum"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#8a796b] block">Data & Horário:</span>
                    <strong className="text-[#d4af37] text-sm">
                      {formatDateToBR(selectedDate)} às {selectedTime || "--:--"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#8a796b] block">Valor Total:</span>
                    <strong className="text-white text-base">
                      {selectedService ? formatCurrency(selectedService.price) : "R$ 0,00"}
                    </strong>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 px-3 py-2 text-xs text-[#a3968a] leading-relaxed bg-[#140e0a] rounded-lg border border-[#2d1e14]">
                  <ShieldCheck className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                  <span>
                    Seus dados são utilizados exclusivamente para confirmar e gerenciar este agendamento.{" "}
                    <Link href="/privacidade" className="text-[#d4af37] hover:underline font-medium">
                      Saiba mais (LGPD)
                    </Link>
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-3.5 px-6 rounded-xl font-bold tracking-wide text-base transition-all duration-150 active:scale-[0.985] flex items-center justify-center gap-2.5 shadow-xl cursor-pointer ${
                    submitting
                      ? "bg-[#241a12] text-[#6e5644] border border-[#3d2c1e] cursor-not-allowed"
                      : !selectedTime
                      ? "bg-[#22160d] text-[#d4af37] border border-[#4a3625] hover:bg-[#2d1e14]"
                      : "bg-[#d4af37] hover:bg-[#e2c158] text-[#0d0d0e] border border-[#d4af37]"
                  }`}
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Confirmando reserva...</span>
                    </>
                  ) : (
                    <span>
                      {selectedTime
                        ? "Confirmar Agendamento na Bancada"
                        : "Selecione um horário no Passo 03 acima"}
                    </span>
                  )}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>

      {/* Standalone Footer */}
      {!isEmbedded && (
        <footer className="border-t border-[#36271a] bg-[#0c0a08] py-8 text-center text-xs text-[#a89785] mt-16">
          <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>© {new Date().getFullYear()} Barbearia Guga — Cortes Masculinos & Atendimento com Hora Marcada.</p>
            <div className="flex items-center gap-5">
              <Link href="/privacidade" className="hover:text-[#f5c542] transition-colors">
                Privacidade & LGPD
              </Link>
              <Link href="/admin/login" className="hover:text-[#f5c542] transition-colors font-oswald uppercase text-xs font-bold">
                Área do Barbeiro
              </Link>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
