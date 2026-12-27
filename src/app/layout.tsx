import type { Metadata } from "next";
import { IgpMotionShell } from "@/components/IgpMotionShell";
import { SiteChrome } from "@/components/SiteChrome";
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
      name: "IGP Soluciones | Innovación en Gestión Patrimonial",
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
    default: "IGP Soluciones",
    template: "%s | IGP Soluciones",
  },
  description:
    "IGP Soluciones — Innovación en Gestión Patrimonial y centro editorial de noticias y estrategias.",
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
        <IgpMotionShell />
        <a className="skip-link" href="#main">
          Saltar al contenido
        </a>
        <SiteChrome footer={<SiteFooter />} header={<SiteHeader />}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
