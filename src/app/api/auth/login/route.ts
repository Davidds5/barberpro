import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { LoginSchema } from "@/lib/validations";
import { createSessionToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    // 1. Blindagem contra força bruta (Brute Force): máx 5 tentativas a cada 15 min por IP
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(`login:ip:${clientIp}`, 5, 15 * 60 * 1000);
    if (!rateLimit.allowed) {
      const waitMinutes = Math.ceil(rateLimit.resetSeconds / 60);
      return NextResponse.json(
        {
          error: `Muitas tentativas de login a partir deste IP. Por segurança, tente novamente em ${waitMinutes} minuto(s).`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    const barber = await db.barber.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!barber) {
      return NextResponse.json(
        { error: "E-mail ou senha incorretos" },
        { status: 401 }
      );
    }

    const passwordMatch = await bcrypt.compare(password, barber.password);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "E-mail ou senha incorretos" },
        { status: 401 }
      );
    }

    const token = await createSessionToken({
      barberId: barber.id,
      email: barber.email,
      name: barber.name,
      tokenVersion: barber.tokenVersion,
    });

    const response = NextResponse.json({
      success: true,
      barber: { id: barber.id, name: barber.name, email: barber.email },
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 dias
    });

    return response;
  } catch (error) {
    console.error("Erro no login:", error);
    return NextResponse.json(
      { error: "Ocorreu um erro interno no servidor" },
      { status: 500 }
    );
  }
}
