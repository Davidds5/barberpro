import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const barber = await db.barber.findFirst({
      select: {
        id: true,
        name: true,
        phone: true,
        services: {
          where: { isActive: true },
          orderBy: { price: "asc" },
          select: {
            id: true,
            name: true,
            description: true,
            duration: true,
            price: true,
          },
        },
      },
    });

    if (!barber) {
      return NextResponse.json({ error: "Barbeiro não configurado" }, { status: 404 });
    }

    return NextResponse.json({
      barber: {
        id: barber.id,
        name: barber.name,
        phone: barber.phone,
      },
      services: barber.services,
    });
  } catch (error) {
    console.error("Erro ao buscar serviços:", error);
    return NextResponse.json({ error: "Erro ao buscar serviços" }, { status: 500 });
  }
}
