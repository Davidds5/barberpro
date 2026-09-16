import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentBarber } from "@/lib/auth";
import { getZonedTimeParts } from "@/lib/timezone";

export async function GET(request: NextRequest) {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "bookings"; // "bookings" | "clients"

  const timeZone = "America/Sao_Paulo";

  if (type === "clients") {
    // Relatório de Clientes Únicos
    const bookings = await db.booking.findMany({
      where: { barberId: barber.barberId },
      include: { service: true },
      orderBy: { startTime: "desc" },
    });

    const clientMap = new Map<
      string,
      {
        name: string;
        phone: string;
        totalBookings: number;
        completedBookings: number;
        totalSpent: number;
        lastVisit: string;
      }
    >();

    for (const b of bookings) {
      const startParts = getZonedTimeParts(b.startTime, timeZone);
      const existing = clientMap.get(b.clientPhone) || {
        name: b.clientName,
        phone: b.clientPhone,
        totalBookings: 0,
        completedBookings: 0,
        totalSpent: 0,
        lastVisit: `${startParts.dateString} ${startParts.timeString}`,
      };

      existing.totalBookings += 1;
      if (b.status === "COMPLETED" || b.status === "CONFIRMED") {
        existing.completedBookings += 1;
        existing.totalSpent += b.service?.price || 0;
      }

      clientMap.set(b.clientPhone, existing);
    }

    const rows = [
      ["Nome do Cliente", "Telefone", "Total de Agendamentos", "Agendamentos Concluídos", "Total Gasto (R$)", "Última Visita"],
    ];

    for (const client of clientMap.values()) {
      rows.push([
        `"${client.name.replace(/"/g, '""')}"`,
        `"${client.phone}"`,
        String(client.totalBookings),
        String(client.completedBookings),
        client.totalSpent.toFixed(2).replace(".", ","),
        `"${client.lastVisit}"`,
      ]);
    }

    // Adiciona BOM (\uFEFF) para abrir no Microsoft Excel do Windows com acentuação correta
    const csvContent = "\uFEFF" + rows.map((r) => r.join(";")).join("\r\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=clientes-barberpro-${new Date().toISOString().slice(0, 10)}.csv`,
      },
    });
  }

  // Relatório Completo de Agendamentos & Faturamento
  const bookings = await db.booking.findMany({
    where: { barberId: barber.barberId },
    include: { service: true },
    orderBy: { startTime: "desc" },
  });

  const rows = [
    ["Data", "Horário", "Cliente", "Telefone", "Serviço", "Duração (min)", "Valor (R$)", "Status", "Criado em"],
  ];

  for (const b of bookings) {
    const startParts = getZonedTimeParts(b.startTime, timeZone);
    const createdParts = getZonedTimeParts(b.createdAt, timeZone);
    const statusLabel =
      b.status === "CONFIRMED"
        ? "Confirmado"
        : b.status === "COMPLETED"
        ? "Concluído"
        : b.status === "CANCELLED"
        ? "Cancelado"
        : b.status;

    rows.push([
      `"${startParts.dateString}"`,
      `"${startParts.timeString}"`,
      `"${b.clientName.replace(/"/g, '""')}"`,
      `"${b.clientPhone}"`,
      `"${(b.service?.name || "").replace(/"/g, '""')}"`,
      String(b.service?.duration || 0),
      (b.service?.price || 0).toFixed(2).replace(".", ","),
      `"${statusLabel}"`,
      `"${createdParts.dateString} ${createdParts.timeString}"`,
    ]);
  }

  const csvContent = "\uFEFF" + rows.map((r) => r.join(";")).join("\r\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename=relatorio-faturamento-barberpro-${new Date().toISOString().slice(0, 10)}.csv`,
    },
  });
}
