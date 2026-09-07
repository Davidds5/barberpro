import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentBarber } from "@/lib/auth";
import { ServiceSchema } from "@/lib/validations";

export async function GET() {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const services = await db.service.findMany({
    where: { barberId: barber.barberId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(services);
}

export async function POST(request: NextRequest) {
  const barber = await getCurrentBarber();
  if (!barber) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = ServiceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos" },
        { status: 400 }
      );
    }

    const service = await db.service.create({
      data: {
        ...parsed.data,
        barberId: barber.barberId,
      },
    });

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar serviço:", error);
    return NextResponse.json({ error: "Erro ao criar serviço" }, { status: 500 });
  }
}
