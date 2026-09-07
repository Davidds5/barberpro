import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentBarber } from "@/lib/auth";

export async function GET() {
  const current = await getCurrentBarber();
  if (!current) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const logs = await db.adminAuditLog.findMany({
    where: { barberId: current.barberId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(logs);
}
