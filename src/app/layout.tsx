import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

const BARBER_PHONE = process.env.NEXT_PUBLIC_BARBER_PHONE || "(11) 99999-8888";
const BARBER_ADDRESS = process.env.NEXT_PUBLIC_BARBER_ADDRESS || "Av. Principal, 1000 - Centro, São Paulo";

export const metadata: Metadata = {
  metadataBase: new URL("https://barberpro-rose.vercel.app"),
  title: {
    default: "✂️ Barbearia Guga | Cortes & Barba (Agendamento Online)",
    template: "%s | Barbearia Guga",
  },
  description:
    `Barbearia Guga — ${BARBER_ADDRESS}. Cortes degradê de alta precisão, barba na navalha com toalha quente e atendimento com hora marcada sem filas. WhatsApp: ${BARBER_PHONE}.`,
  keywords: [
    "Barbearia Guga",
    "barbearia agendamento online",
    "barbearia sao paulo",
    "corte de cabelo masculino",
    "barba terapia",
    "degradê",
    "agendamento barbearia sao paulo",
  ],
  authors: [{ name: "Barbearia Guga" }],
  creator: "Barbearia Guga",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://barberpro-rose.vercel.app",
    siteName: "Barbearia Guga",
    title: "✂️ Barbearia Guga — Barbearia e Agendamento Online",
    description:
      `${BARBER_ADDRESS}. Agende seu corte ou barba na navalha em 1 minuto sem filas. WhatsApp: ${BARBER_PHONE}.`,
    images: [
      {
        url: "https://barberpro-rose.vercel.app/images/og-barbearia-guga-v6.png",
        width: 1200,
        height: 630,
        alt: "Barbearia Guga - Agendamento Online",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "✂️ Barbearia Guga — Barbearia e Agendamento Online",
    description:
      `${BARBER_ADDRESS}. Cortes e barba com hora marcada sem filas. WhatsApp: ${BARBER_PHONE}.`,
    images: ["https://barberpro-rose.vercel.app/images/og-barbearia-guga-v6.png"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#d4af37",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BarberShop",
    name: "Barbearia Guga",
    image: "https://barberpro-rose.vercel.app/images/logo-guga-gold.png",
    telephone: `+55-${BARBER_PHONE.replace(/\D/g, "")}`,
    url: "https://barberpro-rose.vercel.app",
    address: {
      "@type": "PostalAddress",
      streetAddress: BARBER_ADDRESS,
      addressLocality: "São Paulo",
      addressRegion: "SP",
      postalCode: "01000-000",
      addressCountry: "BR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -23.5786,
      longitude: -46.5218,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "20:00",
      },
    ],
    priceRange: "$$",
  };

  return (
    <html lang="pt-BR" className={`${inter.className} h-full dark`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#0a0c10] text-[#f8fafc] antialiased selection:bg-amber-500/30 selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
