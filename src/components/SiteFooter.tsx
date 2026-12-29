const DEFAULT_TELEGRAM_CHANNEL_URL = "https://t.me/+tTDfkY0rx781ODcx";

export function SiteFooter() {
  const telegramUrl =
    process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL?.trim() ||
    DEFAULT_TELEGRAM_CHANNEL_URL;

  return (
    <footer className="igp-landing-footer">
      <div className="container igp-landing-footer-inner">
        <div>© 2026 IGP Soluciones</div>
        <nav aria-label="Enlaces institucionales y legales" className="igp-landing-footer-links">
          <a href="/news/">Noticias</a>
          <a href="/strategies/">Estrategias</a>
          {telegramUrl ? (
            <a href={telegramUrl} rel="noopener noreferrer" target="_blank">
              Canal de Telegram
            </a>
          ) : (
            <a href="/news/#telegram-canal">Canal de Telegram</a>
          )}
          <a href="/about/">Acerca de</a>
          <a href="/contact/">Contacto</a>
          <a href="/privacy/">Privacidad</a>
          <a href="/terms/">Términos</a>
          <a href="/llms.txt">llms.txt</a>
          <span>Hecho con ❤️</span>
        </nav>
      </div>
    </footer>
  );
}
