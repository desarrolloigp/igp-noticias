export function NotFoundContent() {
  return (
    <section className="page-shell">
      <p className="eyebrow">404 · Página no encontrada</p>
      <h1>Esta ruta no está disponible.</h1>
      <p className="muted">
        Regresa al inicio o consulta las noticias de demostración.
      </p>
      <div className="button-row">
        <a className="button button-primary" href="/">
          Ir al inicio
        </a>
        <a className="button button-secondary" href="/news/">
          Ver noticias
        </a>
      </div>
    </section>
  );
}
