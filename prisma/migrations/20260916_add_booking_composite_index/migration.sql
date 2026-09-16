-- CreateIndex
CREATE INDEX "Booking_barberId_status_startTime_endTime_idx" ON "Booking"("barberId", "status", "startTime", "endTime");
