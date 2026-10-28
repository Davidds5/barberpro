import BookingWizard from "@/components/booking/BookingWizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "✂️ Barbearia Guga Agendamento",
  description: "Escolha seu corte ou barba e garanta seu horário na Barbearia Guga sem filas e sem complicação.",
  openGraph: {
    title: "✂️ Barbearia Guga Agendamento",
    description: "Escolha seu corte ou barba e garanta seu horário na Barbearia Guga sem filas e sem complicação.",
    url: "https://barberpro-rose.vercel.app/agendar",
    siteName: "Barbearia Guga Agendamento",
  },
};

export default function AgendarRoute() {
  return <BookingWizard isEmbedded={false} />;
}
