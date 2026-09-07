/**
 * Módulo Profundo: ScheduleEngine
 * Responsável pelo cálculo matemático e temporal dos horários disponíveis.
 * 
 * Regras implementadas:
 * 1. Respeito ao horário de funcionamento do dia (início e término).
 * 2. Bloqueio completo se a data for dia de folga ou estiver na tabela DateBlock.
 * 3. Prevenção absoluta de sobreposição (overlap / double-booking).
 * 4. Suporte a intervalo configurável entre atendimentos (bufferMinutes).
 * 5. Fuso horário fixo (America/Sao_Paulo) para identificação do dia atual e horários passados.
 * 6. Validação se a duração do serviço cabe integralmente no expediente.
 * 7. Descarte de reservas pendentes abandonadas/expiradas (> 5 min).
 */

import { getZonedTimeParts, getCurrentDayMinutes, DEFAULT_TIMEZONE } from "./timezone";

export interface ScheduleSlot {
  time: string; // "09:00"
  formattedTime: string; // "09:00"
  available: boolean;
  reason?: "past" | "booked" | "insufficient_time";
}

export interface ExistingBookingSlot {
  startTime: Date;
  endTime: Date;
  status?: string; // CONFIRMED | PENDING | CANCELLED | COMPLETED
  createdAt?: Date;
  expiresAt?: Date | null;
}

export interface CalculateSlotsParams {
  /** Data no formato YYYY-MM-DD */
  dateString: string;
  /** Duração do serviço em minutos (ex: 30, 45, 60) */
  serviceDuration: number;
  /** Intervalo entre atendimentos em minutos (ex: 0, 5, 10, 15 min) */
  bufferMinutes?: number;
  /** Horário de funcionamento do dia. Se nulo ou dia inativo, o dia está fechado */
  workHours?: {
    startTime: string; // "09:00"
    endTime: string;   // "19:00"
    isActive: boolean;
  } | null;
  /** Lista de agendamentos já existentes no dia */
  existingBookings: ExistingBookingSlot[];
  /** Se o dia possui um bloqueio pontual (feriado, folga manual) */
  isDateBlocked?: boolean;
  /** Intervalo entre cada slot de agendamento na grade em minutos (padrão: 30) */
  slotIntervalMinutes?: number;
  /** Data/Hora de referência para cálculo do que já passou (injetável para testes puros) */
  nowReference?: Date;
  /** Timezone do estabelecimento (padrão: America/Sao_Paulo) */
  timeZone?: string;
}

/**
 * Converte "HH:mm" para minutos totais desde a meia-noite (00:00 -> 0, 09:30 -> 570)
 */
export function timeStringToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * Converte minutos totais de volta para o formato "HH:mm"
 */
export function minutesToTimeString(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

/**
 * Verifica se dois intervalos de tempo se sobrepõem: [startA, endA) e [startB, endB)
 */
export function checkOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number
): boolean {
  return Math.max(startA, startB) < Math.min(endA, endB);
}

/**
 * Calcula os slots de horários e sua disponibilidade para uma data e serviço
 */
export function calculateAvailableSlots(params: CalculateSlotsParams): ScheduleSlot[] {
  const {
    dateString,
    serviceDuration,
    bufferMinutes = 0,
    workHours,
    existingBookings,
    isDateBlocked = false,
    slotIntervalMinutes = 30,
    nowReference = new Date(),
    timeZone = DEFAULT_TIMEZONE,
  } = params;

  // 1. Se a data estiver explicitamente bloqueada ou o barbeiro não atende no dia
  if (isDateBlocked || !workHours || !workHours.isActive) {
    return [];
  }

  const dayStartMinutes = timeStringToMinutes(workHours.startTime);
  const dayEndMinutes = timeStringToMinutes(workHours.endTime);

  // 2. Filtrar e mapear agendamentos existentes:
  // - Ignorar cancelados
  // - Ignorar reservas PENDING expiradas (> 5 minutos sem confirmação)
  const activeBookings = existingBookings.filter((b) => {
    if (b.status === "CANCELLED") return false;
    if (b.status === "PENDING") {
      if (b.expiresAt && b.expiresAt.getTime() < nowReference.getTime()) {
        return false;
      }
      if (b.createdAt && nowReference.getTime() - b.createdAt.getTime() > 5 * 60 * 1000) {
        return false;
      }
    }
    return true;
  });

  // Mapear os agendamentos existentes para minutos no fuso de São Paulo
  const mappedBookings = activeBookings.map((b) => {
    const startParts = getZonedTimeParts(b.startTime, timeZone);
    const endParts = getZonedTimeParts(b.endTime, timeZone);

    const bookingStartMinutes = startParts.hours * 60 + startParts.minutes;
    // O agendamento bloqueia até seu término + buffer configurado do barbeiro
    const bookingEndMinutes = endParts.hours * 60 + endParts.minutes + bufferMinutes;

    return {
      start: bookingStartMinutes,
      end: bookingEndMinutes,
    };
  });

  // 3. Checar se a data analisada é "hoje" no fuso da barbearia (America/Sao_Paulo)
  const nowZoned = getZonedTimeParts(nowReference, timeZone);
  const isToday = dateString === nowZoned.dateString;

  // Margem mínima de 15 minutos para novos agendamentos no dia de hoje
  const currentMinutesToday = getCurrentDayMinutes(nowReference, timeZone) + 15;

  const slots: ScheduleSlot[] = [];

  for (
    let currentSlotStart = dayStartMinutes;
    currentSlotStart < dayEndMinutes;
    currentSlotStart += slotIntervalMinutes
  ) {
    // O serviço dura serviceDuration, mas se houver buffer, o próximo cliente precisa esperar o buffer terminar
    const currentServiceEnd = currentSlotStart + serviceDuration;
    const currentSlotTotalEnd = currentServiceEnd + bufferMinutes;
    const timeStr = minutesToTimeString(currentSlotStart);

    // Regra A: O atendimento em si precisa terminar antes ou no horário limite do expediente
    if (currentServiceEnd > dayEndMinutes) {
      slots.push({
        time: timeStr,
        formattedTime: timeStr,
        available: false,
        reason: "insufficient_time",
      });
      continue;
    }

    // Regra B: Se for hoje e o horário já passou
    if (isToday && currentSlotStart <= currentMinutesToday) {
      slots.push({
        time: timeStr,
        formattedTime: timeStr,
        available: false,
        reason: "past",
      });
      continue;
    }

    // Regra C: Verifica colisão com agendamentos existentes (considerando buffer)
    const hasCollision = mappedBookings.some((booking) =>
      checkOverlap(currentSlotStart, currentSlotTotalEnd, booking.start, booking.end)
    );

    if (hasCollision) {
      slots.push({
        time: timeStr,
        formattedTime: timeStr,
        available: false,
        reason: "booked",
      });
    } else {
      slots.push({
        time: timeStr,
        formattedTime: timeStr,
        available: true,
      });
    }
  }

  return slots;
}
