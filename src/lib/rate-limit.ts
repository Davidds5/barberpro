import { NextRequest } from "next/server";

interface RateLimitRecord {
  timestamps: number[];
}

// Map em memória para sliding window
const rateLimitStore = new Map<string, RateLimitRecord>();

// Limpeza periódica a cada 10 minutos para não acumular memória
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    // Manter apenas timestamps dos últimos 30 minutos
    const validTimestamps = record.timestamps.filter((ts) => now - ts < 30 * 60 * 1000);
    if (validTimestamps.length === 0) {
      rateLimitStore.delete(key);
    } else {
      record.timestamps = validTimestamps;
    }
  }
}, 10 * 60 * 1000);

/**
 * Obtém o endereço IP real da requisição
 */
export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  return "127.0.0.1";
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

/**
 * Verifica e consome uma cota de requisição por chave (IP, Telefone, etc)
 * 
 * @param key Identificador da cota (ex: "booking:ip:192.168.1.1" ou "booking:phone:11999998888")
 * @param limit Número máximo de requisições permitidas na janela
 * @param windowMs Duração da janela em milissegundos (ex: 15 * 60 * 1000 para 15 min)
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const record = rateLimitStore.get(key) || { timestamps: [] };

  // Remove timestamps anteriores à janela atual
  const windowStart = now - windowMs;
  record.timestamps = record.timestamps.filter((ts) => ts > windowStart);

  if (record.timestamps.length >= limit) {
    const oldest = record.timestamps[0];
    const resetSeconds = Math.ceil((oldest + windowMs - now) / 1000);
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetSeconds: Math.max(resetSeconds, 1),
    };
  }

  // Registra a requisição atual
  record.timestamps.push(now);
  rateLimitStore.set(key, record);

  return {
    allowed: true,
    limit,
    remaining: limit - record.timestamps.length,
    resetSeconds: Math.ceil(windowMs / 1000),
  };
}
