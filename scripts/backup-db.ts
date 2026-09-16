import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function runBackup() {
  console.log("📦 Iniciando snapshot seguro do banco de dados PostgreSQL...");
  const startTime = Date.now();

  try {
    const [barbers, services, availabilities, dateBlocks, bookings, auditLogs] =
      await Promise.all([
        prisma.barber.findMany({ select: { id: true, email: true, name: true, phone: true, minCancelHours: true, bufferMinutes: true, maxActiveBookingsPerPhone: true, timezone: true, createdAt: true, updatedAt: true } }),
        prisma.service.findMany(),
        prisma.availability.findMany(),
        prisma.dateBlock.findMany(),
        prisma.booking.findMany(),
        prisma.adminAuditLog.findMany(),
      ]);

    const backupData = {
      meta: {
        timestamp: new Date().toISOString(),
        version: "1.0",
        service: "BarberPro",
        environment: process.env.NODE_ENV || "production",
      },
      counts: {
        barbers: barbers.length,
        services: services.length,
        availabilities: availabilities.length,
        dateBlocks: dateBlocks.length,
        bookings: bookings.length,
        auditLogs: auditLogs.length,
      },
      data: {
        barbers,
        services,
        availabilities,
        dateBlocks,
        bookings,
        auditLogs,
      },
    };

    const backupDir = path.join(process.cwd(), "backups");
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const timestampStr = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, 19);

    const fileName = `barberpro-backup-${timestampStr}.json`;
    const filePath = path.join(backupDir, fileName);

    fs.writeFileSync(filePath, JSON.stringify(backupData, null, 2), "utf-8");

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log("==================================================");
    console.log(`✅ BACKUP CONCLUÍDO COM SUCESSO (${duration}s)`);
    console.log(`📁 Arquivo salvo em: ${filePath}`);
    console.log("📊 Resumo dos registros extraídos:");
    console.log(`   ✂️  Barbeiros:       ${backupData.counts.barbers}`);
    console.log(`   💈  Serviços:        ${backupData.counts.services}`);
    console.log(`   📅  Horários/Grade:  ${backupData.counts.availabilities}`);
    console.log(`   🚫  Bloqueios:       ${backupData.counts.dateBlocks}`);
    console.log(`   📝  Agendamentos:    ${backupData.counts.bookings}`);
    console.log(`   🛡️  Audit Logs:      ${backupData.counts.auditLogs}`);
    console.log("==================================================");
  } catch (error) {
    console.error("❌ Falha crítica ao realizar o backup:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runBackup();
