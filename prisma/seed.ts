import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando o seed seguro e idempotente do BarberPro...");

  const isProd = process.env.NODE_ENV === "production";
  const defaultPassword = isProd ? `Barber@${crypto.randomBytes(4).toString("hex").toUpperCase()}` : "admin123";

  const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || "admin@barberpro.com").toLowerCase().trim();
  const initialPassword = process.env.INITIAL_ADMIN_PASSWORD || defaultPassword;
  const barberPhone = process.env.INITIAL_BARBER_PHONE || "11999998888";
  const barberName = process.env.INITIAL_BARBER_NAME || "Wesley";

  // 1. Criar ou Obter o Barbeiro (Idempotente)
  let barber = await prisma.barber.findFirst({
    where: { email: adminEmail },
  });

  if (!barber) {
    const hashedPassword = await bcrypt.hash(initialPassword, 10);
    barber = await prisma.barber.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: barberName,
        phone: barberPhone,
        tokenVersion: 1,
        minCancelHours: 2,
        bufferMinutes: 0,
        maxActiveBookingsPerPhone: 2,
        timezone: "America/Sao_Paulo",
      },
    });
    console.log("=================================================");
    console.log("🎉 NOVO ADMINISTRADOR CRIADO COM SUCESSO:");
    console.log(`   👤 Nome:     ${barber.name}`);
    console.log(`   📧 E-mail:   ${barber.email}`);
    console.log(`   🔑 Senha:    ${initialPassword}`);
    console.log(`   📱 Telefone: ${barber.phone}`);
    console.log("=================================================");
  } else {
    // Atualiza nome/telefone se necessário, sem sobrescrever a senha já cadastrada
    barber = await prisma.barber.update({
      where: { id: barber.id },
      data: {
        name: barberName,
        phone: barberPhone,
      },
    });
    console.log(`ℹ️ Barbeiro existente localizado: ${barber.name} (${barber.email})`);
    console.log("   (A senha existente não foi alterada para manter a segurança)");
  }

  // 2. Criar Serviços Iniciais (se ainda não existirem)
  const servicesData = [
    {
      name: "Corte Tradicional / Degradê",
      description: "Corte com tesoura e máquina, degradê suave, finalização com pomada matte e alinhamento do pezinho.",
      duration: 30,
      price: 45.0,
      isActive: true,
    },
    {
      name: "Barba Terapia Premium",
      description: "Toalha quente, óleos essenciais, hidratação profunda da pele, corte na navalha e pós-barba refrescante.",
      duration: 30,
      price: 35.0,
      isActive: true,
    },
    {
      name: "Combo Completo: Cabelo + Barba",
      description: "O serviço completo mais pedido. Corte completo com estilização e barba terapia completa.",
      duration: 60,
      price: 75.0,
      isActive: true,
    },
    {
      name: "Acabamento & Pezinho",
      description: "Manutenção rápida das linhas de contorno do cabelo e costeletas com navalhete.",
      duration: 15,
      price: 20.0,
      isActive: true,
    },
    {
      name: "Design de Sobrancelha na Navalha",
      description: "Alinhamento e limpeza dos fios rebeldes na navalha com máxima simetria.",
      duration: 15,
      price: 15.0,
      isActive: true,
    },
    {
      name: "Pigmentação de Barba ou Cabelo",
      description: "Camuflagem de falhas e fios brancos com efeito natural e duradouro.",
      duration: 30,
      price: 40.0,
      isActive: true,
    },
  ];

  for (const s of servicesData) {
    const existing = await prisma.service.findFirst({
      where: {
        barberId: barber.id,
        name: s.name,
      },
    });

    if (!existing) {
      await prisma.service.create({
        data: {
          ...s,
          barberId: barber.id,
        },
      });
    }
  }

  console.log(`✅ Catálogo de serviços verificado e sincronizado.`);

  // 3. Cadastrar ou Atualizar Disponibilidade semanal (Segunda a Sábado)
  // 0 = Domingo, 1 = Segunda, 2 = Terça, 3 = Quarta, 4 = Quinta, 5 = Sexta, 6 = Sábado
  const availabilities = [
    { weekday: 0, startTime: "09:00", endTime: "19:00", isActive: false }, // Domingo fechado
    { weekday: 1, startTime: "09:00", endTime: "19:00", isActive: true },  // Segunda
    { weekday: 2, startTime: "09:00", endTime: "19:00", isActive: true },  // Terça
    { weekday: 3, startTime: "09:00", endTime: "19:00", isActive: true },  // Quarta
    { weekday: 4, startTime: "09:00", endTime: "20:00", isActive: true },  // Quinta
    { weekday: 5, startTime: "09:00", endTime: "20:00", isActive: true },  // Sexta
    { weekday: 6, startTime: "08:30", endTime: "18:00", isActive: true },  // Sábado
  ];

  for (const a of availabilities) {
    await prisma.availability.upsert({
      where: {
        barberId_weekday: {
          barberId: barber.id,
          weekday: a.weekday,
        },
      },
      update: {},
      create: {
        ...a,
        barberId: barber.id,
      },
    });
  }

  console.log("✅ Grade de horários semanais configurada.");
  console.log("✨ Seed seguro concluído com 100% de sucesso!");
}

main()
  .catch((e) => {
    console.error("❌ Erro durante o seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
