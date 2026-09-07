import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentBarber, AUTH_COOKIE_NAME } from "@/lib/auth";
import { logAdminAction } from "@/lib/audit";

export async function GET(request: NextRequest) {
  const barber = await getCurrentBarber();
  if (!barber) {
    const res = NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    res.cookies.delete(AUTH_COOKIE_NAME);
    return res;
  }

  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") || "today"; // "today", "week", "all"
  const dateParam = searchParams.get("date"); // YYYY-MM-DD

  const now = new Date();
  let startTimeFilter: { gte?: Date; lte?: Date } | undefined;

  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    const [year, month, day] = dateParam.split("-").map(Number);
    startTimeFilter = {
      gte: new Date(year, month - 1, day, 0, 0, 0),
      lte: new Date(year, month - 1, day, 23, 59, 59),
    };
  } else if (period === "today") {
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    startTimeFilter = { gte: startOfToday, lte: endOfToday };
  } else if (period === "week") {
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay(), 0, 0, 0);
    const endOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + 6, 23, 59, 59);
    startTimeFilter = { gte: startOfWeek, lte: endOfWeek };
  }

  const bookings = await db.booking.findMany({
    where: {
      barberId: barber.barberId,
      ...(startTimeFilter ? { startTime: startTimeFilter } : {}),
    },
    include: {
      service: true,
    },
    orderBy: {
      startTime: "asc",
    },
  });

  // Estatísticas rápidas de faturamento e contagem
  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED").length;
  const completedBookings = bookings.filter((b) => b.status === "COMPLETED").length;
  const cancelledBookings = bookings.filter((b) => b.status === "CANCELLED").length;
  
  const estimatedRevenue = bookings
    .filter((b) => b.status !== "CANCELLED")
    .reduce((acc, b) => acc + (b.service?.price || 0), 0);

  return NextResponse.json({
    period,
    stats: {
      total: totalBookings,
      confirmed: confirmedBookings,
      completed: completedBookings,
      cancelled: cancelledBookings,
      revenue: estimatedRevenue,
    },
    bookings,
  });
}

// Alterar status (ex: cancelar agendamento)
export async function PATCH(request: NextRequest) {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !["CONFIRMED", "CANCELLED", "COMPLETED"].includes(status)) {
      return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 });
    }

    const booking = await db.booking.findFirst({
      where: { id, barberId: barber.barberId },
    });

    if (!booking) {
      return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
    }

    const updated = await db.booking.update({
      where: { id },
      data: { status },
      include: { service: true },
    });

    const actionName = status === "CANCELLED" ? "CANCEL_BOOKING" : "COMPLETE_BOOKING";
    await logAdminAction(
      barber.barberId,
      actionName,
      `Agendamento de ${booking.clientName} (${booking.clientPhone}) alterado para status ${status}`,
      request
    );

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Erro ao atualizar agendamento:", error);
    return NextResponse.json({ error: "Erro ao atualizar status" }, { status: 500 });
  }
}
