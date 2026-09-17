"use client";

import { useState, useEffect, useMemo } from "react";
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
} from "lucide-react";
import BarberEmblem from "@/components/BarberEmblem";
import {
  MustacheIcon,
  RazorIcon,
  ShearsIcon,
  BeardBrushIcon,
  ClipperIcon,
} from "@/components/BarberIcons";
import { formatCurrency, maskPhone, formatDateToBR } from "@/lib/utils";

interface Service {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number;
}

interface TimeSlot {
  time: string;
  formattedTime: string;
  available: boolean;
  reason?: "past" | "booked" | "insufficient_time";
}

interface BarberInfo {
  id: string;
  name: string;
  phone: string | null;
}

// Serviços iniciais reais para renderização instantânea sem telas vazias ou pretas
const INITIAL_SERVICES: Service[] = [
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

// Função para gerar os próximos 14 dias de forma síncrona (evita tela em branco no SSR/hidratação)
function generateUpcomingDays(count = 14) {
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

export default function BookingPage() {
  const [barber, setBarber] = useState<BarberInfo | null>({
    id: "cbef7249-f9b2-45a7-b115-3ab2c0322878",
    name: "Wesley",
    phone: "11999998888",
  });
  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);
  const [selectedService, setSelectedService] = useState<Service | null>(INITIAL_SERVICES[0]);

  // Header scroll state
  const [isScrolled, setIsScrolled] = useState(false);

  // Lista dos próximos 14 dias calculada dinamicamente
  const daysList = useMemo(() => generateUpcomingDays(14), []);

  // Data selecionada (YYYY-MM-DD) pré-carregada de imediato
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    // Se hoje for domingo (dia fechado na barbearia), seleciona segunda para exibir horários de imediato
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

  // Auto-dismiss do aviso após 9 segundos
  useEffect(() => {
    if (!errorMessage) return;
    const timer = setTimeout(() => {
      setErrorMessage("");
    }, 9000);
    return () => clearTimeout(timer);
  }, [errorMessage]);

  // Monitorar scroll para compactar o header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
          // Auto-seleciona o primeiro horário livre para não travar o fluxo do cliente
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

  const scrollToBookingFlow = (service?: Service) => {
    if (service) setSelectedService(service);
    const element = document.getElementById("fluxo-agendamento");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const morningSlots = slots.filter((s) => parseInt(s.time.split(":")[0], 10) < 12);
  const afternoonSlots = slots.filter((s) => parseInt(s.time.split(":")[0], 10) >= 12);

  // Helper de ícone personalizado por serviço
  const getServiceIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("barba") && !lower.includes("corte")) {
      return <BeardBrushIcon className="w-6 h-6 text-[#f5c542]" />;
    }
    if (lower.includes("combo") || (lower.includes("cabelo") && lower.includes("barba"))) {
      return <MustacheIcon className="w-6 h-6 text-[#f5c542]" />;
    }
    if (lower.includes("navalha") || lower.includes("pezinho") || lower.includes("acabamento") || lower.includes("sobrancelha")) {
      return <RazorIcon className="w-6 h-6 text-[#f5c542]" />;
    }
    if (lower.includes("máquina") || lower.includes("maquina") || lower.includes("pigmenta")) {
      return <ClipperIcon className="w-6 h-6 text-[#f5c542]" />;
    }
    return <ShearsIcon className="w-6 h-6 text-[#f5c542]" />;
  };

  return (
    <div className="min-h-screen bg-[#0d0d0e] text-[#f5ede0] flex flex-col relative selection:bg-[#d4af37] selection:text-[#0a0a0b]">
      {/* NOTIFICAÇÃO FLUTUANTE DE ALTO IMPACTO (TOAST / BANNER NO TOPO) */}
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

      {/* Friso Clássico Superior de Madeira Nobre e Ouro Velho */}
      <div className="h-2 w-full vintage-trim"></div>

      {/* Header Fixo de Alto Contraste */}
      <header
        className={`sticky top-0 z-50 transition-all duration-200 border-b ${
          isScrolled
            ? "bg-[#110f0d]/95 backdrop-blur-md shadow-2xl border-[#4a3625] py-2.5"
            : "bg-[#110f0d] border-[#36271a] py-3.5"
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarberEmblem size={isScrolled ? 38 : 46} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-condensed text-2xl sm:text-3xl font-black tracking-wider text-white uppercase leading-none">
                  {barber?.name || "Wesley"}
                </span>
                <span className="hidden sm:inline-block text-[10px] font-oswald tracking-widest px-2 py-0.5 border border-[#8a652a] bg-[#24170e] text-[#f5c542] uppercase rounded font-bold">
                  EST. 2024
                </span>
              </div>
              <p className="text-xs text-[#c4b5a5] font-serif-vintage italic mt-0.5">
                Cortes Masculinos & Atendimento com Hora Marcada
              </p>
            </div>
          </div>

          <Link
            href="/admin/login"
            className="flex items-center gap-1.5 text-xs text-[#f5c542] hover:text-white transition-colors py-2 px-3.5 rounded-lg border border-[#8a652a] bg-[#22160d] hover:bg-[#332013] font-bold shadow-md"
          >
            <ShieldCheck className="w-4 h-4 text-[#f5c542]" />
            <span className="font-oswald tracking-wider uppercase text-xs">Área do Barbeiro</span>
          </Link>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8">
        {/* TELA DE SUCESSO: TICKET DE AGENDAMENTO CLÁSSICO */}
        {bookingSuccess ? (
          <div className="max-w-md mx-auto my-6 bg-[#16120e] border-2 border-[#d4af37] rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden animate-vintage-fade">
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-[#26190f] border-2 border-[#f5c542] text-[#f5c542] rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="text-xs font-condensed tracking-widest text-[#f5c542] uppercase block mb-1 font-bold">
                Reserva Confirmada com Sucesso
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-serif-vintage text-white tracking-wide">
                Cadeira Garantida!
              </h2>
              <p className="text-xs text-[#c4b5a5] mt-1">
                Seu horário está reservado com exclusividade na nossa bancada.
              </p>
            </div>

            {/* Resumo do Ticket Retrô */}
            <div className="bg-[#0f0d0b] rounded-xl p-5 border border-[#4a3625] mb-5 space-y-3 relative shadow-inner">
              <div className="flex justify-between items-center text-sm border-b border-[#2d2116] pb-2.5">
                <span className="text-[#c4b5a5]">Cliente</span>
                <span className="font-bold text-white text-base">{bookingSuccess.clientName}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-[#2d2116] pb-2.5">
                <span className="text-[#c4b5a5]">Serviço</span>
                <span className="font-bold text-[#f5c542] text-base">{bookingSuccess.serviceName}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-[#2d2116] pb-2.5">
                <span className="text-[#c4b5a5]">Data Marcada</span>
                <span className="font-bold text-white text-base">{bookingSuccess.date}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-[#2d2116] pb-2.5">
                <span className="text-[#c4b5a5]">Horário</span>
                <span className="font-extrabold text-[#f5c542] text-lg">{bookingSuccess.time}</span>
              </div>
              <div className="flex justify-between items-center text-sm pt-0.5">
                <span className="text-[#c4b5a5]">Valor no Local</span>
                <span className="font-extrabold text-[#f5c542] text-lg">{bookingSuccess.price}</span>
              </div>
            </div>

            {/* Aviso de cancelamento / remarcação */}
            <div className="p-4 rounded-xl bg-[#22160d] border border-[#6b4e2a] text-xs text-[#c4b5a5] space-y-1.5 mb-5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Cancelamento Online</span>
                <Link
                  href={`/cancelar/${bookingSuccess.cancellationCode}`}
                  className="text-[#f5c542] hover:underline font-bold"
                >
                  Cancelar Reserva
                </Link>
              </div>
              <p className="text-[11px] text-[#a89785] leading-relaxed">
                Precisa mudar o horário? Cancele e agende de novo pelo site, ou fale direto com o barbeiro.
              </p>
            </div>

            {/* Botão de WhatsApp */}
            <a
              href={bookingSuccess.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-4 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-black font-extrabold text-sm uppercase tracking-wider transition-all shadow-xl active:scale-[0.98] mb-3"
            >
              <MessageSquare className="w-5 h-5 fill-black" />
              <span>Notificar Barbeiro no WhatsApp</span>
            </a>

            <button
              onClick={handleResetBooking}
              className="w-full py-2.5 px-4 text-xs font-semibold text-[#c4b5a5] hover:text-white transition-colors"
            >
              Fazer novo agendamento
            </button>
          </div>
        ) : (
          /* FLUXO PRINCIPAL: HERO ESTILO TEMPLATE DE BARBEARIA + AGENDAMENTO */
          <div className="space-y-10">
            {/* HERO COM FOTO REAL CLARAMENTE VISÍVEL, WORDMARK CONDENSADO E LISTA DE PREÇOS */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-[#5a422d] shadow-2xl bg-[#120f0c] animate-vintage-fade">
              {/* Foto Real de Fundo: Barbeiro em atendimento com tesoura e pente (ILUMINAÇÃO CLARA) */}
              <div className="absolute inset-0 z-0">
                <Image
                  src="/images/barber-action.jpg"
                  alt="Barbeiro profissional atendendo na barbearia clássica"
                  fill
                  priority
                  className="object-cover object-center filter brightness-[0.72] contrast-[1.08]"
                />
                {/* Degradê sutil para destacar os textos mantendo a foto 100% nítida */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#110e0b] via-[#110e0b]/75 to-[#110e0b]/40" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#110e0b]/85 via-[#110e0b]/55 to-transparent" />
              </div>

              {/* Borda interna artesanal em ouro velho */}
              <div className="absolute inset-2 border border-[#d4af37]/30 pointer-events-none rounded-xl" />

              {/* Conteúdo do Hero */}
              <div className="relative z-10 p-5 sm:p-8 md:p-10 space-y-6">
                {/* Faixa superior do Hero: Badges de alto contraste */}
                <div className="flex items-center justify-between flex-wrap gap-2.5">
                  {/* Badge "OPEN DOOR" de alto contraste dourado */}
                  <div className="inline-flex items-center gap-2 bg-[#f5c542] text-black font-condensed font-black px-3.5 py-1 text-xs sm:text-sm tracking-widest uppercase rounded shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-black animate-ping" />
                    <span>OPEN DOOR • TER A SÁB 09H–20H</span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-[#f5c542] text-xs font-oswald uppercase tracking-wider bg-[#1c140d]/95 border border-[#8a652a] px-3 py-1 rounded shadow-md font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-[#f5c542]" />
                    <span>Sem Fila • Atendimento Exclusivo</span>
                  </div>
                </div>

                {/* Wordmark condensado e impactante em bloco de alto contraste */}
                <div className="space-y-2">
                  <div className="inline-block bg-black/90 border-l-4 border-[#f5c542] px-4 py-1.5 shadow-2xl">
                    <h2 className="font-condensed text-4xl sm:text-6xl md:text-7xl font-black text-white uppercase tracking-wider leading-none">
                      BARBERSHOP CRAFT
                    </h2>
                  </div>
                  <p className="font-serif-vintage italic text-base sm:text-lg text-[#f7e0b5] max-w-xl pl-1 font-medium text-shadow">
                    Estilo, precisão e o melhor corte para o seu dia a dia.
                  </p>
                </div>

                {/* Tabela de Preços Direta no Hero (estilo Menu Board de Barbearia Americana) */}
                <div className="bg-[#14100c]/95 backdrop-blur-md rounded-xl p-4 sm:p-5 border border-[#5a422d] space-y-3 max-w-xl shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#36271a] pb-2 mb-1">
                    <span className="font-condensed text-sm sm:text-base text-[#f5c542] uppercase tracking-wider font-bold">
                      TABELA DE SERVIÇOS NA BANCADA
                    </span>
                    <span className="text-xs text-[#c4b5a5] font-oswald uppercase">
                      Clique no serviço para agendar
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {services.slice(0, 4).map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => scrollToBookingFlow(svc)}
                        className="w-full flex items-center justify-between text-left group hover:text-[#f5c542] transition-colors py-0.5 cursor-pointer"
                      >
                        <span className="font-oswald font-bold text-sm sm:text-base text-white group-hover:text-[#f5c542] uppercase tracking-wide">
                          {svc.name}
                        </span>
                        {/* Linha pontilhada conectando nome ao preço */}
                        <span className="flex-1 mx-3 border-b-2 border-dotted border-[#8a652a]/50 group-hover:border-[#f5c542] transition-colors"></span>
                        <span className="font-serif-vintage font-extrabold text-base sm:text-lg text-[#f5c542] shrink-0">
                          {formatCurrency(svc.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* CTA em bloco cheio de largura total / quase total */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToBookingFlow()}
                    className="w-full sm:w-auto min-w-[300px] py-4 px-8 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#f7d98b] to-[#c59b27] hover:brightness-110 active:scale-[0.985] text-black font-condensed font-black text-lg sm:text-xl uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 border-2 border-[#f7d98b] transition-all duration-150 cursor-pointer"
                  >
                    <span>RESERVAR HORÁRIO NA CADEIRA</span>
                    <ChevronRight className="w-6 h-6 text-black" />
                  </button>
                </div>

                {/* Bloco de Endereço / Contato Presencial */}
                <div className="pt-3 border-t border-[#36271a] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#d4c7b8]">
                  <div className="flex items-center gap-2 font-medium">
                    <MapPin className="w-4 h-4 text-[#f5c542] shrink-0" />
                    <span>Atendimento: Av. Principal, 1000 - Centro, São Paulo - SP</span>
                  </div>
                  <div className="flex items-center gap-2 font-medium">
                    <Phone className="w-4 h-4 text-[#f5c542] shrink-0" />
                    <span>WhatsApp do Barbeiro: {barber?.phone ? maskPhone(barber.phone) : "(11) 99999-8888"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* FLUXO PASSO A PASSO COM ALTO CONTRASTE */}
            <div id="fluxo-agendamento" className="space-y-10 pt-4">
              {/* PASSO 1: ESCOLHER SERVIÇO */}
              <section className="space-y-4 animate-vintage-fade">
                <div className="relative flex items-center justify-between pb-1 border-b border-[#36271a]">
                  <div className="flex items-baseline gap-3">
                    <span className="step-watermark text-4xl sm:text-5xl text-[#d4af37]/35 font-black">01</span>
                    <div>
                      <h3 className="font-condensed text-2xl sm:text-3xl font-black text-white tracking-wider uppercase">
                        Escolha o Serviço
                      </h3>
                      <p className="text-xs text-[#c4b5a5] font-oswald uppercase tracking-wide">
                        Selecione o corte ou procedimento na bancada
                      </p>
                    </div>
                  </div>

                  {selectedService && (
                    <span className="text-xs sm:text-sm text-[#f5c542] font-bold border border-[#8a652a] px-3 py-1 rounded bg-[#22160d]">
                      {selectedService.name}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {services.map((svc) => {
                    const isSelected = selectedService?.id === svc.id;
                    return (
                      <div
                        key={svc.id}
                        onClick={() => setSelectedService(svc)}
                        className={`p-5 rounded-xl cursor-pointer transition-all duration-200 text-left flex flex-col justify-between relative shadow-lg ${
                          isSelected
                            ? "bg-[#251a11] border-2 border-[#f5c542] shadow-2xl shadow-black ring-2 ring-[#f5c542]/20"
                            : "bg-[#18130f] border border-[#4a3625] hover:border-[#8a652a] hover:bg-[#201813]"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 rounded-lg bg-[#0e0b08] border border-[#5a422d] shrink-0">
                                {getServiceIcon(svc.name)}
                              </div>
                              <h4 className="font-oswald font-bold text-white text-base sm:text-lg leading-snug uppercase tracking-wide">
                                {svc.name}
                              </h4>
                            </div>
                            <span className="text-[#f5c542] font-extrabold text-lg sm:text-xl shrink-0 font-serif-vintage">
                              {formatCurrency(svc.price)}
                            </span>
                          </div>

                          {svc.description && (
                            <p className="text-xs sm:text-sm text-[#d4c7b8] line-clamp-2 my-2.5 pl-0.5 leading-relaxed">
                              {svc.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-xs pt-3 border-t border-[#36271a] mt-2.5 text-[#a89785]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                            <Clock className="w-4 h-4 text-[#f5c542]" />
                            {svc.duration} minutos
                          </span>
                          <span
                            className={`text-xs font-condensed font-black uppercase tracking-wider px-3 py-1 rounded ${
                              isSelected
                                ? "bg-[#f5c542] text-black"
                                : "text-[#f5c542] bg-[#22160d] border border-[#685023]"
                            }`}
                          >
                            {isSelected ? "SELECIONADO ✓" : "SELECIONAR"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* PASSO 2: ESCOLHER DATA */}
              <section className="space-y-4 animate-vintage-fade">
                <div className="relative flex items-center justify-between pb-1 border-b border-[#36271a]">
                  <div className="flex items-baseline gap-3">
                    <span className="step-watermark text-4xl sm:text-5xl text-[#d4af37]/35 font-black">02</span>
                    <div>
                      <h3 className="font-condensed text-2xl sm:text-3xl font-black text-white tracking-wider uppercase">
                        Escolha o Dia
                      </h3>
                      <p className="text-xs text-[#c4b5a5] font-oswald uppercase tracking-wide">
                        Disponibilidade nos próximos 14 dias
                      </p>
                    </div>
                  </div>
                </div>

                {/* Carrossel de datas com placas em madeira e couro de alto contraste */}
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
                  {daysList.map((item) => {
                    const isSelected = selectedDate === item.dateStr;
                    return (
                      <button
                        key={item.dateStr}
                        type="button"
                        onClick={() => setSelectedDate(item.dateStr)}
                        className={`snap-start shrink-0 flex flex-col items-center justify-center py-3.5 px-4 rounded-xl border transition-all min-w-[85px] cursor-pointer ${
                          isSelected
                            ? "bg-gradient-to-b from-[#d4af37] to-[#aa7c11] text-black border-2 border-[#f7d98b] font-black shadow-2xl scale-105"
                            : "bg-[#18130f] border border-[#4a3625] text-[#d4c7b8] hover:text-white hover:border-[#8a652a] hover:bg-[#22160d]"
                        }`}
                      >
                        <span
                          className={`text-xs uppercase font-condensed font-bold tracking-wider ${
                            isSelected ? "text-black" : "text-[#f5c542]"
                          }`}
                        >
                          {item.weekday}
                        </span>
                        <span className="text-2xl font-black mt-0.5 font-condensed">
                          {item.dayNumber.split("/")[0]}
                        </span>
                        <span
                          className={`text-xs font-oswald font-semibold ${
                            isSelected ? "text-black/80" : "text-[#a89785]"
                          }`}
                        >
                          {item.dayNumber.split("/")[1]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* PASSO 3: HORÁRIOS LIVRES */}
              <section id="passo-horarios" className="space-y-4 animate-vintage-fade">
                <div className="relative flex items-center justify-between pb-1 border-b border-[#36271a]">
                  <div className="flex items-baseline gap-3">
                    <span className="step-watermark text-4xl sm:text-5xl text-[#d4af37]/35 font-black">03</span>
                    <div>
                      <h3 className="font-condensed text-2xl sm:text-3xl font-black text-white tracking-wider uppercase">
                        Horários Disponíveis
                      </h3>
                      <p className="text-xs text-[#c4b5a5] font-oswald uppercase tracking-wide">
                        Vagas calculadas em tempo real na agenda do barbeiro
                      </p>
                    </div>
                  </div>

                  {selectedTime && (
                    <span className="text-xs sm:text-sm text-[#f5c542] font-bold font-oswald border border-[#8a652a] px-3 py-1 rounded bg-[#22160d]">
                      Horário: {selectedTime}
                    </span>
                  )}
                </div>

                {loadingSlots ? (
                  <div className="flex items-center justify-center py-12 text-[#f5c542] text-sm gap-2">
                    <div className="w-5 h-5 border-2 border-[#f5c542] border-t-transparent rounded-full animate-spin"></div>
                    <span>Consultando horários livres...</span>
                  </div>
                ) : slots.length === 0 ? (
                  <div className="bg-[#18130f] border border-[#4a3625] rounded-xl p-8 text-center text-[#c4b5a5] text-sm">
                    <CalendarIcon className="w-10 h-10 mx-auto mb-2 text-[#8a652a]" />
                    <p className="font-bold text-white text-base sm:text-lg font-condensed tracking-wide uppercase">
                      Nenhum horário livre nesta data
                    </p>
                    <p className="text-xs sm:text-sm text-[#a89785] mt-1">
                      Barbearia com agenda fechada ou horários esgotados. Selecione outro dia no carrossel acima.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const currentIndex = daysList.findIndex((d) => d.dateStr === selectedDate);
                        if (currentIndex !== -1 && currentIndex + 1 < daysList.length) {
                          setSelectedDate(daysList[currentIndex + 1].dateStr);
                        } else if (daysList.length > 1) {
                          setSelectedDate(daysList[1].dateStr);
                        }
                      }}
                      className="mt-4 inline-flex items-center gap-2 bg-[#f5c542] hover:bg-[#e0b034] text-black font-condensed font-bold uppercase text-xs tracking-wider px-4 py-2.5 rounded-lg transition-all shadow-md cursor-pointer"
                    >
                      <CalendarIcon className="w-4 h-4 text-black" />
                      <span>Ver Próximo Dia Disponível</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5 bg-[#18130f] border border-[#4a3625] rounded-xl p-5 sm:p-6 shadow-xl">
                    {/* Manhã */}
                    {morningSlots.length > 0 && (
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#f5c542] uppercase tracking-widest mb-3 flex items-center gap-2 font-oswald">
                          <Clock className="w-4 h-4 text-[#f5c542]" /> Período da Manhã
                        </h4>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                          {morningSlots.map((slot) => {
                            const isSelected = selectedTime === slot.time;
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled={!slot.available}
                                onClick={() => setSelectedTime(slot.time)}
                                className={`py-3 px-2 rounded-lg text-sm font-bold border transition-all cursor-pointer ${
                                  !slot.available
                                    ? "bg-[#100d0a] border-[#241a12] text-[#5a4635] cursor-not-allowed line-through opacity-50"
                                    : isSelected
                                    ? "bg-[#f5c542] text-black border-2 border-[#f7d98b] font-black shadow-lg scale-105"
                                    : "bg-[#221912] border-[#4a3625] text-white hover:border-[#d4af37] hover:bg-[#2d2118]"
                                }`}
                              >
                                {slot.formattedTime}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Tarde e Noite */}
                    {afternoonSlots.length > 0 && (
                      <div className={morningSlots.length > 0 ? "pt-5 border-t border-[#36271a]" : ""}>
                        <h4 className="text-xs sm:text-sm font-bold text-[#f5c542] uppercase tracking-widest mb-3 flex items-center gap-2 font-oswald">
                          <Clock className="w-4 h-4 text-[#f5c542]" /> Período da Tarde & Noite
                        </h4>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                          {afternoonSlots.map((slot) => {
                            const isSelected = selectedTime === slot.time;
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled={!slot.available}
                                onClick={() => setSelectedTime(slot.time)}
                                className={`py-3 px-2 rounded-lg text-sm font-bold border transition-all cursor-pointer ${
                                  !slot.available
                                    ? "bg-[#100d0a] border-[#241a12] text-[#5a4635] cursor-not-allowed line-through opacity-50"
                                    : isSelected
                                    ? "bg-[#f5c542] text-black border-2 border-[#f7d98b] font-black shadow-lg scale-105"
                                    : "bg-[#221912] border-[#4a3625] text-white hover:border-[#d4af37] hover:bg-[#2d2118]"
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

              {/* PASSO 4: IDENTIFICAÇÃO E FINALIZAÇÃO */}
              <section className="space-y-4 animate-vintage-fade">
                <div className="relative flex items-center justify-between pb-1 border-b border-[#36271a]">
                  <div className="flex items-baseline gap-3">
                    <span className="step-watermark text-4xl sm:text-5xl text-[#d4af37]/35 font-black">04</span>
                    <div>
                      <h3 className="font-condensed text-2xl sm:text-3xl font-black text-white tracking-wider uppercase">
                        Seus Dados
                      </h3>
                      <p className="text-xs text-[#c4b5a5] font-oswald uppercase tracking-wide">
                        Confirmação com envio do comprovante para seu WhatsApp
                      </p>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={handleBookingSubmit}
                  className="bg-[#18130f] border border-[#4a3625] rounded-xl p-5 sm:p-7 space-y-5 shadow-xl"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#f5c542] mb-2 font-oswald">
                        Nome Completo *
                      </label>
                      <div className="relative">
                        <User className="w-5 h-5 text-[#8a652a] absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Ex: David Silva"
                          className="w-full bg-[#120f0c] border border-[#4a3625] rounded-lg pl-11 pr-4 py-3 text-base text-white placeholder-[#7a6858] focus:outline-none focus:border-[#f5c542] transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#f5c542] mb-2 font-oswald">
                        WhatsApp com DDD *
                      </label>
                      <div className="relative">
                        <Phone className="w-5 h-5 text-[#8a652a] absolute left-3.5 top-3.5" />
                        <input
                          type="tel"
                          required
                          value={clientPhone}
                          onChange={(e) => setClientPhone(maskPhone(e.target.value))}
                          placeholder="(11) 99999-9999"
                          className="w-full bg-[#120f0c] border border-[#4a3625] rounded-lg pl-11 pr-4 py-3 text-base text-white placeholder-[#7a6858] focus:outline-none focus:border-[#f5c542] transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#f5c542] mb-2 font-oswald">
                      Observação ou Preferência do Corte (Opcional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex: Primeira vez / Gosto de degradê baixo navalhado"
                      className="w-full bg-[#120f0c] border border-[#4a3625] rounded-lg px-4 py-3 text-base text-white placeholder-[#7a6858] focus:outline-none focus:border-[#f5c542] transition-colors"
                    />
                  </div>

                  {/* Resumo Dinâmico estilo Comprovante */}
                  {selectedService && selectedTime && (
                    <div className="p-4 rounded-xl bg-[#22160d] border-2 border-[#8a652a] text-xs sm:text-sm text-white flex flex-wrap items-center justify-between gap-3 shadow-inner">
                      <span className="flex items-center gap-2 text-white font-bold font-oswald uppercase tracking-wide text-base">
                        <ShearsIcon className="w-5 h-5 text-[#f5c542]" /> {selectedService.name}
                      </span>
                      <span className="font-medium text-[#c4b5a5]">
                        {formatDateToBR(selectedDate)} às{" "}
                        <strong className="text-[#f5c542] text-base">{selectedTime}</strong>
                      </span>
                      <span className="font-extrabold text-[#f5c542] text-xl font-serif-vintage">
                        {formatCurrency(selectedService.price)}
                      </span>
                    </div>
                  )}

                  {/* Aviso de Privacidade e Consentimento LGPD */}
                  <div className="flex items-start gap-2.5 px-2 py-1 text-[11px] text-[#a89785] leading-relaxed bg-[#140e0a] rounded-lg border border-[#36271a]">
                    <ShieldCheck className="w-4 h-4 text-[#f5c542] shrink-0 mt-0.5" />
                    <span>
                      Ao confirmar, você autoriza o uso do seu nome e WhatsApp exclusivamente para a gestão e lembretes deste horário. Seus dados estão seguros e nunca serão compartilhados.{" "}
                      <Link href="/privacidade" className="text-[#f5c542] hover:underline font-bold">
                        Saiba mais (LGPD)
                      </Link>
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`w-full py-4 px-6 rounded-xl font-condensed font-black tracking-widest text-lg uppercase transition-all duration-150 active:scale-[0.985] hover:scale-[1.01] flex items-center justify-center gap-3 shadow-2xl cursor-pointer ${
                      submitting
                        ? "bg-[#241a12] text-[#6e5644] border border-[#3d2c1e] cursor-not-allowed"
                        : !selectedTime
                        ? "bg-[#2a1d13] text-[#f5c542] border-2 border-[#8a652a] hover:bg-[#352518]"
                        : "bg-gradient-to-r from-[#d4af37] via-[#f7d98b] to-[#c59b27] hover:brightness-110 text-black border-2 border-[#f7d98b]"
                    }`}
                  >
                    {submitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                        <span>Garantindo Cadeira...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {selectedTime
                            ? "Confirmar Reserva na Cadeira"
                            : "Escolha um Horário Acima para Confirmar"}
                        </span>
                        <ChevronRight className="w-6 h-6" />
                      </>
                    )}
                  </button>
                </form>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Footer com acabamento rústico */}
      <footer className="border-t border-[#36271a] bg-[#0c0a08] py-8 text-center text-xs text-[#a89785] mt-16">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} {barber?.name || "Wesley"} — Cortes Masculinos & Atendimento com Hora Marcada.</p>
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
    </div>
  );
}
