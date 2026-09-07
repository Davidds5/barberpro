import { calculateAvailableSlots } from "../schedule-engine";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`❌ FALHA NO TESTE: ${message}`);
  }
  console.log(`✅ PASS: ${message}`);
}

function runTests() {
  console.log("🧪 Iniciando testes do ScheduleEngine (Timezone, Buffer e Expiração)...\n");

  // Cenário 1: Dia de folga (isActive = false)
  const slotsDayOff = calculateAvailableSlots({
    dateString: "2026-09-06",
    serviceDuration: 30,
    workHours: { startTime: "09:00", endTime: "19:00", isActive: false },
    existingBookings: [],
  });
  assert(slotsDayOff.length === 0, "Dia inativo/folga deve retornar zero slots");

  // Cenário 2: Data bloqueada manualmente (feriado ou férias)
  const slotsBlocked = calculateAvailableSlots({
    dateString: "2026-09-07",
    serviceDuration: 30,
    workHours: { startTime: "09:00", endTime: "19:00", isActive: true },
    existingBookings: [],
    isDateBlocked: true,
  });
  assert(slotsBlocked.length === 0, "Data bloqueada deve retornar zero slots");

  // Cenário 3: Dia útil normal (09:00 às 11:00) com serviço de 30 min, sem agendamentos
  const slotsNormal = calculateAvailableSlots({
    dateString: "2026-09-10",
    serviceDuration: 30,
    workHours: { startTime: "09:00", endTime: "11:00", isActive: true },
    existingBookings: [],
    slotIntervalMinutes: 30,
    nowReference: new Date("2026-09-01T08:00:00Z"),
  });
  assert(slotsNormal.length === 4, "De 09h às 11h a cada 30 min deve gerar 4 slots (09:00, 09:30, 10:00, 10:30)");
  assert(slotsNormal.every((s) => s.available), "Todos os 4 slots devem estar disponíveis");

  // Cenário 4: Colisão direta de agendamento (09:30 às 10:00 ocupado)
  const bookingTimeStart = new Date("2026-09-10T12:30:00Z"); // 09:30 em UTC-3
  const bookingTimeEnd = new Date("2026-09-10T13:00:00Z");   // 10:00 em UTC-3

  const slotsWithBooking = calculateAvailableSlots({
    dateString: "2026-09-10",
    serviceDuration: 30,
    workHours: { startTime: "09:00", endTime: "11:00", isActive: true },
    existingBookings: [{ startTime: bookingTimeStart, endTime: bookingTimeEnd, status: "CONFIRMED" }],
    slotIntervalMinutes: 30,
    nowReference: new Date("2026-09-01T08:00:00Z"),
  });

  const slot930 = slotsWithBooking.find((s) => s.time === "09:30");
  assert(slot930?.available === false && slot930.reason === "booked", "Slot das 09:30 deve estar ocupado ('booked')");
  
  const slot900 = slotsWithBooking.find((s) => s.time === "09:00");
  assert(slot900?.available === true, "Slot das 09:00 deve permanecer livre");

  // Cenário 5: Buffer entre atendimentos (serviço 30 min + 15 min buffer)
  // Agendamento das 09:00 às 09:30. Com buffer de 15 min, o bloqueio vai até 09:45.
  // Portanto, o slot seguinte das 09:30 (que duraria até 10:00) sobrepõe o buffer (09:30 a 09:45) e deve ficar bloqueado!
  const booking900Start = new Date("2026-09-10T12:00:00Z"); // 09:00 em UTC-3
  const booking900End = new Date("2026-09-10T12:30:00Z");   // 09:30 em UTC-3

  const slotsWithBuffer = calculateAvailableSlots({
    dateString: "2026-09-10",
    serviceDuration: 30,
    bufferMinutes: 15,
    workHours: { startTime: "09:00", endTime: "11:00", isActive: true },
    existingBookings: [{ startTime: booking900Start, endTime: booking900End, status: "CONFIRMED" }],
    slotIntervalMinutes: 30,
    nowReference: new Date("2026-09-01T08:00:00Z"),
  });

  const slot930Buffer = slotsWithBuffer.find((s) => s.time === "09:30");
  assert(
    slot930Buffer?.available === false && slot930Buffer.reason === "booked",
    "Com buffer de 15 min, o agendamento das 09:00 às 09:30 bloqueia o slot das 09:30"
  );
  const slot1000Buffer = slotsWithBuffer.find((s) => s.time === "10:00");
  assert(slot1000Buffer?.available === true, "Slot das 10:00 deve estar liberado após o término do buffer");

  // Cenário 6: Expiração de reserva PENDING (> 5 minutos deve liberar o slot)
  const expiredPendingStart = new Date("2026-09-10T13:00:00Z"); // 10:00 em UTC-3
  const expiredPendingEnd = new Date("2026-09-10T13:30:00Z");   // 10:30 em UTC-3
  const tenMinutesAgo = new Date("2026-09-10T10:50:00Z");       // Criado há 10 min
  const nowBeforeSlot = new Date("2026-09-10T11:00:00Z");       // 08:00 em UTC-3 (antes do slot das 10:00)

  const slotsWithExpiredPending = calculateAvailableSlots({
    dateString: "2026-09-10",
    serviceDuration: 30,
    workHours: { startTime: "09:00", endTime: "11:00", isActive: true },
    existingBookings: [
      {
        startTime: expiredPendingStart,
        endTime: expiredPendingEnd,
        status: "PENDING",
        createdAt: tenMinutesAgo, // Criado há 10 minutos -> expirou!
      },
    ],
    slotIntervalMinutes: 30,
    nowReference: nowBeforeSlot,
  });

  const slot1000Pending = slotsWithExpiredPending.find((s) => s.time === "10:00");
  assert(slot1000Pending?.available === true, "Reserva PENDING com mais de 5 min deve expirar e liberar o slot");

  console.log("\n🎉 TODOS OS TESTES UNITÁRIOS DO SCHEDULE-ENGINE PASSARAM COM SUCESSO!\n");
}

runTests();
