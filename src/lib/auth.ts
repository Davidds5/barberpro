import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "./db";

const SECRET_KEY = process.env.JWT_SECRET || "segredo-super-seguro-barbeiro-2026";
const encodedKey = new TextEncoder().encode(SECRET_KEY);

export const AUTH_COOKIE_NAME = "barber_session";

export interface BarberJWTPayload {
  barberId: string;
  email: string;
  name: string;
  tokenVersion: number;
}

/**
 * Cria um token JWT assinado criptograficamente incluindo tokenVersion
 */
export async function createSessionToken(payload: BarberJWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

/**
 * Valida a assinatura e extrai o payload do token JWT
 */
export async function verifySessionToken(token: string): Promise<BarberJWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ["HS256"],
    });
    return payload as unknown as BarberJWTPayload;
  } catch {
    return null;
  }
}

/**
 * Retorna a sessão do barbeiro atualmente autenticado a partir dos cookies,
 * validando estritamente a versão do token contra o banco (Padrão ObraSync - Revogação de Sessões).
 */
export async function getCurrentBarber(): Promise<BarberJWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload || !payload.barberId) return null;

  // Verificação contra o banco de dados (revogação instantânea de sessões antigas)
  try {
    const barber = await db.barber.findUnique({
      where: { id: payload.barberId },
      select: { id: true, email: true, name: true, tokenVersion: true },
    });

    if (!barber) return null;

    // Se a versão do token for diferente da versão cadastrada no banco, a sessão foi revogada!
    if (barber.tokenVersion !== payload.tokenVersion) {
      return null;
    }

    return {
      barberId: barber.id,
      email: barber.email,
      name: barber.name,
      tokenVersion: barber.tokenVersion,
    };
  } catch (error) {
    console.error("Erro ao validar tokenVersion no banco:", error);
    return null;
  }
}
