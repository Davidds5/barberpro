import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentBarber, createSessionToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(request: NextRequest) {
  const current = await getCurrentBarber();
  if (!current) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    // 1. Incrementa tokenVersion no banco (invalida instantaneamente todas as sessões ativas)
    const updatedBarber = await db.barber.update({
      where: { id: current.barberId },
      data: { tokenVersion: { increment: 1 } },
      select: { id: true, email: true, name: true, tokenVersion: true },
    });

    // 2. Registra na auditoria
    await logAdminAction(
      current.barberId,
      "REVOKE_SESSIONS",
      `Todas as sessões anteriores foram revogadas. Nova versão: ${updatedBarber.tokenVersion}`,
      request
    );

    // 3. Emite um novo token apenas para a sessão atual para que o barbeiro continue logado
    const newToken = await createSessionToken({
      barberId: updatedBarber.id,
      email: updatedBarber.email,
      name: updatedBarber.name,
      tokenVersion: updatedBarber.tokenVersion,
    });

    const response = NextResponse.json({
      success: true,
      message: "Todas as outras sessões foram desconectadas com sucesso.",
      tokenVersion: updatedBarber.tokenVersion,
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: newToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Erro ao revogar sessões:", error);
    return NextResponse.json({ error: "Erro ao revogar sessões" }, { status: 500 });
  }
}
