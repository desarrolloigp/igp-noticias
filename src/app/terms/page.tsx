import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Términos",
};

export default function TermsPage() {
  return (
    <section className="page-shell container">
      <p className="eyebrow">Información legal</p>
      <h1>Términos</h1>
      <div className="placeholder-panel">
        <strong>Contenido legal pendiente de recuperar y validar.</strong>
        <p>
          Los términos vigentes no están disponibles en este workspace. Este
          placeholder no constituye términos contractuales y no debe publicarse
          como documento legal.
        </p>
      </div>
    </section>
  );
}
