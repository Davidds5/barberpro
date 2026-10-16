import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getHoursDifference, getZonedTimeParts } from "@/lib/timezone";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  if (!code) {
    return NextResponse.json({ error: "Código não fornecido" }, { status: 400 });
  }

  // Rate Limiting por IP: máx 30 consultas por minuto
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`booking-query:ip:${clientIp}`, 30, 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Muitas consultas simultâneas. Aguarde alguns segundos." },
      { status: 429 }
    );
  }

  const booking = await db.booking.findUnique({
    where: { cancellationCode: code },
    include: {
      service: {
        select: { name: true, duration: true, price: true },
      },
      barber: {
        select: { name: true, phone: true, minCancelHours: true, timezone: true },
      },
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
  }

  const timeZone = booking.barber.timezone || "America/Sao_Paulo";
  const startParts = getZonedTimeParts(booking.startTime, timeZone);
  const hoursUntilStart = getHoursDifference(booking.startTime, new Date());
  
  // Tolerância de Arrependimento Imediato: Se criou há menos de 15 minutos, pode cancelar mesmo em cima da hora
  const minutesSinceCreation = (Date.now() - booking.createdAt.getTime()) / (1000 * 60);
  const isWithinGracePeriod = minutesSinceCreation <= 15;
  const canCancel = booking.status === "CONFIRMED" && (hoursUntilStart >= booking.barber.minCancelHours || isWithinGracePeriod);

  const cleanPhone = (booking.barber.phone || "").replace(/\D/g, "");
  const phoneWithDDI = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;
  const whatsappUrl = `https://wa.me/${phoneWithDDI}?text=${encodeURIComponent(
    `Olá ${booking.barber.name}, preciso falar sobre meu agendamento (${booking.service.name} em ${startParts.dateString} às ${startParts.timeString}).`
  )}`;

  // Expirar o link 24 horas após o término do atendimento
  const isPastExpiry = new Date().getTime() > booking.endTime.getTime() + 24 * 60 * 60 * 1000;
  if (isPastExpiry) {
    return NextResponse.json(
      { error: "Este link expirou pois o atendimento já ocorreu." },
      { status: 410 }
    );
  }

  // Mascarar o nome do cliente para privacidade LGPD (ex: "David S.")
  const nameParts = booking.clientName.trim().split(" ");
  const maskedName =
    nameParts.length > 1
      ? `${nameParts[0]} ${nameParts[1].charAt(0)}.`
      : nameParts[0];

  return NextResponse.json({
    booking: {
      id: booking.id,
      clientName: maskedName,
      serviceName: booking.service.name,
      price: booking.service.price,
      duration: booking.service.duration,
      date: startParts.dateString,
      time: startParts.timeString,
      status: booking.status,
      cancellationCode: booking.cancellationCode,
    },
    barber: {
      name: booking.barber.name,
      phone: booking.barber.phone,
      minCancelHours: booking.barber.minCancelHours,
      whatsappUrl,
    },
    policy: {
      canCancel,
      isWithinGracePeriod,
      hoursUntilStart: Math.max(0, Math.round(hoursUntilStart * 10) / 10),
      minCancelHours: booking.barber.minCancelHours,
    },
  });
}
