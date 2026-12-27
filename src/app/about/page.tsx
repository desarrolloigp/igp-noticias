import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Acerca de IGP",
};

export default function AboutPage() {
  return (
    <section className="page-shell container article-shell">
      <p className="eyebrow">IGP Soluciones</p>
      <h1>Innovación en Gestión Patrimonial</h1>
      <p className="page-intro">
        IGP Noticias es el centro editorial de IGP Soluciones para seguimiento
        de mercados, macroeconomía, educación financiera y fichas estructuradas
        de estrategias con revisión humana.
      </p>
      <p>
        Visita el portal corporativo principal en{" "}
        <a href="https://igpsoluciones.com" rel="noopener noreferrer">
          igpsoluciones.com
        </a>{" "}
        o consulta nuestros canales de atención en{" "}
        <a href="/contact/">Contacto</a>.
      </p>
    </section>
  );
}
