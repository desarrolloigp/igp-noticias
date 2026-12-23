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
        <nav aria-label="Enlaces legales" className="footer-nav">
          <a href="/privacy/">Privacidad</a>
          <a href="/terms/">Términos</a>
        </nav>
        <p className="footer-note">
          Prototipo Hito 1 · Fuentes e integraciones reales aún no conectadas.
        </p>
      </div>
    </footer>
  );
}
