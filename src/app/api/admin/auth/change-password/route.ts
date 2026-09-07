import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getCurrentBarber, createSessionToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(request: NextRequest) {
  const current = await getCurrentBarber();
  if (!current) {
    const res = NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    res.cookies.delete(AUTH_COOKIE_NAME);
    return res;
  }

  try {
    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Informe a senha atual e a nova senha." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "A nova senha deve ter no mínimo 6 caracteres." },
        { status: 400 }
      );
    }

    const barber = await db.barber.findUnique({
      where: { id: current.barberId },
    });

    if (!barber) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    const passwordMatch = await bcrypt.compare(currentPassword, barber.password);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "A senha atual informada está incorreta." },
        { status: 400 }
      );
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);

    // Atualiza a senha e incrementa tokenVersion (invalida outras sessões)
    const updatedBarber = await db.barber.update({
      where: { id: current.barberId },
      data: {
        password: newHashedPassword,
        tokenVersion: { increment: 1 },
      },
      select: { id: true, email: true, name: true, tokenVersion: true },
    });

    // Registra na auditoria
    await logAdminAction(
      current.barberId,
      "CHANGE_PASSWORD",
      `Senha alterada com sucesso. Versão do token: ${updatedBarber.tokenVersion}`,
      request
    );

    // Emite novo token com o novo tokenVersion
    const newToken = await createSessionToken({
      barberId: updatedBarber.id,
      email: updatedBarber.email,
      name: updatedBarber.name,
      tokenVersion: updatedBarber.tokenVersion,
    });

    const response = NextResponse.json({
      success: true,
      message: "Senha alterada com sucesso!",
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
    console.error("Erro ao alterar senha:", error);
    return NextResponse.json({ error: "Erro interno ao alterar senha." }, { status: 500 });
  }
}
