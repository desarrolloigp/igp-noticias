export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-content">
        <div>
          <p className="footer-brand">IGP · Innovación en Gestión Patrimonial</p>
          <p className="muted">
            Protege y crece tu patrimonio. Contenido informativo sujeto a
            verificación editorial.
          </p>
        </div>
        <nav aria-label="Enlaces institucionales y legales" className="footer-nav">
          <a href="/about/">Acerca de IGP</a>
          <a href="/contact/">Contacto</a>
          <a href="https://igpsoluciones.com/privacy/" rel="noopener noreferrer">
            Privacidad
          </a>
          <a href="https://igpsoluciones.com/terms/" rel="noopener noreferrer">
            Términos
          </a>
          <a href="/llms.txt">llms.txt</a>
        </nav>
        <p className="footer-note">
          IGP Soluciones · Portal editorial oficial. Contenido informativo; no
          constituye recomendación de inversión.
        </p>
      </div>
    </footer>
  );
}
