/**
 * Utilitários de Fuso Horário Fixo (America/Sao_Paulo)
 * 
 * Garante que todos os cálculos de data, horários passados e abertura
 * funcionem de forma idêntica localmente e em servidores de nuvem (Render/Vercel)
 * que rodam com TZ=UTC por padrão.
 */

export const DEFAULT_TIMEZONE = "America/Sao_Paulo";

interface ZonedTimeParts {
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
  dateString: string; // "YYYY-MM-DD"
  timeString: string; // "HH:mm"
}

/**
 * Extrai os componentes de tempo exatos no fuso horário informado (padrão São Paulo)
 */
export function getZonedTimeParts(
  date: Date = new Date(),
  timeZone: string = DEFAULT_TIMEZONE
): ZonedTimeParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") {
      map[p.type] = p.value;
    }
  }

  const year = parseInt(map.year, 10);
  const month = parseInt(map.month, 10);
  const day = parseInt(map.day, 10);
  // Algumas engines podem formatar 24:00 em hour12: false; normalizamos
  let hours = parseInt(map.hour, 10);
  if (hours === 24) hours = 0;
  const minutes = parseInt(map.minute, 10);
  const seconds = parseInt(map.second, 10);

  const dateString = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const timeString = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

  return {
    year,
    month,
    day,
    hours,
    minutes,
    seconds,
    dateString,
    timeString,
  };
}

/**
 * Retorna a data de hoje no formato "YYYY-MM-DD" no fuso horário de São Paulo
 */
export function getTodayDateString(timeZone: string = DEFAULT_TIMEZONE): string {
  return getZonedTimeParts(new Date(), timeZone).dateString;
}

/**
 * Retorna os minutos decorridos do dia atual em São Paulo (0 a 1439)
 */
export function getCurrentDayMinutes(
  referenceDate: Date = new Date(),
  timeZone: string = DEFAULT_TIMEZONE
): number {
  const parts = getZonedTimeParts(referenceDate, timeZone);
  return parts.hours * 60 + parts.minutes;
}

/**
 * Converte data "YYYY-MM-DD" e hora "HH:mm" de São Paulo para um objeto Date UTC absoluto.
 * O fuso de São Paulo (UTC-3) corresponde ao offset fixo de -03:00.
 */
export function parseZonedTimeToUtc(
  dateString: string,
  timeString: string,
  offsetMinutes: number = -180 // UTC-3 (São Paulo)
): Date {
  const [year, month, day] = dateString.split("-").map(Number);
  const [hours, minutes] = timeString.split(":").map(Number);

  // Criamos o UTC com a subtração do offset
  // Exemplo: 09:00 em UTC-3 = 12:00 UTC
  const utcMillis = Date.UTC(year, month - 1, day, hours, minutes, 0) - offsetMinutes * 60 * 1000;
  return new Date(utcMillis);
}

/**
 * Calcula a diferença em horas decimais entre duas datas
 */
export function getHoursDifference(targetDate: Date, baseDate: Date = new Date()): number {
  return (targetDate.getTime() - baseDate.getTime()) / (1000 * 60 * 60);
}
