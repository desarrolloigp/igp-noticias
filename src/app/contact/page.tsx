import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contacto",
};

export default function ContactPage() {
  return (
    <section className="page-shell container article-shell">
      <p className="eyebrow">Atención y soporte</p>
      <h1>Contacto IGP Soluciones</h1>
      <p className="page-intro">
        Para soporte de cuentas, consultas editoriales o información comercial,
        escríbenos a través de los canales oficiales en{" "}
        <a href="https://igpsoluciones.com" rel="noopener noreferrer">
          igpsoluciones.com
        </a>
        .
      </p>
      <p>
        Consulta también nuestra{" "}
        <a href="https://igpsoluciones.com/privacy/" rel="noopener noreferrer">
          Política de Privacidad
        </a>{" "}
        y{" "}
        <a href="https://igpsoluciones.com/terms/" rel="noopener noreferrer">
          Términos y Condiciones
        </a>
        .
      </p>
    </section>
  );
}
