import BookingWizard from "@/components/booking/BookingWizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Agendar Horário | Barbearia Guga",
  description: "Escolha seu corte ou barba e garanta seu horário na Barbearia Guga sem filas e sem complicação.",
};

export default function AgendarRoute() {
  return <BookingWizard isEmbedded={false} />;
}
