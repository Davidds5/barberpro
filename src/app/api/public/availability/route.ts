import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calculateAvailableSlots } from "@/lib/schedule-engine";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseZonedTimeToUtc, DEFAULT_TIMEZONE } from "@/lib/timezone";

export async function GET(request: NextRequest) {
  try {
    // 1. Rate Limiting por IP: 60 consultas de horários por minuto
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(`avail:ip:${clientIp}`, 60, 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Muitas consultas simultâneas. Por favor, aguarde alguns segundos." },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date"); // YYYY-MM-DD
    const serviceId = searchParams.get("serviceId");

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Data inválida ou não informada" }, { status: 400 });
    }

    if (!serviceId) {
      return NextResponse.json({ error: "Serviço não informado" }, { status: 400 });
    }

    const service = await db.service.findUnique({
      where: { id: serviceId, isActive: true },
      include: { barber: true },
    });

    if (!service) {
      return NextResponse.json({ error: "Serviço não encontrado" }, { status: 404 });
    }

    const barber = service.barber;
    const timeZone = barber.timezone || DEFAULT_TIMEZONE;

    // Calcular o dia da semana considerando a data local enviada (ano, mes-1, dia)
    const [year, month, day] = date.split("-").map(Number);
    const targetDateObj = new Date(year, month - 1, day);
    const weekday = targetDateObj.getDay(); // 0 = Domingo, 1 = Segunda, etc.

    // 1. Obter configuração de horário do dia da semana
    const workHours = await db.availability.findUnique({
      where: {
        barberId_weekday: {
          barberId: barber.id,
          weekday,
        },
      },
    });

    // 2. Verificar se há bloqueio específico para esta data
    const dateBlock = await db.dateBlock.findFirst({
      where: {
        barberId: barber.id,
        date,
      },
    });

    // 3. Buscar agendamentos existentes no dia no fuso de São Paulo
    const startOfDayUtc = parseZonedTimeToUtc(date, "00:00");
    const endOfDayUtc = parseZonedTimeToUtc(date, "23:59");

    const existingBookings = await db.booking.findMany({
      where: {
        barberId: barber.id,
        status: { not: "CANCELLED" },
        startTime: {
          gte: startOfDayUtc,
          lte: endOfDayUtc,
        },
      },
      select: {
        startTime: true,
        endTime: true,
        status: true,
        createdAt: true,
        expiresAt: true,
      },
    });

    // 4. Executar cálculo de slots usando nosso Deep Module puro com bufferMinutes
    const slots = calculateAvailableSlots({
      dateString: date,
      serviceDuration: service.duration,
      bufferMinutes: barber.bufferMinutes || 0,
      workHours: workHours
        ? {
            startTime: workHours.startTime,
            endTime: workHours.endTime,
            isActive: workHours.isActive,
          }
        : null,
      existingBookings,
      isDateBlocked: !!dateBlock,
      slotIntervalMinutes: 30,
      timeZone,
    });

    return NextResponse.json({
      date,
      service: {
        id: service.id,
        name: service.name,
        duration: service.duration,
        bufferMinutes: barber.bufferMinutes || 0,
      },
      isAvailableDay: !!workHours?.isActive && !dateBlock,
      slots,
    });
  } catch (error) {
    console.error("Erro ao calcular disponibilidade:", error);
    return NextResponse.json({ error: "Erro ao consultar disponibilidade" }, { status: 500 });
  }
}
