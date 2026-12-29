import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contacto",
};

const WHATSAPP_URL =
  "https://wa.me/59161794084?text=Hola%2C%20quisiera%20contactar%20con%20el%20equipo%20de%20IGP%20Soluciones.";
const INSTAGRAM_URL = "https://www.instagram.com/igp.soluciones/";
const FACEBOOK_URL =
  "https://www.facebook.com/profile.php?id=61576729112183";

export default function ContactPage() {
  return (
    <section className="page-shell container article-shell">
      <div className="igp-news-kicker">Atención y soporte</div>
      <h1>
        Contacto <span className="igp-gold-text">IGP Soluciones</span>
      </h1>
      <p className="page-intro">
        Para soporte de cuentas, consultas editoriales o información comercial,
        escríbenos a través de nuestros canales oficiales.
      </p>

      <div className="card-grid content-list">
        <article className="content-card">
          <div className="card-meta">
            <span className="status-tag">WHATSAPP OFICIAL</span>
          </div>
          <h2 className="card-title">Atención directa</h2>
          <p className="muted">
            Conversa con un asesor de IGP Soluciones por WhatsApp en el número{" "}
            <strong>+591 61794084</strong>.
          </p>
          <a
            className="button button-primary"
            href={WHATSAPP_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            Escribir por WhatsApp →
          </a>
        </article>

        <article className="content-card">
          <div className="card-meta">
            <span className="status-tag">INSTAGRAM</span>
          </div>
          <h2 className="card-title">@igp.soluciones</h2>
          <p className="muted">
            Novedades, actualizaciones institucionales y contenido de IGP
            Soluciones en Instagram.
          </p>
          <a
            className="text-link"
            href={INSTAGRAM_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            Visitar Instagram →
          </a>
        </article>

        <article className="content-card">
          <div className="card-meta">
            <span className="status-tag">FACEBOOK</span>
          </div>
          <h2 className="card-title">IGP Soluciones</h2>
          <p className="muted">
            Página oficial en Facebook para anuncios y contacto con nuestra
            comunidad en LATAM.
          </p>
          <a
            className="text-link"
            href={FACEBOOK_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            Visitar Facebook →
          </a>
        </article>
      </div>

      <p className="muted" style={{ marginTop: "2rem" }}>
        Consulta también nuestra{" "}
        <a className="text-link" href="/privacy/">
          Política de Privacidad
        </a>{" "}
        y{" "}
        <a className="text-link" href="/terms/">
          Términos y Condiciones
        </a>
        .
      </p>
    </section>
  );
}
