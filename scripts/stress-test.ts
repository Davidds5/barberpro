import { db } from "../src/lib/db";

const BASE_URL = process.env.TARGET_URL || "https://barberpro-rose.vercel.app";
const TEST_PHONE = process.env.TEST_PHONE || "11988887777";

interface TestReport {
  scenario: string;
  totalRequests: number;
  success200: number;
  conflict409: number;
  blocked400_429: number;
  serverError500: number;
  avgLatencyMs: number;
  minLatencyMs: number;
  maxLatencyMs: number;
}

async function runScenario(
  name: string,
  totalReqs: number,
  concurrency: number,
  fn: (i: number) => Promise<Response>
): Promise<TestReport> {
  console.log(`\n🚀 Iniciando [${name}] | Total: ${totalReqs} reqs | Concorrência: ${concurrency} VUs`);
  const latencies: number[] = [];
  let s200 = 0, s409 = 0, sBlocked = 0, s500 = 0;

  const chunks: number[][] = [];
  let current: number[] = [];
  for (let i = 0; i < totalReqs; i++) {
    current.push(i);
    if (current.length === concurrency || i === totalReqs - 1) {
      chunks.push(current);
      current = [];
    }
  }

  const startTotal = Date.now();

  for (const chunk of chunks) {
    await Promise.all(
      chunk.map(async (i) => {
        const start = Date.now();
        try {
          const res = await fn(i);
          const duration = Date.now() - start;
          latencies.push(duration);

          if (res.status >= 200 && res.status < 300) s200++;
          else if (res.status === 409) s409++;
          else if (res.status === 400 || res.status === 429) sBlocked++;
          else if (res.status >= 500) s500++;
        } catch {
          s500++;
          latencies.push(Date.now() - start);
        }
      })
    );
  }

  const totalTime = Date.now() - startTotal;
  const avg = latencies.reduce((a, b) => a + b, 0) / (latencies.length || 1);
  const min = Math.min(...latencies);
  const max = Math.max(...latencies);

  console.log(`⏱️ Concluído em ${(totalTime / 1000).toFixed(2)}s | Média: ${avg.toFixed(1)}ms | Min: ${min}ms | Max: ${max}ms`);
  console.log(`📊 2xx OK: ${s200} | 409 Conflito: ${s409} | 400/429 Bloqueio: ${sBlocked} | 5xx Erro: ${s500}`);

  return {
    scenario: name,
    totalRequests: totalReqs,
    success200: s200,
    conflict409: s409,
    blocked400_429: sBlocked,
    serverError500: s500,
    avgLatencyMs: Math.round(avg),
    minLatencyMs: min,
    maxLatencyMs: max,
  };
}

async function main() {
  console.log("==================================================================");
  console.log("💈 BARBERPRO — SUÍTE DE TESTE DE ESTRESSE & ALTA CONCORRÊNCIA");
  console.log(`🎯 Alvo: ${BASE_URL}`);
  console.log(`📱 Telefone de Teste Fixo: ${TEST_PHONE}`);
  console.log("==================================================================");

  // 1. Obter um serviço real para o teste
  const service = await db.service.findFirst({ where: { isActive: true } });
  if (!service) throw new Error("Nenhum serviço ativo encontrado.");

  const testDate = "2026-11-25";

  // Limpar reservas de teste anteriores
  await db.booking.deleteMany({
    where: { clientPhone: TEST_PHONE },
  });

  // TESTE 1: Rampa de Consulta de Disponibilidade (200 requisições com 50 VUs)
  const reportAvailability = await runScenario(
    "1. Consulta Massiva de Horários (/api/public/availability)",
    200,
    50,
    () => fetch(`${BASE_URL}/api/public/availability?date=${testDate}&serviceId=${service.id}`)
  );

  // TESTE 2: Race Condition (50 clientes tentando marcar o MESMO horário simultaneamente)
  console.log("\n⚡ SIMULANDO DISPARO ATÔMICO DE DOUBLE-BOOKING...");
  const reportRaceCondition = await runScenario(
    "2. Race Condition: 50 Requisições Simultâneas no Mesmo Slot (10:00)",
    50,
    50,
    (i) =>
      fetch(`${BASE_URL}/api/public/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          clientName: `Cliente Concorrente ${i}`,
          clientPhone: TEST_PHONE,
          date: testDate,
          time: "10:00",
        }),
      })
  );

  // TESTE 3: Anti-Spam (Bombardeio repetido de agendamentos com o mesmo telefone)
  const reportAntiSpam = await runScenario(
    "3. Anti-Spam por Telefone (20 agendamentos com o mesmo número)",
    20,
    5,
    (i) =>
      fetch(`${BASE_URL}/api/public/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          clientName: `Spammer Test ${i}`,
          clientPhone: TEST_PHONE,
          date: testDate,
          time: `1${Math.min(i + 1, 8)}:00`,
        }),
      })
  );

  // TESTE 4: Health Check sob Carga (Saturação de Pool do Postgres)
  const reportHealth = await runScenario(
    "4. Health Check Ping (/api/health) - 100 conexões concorrentes",
    100,
    50,
    () => fetch(`${BASE_URL}/api/health`)
  );

  console.log("\n==================================================================");
  console.log("🏆 CONSOLIDAÇÃO DO TESTE DE ESTRESSE");
  console.log("==================================================================");
  console.table([reportAvailability, reportRaceCondition, reportAntiSpam, reportHealth]);
}

main()
  .catch((e) => {
    console.error("❌ Falha crítica no executor de estresse:", e);
  })
  .finally(async () => {
    await db.$disconnect();
  });
