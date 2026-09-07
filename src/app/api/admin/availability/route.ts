import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentBarber } from "@/lib/auth";
import { AvailabilityDaySchema, DateBlockSchema } from "@/lib/validations";
import { logAdminAction } from "@/lib/audit";
import { z } from "zod";

export async function GET() {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const [availabilities, dateBlocks] = await Promise.all([
    db.availability.findMany({
      where: { barberId: barber.barberId },
      orderBy: { weekday: "asc" },
    }),
    db.dateBlock.findMany({
      where: { barberId: barber.barberId },
      orderBy: { date: "asc" },
    }),
  ]);

  return NextResponse.json({
    availabilities,
    dateBlocks,
  });
}

// Atualizar a grade de horários da semana
export async function PUT(request: NextRequest) {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = z.array(AvailabilityDaySchema).safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos para horários da semana" },
        { status: 400 }
      );
    }

    const days = parsed.data;

    // Atualizar cada dia
    for (const day of days) {
      await db.availability.upsert({
        where: {
          barberId_weekday: {
            barberId: barber.barberId,
            weekday: day.weekday,
          },
        },
        update: {
          startTime: day.startTime,
          endTime: day.endTime,
          isActive: day.isActive,
        },
        create: {
          barberId: barber.barberId,
          weekday: day.weekday,
          startTime: day.startTime,
          endTime: day.endTime,
          isActive: day.isActive,
        },
      });
    }

    await logAdminAction(
      barber.barberId,
      "UPDATE_AVAILABILITY",
      `Grade semanal de horários atualizada para os 7 dias.`,
      request
    );

    return NextResponse.json({ message: "Horários atualizados com sucesso" });
  } catch (error) {
    console.error("Erro ao atualizar disponibilidade:", error);
    return NextResponse.json({ error: "Erro ao salvar horários" }, { status: 500 });
  }
}

// Adicionar um bloqueio de data específica
export async function POST(request: NextRequest) {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = DateBlockSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data inválida" },
        { status: 400 }
      );
    }

    const { date, reason } = parsed.data;

    const block = await db.dateBlock.create({
      data: {
        barberId: barber.barberId,
        date,
        reason: reason || "Folga / Indisponível",
      },
    });

    await logAdminAction(
      barber.barberId,
      "BLOCK_DATE",
      `Data ${date} bloqueada. Motivo: ${reason || "Folga"}`,
      request
    );

    return NextResponse.json(block, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar bloqueio:", error);
    return NextResponse.json({ error: "Erro ao bloquear data" }, { status: 500 });
  }
}

// Remover um bloqueio de data
export async function DELETE(request: NextRequest) {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID do bloqueio obrigatório" }, { status: 400 });
    }

    const block = await db.dateBlock.findFirst({
      where: { id, barberId: barber.barberId },
    });

    await db.dateBlock.deleteMany({
      where: { id, barberId: barber.barberId },
    });

    if (block) {
      await logAdminAction(
        barber.barberId,
        "UNBLOCK_DATE",
        `Bloqueio da data ${block.date} foi removido.`,
        request
      );
    }

    return NextResponse.json({ message: "Bloqueio removido com sucesso" });
  } catch (error) {
    console.error("Erro ao remover bloqueio:", error);
    return NextResponse.json({ error: "Erro ao remover bloqueio" }, { status: 500 });
  }
}
