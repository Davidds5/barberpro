import { z } from "zod";

/**
 * Função de validação e normalização de telefone celular/WhatsApp brasileiro
 */
export function normalizeBrazilianPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  // Se veio com DDI 55 (12 ou 13 dígitos), remove o 55 inicial para guardar 10 ou 11 dígitos com DDD
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
    return digits.slice(2);
  }
  return digits;
}

export function isValidBrazilianPhone(rawPhone: string): boolean {
  const digits = normalizeBrazilianPhone(rawPhone);
  if (digits.length !== 10 && digits.length !== 11) return false;

  const ddd = parseInt(digits.slice(0, 2), 10);
  // DDDs válidos no Brasil variam de 11 a 99 (excluindo os que terminam em 0 como 20, 30, etc.)
  if (ddd < 11 || ddd > 99) return false;

  // Celulares (11 dígitos) no Brasil começam com o dígito 9 após o DDD
  if (digits.length === 11) {
    const ninthDigit = digits[2];
    if (ninthDigit !== "9") return false;
  }

  return true;
}

export const LoginSchema = z.object({
  email: z.string().email("Insira um e-mail válido"),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
});

export const ServiceSchema = z.object({
  name: z.string().min(2, "O nome deve ter no mínimo 2 caracteres").max(100),
  description: z.string().max(255).optional().nullable(),
  duration: z.coerce.number().int().min(5, "Duração mínima de 5 minutos").max(360),
  price: z.coerce.number().min(0, "O preço não pode ser negativo"),
  isActive: z.boolean().default(true),
});

export const BookingPublicSchema = z.object({
  serviceId: z.string().uuid("ID do serviço inválido"),
  clientName: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo (mínimo 2 caracteres)")
    .max(100),
  clientPhone: z
    .string()
    .refine((val) => isValidBrazilianPhone(val), {
      message: "Informe um WhatsApp brasileiro válido com DDD (ex: 11 99999-8888)",
    })
    .transform((val) => normalizeBrazilianPhone(val)),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve estar no formato YYYY-MM-DD"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Horário deve estar no formato HH:mm"),
  notes: z.string().trim().max(200).optional().nullable(),
});

export const AvailabilityDaySchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Horário início inválido"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Horário fim inválido"),
  isActive: z.boolean(),
});

export const DateBlockSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve estar no formato YYYY-MM-DD"),
  reason: z.string().trim().max(100).optional().nullable(),
});

export const BarberSettingsSchema = z.object({
  minCancelHours: z.coerce
    .number()
    .int()
    .min(1, "Prazo mínimo de cancelamento deve ser de pelo menos 1 hora")
    .max(48, "Prazo máximo de cancelamento é de 48 horas"),
  bufferMinutes: z.coerce
    .number()
    .int()
    .min(0, "Intervalo não pode ser negativo")
    .max(60, "Intervalo máximo entre atendimentos é de 60 minutos"),
  maxActiveBookingsPerPhone: z.coerce
    .number()
    .int()
    .min(1, "O limite deve ser de pelo menos 1 agendamento ativo")
    .max(10, "Limite máximo de 10 agendamentos por telefone"),
});

export const ClientCancelSchema = z.object({
  reason: z.string().trim().max(200).optional().nullable(),
});

export const BarberPhoneSchema = z.object({
  phone: z
    .string()
    .refine((val) => isValidBrazilianPhone(val), {
      message: "Informe um WhatsApp brasileiro válido com DDD (ex: 11 99999-8888)",
    })
    .transform((val) => normalizeBrazilianPhone(val)),
});
