import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { WebMcpRegistrar } from "@/components/WebMcpRegistrar";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
  "https://igpsoluciones.com";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://igpsoluciones.com/#organization",
      name: "IGP Soluciones",
      url: "https://igpsoluciones.com",
      logo: "https://igpsoluciones.com/logo.png",
      sameAs: [
        "https://igpsoluciones.com",
        "https://noticias.igpsoluciones.com",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "IGP Noticias | Innovación en Gestión Patrimonial",
      url: siteUrl,
      inLanguage: "es",
      publisher: {
        "@id": "https://igpsoluciones.com/#organization",
      },
    },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "IGP Noticias | Innovación en Gestión Patrimonial",
    template: "%s | IGP Noticias",
  },
  description:
    "Noticias y contexto financiero con trazabilidad de fuente y revisión editorial.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <script
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          type="application/ld+json"
        />
        <WebMcpRegistrar />
        <a className="skip-link" href="#main">
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
