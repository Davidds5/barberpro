import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const startTime = Date.now();

  try {
    // 1. Testa a conectividade real com o PostgreSQL no Neon
    await db.$queryRaw`SELECT 1`;
    const dbLatencyMs = Date.now() - startTime;

    return NextResponse.json(
      {
        status: "healthy",
        service: "BarberPro",
        database: "connected",
        databaseLatencyMs: dbLatencyMs,
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || "production",
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (error: unknown) {
    console.error("Health check failure:", error);
    // Em produção, nunca expor strings de conexão, IPs internos ou mensagens brutas de erro do banco
    const errorMessage =
      process.env.NODE_ENV === "development" && error instanceof Error
        ? error.message
        : "Serviço de banco de dados temporariamente indisponível";

    return NextResponse.json(
      {
        status: "unhealthy",
        service: "BarberPro",
        database: "disconnected",
        error: errorMessage,
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  }
}
