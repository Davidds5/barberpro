import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const newPhone = process.argv[2] || process.env.INITIAL_BARBER_PHONE || "11999998888";
  
  console.log(`📱 Atualizando telefone do barbeiro para: ${newPhone}...`);

  const barber = await prisma.barber.findFirst();
  if (!barber) {
    throw new Error("Nenhum barbeiro encontrado no banco de dados.");
  }

  const updated = await prisma.barber.update({
    where: { id: barber.id },
    data: { phone: newPhone },
  });

  console.log("=================================================");
  console.log("✅ TELEFONE ATUALIZADO COM SUCESSO NO BANCO NEON!");
  console.log(`   👤 Barbeiro: ${updated.name}`);
  console.log(`   📧 E-mail:   ${updated.email}`);
  console.log(`   📱 Telefone: ${updated.phone}`);
  console.log("=================================================");
}

main()
  .catch((e) => {
    console.error("❌ Erro ao atualizar telefone:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
