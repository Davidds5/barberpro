import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { BookingPublicSchema } from "@/lib/validations";
import { parseZonedTimeToUtc, getZonedTimeParts, DEFAULT_TIMEZONE } from "@/lib/timezone";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    // 1. Rate Limiting por IP
    const clientIp = getClientIp(request);
    const ipRateLimit = checkRateLimit(`booking:ip:${clientIp}`, 5, 15 * 60 * 1000);
    if (!ipRateLimit.allowed) {
      return NextResponse.json(
        {
          error: `Muitas tentativas de agendamento a partir deste endereço. Por favor, aguarde ${ipRateLimit.resetSeconds} segundos.`,
        },
        { status: 429 }
      );
    }

    // 2. Validação estrita do payload com Zod (inclui normalização de telefone brasileiro)
    const body = await request.json();
    const parsed = BookingPublicSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados incompletos ou inválidos" },
        { status: 400 }
      );
    }

    const { serviceId, clientName, clientPhone, date, time, notes } = parsed.data;

    // Rate Limiting adicional por número de telefone
    const phoneRateLimit = checkRateLimit(`booking:phone:${clientPhone}`, 4, 15 * 60 * 1000);
    if (!phoneRateLimit.allowed) {
      return NextResponse.json(
        {
          error: `Muitos agendamentos recentes com este número. Aguarde ${phoneRateLimit.resetSeconds} segundos.`,
        },
        { status: 429 }
      );
    }

    // 3. Obter o serviço e o barbeiro com suas configurações de regras de negócio
    const service = await db.service.findUnique({
      where: { id: serviceId, isActive: true },
      include: { barber: true },
    });

    if (!service) {
      return NextResponse.json({ error: "Serviço indisponível ou inexistente" }, { status: 404 });
    }

    const barber = service.barber;
    const timeZone = barber.timezone || DEFAULT_TIMEZONE;

    // 4. Converter data e hora no fuso horário fixo de São Paulo (UTC-3)
    const startTime = parseZonedTimeToUtc(date, time);
    const endTime = new Date(startTime.getTime() + service.duration * 60 * 1000);
    const bufferMinutes = barber.bufferMinutes || 0;
    const endTimeWithBuffer = new Date(endTime.getTime() + bufferMinutes * 60 * 1000);

    // 5. Garantir que não está agendando no passado
    if (startTime.getTime() < Date.now() - 5 * 60 * 1000) {
      return NextResponse.json(
        { error: "Não é possível agendar em horários que já passaram." },
        { status: 400 }
      );
    }

    // 6. Regra Anti-Spam / No-Show: Limitar reservas futuras ativas por telefone
    const maxActive = barber.maxActiveBookingsPerPhone || 2;
    const activeFutureBookings = await db.booking.findMany({
      where: {
        barberId: barber.id,
        clientPhone,
        status: "CONFIRMED",
        startTime: { gte: new Date() },
      },
      select: { startTime: true },
    });

    if (activeFutureBookings.length >= maxActive) {
      const nextBookingParts = getZonedTimeParts(activeFutureBookings[0].startTime, timeZone);
      return NextResponse.json(
        {
          error: `Você já possui ${activeFutureBookings.length} agendamento(s) ativo(s) marcado(s) (próximo: ${nextBookingParts.dateString} às ${nextBookingParts.timeString}). Para agendar outro horário, conclua o atual ou realize o cancelamento.`,
        },
        { status: 400 }
      );
    }

    // 7. Transação Atômica com Isolamento SERIALIZABLE: Elimina condições de corrida e garante anti-spam multi-réplicas
    let transactionError = "";
    let statusCode = 409;

    const result = await db
      .$transaction(
        async (tx) => {
          // 7.1. Validação Atômica Anti-Spam persistente no banco (sobrevive a múltiplas réplicas da Vercel)
          const activeCount = await tx.booking.count({
            where: {
              barberId: barber.id,
              clientPhone,
              status: "CONFIRMED",
              startTime: { gte: new Date() },
            },
          });

          if (activeCount >= maxActive) {
            throw new Error("MAX_ACTIVE_BOOKINGS_REACHED");
          }

          // 7.2. Reverificação atômica de data bloqueada
          const dateBlock = await tx.dateBlock.findFirst({
            where: {
              barberId: barber.id,
              date,
            },
          });

          if (dateBlock) {
            throw new Error("DATE_BLOCKED");
          }

          // 7.3. Reverificação atômica de sobreposição considerando o buffer
          const overlappingBooking = await tx.booking.findFirst({
            where: {
              barberId: barber.id,
              status: "CONFIRMED",
              AND: [
                { startTime: { lt: endTimeWithBuffer } },
                { endTime: { gt: startTime } },
              ],
            },
          });

          if (overlappingBooking) {
            throw new Error("OVERLAP_DETECTED");
          }

          // 7.4. Criar o agendamento seguro
          return tx.booking.create({
            data: {
              barberId: barber.id,
              serviceId: service.id,
              clientName: clientName.trim(),
              clientPhone,
              startTime,
              endTime,
              status: "CONFIRMED",
              notes: notes?.trim() || null,
            },
            include: {
              service: true,
              barber: true,
            },
          });
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          maxWait: 5000,
          timeout: 10000,
        }
      )
      .catch((err: unknown) => {
        const error = err as { message?: string; code?: string };
        if (error.message === "MAX_ACTIVE_BOOKINGS_REACHED") {
          transactionError = `Limite atingido: você já possui ${maxActive} agendamento(s) ativo(s). Conclua ou cancele um agendamento anterior antes de marcar outro.`;
          statusCode = 400;
          return null;
        }
        if (error.message === "DATE_BLOCKED") {
          transactionError = "Esta data não está disponível para novos agendamentos.";
          statusCode = 400;
          return null;
        }
        if (error.message === "OVERLAP_DETECTED" || error.code === "P2034") {
          transactionError = "Desculpe, este horário acabou de ser preenchido por outro cliente. Por favor, escolha outro horário livre.";
          statusCode = 409;
          return null;
        }
        throw err;
      });

    if (!result) {
      return NextResponse.json(
        { error: transactionError || "Não foi possível confirmar o agendamento." },
        { status: statusCode }
      );
    }

    // 8. Montar mensagem formatada do WhatsApp com layout VIP e organizado
    const [year, month, day] = date.split("-");
    const formattedDate = `${day}/${month}/${year}`;
    const formattedPrice = Number(service.price).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    const origin = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin || "https://barberpro-rose.vercel.app";
    const cancelLink = `${origin}/cancelar/${result.cancellationCode}`;

    const formattedClientPhone = clientPhone.length === 11
      ? `(${clientPhone.slice(0, 2)}) ${clientPhone.slice(2, 7)}-${clientPhone.slice(7)}`
      : clientPhone;

    const rawMessage = [
      `✂️ *AGENDAMENTO CONFIRMADO — ${barber.name.toUpperCase()}*`,
      ``,
      `👤 *Cliente:* ${result.clientName}`,
      `📱 *Telefone:* ${formattedClientPhone}`,
      ``,
      `💈 *Serviço:* ${service.name}`,
      `⏱️ *Duração:* ${service.duration} minutos`,
      `💰 *Valor:* ${formattedPrice}`,
      ``,
      `📅 *Data:* ${formattedDate}`,
      `⏰ *Horário:* ${time}h`,
      notes ? `📝 *Observação:* ${notes}` : null,
      ``,
      `─────────────────────────`,
      `🔗 *Link da Reserva (Cancelar/Gerenciar):*`,
      `${cancelLink}`,
      `─────────────────────────`,
      ``,
      `_Agradecemos a preferência! Te aguardamos na cadeira._ 💈👊`,
    ]
      .filter((line) => line !== null && line !== undefined)
      .join("\n");

    const cleanBarberPhone = (barber.phone || "").replace(/\D/g, "");
    const phoneWithDDI = cleanBarberPhone.startsWith("55")
      ? cleanBarberPhone
      : `55${cleanBarberPhone}`;

    const whatsappUrl = `https://wa.me/${phoneWithDDI}?text=${encodeURIComponent(rawMessage)}`;

    return NextResponse.json({
      success: true,
      booking: {
        id: result.id,
        clientName: result.clientName,
        clientPhone: result.clientPhone,
        serviceName: service.name,
        date: formattedDate,
        time,
        price: formattedPrice,
        cancellationCode: result.cancellationCode,
        cancelLink,
      },
      whatsappUrl,
    });
  } catch (error) {
    console.error("Erro ao criar agendamento:", error);
    return NextResponse.json({ error: "Erro interno ao processar agendamento" }, { status: 500 });
  }
}
