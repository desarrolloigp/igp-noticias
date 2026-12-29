const DEFAULT_TELEGRAM_CHANNEL_URL = "https://t.me/+tTDfkY0rx781ODcx";

export function TelegramChannelBanner() {
  const channelUrl =
    process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL?.trim() ||
    DEFAULT_TELEGRAM_CHANNEL_URL;

  return (
    <aside
      aria-label="Canal de Telegram en tiempo real"
      className="telegram-cta-box"
      id="telegram-canal"
    >
      <div className="telegram-cta-copy">
        <span className="eyebrow" style={{ display: "block", marginBottom: "0.35rem" }}>
          Tiempo real · Telegram
        </span>
        <p className="muted" style={{ margin: 0, fontSize: "0.95rem" }}>
          Únete al canal oficial de IGP para recibir alertas y actualizaciones
          en tiempo real de lo que pasa en los mercados.
        </p>
      </div>
      {channelUrl ? (
        <a
          className="button button-primary"
          href={channelUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          Unirme al canal de Telegram →
        </a>
      ) : (
        <span className="status-tag">Enlace disponible al activar el canal</span>
      )}
    </aside>
  );
}
