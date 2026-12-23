import type { Metadata } from "next";
import { DemoNotice } from "@/components/DemoNotice";
import { Newsroom } from "@/components/Newsroom";
import { demoArticles } from "@/data/demo-content";

export const metadata: Metadata = {
  title: "Noticias",
};

export default function NewsPage() {
  return (
    <div className="news-page">
      <section aria-labelledby="newsroom-title" className="newsroom-hero container">
        <div className="newsroom-hero-copy">
          <p className="eyebrow">Centro editorial IGP</p>
          <h1 id="newsroom-title">
            Información con origen. Contexto para leerla.
          </h1>
          <p className="newsroom-hero-intro">
            Un espacio para noticias y análisis financiero con trazabilidad de
            fuente y revisión editorial humana.
          </p>
          <div className="newsroom-principles">
            <span>Fuente identificable</span>
            <span>Revisión humana</span>
            <span>Sin señales de operación</span>
          </div>
        </div>
        <div aria-hidden="true" className="newsroom-hero-art">
          <div className="hero-art-grid" />
          <div className="hero-art-orbit hero-art-orbit-one" />
          <div className="hero-art-orbit hero-art-orbit-two" />
          <div className="hero-art-monogram">IGP</div>
          <div className="hero-art-caption">
            <span>NOTICIAS</span>
            <span>CON CRITERIO</span>
          </div>
          <span className="hero-art-index">INNOVACIÓN EN GESTIÓN PATRIMONIAL</span>
        </div>
      </section>

      <div className="container newsroom-content">
        <DemoNotice />
        <Newsroom articles={demoArticles} />
      </div>
    </div>
  );
}
