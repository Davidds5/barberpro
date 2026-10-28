import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentBarber } from "@/lib/auth";
import { BarberSettingsSchema, BarberPhoneSchema } from "@/lib/validations";
import { logAdminAction } from "@/lib/audit";

export async function GET() {
  const current = await getCurrentBarber();
  if (!current) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const barber = await db.barber.findUnique({
    where: { id: current.barberId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      minCancelHours: true,
      bufferMinutes: true,
      maxActiveBookingsPerPhone: true,
      timezone: true,
      tokenVersion: true,
    },
  });

  if (!barber) {
    return NextResponse.json({ error: "Barbeiro não encontrado" }, { status: 404 });
  }

  return NextResponse.json(barber);
}

export async function PUT(request: NextRequest) {
  const current = await getCurrentBarber();
  if (!current) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = BarberSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos" },
        { status: 400 }
      );
    }

    const { minCancelHours, bufferMinutes, maxActiveBookingsPerPhone } = parsed.data;

    const updated = await db.barber.update({
      where: { id: current.barberId },
      data: {
        minCancelHours,
        bufferMinutes,
        maxActiveBookingsPerPhone,
      },
    });

    await logAdminAction(
      current.barberId,
      "UPDATE_SETTINGS",
      `Prazo cancelamento: ${minCancelHours}h, Intervalo buffer: ${bufferMinutes}min, Max reservas/tel: ${maxActiveBookingsPerPhone}`,
      request
    );

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({
      success: true,
      message: "Configurações atualizadas com sucesso",
      settings: {
        minCancelHours: updated.minCancelHours,
        bufferMinutes: updated.bufferMinutes,
        maxActiveBookingsPerPhone: updated.maxActiveBookingsPerPhone,
      },
    });
  } catch (error) {
    console.error("Erro ao atualizar configurações:", error);
    return NextResponse.json({ error: "Erro ao salvar configurações" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const current = await getCurrentBarber();
  if (!current) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = BarberPhoneSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Número de telefone inválido" },
        { status: 400 }
      );
    }

    const { phone } = parsed.data;

    await db.barber.update({
      where: { id: current.barberId },
      data: { phone },
    });

    await logAdminAction(
      current.barberId,
      "UPDATE_PHONE",
      `Número do WhatsApp atualizado para: ${phone}`,
      request
    );

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({
      success: true,
      message: "Número do WhatsApp atualizado com sucesso",
      phone,
    });
  } catch (error) {
    console.error("Erro ao atualizar telefone:", error);
    return NextResponse.json({ error: "Erro ao salvar número" }, { status: 500 });
  }
}
