import { DemoNotice } from "@/components/DemoNotice";
import { NewsCard } from "@/components/NewsCard";
import { StrategyCard } from "@/components/StrategyCard";
import { demoArticle, demoStrategy } from "@/data/demo-content";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <p className="eyebrow">Innovación en Gestión Patrimonial</p>
          <h1>Noticias y contexto, con fuente y criterio.</h1>
          <p className="hero-copy">
            Protege y crece tu patrimonio. Consulta información financiera
            presentada con trazabilidad, claridad y revisión editorial.
          </p>
          <div className="button-row">
            <a className="button button-primary" href="/news/">
              Explorar noticias
            </a>
            <a className="button button-secondary" href="/strategies/">
              Ver estrategias
            </a>
          </div>
          <DemoNotice />
        </div>
      </section>

      <section aria-labelledby="latest-title" className="section container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Centro editorial</p>
            <h2 id="latest-title">Últimas noticias</h2>
          </div>
          <a className="text-link" href="/news/">
            Ver todas
          </a>
        </div>
        <div className="card-grid">
          <NewsCard article={demoArticle} />
        </div>
      </section>

      <section aria-labelledby="strategy-title" className="section container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Lectura estructurada</p>
            <h2 id="strategy-title">Estrategias</h2>
          </div>
          <a className="text-link" href="/strategies/">
            Ver estructura
          </a>
        </div>
        <div className="card-grid">
          <StrategyCard strategy={demoStrategy} />
        </div>
      </section>
    </>
  );
}
