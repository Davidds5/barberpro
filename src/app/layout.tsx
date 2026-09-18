import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://barberpro-rose.vercel.app"),
  title: {
    default: "✂️ Barbearia Guga | Cortes & Barba na Vila Bancária - SP (Agendamento Online)",
    template: "%s | Barbearia Guga",
  },
  description:
    "Barbearia Guga — Av. Principal, 1000 — Centro, São Paulo. Cortes degradê de alta precisão, barba na navalha com toalha quente e atendimento com hora marcada sem filas. WhatsApp: (11) 99999-8888.",
  keywords: [
    "Barbearia Guga",
    "barbearia sao paulo",
    "barbeiro sao paulo",
    "barbearia sao paulo",
    "corte de cabelo masculino vila bancaria",
    "barba terapia",
    "degradê zona leste",
    "agendamento barbearia sao paulo",
    "barbeiro zona leste",
  ],
  authors: [{ name: "Barbearia Guga" }],
  creator: "Barbearia Guga",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://barberpro-rose.vercel.app",
    siteName: "Barbearia Guga",
    title: "✂️ Barbearia Guga — Barbearia na Vila Bancária, São Paulo",
    description:
      "Av. Principal, 1000 — Centro. Agende seu corte ou barba na navalha em 1 minuto sem filas. WhatsApp: (11) 99999-8888.",
    images: [
      {
        url: "https://barberpro-rose.vercel.app/images/og-barbearia-guga.png?v=20260918v3",
        width: 1200,
        height: 630,
        alt: "Barbearia Guga - Agendamento Online",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "✂️ Barbearia Guga — Barbearia na Vila Bancária, São Paulo",
    description:
      "Av. Principal, 1000 — Centro. Cortes e barba com hora marcada sem filas. WhatsApp: (11) 99999-8888.",
    images: ["https://barberpro-rose.vercel.app/images/og-barbearia-guga.png?v=20260918v3"],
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
    telephone: "+55-11-94008-9101",
    url: "https://barberpro-rose.vercel.app",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Av. Principal, 1000",
      addressLocality: "São Paulo",
      addressRegion: "SP",
      postalCode: "03916-000",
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
