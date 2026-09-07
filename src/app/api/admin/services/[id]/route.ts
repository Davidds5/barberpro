import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentBarber } from "@/lib/auth";
import { ServiceSchema } from "@/lib/validations";
import { logAdminAction } from "@/lib/audit";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json();
    const parsed = ServiceSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos" },
        { status: 400 }
      );
    }

    const service = await db.service.findFirst({
      where: { id, barberId: barber.barberId },
    });

    if (!service) {
      return NextResponse.json({ error: "Serviço não encontrado" }, { status: 404 });
    }

    const updated = await db.service.update({
      where: { id },
      data: parsed.data,
    });

    await logAdminAction(
      barber.barberId,
      "UPDATE_SERVICE",
      `Serviço '${service.name}' atualizado: ${JSON.stringify(parsed.data)}`,
      request
    );

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Erro ao atualizar serviço:", error);
    return NextResponse.json({ error: "Erro ao atualizar serviço" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const service = await db.service.findFirst({
      where: { id, barberId: barber.barberId },
    });

    if (!service) {
      return NextResponse.json({ error: "Serviço não encontrado" }, { status: 404 });
    }

    // Regra de Produção: Checar agendamentos vinculados (especialmente futuros ativos)
    const totalBookings = await db.booking.count({
      where: { serviceId: id },
    });

    const futureActiveBookings = await db.booking.count({
      where: {
        serviceId: id,
        status: "CONFIRMED",
        startTime: { gte: new Date() },
      },
    });

    // Se houver qualquer agendamento histórico ou futuro, aplica soft-delete obrigatório
    if (totalBookings > 0) {
      await db.service.update({
        where: { id },
        data: { isActive: false },
      });

      await logAdminAction(
        barber.barberId,
        "DELETE_SERVICE",
        `Serviço '${service.name}' desativado (soft-delete). Reservas ativas futuras: ${futureActiveBookings}.`,
        request
      );

      return NextResponse.json({
        message:
          futureActiveBookings > 0
            ? `O serviço possui ${futureActiveBookings} agendamento(s) futuro(s). Ele foi desativado para novas reservas, preservando os horários já marcados.`
            : "Serviço desativado com sucesso.",
        softDeleted: true,
      });
    }

    // Sem bookings: exclusão física permitida
    await db.service.delete({ where: { id } });

    await logAdminAction(
      barber.barberId,
      "DELETE_SERVICE",
      `Serviço '${service.name}' excluído permanentemente (sem histórico de agendamentos).`,
      request
    );

    return NextResponse.json({ message: "Serviço excluído com sucesso", softDeleted: false });
  } catch (error) {
    console.error("Erro ao excluir serviço:", error);
    return NextResponse.json({ error: "Erro ao excluir serviço" }, { status: 500 });
  }
}
