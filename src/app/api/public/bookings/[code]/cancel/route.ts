import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getHoursDifference } from "@/lib/timezone";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  if (!code) {
    return NextResponse.json({ error: "Código de cancelamento não fornecido" }, { status: 400 });
  }

  // Rate limit: 10 tentativas a cada 15 minutos por IP
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`cancel:ip:${clientIp}`, 10, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Muitas tentativas. Por favor, aguarde ${rateLimit.resetSeconds} segundos antes de tentar novamente.`,
      },
      { status: 429 }
    );
  }

  try {
    const booking = await db.booking.findUnique({
      where: { cancellationCode: code },
      include: {
        barber: {
          select: { name: true, phone: true, minCancelHours: true },
        },
        service: {
          select: { name: true },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
    }

    if (booking.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Este agendamento já se encontra cancelado." },
        { status: 400 }
      );
    }

    if (booking.status === "COMPLETED") {
      return NextResponse.json(
        { error: "Não é possível cancelar um atendimento que já foi concluído." },
        { status: 400 }
      );
    }

    if (booking.startTime.getTime() < new Date().getTime()) {
      return NextResponse.json(
        { error: "Não é possível cancelar um agendamento cujo horário já passou." },
        { status: 400 }
      );
    }

    // Validação de prazo: Antecedência mínima OU tolerância de arrependimento imediato (15 minutos)
    const hoursUntilStart = getHoursDifference(booking.startTime, new Date());
    const minHours = booking.barber.minCancelHours;
    const minutesSinceCreation = (Date.now() - booking.createdAt.getTime()) / (1000 * 60);
    const isWithinGracePeriod = minutesSinceCreation <= 15;

    if (!isWithinGracePeriod && hoursUntilStart < minHours) {
      const cleanPhone = (booking.barber.phone || "").replace(/\D/g, "");
      const phoneWithDDI = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;
      const whatsappUrl = `https://wa.me/${phoneWithDDI}`;

      return NextResponse.json(
        {
          error: `O prazo limite para cancelamento online é de até ${minHours}h antes do horário marcado. Como faltam menos de ${minHours}h, entre em contato direto pelo WhatsApp.`,
          expired: true,
          whatsappUrl,
        },
        { status: 400 }
      );
    }

    // Executa cancelamento liberando o horário imediatamente
    const updated = await db.booking.update({
      where: { id: booking.id },
      data: { status: "CANCELLED" },
    });

    return NextResponse.json({
      success: true,
      message: "Seu agendamento foi cancelado com sucesso. O horário foi liberado na agenda.",
      booking: {
        id: updated.id,
        status: updated.status,
      },
    });
  } catch (error) {
    console.error("Erro ao cancelar agendamento pelo cliente:", error);
    return NextResponse.json(
      { error: "Erro interno ao processar o cancelamento" },
      { status: 500 }
    );
  }
}
