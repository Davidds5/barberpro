import { NextRequest } from "next/server";
import { db } from "./db";
import { getClientIp } from "./rate-limit";

export type AdminAuditAction =
  | "CANCEL_BOOKING"
  | "COMPLETE_BOOKING"
  | "BLOCK_DATE"
  | "UNBLOCK_DATE"
  | "CREATE_SERVICE"
  | "UPDATE_SERVICE"
  | "DELETE_SERVICE"
  | "UPDATE_AVAILABILITY"
  | "UPDATE_SETTINGS"
  | "UPDATE_PHONE"
  | "REVOKE_SESSIONS"
  | "CHANGE_PASSWORD"
  | "E2E_SECURITY_VERIFY";

/**
 * Registra uma ação administrativa sensível no log de auditoria
 */
export async function logAdminAction(
  barberId: string,
  action: AdminAuditAction,
  details?: string,
  requestOrIp?: NextRequest | string
) {
  try {
    let ip: string | undefined = undefined;
    if (typeof requestOrIp === "string") {
      ip = requestOrIp;
    } else if (requestOrIp) {
      ip = getClientIp(requestOrIp);
    }

    const log = await db.adminAuditLog.create({
      data: {
        barberId,
        action,
        details: details || null,
        ip: ip || null,
      },
    });
    return log;
  } catch (err) {
    console.error("Falha ao registrar log de auditoria:", err);
    return null;
  }
}
