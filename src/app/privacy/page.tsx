import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacidad",
};

export default function PrivacyPage() {
  return (
    <section className="page-shell container">
      <p className="eyebrow">Información legal</p>
      <h1>Privacidad</h1>
      <div className="placeholder-panel">
        <strong>Contenido legal pendiente de recuperar y validar.</strong>
        <p>
          El texto vigente de privacidad no está disponible en este workspace.
          Esta página de prototipo no sustituye la política publicada ni debe
          desplegarse como aviso legal.
        </p>
      </div>
    </section>
  );
}
