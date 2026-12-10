import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateAvailableSlots } from "../schedule-engine";
import type { CalculateSlotsParams } from "../schedule-engine";

const params: CalculateSlotsParams = {
  dateString: "2026-09-10",
  serviceDuration: 30,
  workHours: { startTime: "09:00", endTime: "11:00", isActive: true },
  existingBookings: [],
  nowReference: new Date("2026-09-10T08:00:00-03:00"),
};

const booking = {
  startTime: new Date("2026-09-10T09:30:00-03:00"),
  endTime: new Date("2026-09-10T10:00:00-03:00"),
  status: "CONFIRMED",
};

test("lista todos os horários livres no expediente", () => {
  assert.deepEqual(
    calculateAvailableSlots(params).map(({ time, available }) => [time, available]),
    [["09:00", true], ["09:30", true], ["10:00", true], ["10:30", true]],
  );
});

test("bloqueia a sobreposição e permite atendimentos consecutivos sem buffer", () => {
  const slots = calculateAvailableSlots({ ...params, existingBookings: [booking] });

  assert.deepEqual(
    slots.map(({ time, available, reason }) => [time, available, reason]),
    [
      ["09:00", true, undefined],
      ["09:30", false, "booked"],
      ["10:00", true, undefined],
      ["10:30", true, undefined],
    ],
  );
});

test("aplica o buffer antes e depois do agendamento existente", () => {
  const slots = calculateAvailableSlots({ ...params, existingBookings: [booking], bufferMinutes: 15 });

  assert.deepEqual(
    slots.map(({ time, available, reason }) => [time, available, reason]),
    [
      ["09:00", false, "booked"],
      ["09:30", false, "booked"],
      ["10:00", false, "booked"],
      ["10:30", true, undefined],
    ],
  );
});

test("retorna zero horários em dia de folga", () => {
  const workHours = { startTime: "09:00", endTime: "11:00", isActive: false };
  assert.deepEqual(calculateAvailableSlots({ ...params, workHours }), []);
});

test("retorna zero horários em data bloqueada", () => {
  assert.deepEqual(calculateAvailableSlots({ ...params, isDateBlocked: true }), []);
});

test("libera o horário de uma reserva pendente expirada", () => {
  const expiredBooking = {
    ...booking,
    status: "PENDING",
    createdAt: new Date("2026-09-10T07:50:00-03:00"),
  };
  const slots = calculateAvailableSlots({ ...params, existingBookings: [expiredBooking] });

  assert.equal(slots.find(({ time }) => time === "09:30")?.available, true);
});
